import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  treatmentService,
  getCachedHomepageTreatments,
  HOMEPAGE_TREATMENTS_STORAGE_KEY,
  normalizeTreatmentImage
} from '../../services/treatmentService';
import {
  HOMEPAGE_TREATMENT_CATEGORIES,
  resolveHomepageTreatmentFallbackImage
} from '../../data/homepageTreatments';

export default function TreatmentsSection() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('cosmetic');
  const [allCards, setAllCards] = useState(() => getCachedHomepageTreatments());
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const syncHomepageCards = () => {
      treatmentService
        .getHomepageTreatments()
        .then((res) => {
          if (!cancelled && res && Array.isArray(res.items)) {
            setAllCards(res.items);
          }
        })
        .catch(() => {});
    };

    syncHomepageCards();

    const handleUpdated = (e) => {
      if (Array.isArray(e?.detail)) {
        setAllCards(e.detail);
      } else {
        syncHomepageCards();
      }
    };
    const handleStorage = (e) => {
      if (e.key === HOMEPAGE_TREATMENTS_STORAGE_KEY) {
        syncHomepageCards();
      }
    };
    const handleFocus = () => {
      if (!document.hidden) syncHomepageCards();
    };

    window.addEventListener('jerush_home_treatments_updated', handleUpdated);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      cancelled = true;
      window.removeEventListener('jerush_home_treatments_updated', handleUpdated);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, []);

  // Only show visible cards in the currently selected category, sorted by sort_order
  const activeItems = useMemo(() => {
    return allCards
      .filter((item) => item.category === activeTab && item.is_visible !== false)
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
  }, [allCards, activeTab]);

  const isUpdatingScroll = useRef(false);
  const updateScrollButtons = () => {
    if (!isUpdatingScroll.current) {
      isUpdatingScroll.current = true;
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
          setCanScrollLeft(scrollLeft > 10);
          setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
        isUpdatingScroll.current = false;
      });
    }
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollLeft = 0;
      updateScrollButtons();
    }
  }, [activeTab, activeItems.length]);

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const isMobile = window.innerWidth < 640;
      const scrollAmount = isMobile ? container.clientWidth : container.clientWidth * 0.75;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(updateScrollButtons, 350);
    }
  };

  const handleCtaClick = (e, path) => {
    e.preventDefault();
    const target = typeof path === 'string' && path.trim() ? path.trim() : '/treatments';
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageError = (e, item) => {
    const el = e.currentTarget;
    if (el.dataset.fallbackApplied === '1') {
      el.onerror = null;
      return;
    }
    el.dataset.fallbackApplied = '1';
    const fallbackSrc = resolveHomepageTreatmentFallbackImage(item);
    if (el.getAttribute('src') !== fallbackSrc) {
      el.src = fallbackSrc;
    } else {
      el.onerror = null;
      el.src = '/images/medical-services/hydrafacial.png';
    }
  };

  return (
    <section id="jerush-treatments" className="w-full py-9 sm:py-14 lg:py-20 bg-gradient-to-b from-white via-slate-50/80 to-white font-body text-left relative overflow-hidden">
      {/* Background ambient decorative glows with Jerush blue palette */}
      <div
        className="absolute top-1/3 -right-32 w-[450px] h-[450px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(30,151,212,0.08) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-1/4 -left-32 w-[450px] h-[450px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.06) 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-6 sm:mb-9">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brandBlue/5 border border-brandBlue/15 mb-3.5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-brandSky relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky"></span>
            </span>
            <span className="text-[11px] font-bold text-brandBlue uppercase tracking-wider font-headline">
              Centres of Clinical Excellence
            </span>
          </div>

          <h2
            style={{ lineHeight: 1.4 }}
            className="font-headline font-extrabold text-2xl sm:text-3xl lg:text-4xl text-slate-900 leading-[1.4] tracking-tight"
          >
            Advanced{' '}
            <span className="bg-gradient-to-r from-brandBlue via-[#1685C5] to-brandSky bg-clip-text text-transparent">
              Dental &amp; Cosmetic Treatments
            </span>
          </h2>

          <p className="text-secondary text-xs sm:text-sm md:text-[15px] mt-3.5 leading-relaxed max-w-2xl mx-auto font-normal text-slate-600">
            We personalise treatments to give you healthy, glowing skin and a confident, radiant smile. Explore our expert-led cosmetic dermatology, dental aesthetics, hair restoration and laser procedures.
          </p>
        </div>

        {/* Category Tabs: Instant-visibility 2x2 Grid on Mobile, Modern Segmented Pill Dock on Desktop */}
        <div className="flex justify-center mb-6 sm:mb-10 px-1 sm:px-0">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2 p-1.5 sm:p-2 bg-slate-100/90 backdrop-blur-xl rounded-2xl sm:rounded-full border border-slate-200/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)] w-full max-w-[420px] sm:max-w-none sm:w-auto">
            {HOMEPAGE_TREATMENT_CATEGORIES.map((cat) => {
              const isActive = activeTab === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={`group relative flex items-center justify-start sm:justify-center gap-2 sm:gap-2.5 px-3 sm:px-5 py-2.5 sm:py-2.5 rounded-xl sm:rounded-full text-xs sm:text-[13px] font-bold font-headline uppercase tracking-tight sm:tracking-wider transition-all duration-300 select-none cursor-pointer w-full sm:w-auto min-h-[46px] sm:min-h-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-brandBlue via-[#198BC8] to-brandSky text-white shadow-md sm:shadow-lg shadow-brandBlue/25 scale-[1.01]'
                      : 'bg-white/85 sm:bg-transparent text-slate-700 sm:text-slate-600 hover:text-slate-950 hover:bg-white sm:hover:bg-white/80 border border-slate-200/70 sm:border-transparent shadow-sm sm:shadow-none'
                  }`}
                >
                  <span
                    className={`relative flex items-center justify-center w-7 h-7 rounded-full overflow-hidden shrink-0 transition-all duration-300 ${
                      isActive
                        ? 'bg-white/20 ring-1 ring-white/50 shadow-inner'
                        : 'bg-white border border-slate-200/90 shadow-sm group-hover:scale-105'
                    }`}
                  >
                    <img src={cat.gif} alt={cat.label} loading="eager" className="w-full h-full object-cover pointer-events-none" />
                  </span>
                  <span className="leading-tight text-left sm:text-center sm:whitespace-nowrap">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Oval Cards Carousel Slider (live-synced with Admin -> Treatments -> Homepage Showcase) */}
        <div className="relative group/carousel">
          {/* Flanking Left Navigation Arrow */}
          <button
            type="button"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous treatment"
            className={`absolute left-0 sm:-left-3 lg:-left-5 top-[165px] sm:top-[175px] xl:top-[185px] -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center transition-all duration-300 shadow-lg shadow-slate-300/40 ${
              canScrollLeft
                ? 'bg-white/95 backdrop-blur-md border-slate-200 text-slate-700 hover:bg-gradient-to-r hover:from-brandBlue hover:to-brandSky hover:text-white hover:border-transparent hover:shadow-brandSky/25 hover:scale-110 active:scale-95 cursor-pointer'
                : 'bg-white/60 backdrop-blur-sm border-slate-200/50 text-slate-300 shadow-sm cursor-not-allowed opacity-40'
            }`}
          >
            <ChevronLeft className="w-5 h-5 transition-transform duration-200" />
          </button>

          {/* Flanking Right Navigation Arrow */}
          <button
            type="button"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Next treatment"
            className={`absolute right-0 sm:-right-3 lg:-right-5 top-[165px] sm:top-[175px] xl:top-[185px] -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center transition-all duration-300 shadow-lg shadow-slate-300/40 ${
              canScrollRight
                ? 'bg-white/95 backdrop-blur-md border-slate-200 text-slate-700 hover:bg-gradient-to-r hover:from-brandBlue hover:to-brandSky hover:text-white hover:border-transparent hover:shadow-brandSky/25 hover:scale-110 active:scale-95 cursor-pointer'
                : 'bg-white/60 backdrop-blur-sm border-slate-200/50 text-slate-300 shadow-sm cursor-not-allowed opacity-40'
            }`}
          >
            <ChevronRight className="w-5 h-5 transition-transform duration-200" />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              ref={scrollContainerRef}
              onScroll={updateScrollButtons}
              className="flex items-stretch gap-4 sm:gap-4 md:gap-5 xl:gap-5 overflow-x-auto no-scrollbar pb-3 sm:pb-5 pt-2 px-0.5 overscroll-x-contain snap-x snap-mandatory sm:snap-none"
            >
              {activeItems.length > 0 ? (
                activeItems.map((item) => {
                  const imgSrc = normalizeTreatmentImage(item.image) || resolveHomepageTreatmentFallbackImage(item);
                  return (
                    <div
                      key={item.id}
                      onClick={(e) => handleCtaClick(e, item.path)}
                      className="shrink-0 w-full sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2*1.25rem)/3)] lg:w-[calc((100%-4*1rem)/5)] xl:w-[calc((100%-4*1.25rem)/5)] snap-center flex flex-col items-center group cursor-pointer select-none"
                    >
                      {/* Oval Container - vertical capsule with soft sky blue framing */}
                      <div className="relative w-full max-w-[270px] sm:max-w-none aspect-[3.4/5.1] min-h-[310px] sm:min-h-[350px] lg:min-h-[340px] xl:min-h-[370px] rounded-[150px] overflow-hidden bg-gradient-to-b from-[#f8fafc] via-[#f0f7ff] to-[#e0f2fe] border border-sky-200/70 shadow-[0_10px_26px_-8px_rgba(30,151,212,0.12)] group-hover:shadow-[0_20px_38px_-6px_rgba(30,151,212,0.22)] group-hover:border-brandSky/60 group-hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-300 transform-gpu flex items-center justify-center p-2 sm:p-2.5">
                        {/* Clean Treatment Visual */}
                        <div className="relative w-full h-full rounded-[140px] overflow-hidden flex items-center justify-center bg-transparent">
                          <img
                            src={imgSrc}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => handleImageError(e, item)}
                            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>

                        {/* Circular Action Button at the Bottom Center of the Oval */}
                        <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-20">
                          <div className="w-10 h-10 sm:w-11 sm:h-11 xl:w-12 xl:h-12 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white flex items-center justify-center shadow-md shadow-brandSky/35 group-hover:shadow-lg group-hover:shadow-brandSky/55 group-hover:scale-110 transition-all duration-300">
                            <ArrowRight className="w-4 h-4 text-white transition-transform duration-300 group-hover:translate-x-0.5" />
                          </div>
                        </div>
                      </div>

                      {/* Title & Subtitle below the Oval Card */}
                      <div className="mt-4 text-center px-1 w-full">
                        <h3 className="font-headline font-bold text-slate-800 text-[15px] sm:text-[16px] group-hover:text-brandBlue transition-colors duration-200 line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium line-clamp-1 mt-1 leading-snug">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="w-full py-12 text-center text-sm text-slate-400 font-medium">
                  No treatments are currently featured in this category.
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* View All Treatments CTA */}
        <div className="text-center mt-5 sm:mt-8">
          <a
            href="/treatments"
            onClick={(e) => handleCtaClick(e, '/treatments')}
            className="group relative inline-flex items-center justify-center px-8 py-3.5 bg-gradient-to-r from-brandBlue via-[#198BC8] to-brandSky text-white font-bold text-xs sm:text-sm rounded-full overflow-hidden shadow-lg shadow-brandBlue/20 hover:shadow-brandBlue/35 hover:-translate-y-0.5 transition-all duration-300 select-none font-headline uppercase tracking-wider"
          >
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
            <span className="relative z-10 flex items-center gap-2.5">
              <span>View All Treatments</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </a>
        </div>

      </div>
    </section>
  );
}
