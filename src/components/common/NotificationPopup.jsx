import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Bell,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import {
  notificationService,
  NOTIFICATIONS_UPDATE_EVENT,
  STORAGE_KEY_NOTIF_ITEMS,
  STORAGE_KEY_NOTIF_SETTINGS
} from '../../services/notificationService';

const EASE = [0.22, 1, 0.36, 1];
const SESSION_DISMISS_KEY = 'jerush_popup_dismissed_session_v2';
const DAILY_DISMISS_KEY = 'jerush_popup_dismissed_daily_v2';
const ROTATION_CURSOR_KEY = 'jerush_popup_visit_cursor_v2';

// Preserves deterministic 1-step-per-home-visit rotation even under React StrictMode double mounts
let activeVisitChosenIndex = null;

function extractYouTubeEmbedUrl(url = '') {
  const clean = String(url || '').trim();
  if (!clean) return null;
  const match = clean.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&rel=0&modestbranding=1`;
  }
  return null;
}

function isExternalUrl(url = '') {
  return /^https?:\/\//i.test(String(url || '').trim());
}

function shouldShowOnLoad(frequency) {
  if (typeof window === 'undefined') return false;
  if (frequency === 'always') return true;
  if (frequency === 'daily') {
    try {
      const last = Number(localStorage.getItem(DAILY_DISMISS_KEY) || 0);
      if (last > 0 && Date.now() - last < 24 * 60 * 60 * 1000) return false;
    } catch {
      return true;
    }
    return true;
  }
  try {
    return sessionStorage.getItem(SESSION_DISMISS_KEY) !== '1';
  } catch {
    return true;
  }
}

function markDismissedForFrequency(frequency) {
  try {
    if (frequency === 'daily') {
      localStorage.setItem(DAILY_DISMISS_KEY, String(Date.now()));
    } else if (frequency === 'session') {
      sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

function resolveRotatedSingleIndex(totalCount) {
  if (totalCount <= 1) {
    activeVisitChosenIndex = 0;
    return 0;
  }
  if (activeVisitChosenIndex !== null && activeVisitChosenIndex < totalCount) {
    return activeVisitChosenIndex;
  }
  let cursor = 0;
  try {
    cursor = Number(localStorage.getItem(ROTATION_CURSOR_KEY) || 0);
    if (!Number.isFinite(cursor) || cursor < 0) cursor = 0;
  } catch {
    cursor = 0;
  }
  const chosen = cursor % totalCount;
  activeVisitChosenIndex = chosen;
  try {
    localStorage.setItem(ROTATION_CURSOR_KEY, String((chosen + 1) % totalCount));
  } catch {
    // ignore storage quota errors
  }
  return chosen;
}

// Celebration palette matching Jerush Sky/Royal Blue & Festive Champagne Gold
const CRACKER_COLORS = [
  '#FBBF24', // Champagne Gold
  '#FDE68A', // Soft Sparkle Gold
  '#F59E0B', // Rich Amber Gold
  '#38BDF8', // Jerush Sky
  '#0EA5E9', // Radiant Azure
  '#FFFFFF', // Pearl White
  '#FB7185', // Festive Rose Spark
  '#34D399'  // Mint Emerald Spark
];

/**
 * Full-viewport 60fps Canvas cracker & confetti blast effect triggered when the
 * popup opens (and when flipping slides in preview). Cleans up automatically once done.
 */
function CelebrationCrackerBurst({ triggerKey }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];

    const spawnBurst = ({ x, y, count, angleMin, angleMax, speedMin, speedMax, gravity = 0.09 }) => {
      for (let i = 0; i < count; i++) {
        const angle = angleMin + Math.random() * (angleMax - angleMin);
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        const roll = Math.random();
        const kind = roll < 0.24 ? 'star' : roll < 0.42 ? 'dot' : 'ribbon';
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: gravity + Math.random() * 0.03,
          drag: 0.958 + Math.random() * 0.015,
          color: CRACKER_COLORS[Math.floor(Math.random() * CRACKER_COLORS.length)],
          kind,
          size: kind === 'star' ? 5 + Math.random() * 5 : kind === 'dot' ? 2.5 + Math.random() * 2.5 : 6 + Math.random() * 6,
          aspect: 0.45 + Math.random() * 0.4,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.1,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.04 + Math.random() * 0.045,
          life: 0,
          maxLife: 240 + Math.random() * 110
        });
      }
    };

    const drawFourPointStar = (c, radius) => {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? radius : radius * 0.34;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
    };

    // Wave 1 (0ms): Gentle centerpiece radial cracker bloom behind & around the popup
    spawnBurst({
      x: width * 0.5,
      y: height * 0.46,
      count: 68,
      angleMin: 0,
      angleMax: Math.PI * 2,
      speedMin: 3.5,
      speedMax: Math.min(12.5, Math.max(8.5, width * 0.014)),
      gravity: 0.085
    });

    // Wave 2 (280ms): Twin side party-popper cannons arching gracefully upward
    const t2 = setTimeout(() => {
      spawnBurst({
        x: width * 0.12,
        y: height * 0.84,
        count: 42,
        angleMin: -Math.PI * 0.48,
        angleMax: -Math.PI * 0.18,
        speedMin: 7,
        speedMax: 15.5,
        gravity: 0.115
      });
      spawnBurst({
        x: width * 0.88,
        y: height * 0.84,
        count: 42,
        angleMin: -Math.PI * 0.82,
        angleMax: -Math.PI * 0.52,
        speedMin: 7,
        speedMax: 15.5,
        gravity: 0.115
      });
    }, 280);

    // Wave 3 (720ms): Slow upper golden sparkler cascade
    const t3 = setTimeout(() => {
      spawnBurst({
        x: width * 0.26,
        y: height * 0.24,
        count: 26,
        angleMin: 0,
        angleMax: Math.PI * 2,
        speedMin: 2,
        speedMax: 6.2,
        gravity: 0.065
      });
      spawnBurst({
        x: width * 0.74,
        y: height * 0.24,
        count: 26,
        angleMin: 0,
        angleMax: Math.PI * 2,
        speedMin: 2,
        speedMax: 6.2,
        gravity: 0.065
      });
    }, 720);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.5;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        const progress = p.life / p.maxLife;
        const alpha = progress < 0.72 ? 1 : Math.max(0, 1 - (progress - 0.72) / 0.28);

        if (p.life >= p.maxLife || p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.kind === 'star') {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          drawFourPointStar(ctx, p.size);
        } else if (p.kind === 'dot') {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Foil ribbon flutter scale simulates 3D spinning confetti
          ctx.scale(1, Math.cos(p.wobble));
          ctx.fillRect(-p.size * 0.5, -p.size * p.aspect * 0.5, p.size, p.size * p.aspect);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-20"
    />
  );
}

export function AppleNotificationModal({
  open,
  items = [],
  theme = 'apple-light',
  onClose,
  isPreview = false
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [items.length, open]);

  const safeIdx = items.length > 0 ? activeIdx % items.length : 0;
  const current = items[safeIdx] || null;
  const isDark = theme === 'apple-dark';
  const isPosterMode = current?.layoutMode === 'portrait-poster';

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIdx((i) => (i + 1) % items.length);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIdx((i) => (i - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (isPreview) {
        if (e.key === 'ArrowRight') handleNext();
        if (e.key === 'ArrowLeft') handlePrev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isPreview, onClose, handleNext, handlePrev]);

  const youTubeSrc = useMemo(
    () => (current?.mediaType === 'video' ? extractYouTubeEmbedUrl(current?.mediaUrl) : null),
    [current]
  );

  const renderCtaButton = (item, variant = 'card') => {
    if (!item?.ctaText || !item?.ctaLink) return null;
    const isSpotlight = variant === 'spotlight';
    const cls = isSpotlight
      ? 'inline-flex items-center justify-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue hover:from-sky-400 hover:via-[#1E97D4] hover:to-[#0C5BC6] text-white font-headline font-bold text-xs tracking-wide whitespace-nowrap border border-white/25 shadow-[0_10px_24px_rgba(25,139,200,0.42)] hover:shadow-[0_14px_30px_rgba(56,189,248,0.55)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer group shrink-0'
      : 'inline-flex items-center justify-center gap-3 pl-5 pr-2 py-2 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue hover:from-sky-400 hover:via-[#1E97D4] hover:to-[#0C5BC6] text-white font-headline font-bold text-xs sm:text-[13px] shadow-[0_12px_28px_rgba(25,139,200,0.34)] hover:shadow-[0_16px_34px_rgba(56,189,248,0.48)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer group';

    const iconOrbCls = isSpotlight
      ? 'w-6 h-6 rounded-full bg-white text-[#071324] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform shadow-xs'
      : 'w-7 h-7 rounded-full bg-white text-[#071324] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform shadow-xs';

    const innerContent = (
      <>
        <span>{item.ctaText}</span>
        <span className={iconOrbCls}>
          {isExternalUrl(item.ctaLink) ? (
            <ExternalLink className="w-3.5 h-3.5" />
          ) : (
            <ArrowRight className="w-3.5 h-3.5" />
          )}
        </span>
      </>
    );

    if (isExternalUrl(item.ctaLink)) {
      return (
        <a href={item.ctaLink} target="_blank" rel="noopener noreferrer" onClick={onClose} className={cls}>
          {innerContent}
        </a>
      );
    }

    return (
      <Link to={item.ctaLink} onClick={onClose} className={cls}>
        {innerContent}
      </Link>
    );
  };

  return (
    <AnimatePresence>
      {open && current && (
        <motion.div
          key="apple-notif-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: EASE }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={current.title || 'Clinic Announcement'}
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 sm:p-6 bg-[#030712]/90 backdrop-blur-xl"
        >
          {/* Radiant Golden-Sky Pop Flash Expanding Slowly Behind Modal on Open */}
          <motion.div
            key={`cracker-flash-${current.id || safeIdx}-${open}`}
            initial={{ opacity: 0.72, scale: 0.35 }}
            animate={{ opacity: 0, scale: 1.95 }}
            transition={{ duration: 1.45, ease: EASE }}
            aria-hidden="true"
            className="pointer-events-none fixed w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.45)_0%,rgba(56,189,248,0.28)_45%,transparent_72%)] blur-2xl z-0"
          />

          {/* 60fps Cracker Cannon & Confetti Sparkle Burst */}
          <CelebrationCrackerBurst triggerKey={`${current.id || safeIdx}-${open}`} />

          {isPosterMode ? (
            /* ─── FRAMELESS APPLE SPOTLIGHT POSTER SHOWCASE (Zero Chunky White Card Wrapper) ─── */
            <motion.div
              key="apple-notif-poster-spotlight"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ type: 'spring', stiffness: 190, damping: 24, mass: 1.1 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-[365px] sm:max-w-[395px] max-h-[92dvh] flex flex-col items-stretch"
            >
              {/* Floating High-Contrast Glass Header Bar (Above Media — Zero Overlay Inside Artwork) */}
              <div className="w-full flex items-center justify-between gap-3 mb-2.5 px-0.5 shrink-0">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#071324]/90 backdrop-blur-md border border-white/25 text-white shadow-[0_8px_22px_rgba(0,0,0,0.45)] min-w-0">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky" />
                  </span>
                  <span className="text-[10.5px] font-headline font-bold uppercase tracking-[0.16em] truncate">
                    {current.category || 'Announcement'}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isPreview && items.length > 1 && (
                    <span className="text-[10.5px] font-headline font-bold tabular-nums px-2.5 py-1 rounded-full bg-[#071324]/90 border border-white/25 text-white backdrop-blur-md shadow-sm">
                      {safeIdx + 1} / {items.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close notification"
                    className="w-8 h-8 rounded-full bg-[#071324]/90 hover:bg-rose-500 border border-white/30 hover:border-rose-300 backdrop-blur-md text-white flex items-center justify-center transition-all duration-200 hover:scale-105 hover:rotate-90 cursor-pointer shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Edge-to-Edge Rounded Media Spotlight Frame */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id || safeIdx}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="w-full flex flex-col items-stretch min-h-0"
                >
                  {current.mediaType === 'image' && current.mediaUrl && (
                    <div className="w-full rounded-[24px] overflow-hidden ring-1 ring-white/25 shadow-[0_32px_85px_-12px_rgba(0,0,0,0.9)] bg-[#071324]">
                      <img
                        src={current.mediaUrl}
                        alt={current.title || 'Clinic Poster'}
                        loading="eager"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        className="w-full h-auto max-h-[58dvh] object-contain mx-auto block"
                      />
                    </div>
                  )}

                  {current.mediaType === 'video' && current.mediaUrl && (
                    <div className="w-full aspect-[4/5] max-h-[58dvh] rounded-[24px] overflow-hidden ring-1 ring-white/25 shadow-[0_32px_85px_-12px_rgba(0,0,0,0.9)] bg-black">
                      {youTubeSrc ? (
                        <iframe
                          src={youTubeSrc}
                          title={current.title || 'Featured Video Ad'}
                          className="w-full h-full"
                          allow="autoplay; encrypted-media; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          ref={(el) => {
                            if (el) {
                              el.muted = true;
                              el.defaultMuted = true;
                            }
                          }}
                          src={current.mediaUrl}
                          controls
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  )}

                  {/* Crisp High-Contrast Deep Navy Event Bar Below Poster */}
                  <div className="w-full mt-3 rounded-2xl bg-gradient-to-r from-[#071324]/95 via-[#0B2246]/95 to-[#071324]/95 backdrop-blur-xl border border-sky-300/25 px-4 py-3.5 shadow-[0_22px_55px_rgba(0,0,0,0.75)] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                    <div className="text-center sm:text-left min-w-0 flex-1">
                      <p className="font-headline font-extrabold text-[14px] sm:text-[15px] leading-snug text-white">
                        {current.title}{' '}
                        <span className="bg-gradient-to-r from-amber-300 via-sky-300 to-white bg-clip-text text-transparent">
                          {current.accentTitle || 'is Coming — Stay Tuned'}
                        </span>
                      </p>
                      <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11.5px] font-medium text-sky-200/90">
                        {current.eventDate && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>{current.eventDate}</span>
                          </span>
                        )}
                        {!current.eventDate && current.description && (
                          <span className="line-clamp-1 text-slate-300">{current.description}</span>
                        )}
                      </div>
                    </div>
                    {current.ctaText && current.ctaLink && renderCtaButton(current, 'spotlight')}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Admin-Only Carousel Controls for Poster Preview */}
              {isPreview && items.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous notification"
                    className="w-8 h-8 rounded-full border border-white/25 bg-[#071324]/85 hover:bg-white/20 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {items.map((it, idx) => (
                      <button
                        key={it.id || idx}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-label={`View notification ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === safeIdx ? 'w-5 bg-brandSky' : 'w-1.5 bg-white/35'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next notification"
                    className="w-8 h-8 rounded-full border border-white/25 bg-[#071324]/85 hover:bg-white/20 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            /* ─── STRUCTURED PORTRAIT APPLE CARD MODE ─── */
            <motion.div
              key="apple-notif-card"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', stiffness: 190, damping: 24, mass: 1.1 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative z-10 w-full max-w-[400px] sm:max-w-[420px] max-h-[92dvh] rounded-[28px] overflow-hidden backdrop-blur-2xl flex flex-col ${
                isDark
                  ? 'bg-gradient-to-b from-[#0E172A]/95 via-[#0B1324]/95 to-[#080F1E]/95 border border-white/15 text-white shadow-[0_32px_90px_rgba(0,0,0,0.72)]'
                  : 'bg-gradient-to-b from-white/95 via-[#F7FBFF]/95 to-[#EDF5FF]/95 border border-white/90 text-slate-900 shadow-[0_32px_90px_rgba(7,19,36,0.45),0_0_0_1px_rgba(255,255,255,0.6)]'
              }`}
            >
              {/* Clean Minimal Top Chrome Bar */}
              <div
                className={`flex items-center justify-between gap-2.5 px-4 sm:px-5 pt-3.5 pb-2.5 border-b shrink-0 ${
                  isDark ? 'border-white/10' : 'border-sky-100/80'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky" />
                  </span>
                  <span
                    className={`text-[11px] font-headline font-extrabold uppercase tracking-[0.14em] truncate ${
                      isDark ? 'text-sky-300' : 'text-brandBlue'
                    }`}
                  >
                    {current.category || 'Announcement'}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isPreview && items.length > 1 && (
                    <span
                      className={`text-[10px] font-headline font-bold tabular-nums px-2 py-0.5 rounded-full ${
                        isDark ? 'bg-white/10 text-slate-300' : 'bg-sky-100/80 text-brandBlue'
                      }`}
                    >
                      {safeIdx + 1} / {items.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close notification"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 hover:bg-rose-500 hover:text-white cursor-pointer ${
                      isDark
                        ? 'bg-white/10 text-slate-200'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scroll-Safe Inner Portrait Body */}
              <div className="overflow-y-auto flex-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id || safeIdx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: EASE }}
                    className="p-4 sm:p-5 space-y-4"
                  >
                    {/* Subtle Top Brand Wordmark */}
                    <div className="flex flex-col items-center text-center pt-0.5">
                      <img
                        src={isDark ? '/images/logo/logo-white.webp' : '/images/logo/logo-black.webp'}
                        alt="Jerush Dentofacial and Cosmetic Laser Centre"
                        className="h-7 w-auto object-contain opacity-95"
                      />
                    </div>

                    {/* Clean Framed Media Stage (Zero Badges/Text Overlaid Inside Media) */}
                    {current.mediaType === 'image' && current.mediaUrl && (
                      <div
                        className={`w-full aspect-[4/3] rounded-2xl overflow-hidden border shadow-sm ${
                          isDark ? 'border-white/10 bg-slate-900' : 'border-sky-100 bg-white'
                        }`}
                      >
                        <img
                          src={current.mediaUrl}
                          alt={current.title}
                          loading="eager"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {current.mediaType === 'video' && current.mediaUrl && (
                      <div
                        className={`w-full aspect-[16/10] rounded-2xl overflow-hidden border shadow-sm ${
                          isDark ? 'border-white/10 bg-black' : 'border-sky-100 bg-black'
                        }`}
                      >
                        {youTubeSrc ? (
                          <iframe
                            src={youTubeSrc}
                            title={current.title || 'Featured Video'}
                            className="w-full h-full"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            ref={(el) => {
                              if (el) {
                                el.muted = true;
                                el.defaultMuted = true;
                              }
                            }}
                            src={current.mediaUrl}
                            controls
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    )}

                    {/* Two-Color Headline + Warm Event Pill + Clean Copy */}
                    <div className="text-center space-y-2.5 px-1">
                      <h2
                        style={{ lineHeight: 1.4 }}
                        className={`font-headline font-black text-[22px] sm:text-2xl leading-[1.4] tracking-tight ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {current.title}
                        {current.accentTitle && (
                          <>
                            {' '}
                            <span
                              className={
                                isDark
                                  ? 'bg-gradient-to-r from-brandSky via-sky-300 to-white bg-clip-text text-transparent'
                                  : 'bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent'
                              }
                            >
                              {current.accentTitle}
                            </span>
                          </>
                        )}
                      </h2>

                      {(current.eventDate || current.venue) && (
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                          {current.eventDate && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/95 border border-amber-300/80 text-amber-950 text-[11.5px] font-headline font-extrabold shadow-sm">
                              <Calendar className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                              <span>{current.eventDate}</span>
                            </span>
                          )}
                          {current.venue && (
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-headline font-bold border ${
                                isDark
                                  ? 'bg-white/10 border-white/15 text-sky-200'
                                  : 'bg-white border-sky-200/80 text-slate-700'
                              }`}
                            >
                              <MapPin className="w-3 h-3 text-brandSky shrink-0" />
                              <span className="truncate max-w-[230px]">{current.venue}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {current.description && (
                        <p
                          className={`text-[13.5px] leading-relaxed ${
                            isDark ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {current.description}
                        </p>
                      )}
                    </div>

                    {/* Refined Action Capsule + Subtle Dismiss */}
                    <div className="pt-1 flex flex-col items-center gap-2 text-center">
                      {renderCtaButton(current, 'card')}
                      <button
                        type="button"
                        onClick={onClose}
                        className={`text-xs font-headline font-semibold transition-colors py-1 cursor-pointer ${
                          isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        Dismiss for now
                      </button>
                    </div>

                    {/* Admin-Only Multi-Card Carousel Strip in Preview */}
                    {isPreview && items.length > 1 && (
                      <div className="flex items-center justify-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous notification"
                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                            isDark
                              ? 'border-white/15 bg-white/5 hover:bg-white/15 text-white'
                              : 'border-slate-200 bg-white hover:border-brandSky text-slate-700'
                          }`}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          {items.map((it, idx) => (
                            <button
                              key={it.id || idx}
                              type="button"
                              onClick={() => setActiveIdx(idx)}
                              aria-label={`View notification ${idx + 1}`}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                idx === safeIdx
                                  ? 'w-5 bg-brandSky'
                                  : isDark
                                  ? 'w-1.5 bg-white/25'
                                  : 'w-1.5 bg-slate-300'
                              }`}
                            />
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next notification"
                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                            isDark
                              ? 'border-white/15 bg-white/5 hover:bg-white/15 text-white'
                              : 'border-slate-200 bg-white hover:border-brandSky text-slate-700'
                          }`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function NotificationPopup() {
  const location = useLocation();
  const normalizedPath = (location.pathname || '/').replace(/\/+$/, '') || '/';
  const isHomePage = normalizedPath === '/';

  const [rotatedItemList, setRotatedItemList] = useState([]);
  const [settings, setSettings] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  // Reset rotation lock whenever user leaves home so returning back to / shows next ad
  useEffect(() => {
    if (!isHomePage) {
      activeVisitChosenIndex = null;
      setIsOpen(false);
    }
  }, [isHomePage]);

  const loadForHomeVisit = useCallback(async ({ forceReopenAndRotate = false } = {}) => {
    if (!isHomePage) return;

    try {
      const { items: fetchedItems, settings: fetchedSettings } = await notificationService.getAll();
      const activeOnly = (Array.isArray(fetchedItems) ? fetchedItems : []).filter(
        (item) => item && item.isActive && String(item.title || '').trim() !== ''
      );

      setSettings(fetchedSettings);

      if (activeOnly.length === 0) {
        setRotatedItemList([]);
        return;
      }

      if (forceReopenAndRotate) {
        activeVisitChosenIndex = null;
      }

      const chosenIndex = resolveRotatedSingleIndex(activeOnly.length);
      setRotatedItemList([activeOnly[chosenIndex]]);

      if (forceReopenAndRotate && fetchedSettings?.enabled) {
        try {
          sessionStorage.removeItem(SESSION_DISMISS_KEY);
          localStorage.removeItem(DAILY_DISMISS_KEY);
        } catch {
          // ignore
        }
        setIsOpen(true);
      }
    } catch {
      // fail gracefully on public route
    }
  }, [isHomePage]);

  useEffect(() => {
    if (!isHomePage) return;
    loadForHomeVisit(false);

    const handleCustomUpdate = () => loadForHomeVisit({ forceReopenAndRotate: true });
    const handleStorage = (e) => {
      if (!e.key || e.key === STORAGE_KEY_NOTIF_ITEMS || e.key === STORAGE_KEY_NOTIF_SETTINGS) {
        loadForHomeVisit({ forceReopenAndRotate: true });
      }
    };

    window.addEventListener(NOTIFICATIONS_UPDATE_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATE_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, [isHomePage, loadForHomeVisit]);

  useEffect(() => {
    if (!isHomePage || !settings?.enabled || rotatedItemList.length === 0) {
      setIsOpen(false);
      return;
    }
    if (!shouldShowOnLoad(settings.frequency)) return;

    const delayMs = Math.max(0, Number(settings.delaySeconds ?? 1.5)) * 1000;
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [isHomePage, settings, rotatedItemList.length]);

  const handleClose = () => {
    setIsOpen(false);
    markDismissedForFrequency(settings?.frequency || 'always');
  };

  if (!isHomePage || !settings?.enabled || rotatedItemList.length === 0) {
    return null;
  }

  return (
    <>
      <AppleNotificationModal
        open={isOpen}
        items={rotatedItemList}
        theme={settings.theme}
        onClose={handleClose}
      />

      {/* Subtle Apple Frosted Reopen Pill (Home Page Only) */}
      <AnimatePresence>
        {!isOpen && settings.showLauncher && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={() => setIsOpen(true)}
            aria-label="Open featured announcement"
            className="fixed bottom-20 min-[1281px]:bottom-5 left-4 z-[9980] inline-flex items-center gap-2 pl-2.5 pr-3.5 py-2 rounded-full bg-white/90 hover:bg-white backdrop-blur-xl border border-slate-200/90 text-slate-800 shadow-[0_10px_30px_rgba(14,39,82,0.16)] hover:shadow-[0_14px_34px_rgba(12,91,198,0.22)] hover:-translate-y-0.5 transition-all group"
          >
            <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-tr from-brandBlue to-brandSky text-white shrink-0">
              <Bell className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-headline font-bold tracking-tight whitespace-nowrap">
              {rotatedItemList[0]?.title || 'Updates'}
            </span>
            <Sparkles className="w-3 h-3 text-brandSky opacity-80 group-hover:rotate-12 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
