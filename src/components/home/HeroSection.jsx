import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function HeroSection() {
  const navigate = useNavigate();
  const [isSticky, setIsSticky] = useState(false);
  const isStickyRef = useRef(false);
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const nextSticky = window.scrollY > 400;
        if (nextSticky !== isStickyRef.current) {
          isStickyRef.current = nextSticky;
          setIsSticky(nextSticky);
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pause hero background video decoder when scrolled offscreen or tab hidden to save GPU/battery
  useEffect(() => {
    const heroEl = sectionRef.current;
    const vidEl = videoRef.current;
    if (!heroEl || !vidEl) return;

    // Ensure DOM muted/playsInline attributes exist before play() across all browsers (React muted quirk fix)
    vidEl.muted = true;
    vidEl.defaultMuted = true;
    vidEl.setAttribute('muted', '');
    vidEl.setAttribute('playsinline', '');
    vidEl.setAttribute('webkit-playsinline', '');

    let isIntersectingHero = true;

    const syncPlayback = () => {
      if (isIntersectingHero && !document.hidden) {
        vidEl.muted = true;
        const playPromise = vidEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } else {
        vidEl.pause();
      }
    };

    syncPlayback();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isIntersectingHero = entry ? entry.isIntersecting : true;
              syncPlayback();
            },
            { threshold: 0.02 }
          )
        : null;

    if (observer) observer.observe(heroEl);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, []);

  const handleActionClick = (target, e) => {
    const element = document.getElementById(target);
    if (element) {
      e.preventDefault();
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="jerush-hero"
      className="w-full relative overflow-hidden font-body bg-slate-950 text-left"
    >
      {/* HTML5 Background Video + Instant WebP Poster Fallback */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none" style={{ transform: 'translate3d(0, 0, 0)' }}>
        <img
          src="/videos/jerush-hero-poster.webp"
          alt="Jerush Dentofacial & Cosmetic Laser Centre Reception"
          className="absolute inset-0 w-full h-full object-cover object-center"
          fetchPriority="high"
        />
        {!videoError && (
          <video
            ref={videoRef}
            poster="/videos/jerush-hero-poster.webp"
            className={`absolute top-1/2 left-1/2 min-w-full min-h-full -translate-x-1/2 -translate-y-1/2 object-cover transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => {
              setVideoReady(true);
              if (videoRef.current && videoRef.current.paused && !document.hidden) {
                videoRef.current.muted = true;
                videoRef.current.play().catch(() => {});
              }
            }}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoError(true)}
            style={{ transform: 'translate3d(-50%, -50%, 0)', backfaceVisibility: 'hidden' }}
          >
            <source src="/videos/jerush-hero-video.mp4" type="video/mp4" />
          </video>
        )}
        {/* Focused top gradient strictly behind transparent navbar for crisp white link visibility */}
        <div
          className="absolute inset-x-0 top-0 h-28 sm:h-32 xl:h-36 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(2, 6, 23, 0.62) 0%, rgba(2, 6, 23, 0.30) 54%, rgba(2, 6, 23, 0) 100%)'
          }}
        />
        {/* Light bottom-only edge vignette behind the floating quick-actions capsule */}
        <div
          className="absolute inset-x-0 bottom-0 h-24 sm:h-28 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(2, 6, 23, 0.34) 0%, rgba(2, 6, 23, 0.12) 52%, rgba(2, 6, 23, 0) 100%)'
          }}
        />
      </div>

      {/* Enclosed Capsule Quick Actions Bar (Desktop Only) */}
      <div
        className={`hidden lg:block z-[999] transition-transform duration-300 ease-out px-4 sm:px-6 ${isSticky
            ? 'fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-5xl'
            : 'absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-5xl'
          }`}
      >
        <div className={`grid grid-cols-4 divide-x divide-slate-800/80 overflow-hidden transition-[border-color,box-shadow,background-color] duration-300 ${isSticky
            ? 'bg-slate-950/[0.96] border-t border-x border-b-0 border-brandSky/40 rounded-t-2xl ring-1 ring-white/10 hover:border-brandSky/60 shadow-[0_-4px_12px_rgba(15,23,42,0.16)]'
            : 'bg-slate-950/[0.92] border border-b-0 border-brandSky/30 rounded-t-2xl hover:border-brandSky/50'
          }`}>
          {/* Action 1: Book Appointment */}
          <Link
            to="/contact"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`flex items-center justify-between hover:bg-white/[0.06] transition-all duration-300 group ${isSticky ? 'px-4 py-3 lg:px-5 lg:py-3.5' : 'px-5 py-3.5 lg:px-6 lg:py-4.5'
              }`}
          >
            <div className="flex flex-col text-left">
              <span className={`font-headline font-bold text-white group-hover:text-brandSky transition-colors whitespace-nowrap ${isSticky ? 'text-xs lg:text-[13.5px]' : 'text-sm lg:text-[15px]'
                }`}>
                Book Appointment
              </span>
              <span className={`text-slate-400 group-hover:text-slate-300 mt-0.5 transition-colors whitespace-nowrap ${isSticky ? 'text-[10.5px] lg:text-[11.5px]' : 'text-xs'
                }`}>
                Schedule online
              </span>
            </div>
            <div className={`rounded-full bg-brandSky/15 text-brandSky flex items-center justify-center shrink-0 group-hover:bg-brandSky group-hover:text-white group-hover:shadow-[0_0_12px_rgba(30,151,212,0.5)] transition-all duration-300 transform group-hover:translate-x-0.5 ml-2.5 ${isSticky ? 'w-6 h-6' : 'w-7 h-7'
              }`}>
              <svg className={isSticky ? 'w-3 h-3' : 'w-3.5 h-3.5'} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>

          {/* Action 2: Find Clinics */}
          <Link
            to="/contact"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`flex items-center justify-between hover:bg-white/[0.06] transition-all duration-300 group ${isSticky ? 'px-4 py-3 lg:px-5 lg:py-3.5' : 'px-5 py-3.5 lg:px-6 lg:py-4.5'
              }`}
          >
            <div className="flex flex-col text-left">
              <span className={`font-headline font-bold text-white group-hover:text-brandSky transition-colors whitespace-nowrap ${isSticky ? 'text-xs lg:text-[13.5px]' : 'text-sm lg:text-[15px]'
                }`}>
                Find Clinics
              </span>
              <span className={`text-slate-400 group-hover:text-slate-300 mt-0.5 transition-colors whitespace-nowrap ${isSticky ? 'text-[10.5px] lg:text-[11.5px]' : 'text-xs'
                }`}>
                Locate centre
              </span>
            </div>
            <div className={`rounded-full bg-brandSky/15 text-brandSky flex items-center justify-center shrink-0 group-hover:bg-brandSky group-hover:text-white group-hover:shadow-[0_0_12px_rgba(30,151,212,0.5)] transition-all duration-300 transform group-hover:translate-x-0.5 ml-2.5 ${isSticky ? 'w-6 h-6' : 'w-7 h-7'
              }`}>
              <svg className={isSticky ? 'w-3 h-3' : 'w-3.5 h-3.5'} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>

          {/* Action 3: Explore Treatments */}
          <Link
            to="/treatments"
            onClick={(e) => handleActionClick('jerush-treatments', e)}
            className={`flex items-center justify-between hover:bg-white/[0.06] transition-all duration-300 group ${isSticky ? 'px-4 py-3 lg:px-5 lg:py-3.5' : 'px-5 py-3.5 lg:px-6 lg:py-4.5'
              }`}
          >
            <div className="flex flex-col text-left">
              <span className={`font-headline font-bold text-white group-hover:text-brandSky transition-colors whitespace-nowrap ${isSticky ? 'text-xs lg:text-[13.5px]' : 'text-sm lg:text-[15px]'
                }`}>
                Treatments
              </span>
              <span className={`text-slate-400 group-hover:text-slate-300 mt-0.5 transition-colors whitespace-nowrap ${isSticky ? 'text-[10.5px] lg:text-[11.5px]' : 'text-xs'
                }`}>
                View medical wings
              </span>
            </div>
            <div className={`rounded-full bg-brandSky/15 text-brandSky flex items-center justify-center shrink-0 group-hover:bg-brandSky group-hover:text-white group-hover:shadow-[0_0_12px_rgba(30,151,212,0.5)] transition-all duration-300 transform group-hover:translate-x-0.5 ml-2.5 ${isSticky ? 'w-6 h-6' : 'w-7 h-7'
              }`}>
              <svg className={isSticky ? 'w-3 h-3' : 'w-3.5 h-3.5'} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>

          {/* Action 4: Smile Stories */}
          <Link
            to="/reviews"
            onClick={(e) => handleActionClick('testimonials', e)}
            className={`flex items-center justify-between hover:bg-white/[0.06] transition-all duration-300 group ${isSticky ? 'px-4 py-3 lg:px-5 lg:py-3.5' : 'px-5 py-3.5 lg:px-6 lg:py-4.5'
              }`}
          >
            <div className="flex flex-col text-left">
              <span className={`font-headline font-bold text-white group-hover:text-brandSky transition-colors whitespace-nowrap ${isSticky ? 'text-xs lg:text-[13.5px]' : 'text-sm lg:text-[15px]'
                }`}>
                Smile Stories
              </span>
              <span className={`text-slate-400 group-hover:text-slate-300 mt-0.5 transition-colors whitespace-nowrap ${isSticky ? 'text-[10.5px] lg:text-[11.5px]' : 'text-xs'
                }`}>
                Patient reviews
              </span>
            </div>
            <div className={`rounded-full bg-brandSky/15 text-brandSky flex items-center justify-center shrink-0 group-hover:bg-brandSky group-hover:text-white group-hover:shadow-[0_0_12px_rgba(30,151,212,0.5)] transition-all duration-300 transform group-hover:translate-x-0.5 ml-2.5 ${isSticky ? 'w-6 h-6' : 'w-7 h-7'
              }`}>
              <svg className={isSticky ? 'w-3 h-3' : 'w-3.5 h-3.5'} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
