import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { doctorService } from '../../services/doctorService';
import DoctorProfileModal from '../common/DoctorProfileModal';
import DoctorCard from '../common/DoctorCard';

export default function DoctorsTeam({ doctors }) {
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [localDoctors, setLocalDoctors] = useState([]);
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const isPausedRef = useRef(false);
  const isInViewRef = useRef(false);

  useEffect(() => {
    if (doctors) {
      setLocalDoctors(doctors);
    } else {
      doctorService.getDoctors().then((data) => {
        setLocalDoctors(data);
      });
    }

    const handleUpdated = (e) => {
      if (e.detail && Array.isArray(e.detail) && e.detail.length > 0) {
        setLocalDoctors(e.detail);
      }
    };
    window.addEventListener('jerush_doctors_updated', handleUpdated);
    return () => window.removeEventListener('jerush_doctors_updated', handleUpdated);
  }, [doctors]);

  const scrollNext = useCallback(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      const card = container.querySelector('.jerush-doctor-card');
      if (card) {
        const style = window.getComputedStyle(container);
        const gap = parseFloat(style.columnGap) || parseFloat(style.gap) || 16;
        const cardWidth = card.offsetWidth + gap;
        const maxScroll = container.scrollWidth - container.clientWidth;

        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          container.scrollBy({ left: cardWidth, behavior: 'smooth' });
        }
      }
    }
  }, []);

  const scrollPrev = useCallback(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      const card = container.querySelector('.jerush-doctor-card');
      if (card) {
        const style = window.getComputedStyle(container);
        const gap = parseFloat(style.columnGap) || parseFloat(style.gap) || 16;
        const cardWidth = card.offsetWidth + gap;
        if (container.scrollLeft <= 10) {
          container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
        } else {
          container.scrollBy({ left: -cardWidth, behavior: 'smooth' });
        }
      }
    }
  }, []);

  // Auto-scroll ONLY when section is visible and tab is active (prevents offscreen layout/scroll churn)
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
      if (isInViewRef.current && !isPausedRef.current && !document.hidden) {
        scrollNext();
      }
    }, 5000);
    return () => {
      if (observer) observer.disconnect();
      clearInterval(timer);
    };
  }, [scrollNext]);

  const handleMouseEnter = () => { isPausedRef.current = true; };
  const handleMouseLeave = () => { isPausedRef.current = false; };

  return (
    <section ref={sectionRef} id="jerush-doctors" className="w-full pt-9 pb-4 sm:pt-14 sm:pb-9 lg:pt-20 lg:pb-14 bg-white font-body relative overflow-hidden text-left">

      {/* Decorative gradients (zero-blur radial gradient) */}
      <div
        className="absolute -top-20 -left-20 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.08) 0%, transparent 70%)' }}
      />

      <div className="max-w-[1440px] xl:max-w-[1600px] 2xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -85px 0px' }}
          transition={{ duration: 1.1, ease: [0.25, 0.88, 0.32, 1] }}
          className="max-w-3xl mx-auto text-center mb-5 sm:mb-8"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brandBlue/5 border border-brandBlue/15 mb-4 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-brandSky relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky"></span>
            </span>
            <span className="text-[11px] font-bold text-brandBlue uppercase tracking-wider font-headline">
              Our Specialists
            </span>
          </div>
          <h2
            style={{ lineHeight: 1.4 }}
            className="font-headline font-extrabold text-3xl sm:text-4xl lg:text-[46px] xl:text-[50px] text-slate-900 leading-[1.4] tracking-tight"
          >
            Meet Our{' '}
            <span className="bg-gradient-to-r from-brandBlue via-[#1479BD] to-brandSky bg-clip-text text-transparent">
              Specialized Medical Team
            </span>
          </h2>
          <p className="text-secondary text-sm sm:text-base lg:text-[17px] mt-3.5 leading-relaxed font-medium max-w-2xl mx-auto">
            Consult with our certified surgeons, orthodontists and aesthetic dermatologists for personalized diagnostics.
          </p>
        </motion.div>

        {/* Carousel Control Bar — at the top of the card on the right side */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -75px 0px' }}
          transition={{ duration: 1.25, delay: 0.28, ease: [0.25, 0.88, 0.32, 1] }}
        >
        <div className="flex justify-end items-center gap-3 mb-3 sm:mb-5">
          <button
            onClick={scrollPrev}
            className="w-11 h-11 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:border-brandBlue hover:text-brandBlue hover:bg-slate-50 shadow-sm transition-all duration-300 active:scale-95 cursor-pointer"
            aria-label="Previous specialist"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={scrollNext}
            className="w-11 h-11 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:border-brandBlue hover:text-brandBlue hover:bg-slate-50 shadow-sm transition-all duration-300 active:scale-95 cursor-pointer"
            aria-label="Next specialist"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Doctors Carousel — exactly one card visible on mobile, 2 on tablet, 4 on desktop */}
        <div
          ref={containerRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleMouseEnter}
          onTouchEnd={handleMouseLeave}
          className="flex gap-4 sm:gap-6 lg:gap-7 xl:gap-8 overflow-x-auto pt-1 pb-4 sm:pt-2 sm:pb-5 px-0 sm:px-1 scroll-smooth snap-x snap-mandatory scrollbar-hide"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {localDoctors.map((doc) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              size="lg"
              onClick={() => setSelectedDoctor(doc)}
              className="shrink-0 w-full min-w-full sm:min-w-0 sm:w-[300px] md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-84px)/4)] xl:w-[calc((100%-96px)/4)] snap-start"
            />
          ))}
        </div>
        </motion.div>
      </div>

      {/* Doctor Profile Modal */}
      {selectedDoctor && (
        <DoctorProfileModal
          doctor={selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
        />
      )}
    </section>
  );
}
