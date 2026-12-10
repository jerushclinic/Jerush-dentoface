import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import {
  marqueeService,
  MARQUEE_UPDATE_EVENT,
  STORAGE_KEY_ITEMS,
  STORAGE_KEY_SETTINGS,
} from '../../services/marqueeService';

export const MARQUEE_SPEED_DURATIONS = {
  slow: '90s',
  normal: '60s',
  fast: '35s',
};

export const MARQUEE_THEME_STYLES = {
  'dark-gradient': {
    bar: 'bg-gradient-to-r from-slate-950 via-[#071324] to-slate-950 text-slate-100 border-b border-brandSky/25 shadow-md',
    chip: 'bg-brandSky/15 border-brandSky/30 text-sky-300',
    dot: 'bg-brandSky',
    icon: 'text-sky-300',
    link: 'bg-white/10 hover:bg-brandSky hover:text-white border-white/25 text-white',
    sep: 'text-white/30',
  },
  'brand-blue': {
    bar: 'bg-gradient-to-r from-[#173A7A] via-brandBlue to-[#173A7A] text-white border-b border-white/15 shadow-md',
    chip: 'bg-white/15 border-white/25 text-white',
    dot: 'bg-sky-300',
    icon: 'text-sky-200',
    link: 'bg-white/15 hover:bg-white hover:text-brandBlue border-white/30 text-white',
    sep: 'text-white/35',
  },
  'sky-glow': {
    bar: 'bg-gradient-to-r from-[#164E9E] via-[#198BC8] to-[#164E9E] text-white border-b border-sky-200/30 shadow-md',
    chip: 'bg-slate-950/25 border-white/30 text-white',
    dot: 'bg-white',
    icon: 'text-white',
    link: 'bg-slate-950/25 hover:bg-white hover:text-brandBlue border-white/35 text-white',
    sep: 'text-white/45',
  },
  'emerald-notice': {
    bar: 'bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-950 text-emerald-50 border-b border-emerald-400/30 shadow-md',
    chip: 'bg-emerald-400/15 border-emerald-400/30 text-emerald-200',
    dot: 'bg-emerald-400',
    icon: 'text-emerald-300',
    link: 'bg-white/10 hover:bg-emerald-500 hover:text-white border-emerald-300/30 text-white',
    sep: 'text-emerald-200/35',
  },
  'amber-alert': {
    bar: 'bg-gradient-to-r from-amber-950 via-amber-900 to-amber-950 text-amber-50 border-b border-amber-400/30 shadow-md',
    chip: 'bg-amber-400/15 border-amber-400/30 text-amber-200',
    dot: 'bg-amber-300',
    icon: 'text-amber-200',
    link: 'bg-white/10 hover:bg-amber-400 hover:text-slate-950 border-amber-300/35 text-white',
    sep: 'text-amber-200/40',
  },
};

export default function MarqueeNewsBar() {
  const [items, setItems] = useState([]);
  const [settings, setSettings] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const barRef = useRef(null);

  const loadData = useCallback(async (resetDismissed = false) => {
    try {
      const [fetchedItems, fetchedSettings] = await Promise.all([
        marqueeService.getItems(),
        marqueeService.getSettings(),
      ]);
      const activeList = Array.isArray(fetchedItems)
        ? fetchedItems.filter((item) => item && item.isActive && String(item.title || '').trim())
        : [];
      setItems(activeList);
      setSettings(fetchedSettings || null);
      if (resetDismissed) setDismissed(false);
    } catch (e) {
      console.warn('Failed to load marquee news data:', e);
    }
  }, []);

  useEffect(() => {
    loadData(false);

    // Refresh immediately when Admin updates in the same tab
    const handleCustomUpdate = () => loadData(true);

    // Refresh when Admin updates in another tab (same origin localStorage signal)
    const handleStorage = (e) => {
      if (!e.key || e.key === STORAGE_KEY_ITEMS || e.key === STORAGE_KEY_SETTINGS) {
        loadData(true);
      }
    };

    // Refresh when user switches back from Admin tab or refocuses window
    const handleFocusOrVisibility = () => {
      if (!document.hidden) {
        loadData(false);
      }
    };

    window.addEventListener(MARQUEE_UPDATE_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocusOrVisibility);
    document.addEventListener('visibilitychange', handleFocusOrVisibility);

    return () => {
      window.removeEventListener(MARQUEE_UPDATE_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocusOrVisibility);
      document.removeEventListener('visibilitychange', handleFocusOrVisibility);
    };
  }, [loadData]);

  useEffect(() => {
    const el = barRef.current;
    let inViewport = true;
    const syncVisibility = () => setIsVisible(inViewport && !document.hidden);

    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewport = Boolean(entry?.isIntersecting);
              syncVisibility();
            },
            { threshold: 0.01 }
          )
        : null;
    if (observer && el) observer.observe(el);
    document.addEventListener('visibilitychange', syncVisibility);

    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [dismissed, settings?.enabled, items.length]);

  // Build one repeated half wide enough for large screens; render two identical halves so -50% loops seamlessly
  const halfTrackItems = useMemo(() => {
    if (!items.length) return [];
    const repeatCount = Math.max(2, Math.ceil(6 / items.length));
    const list = [];
    for (let r = 0; r < repeatCount; r++) {
      for (let i = 0; i < items.length; i++) {
        list.push({ item: items[i], key: `${items[i].id}-r${r}-${i}` });
      }
    }
    return list;
  }, [items]);

  if (dismissed || !settings || !settings.enabled || halfTrackItems.length === 0) {
    return null;
  }

  const animDuration = MARQUEE_SPEED_DURATIONS[settings.speed] || MARQUEE_SPEED_DURATIONS.normal;
  const theme = MARQUEE_THEME_STYLES[settings.theme] || MARQUEE_THEME_STYLES['dark-gradient'];
  const isPaused = !isVisible || (isHovered && settings.pauseOnHover !== false);

  const renderTrackHalf = (prefix) => (
    <div className="flex items-center gap-8 sm:gap-12 pr-8 sm:pr-12 shrink-0">
      {halfTrackItems.map(({ item, key }) => {
        const href = String(item.link || '').trim();
        const isExternal = /^(https?:|tel:|mailto:)/i.test(href);
        const isHttp = /^https?:/i.test(href);

        return (
          <div key={`${prefix}-${key}`} className="flex items-center gap-2.5 shrink-0 py-0.5">
            {item.badge && (
              <span
                className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold tracking-widest uppercase shadow-sm ${
                  item.badgeColor || 'bg-brandBlue text-white'
                }`}
              >
                {item.badge}
              </span>
            )}

            <span className="font-semibold text-[11.5px] sm:text-xs text-white tracking-wide">
              {item.title}
            </span>

            {href &&
              (isExternal ? (
                <a
                  href={href}
                  target={isHttp ? '_blank' : undefined}
                  rel={isHttp ? 'noopener noreferrer' : undefined}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-headline font-bold uppercase tracking-wider transition-all duration-200 ${theme.link}`}
                >
                  <span>{item.linkText || 'View'}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-90" />
                </a>
              ) : (
                <Link
                  to={href}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-headline font-bold uppercase tracking-wider transition-all duration-200 ${theme.link}`}
                >
                  <span>{item.linkText || 'View'}</span>
                  <ArrowRight className="w-2.5 h-2.5 opacity-90" />
                </Link>
              ))}

            <span className={`${theme.sep} ml-2 select-none`} aria-hidden="true">
              •
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Clinic announcements"
      className={`jerush-marquee-bar relative z-[100] w-full text-xs font-body overflow-hidden transition-colors duration-300 ${theme.bar}`}
    >
      <div className="max-w-full mx-auto flex items-center h-9 sm:h-10 pl-2.5 pr-0 md:px-4 gap-2 sm:gap-3">
        {/* Left Fixed Badge: LIVE UPDATES */}
        {settings.showLiveBadge && (
          <div className="shrink-0 flex items-center pr-2 sm:pr-3 border-r border-white/20 z-20">
            <span
              className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full border font-headline font-black text-[9px] sm:text-[10px] tracking-wider uppercase whitespace-nowrap ${theme.chip}`}
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${theme.dot}`}
                />
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${theme.dot}`} />
              </span>
              <Sparkles className={`w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 hidden sm:inline ${theme.icon}`} />
              <span>{settings.liveBadgeText || 'LIVE UPDATES'}</span>
            </span>
          </div>
        )}

        {/* Center Seamless Infinite Scrolling Marquee */}
        <div
          className="flex-1 min-w-0 overflow-hidden relative flex items-center h-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            className="flex items-center w-max whitespace-nowrap will-change-transform"
            style={{
              animation: `marquee-left ${animDuration} linear infinite`,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {renderTrackHalf('a')}
            {renderTrackHalf('b')}
          </div>
        </div>

        {/* Right Dismiss Button (Desktop/Tablet md+ only; hidden on mobile for wider text track) */}
        <div className="hidden md:flex shrink-0 pl-2 border-l border-white/20 z-20 items-center">
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1 text-white/75 hover:text-white rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            title="Dismiss Announcement Bar"
            aria-label="Dismiss Marquee"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
