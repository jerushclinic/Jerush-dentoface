import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react';
import { upcomingEvents as defaultEvents } from '../../data/upcomingEvents';
import { galleryService, normalizeImageUrl, toEventSlug, resolveEventFallbackCover } from '../../services/galleryService';

// Match each curated editorial book chapter to its corresponding live Admin event album
const matchesChapterByTitle = (chapterId, adminTitle = '') => {
  const t = adminTitle.toLowerCase();
  if (chapterId.includes('onam')) {
    return /\bonam\b/.test(t);
  }
  if (chapterId.includes('anniversary')) {
    return /\b(crescita|anniversary)\b/.test(t);
  }
  if (chapterId.includes('jerushaligne')) {
    return /\b(jerushaligne|aligner|technology\s+units?)\b/.test(t) || (t.includes('opening') && !t.includes('camp'));
  }
  if (chapterId.includes('bladbin')) {
    return /\b(bladbin|birthday|chairman)\b/.test(t);
  }
  return false;
};

const getLiveEventBanner = (adm) => {
  if (!adm) return '';
  const directCover = normalizeImageUrl(adm.cover_image || adm.banner_image || adm.image || '');
  if (directCover) return directCover;
  if (Array.isArray(adm.photos) && adm.photos.length > 0) {
    return normalizeImageUrl(adm.photos[0]?.image_url || adm.photos[0] || '');
  }
  return '';
};

const deriveShortTabLabel = (title = '') => {
  const clean = title.trim();
  if (!clean) return 'Hospital Event';
  if (clean.length <= 20) return clean;
  const words = clean.split(/\s+/);
  let out = '';
  for (const w of words) {
    if ((out ? `${out} ${w}` : w).length > 20) break;
    out = out ? `${out} ${w}` : w;
  }
  return out || clean.slice(0, 20);
};

export default function UpcomingEventsSection() {
  const navigate = useNavigate();
  const [eventsList, setEventsList] = useState(defaultEvents);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const sectionRef = useRef(null);
  const isPausedRef = useRef(false);
  const isInViewRef = useRef(false);

  // Synchronize live banner/cover images, dates, and slug links from Admin Gallery/Events
  useEffect(() => {
    let cancelled = false;

    const syncLiveEvents = () => {
      galleryService
        .getEvents()
        .then((adminEvents) => {
          if (cancelled || !Array.isArray(adminEvents) || adminEvents.length === 0) return;

          const published = adminEvents.filter(
            (ev) => String(ev.status || 'published').toLowerCase() !== 'draft'
          );
          if (published.length === 0) return;

          const usedAdminIds = new Set();

          // Pass 1: Match by semantic title keywords (prevents duplicate-ID collisions)
          const matchedByChapter = defaultEvents.map((evt) => {
            const match = published.find(
              (adm) => !usedAdminIds.has(String(adm.id)) && matchesChapterByTitle(evt.id, adm.title || '')
            );
            if (match) usedAdminIds.add(String(match.id));
            return match || null;
          });

          // Pass 2: Fallback match by galleryEventId; omit any default chapter deleted or set to draft in Admin
          const resolvedChapters = defaultEvents
            .map((evt, idx) => {
              let match = matchedByChapter[idx];
              if (!match && evt.galleryEventId != null) {
                match = published.find(
                  (adm) =>
                    !usedAdminIds.has(String(adm.id)) &&
                    String(adm.id) === String(evt.galleryEventId)
                ) || null;
                if (match) usedAdminIds.add(String(match.id));
              }
              if (!match) return null;

              const liveBanner = getLiveEventBanner(match);
              return {
                ...evt,
                coverImage: liveBanner || evt.coverImage,
                fallbackImage: evt.coverImage,
                date: match.event_date || evt.date,
                galleryEventId: match.id || evt.galleryEventId,
                galleryEventSlug: toEventSlug(match)
              };
            })
            .filter(Boolean);

          // Append any brand-new published Admin events that have a banner image uploaded
          const extraAdminChapters = published
            .filter((adm) => !usedAdminIds.has(String(adm.id)) && Boolean(getLiveEventBanner(adm)))
            .map((adm) => {
              const titleLower = (adm.title || '').toLowerCase();
              let category = 'Hospital Celebration';
              if (/\b(camp|screening|outreach|community)\b/.test(titleLower)) category = 'Community Outreach';
              else if (/\b(christmas|diwali|pongal|festival|estrella)\b/.test(titleLower)) category = 'Cultural Heritage';
              else if (/\b(launch|inaugur|opening|unit|tech)\b/.test(titleLower)) category = 'Clinical Innovation';

              return {
                id: `admin-event-${adm.id}`,
                tabLabel: deriveShortTabLabel(adm.title),
                title: adm.title || 'Jerush Celebration',
                tagline: 'Captured moments from our Jerush family',
                category,
                date: adm.event_date || '',
                location: 'Jerush Dentofacial & Cosmetic Laser Centre',
                coverImage: getLiveEventBanner(adm),
                fallbackImage: resolveEventFallbackCover(adm),
                galleryEventId: adm.id,
                galleryEventSlug: toEventSlug(adm),
                description:
                  adm.description ||
                  'Explore curated moments, milestones, and celebration photographs from this official Jerush event album.'
              };
            });

          const nextList = [...resolvedChapters, ...extraAdminChapters];
          if (nextList.length > 0) {
            setEventsList(nextList);
            setActiveIndex((prev) => (prev >= nextList.length ? 0 : prev));
          }
        })
        .catch(() => {});
    };

    syncLiveEvents();

    const handleVisibilityOrFocus = () => {
      if (!document.hidden) syncLiveEvents();
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  const currentEvent = useMemo(
    () => eventsList[activeIndex] || eventsList[0] || defaultEvents[0],
    [activeIndex, eventsList]
  );

  // Auto-advance chapters only when visible, unhovered, and tab active
  useEffect(() => {
    const el = sectionRef.current;
    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isInViewRef.current = Boolean(entry?.isIntersecting);
            },
            { rootMargin: '150px 0px' }
          )
        : null;
    if (observer && el) observer.observe(el);

    const timer = setInterval(() => {
      if (isInViewRef.current && !isPausedRef.current && !document.hidden && eventsList.length > 1) {
        setDirection(1);
        setActiveIndex((prev) => (prev + 1) % eventsList.length);
      }
    }, 7000);

    return () => {
      if (observer) observer.disconnect();
      clearInterval(timer);
    };
  }, [eventsList.length]);

  const handleNextSlide = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % eventsList.length);
  };

  const handlePrevSlide = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + eventsList.length) % eventsList.length);
  };

  const handleTabClick = (idx) => {
    if (idx === activeIndex) return;
    setDirection(idx > activeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  const handleGoToGalleryAlbum = (eventObj) => {
    if (eventObj?.galleryEventSlug) {
      navigate(`/events/${eventObj.galleryEventSlug}`);
    } else if (eventObj?.galleryEventId) {
      navigate(`/events?eventId=${eventObj.galleryEventId}`);
    } else {
      navigate('/events');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="jerush-upcoming-events-banner"
      className="w-full pt-9 pb-7 sm:pt-14 sm:pb-12 lg:py-16 bg-gradient-to-b from-white via-slate-50/70 to-white overflow-hidden text-left relative font-body"
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        isPausedRef.current = false;
      }}
    >
      {/* Subtle Ambient Radial Glows (Zero-Blur GPU Pipeline) */}
      <div
        className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(30,151,212,0.08) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-32 -left-32 w-[480px] h-[480px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.08) 0%, transparent 70%)' }}
      />

      <div className="max-w-[1480px] xl:max-w-[1640px] 2xl:max-w-[1780px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 relative z-10">
        {/* Top Header Row — Single-Line Heading + Segmented Tab Switcher */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mb-5 sm:mb-8 lg:mb-10">
          <div className="text-left shrink-0">
            <span className="text-[11px] xl:text-xs font-headline font-bold uppercase tracking-wider text-brandBlue block mb-2">
              Jerush Celebrations &amp; Milestones
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="font-headline font-extrabold text-2xl sm:text-3xl lg:text-[28px] xl:text-[29px] 2xl:text-[36px] text-slate-900 leading-[1.4] tracking-tight xl:whitespace-nowrap"
            >
              Events &amp; Celebrations at{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Jerush Dentofacial
              </span>
            </h2>
          </div>

          {/* Right: Segmented Tab Switcher & Arrow Controls */}
          <div className="flex items-center gap-2.5 w-full xl:w-auto min-w-0">
            <div className="flex items-center gap-1 bg-slate-100/95 p-1 rounded-2xl border border-slate-200/80 shadow-inner overflow-x-auto scrollbar-none w-full sm:w-auto max-w-full">
              {eventsList.map((item, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabClick(idx)}
                    className={`px-3 py-2 xl:px-3.5 xl:py-2 rounded-xl text-xs font-headline font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-brandBlue shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handlePrevSlide}
                className="w-10 h-10 xl:w-11 xl:h-11 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:text-brandBlue hover:border-brandSky/60 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                title="Previous Page"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                className="w-10 h-10 xl:w-11 xl:h-11 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:text-brandBlue hover:border-brandSky/60 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                title="Next Page"
                aria-label="Next Page"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            AUTHENTIC 3D HARDCOVER OPEN-BOOK CHRONICLE (WITH STACKED PAGE EDGES)
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="relative pt-1 pb-2 sm:pt-2 sm:pb-4 group">
          {/* Realistic Ambient Cast Shadow Beneath Open Book */}
          <div
            className="hidden sm:block absolute -bottom-1 inset-x-10 h-10 rounded-[100%] pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at center, rgba(15,23,42,0.22) 0%, transparent 72%)' }}
          />

          {/* HARDCOVER LEATHER/NAVY OUTER BINDING WITH FINE GOLD TRIM */}
          <div className="relative rounded-[24px] sm:rounded-[32px] lg:rounded-[34px] bg-gradient-to-br from-[#0A1E42] via-[#1B4284] to-[#0B224B] p-2.5 sm:p-4 lg:p-5 shadow-[0_28px_65px_-12px_rgba(11,34,75,0.45)] border border-[#2d5bb0]/45">
            {/* Subtle Gold Stitched Embossed Cover Border */}
            <div className="hidden sm:block absolute inset-2 sm:inset-2.5 rounded-[22px] sm:rounded-[26px] border border-amber-300/20 pointer-events-none" />

            {/* Lower Spine Binding Cap Accent */}
            <div className="hidden lg:block absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-4 bg-gradient-to-t from-[#07152F] to-[#133267] rounded-t-xl border-t border-x border-amber-300/20 pointer-events-none z-10" />

            {/* LAYER 1: BOTTOM/OUTER STACKED PAGES (creates thick book leaf block edge) */}
            <div className="relative rounded-[16px] sm:rounded-[22px] bg-[#DDD7C8] px-[3px] pb-[4px] sm:px-[5px] sm:pb-[6px] shadow-[0_2px_6px_rgba(0,0,0,0.25)] border-b border-x border-amber-900/15">
              {/* LAYER 2: MIDDLE PAGE LEAF EDGE */}
              <div className="relative rounded-[14px] sm:rounded-[20px] bg-[#EAE5D8] px-[3px] pb-[4px] sm:px-[5px] sm:pb-[6px] border-b border-x border-amber-900/10">
                {/* LAYER 3: INNER PAGE LEAF EDGE */}
                <div className="relative rounded-[12px] sm:rounded-[18px] bg-[#F4F0E6] px-[2px] pb-[3px] sm:px-[4px] sm:pb-[5px] border-b border-x border-amber-900/10">
                  {/* SILK BOOKMARK RIBBON DRAPING FROM TOP CENTER SPINE */}
                  <div className="hidden lg:flex flex-col items-center absolute -top-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
                    <div
                      className="w-6 h-20 shadow-[0_6px_14px_rgba(0,0,0,0.28)] relative"
                      style={{
                        background: 'linear-gradient(180deg, #E2B449 0%, #C6922B 65%, #9B6C18 100%)',
                        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)'
                      }}
                    >
                      <div className="absolute inset-y-0 left-1 w-[1px] bg-amber-100/45" />
                      <div className="absolute inset-y-0 right-1 w-[1px] bg-amber-950/20" />
                    </div>
                  </div>

                  {/* ACTIVE TWO-PAGE OPEN BOOK SPREAD */}
                  <div
                    className="relative rounded-[10px] sm:rounded-[16px] overflow-hidden flex flex-col lg:flex-row items-stretch bg-[#FDFBF6] border border-stone-200/90"
                    style={{
                      boxShadow: 'inset 0 0 28px rgba(120, 104, 76, 0.08)'
                    }}
                  >
                    {/* CURVED CENTER BOOK GUTTER VALLEY (creates realistic two-page crease depth) */}
                    <div
                      className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-20 pointer-events-none z-30"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.06) 36%, rgba(15,23,42,0.16) 49%, rgba(255,255,255,0.65) 50%, rgba(15,23,42,0.14) 51%, rgba(15,23,42,0.05) 64%, rgba(15,23,42,0) 100%)'
                      }}
                    />

                    {/* LEFT OPEN PAGE: IVORY PARCHMENT EDITORIAL STORY */}
                    <div
                      className="w-full lg:w-[50%] shrink-0 relative z-10 p-6 sm:p-8 lg:p-11 xl:p-14 flex flex-col justify-between min-h-[420px] lg:min-h-[520px] xl:min-h-[560px]"
                      style={{
                        background:
                          'linear-gradient(90deg, #FBF9F2 0%, #FDFCF8 82%, #F3EFE3 100%)'
                      }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentEvent.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.28, ease: 'easeOut' }}
                          className="w-full flex-1 flex flex-col justify-between space-y-5 text-left lg:pr-4"
                        >
                          {/* Top Book Page Header Rule (Zero Pills) */}
                          <div className="space-y-6">
                            <div className="flex items-center justify-between border-b border-amber-900/10 pb-3 text-[11px] font-headline font-bold uppercase tracking-[0.18em]">
                              <span className="text-brandBlue">{currentEvent.category}</span>
                              <span className="text-stone-400">
                                Chapter {String(activeIndex + 1).padStart(2, '0')} / {String(eventsList.length).padStart(2, '0')}
                              </span>
                            </div>

                            {/* Bold Main Headline + Brand Headline Subtext */}
                            <div className="space-y-1.5 pt-1">
                              <h3
                                style={{ lineHeight: 1.35 }}
                                className={`font-headline font-extrabold text-2xl sm:text-3xl lg:text-[30px] xl:text-[34px] 2xl:text-[40px] leading-[1.35] tracking-tight text-slate-900 ${
                                  (currentEvent.title || '').length <= 28 ? 'xl:whitespace-nowrap' : ''
                                }`}
                              >
                                <span className="bg-gradient-to-r from-slate-950 via-brandBlue to-[#1E97D4] bg-clip-text text-transparent">
                                  {currentEvent.title}
                                </span>
                              </h3>
                              <p className="font-headline font-bold text-sm sm:text-base xl:text-[17px] text-brandBlue/90 leading-snug tracking-wide">
                                {currentEvent.tagline}
                              </p>
                            </div>

                            {/* Decorative Thin Book Rule */}
                            <div className="flex items-center gap-3">
                              <span className="h-[1px] w-14 bg-gradient-to-r from-brandBlue to-brandSky" />
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500/70" />
                              <span className="h-[1px] flex-1 bg-amber-900/10" />
                            </div>

                            {/* Narrative Copy */}
                            <p className="text-slate-700 text-sm sm:text-[15px] xl:text-base leading-relaxed font-normal">
                              {currentEvent.description}
                            </p>
                          </div>

                          {/* Lower Page Metadata & Gallery Actions */}
                          <div className="space-y-5 pt-4 border-t border-amber-900/10">
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs xl:text-sm text-slate-600 font-medium">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-brandBlue shrink-0" />
                                <span className="font-bold text-slate-900">{currentEvent.date}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-brandSky shrink-0" />
                                <span>{currentEvent.location}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleGoToGalleryAlbum(currentEvent)}
                                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 xl:px-7 xl:py-3.5 bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs sm:text-sm rounded-full shadow-md shadow-brandBlue/20 hover:shadow-lg hover:-translate-y-0.5 transition-[transform,box-shadow] duration-300 cursor-pointer group/btn border-none"
                                >
                                  <ImageIcon className="w-4 h-4" />
                                  <span>Explore Event Album</span>
                                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                </button>

                                <Link
                                  to="/events"
                                  className="inline-flex items-center justify-center gap-2 px-5 py-3 xl:px-6 xl:py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-headline font-bold text-xs sm:text-sm rounded-full border border-stone-200 transition-colors cursor-pointer shadow-xs"
                                >
                                  <span>All Galleries</span>
                                </Link>
                              </div>

                              {/* Classic Printed Folio Number */}
                              <span className="hidden sm:inline-block font-headline text-[11px] font-bold tracking-[0.22em] text-stone-400">
                                — {String(activeIndex + 1).padStart(2, '0')} —
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* RIGHT OPEN PAGE: ARCHIVAL PHOTO PLATE MOUNTED ON CURVED PAPER */}
                    <div
                      className="w-full lg:w-[50%] shrink-0 relative z-10 p-5 sm:p-7 lg:p-9 xl:p-11 flex flex-col justify-between border-t lg:border-t-0 border-amber-900/10"
                      style={{
                        perspective: 1400,
                        background:
                          'linear-gradient(270deg, #FBF9F2 0%, #FDFCF8 82%, #F1ECE0 100%)'
                      }}
                    >
                      <div className="w-full flex-1 flex items-center justify-center lg:pl-4">
                        <AnimatePresence mode="wait" custom={direction}>
                          <motion.div
                            key={currentEvent.id}
                            custom={direction}
                            initial={(dir) => ({
                              rotateY: dir > 0 ? 68 : -68,
                              opacity: 0.35,
                              transformOrigin: 'left center'
                            })}
                            animate={{
                              rotateY: 0,
                              opacity: 1,
                              transformOrigin: 'left center'
                            }}
                            exit={(dir) => ({
                              rotateY: dir > 0 ? -68 : 68,
                              opacity: 0.35,
                              transformOrigin: 'left center'
                            })}
                            transition={{
                              duration: 0.55,
                              ease: [0.22, 1, 0.36, 1]
                            }}
                            className="w-full h-[290px] sm:h-[360px] lg:h-[430px] xl:h-[470px] bg-white p-2 sm:p-2.5 rounded-2xl shadow-[0_14px_34px_rgba(15,23,42,0.16)] border border-stone-200/90 relative"
                            style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                          >
                            <div className="w-full h-full relative overflow-hidden rounded-xl bg-slate-900">
                              <img
                                key={`${currentEvent.id}-${currentEvent.coverImage}`}
                                src={currentEvent.coverImage}
                                alt={currentEvent.title}
                                loading="eager"
                                decoding="async"
                                onError={(e) => {
                                  if (currentEvent.fallbackImage && e.currentTarget.dataset.fallbackApplied !== '1') {
                                    e.currentTarget.dataset.fallbackApplied = '1';
                                    e.currentTarget.src = currentEvent.fallbackImage;
                                  }
                                }}
                                className="w-full h-full object-cover object-center"
                              />
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {/* Subtle Right-Page Book Folio Footer */}
                      <div className="hidden lg:flex items-center justify-between pt-3 lg:pl-4 text-[10px] font-headline font-semibold uppercase tracking-[0.2em] text-stone-400">
                        <span>Archival Plate</span>
                        <span>Jerush Chronicles</span>
                      </div>

                      {/* Page Turn Corner Controls */}
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        className="hidden sm:flex absolute left-6 lg:left-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/75 hover:bg-brandBlue text-white shadow-xl border border-white/20 items-center justify-center transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer z-30"
                        title="Turn to previous book page"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        className="hidden sm:flex absolute right-6 lg:right-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/75 hover:bg-brandBlue text-white shadow-xl border border-white/20 items-center justify-center transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer z-30"
                        title="Turn to next book page"
                        aria-label="Next page"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
