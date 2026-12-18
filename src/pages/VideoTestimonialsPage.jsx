import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, PlayCircle, Users, X, Star, Sparkles, Smile, Activity, ShieldCheck,
  Search, Filter, CheckCircle2, Clock, MapPin, Calendar,
  Phone, ArrowRight, Share2, Youtube, Instagram, Eye,
  ChevronLeft, ChevronRight, Pause
} from 'lucide-react';
import { reviewService } from '../services/reviewService';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';

// Enhanced Video Testimonials Dataset
const STATIC_VIDEOS = [
  {
    id: 'static-1',
    type: 'video',
    category: 'dental',
    name: 'Ms. Lajona',
    location: 'Thuckalay',
    rating: 5,
    treatment: 'Clear Aligners (Jerushaligne)',
    procedure: 'Invisible Orthodontic Teeth Alignment',
    video_thumbnail: '/images/testimonials/lajona-clear-aligner-jerushaligne.webp',
    text: 'Braces vs Jerushaligne clear aligners experience. Lajona shares why she chose invisible aligners and her comfortable smile journey without pain or food restrictions.',
    video_url: 'https://www.youtube.com/watch?v=wDrLjQpwOf0',
    duration: '2:15 min',
    featured: true,
    views: '12.4K'
  },
  {
    id: 'static-2',
    type: 'video',
    category: 'hair',
    name: 'Mr. Arul',
    location: 'Kanyakumari',
    rating: 5,
    treatment: 'Micro-FUE Hair Transplant',
    procedure: '3,200 Grafts Hairline & Crown Density',
    video_thumbnail: '/images/testimonials/arul-hair-transplant.webp',
    text: 'Watch Arul share his hair transplant recovery journey and the stunning natural density results he achieved at Jerush with zero linear scarring.',
    video_url: 'https://www.youtube.com/watch?v=2Bo8CwRZ5XE',
    duration: '3:40 min',
    featured: true,
    views: '18.9K'
  },
  {
    id: 'static-3',
    type: 'video',
    category: 'skin',
    name: 'Mr. Austin',
    location: 'Thuckalay',
    rating: 5,
    treatment: 'Fractional CO2 Laser',
    procedure: 'Deep Acne Scar Resurfacing & Smoothing',
    video_thumbnail: '/images/testimonials/austin-skin-treatment.webp',
    text: 'Austin shares his 10/10 skin transformation review after advanced Fractional CO2 laser dermatology treatments for deep pitted scars.',
    video_url: 'https://www.youtube.com/watch?v=TTWuVlz3H8Y',
    duration: '1:55 min',
    featured: true,
    views: '9.8K'
  },
  {
    id: 'static-4',
    type: 'video',
    category: 'dental',
    name: 'Brylin Shijo',
    location: 'Thuckalay',
    rating: 5,
    treatment: 'Dental Crowns & Bridges',
    procedure: 'CAD/CAM Monolithic Zirconia Crown',
    video_thumbnail: '/images/testimonials/brylin-shijo-tooth-crown.webp',
    text: 'Brylin Shijo reviews the dental crown procedure and the expert care provided by our prosthodontics team with perfect color matching.',
    video_url: 'https://www.youtube.com/watch?v=21FlI7IDQdk',
    duration: '2:30 min',
    featured: true,
    views: '8.1K'
  },
  {
    id: 'static-5',
    type: 'video',
    category: 'hair',
    name: 'Hair Care Patient',
    location: 'Kanyakumari',
    rating: 5,
    treatment: 'Anti-Dandruff & Scalp Laser',
    procedure: 'Clinical Scalp Detox & Laser Phototherapy',
    video_thumbnail: '/images/testimonials/dandruff-treatment-patients.webp',
    text: 'The truth about stubborn hair fall and dandruff laser treatment. Watch this patient share her honest, transformative clinic experience.',
    video_url: 'https://www.youtube.com/watch?v=jAMgP_XeDWk',
    duration: '2:10 min',
    featured: false,
    views: '14.2K'
  },
  {
    id: 'static-6',
    type: 'video',
    category: 'dental',
    name: 'Mrs. Jeba Priya',
    location: 'Thuckalay',
    rating: 5,
    treatment: 'Single-Visit Root Canal',
    procedure: 'Rotary Endodontics & Apex Locator Therapy',
    video_thumbnail: '/images/testimonials/jeba-priya-root-canal.webp',
    text: 'Scared of root canals? Jeba Priya shares her painless single-visit root canal treatment experience at Jerush with zero post-op discomfort.',
    video_url: 'https://www.youtube.com/watch?v=3tOb9FVW4rM',
    duration: '3:05 min',
    featured: true,
    views: '11.5K'
  },
  {
    id: 'static-7',
    type: 'video',
    category: 'skin',
    name: 'Mrs. S. Renuka',
    location: 'Nagercoil',
    rating: 5,
    treatment: 'Pigmentation & Pico Laser',
    procedure: 'Sun Spot & Melasma Laser Tonality Care',
    video_thumbnail: '/images/testimonials/pigmentation-darkspots-review.webp',
    text: 'Advanced Hydrafacial & Pico laser treatment review. Watch this skincare patient share her glowing, even-toned results.',
    video_url: 'https://www.youtube.com/watch?v=bf2K2aBBR5c',
    duration: '1:45 min',
    featured: true,
    views: '7.6K'
  },
  {
    id: 'static-8',
    type: 'instagram',
    category: 'skin',
    name: 'Jerush Hospital Reel',
    location: 'Thuckalay Flagship',
    rating: 5,
    treatment: 'Hydrafacial Glow Up',
    procedure: '3-in-1 Vortex Hydration & Peeling',
    video_thumbnail: '/images/testimonials/hydrafacial-treatment.webp',
    text: 'Watch this Hydrafacial Glow Up reel on Instagram for instant visible skin hydration, deep pore purification, and luminous glow.',
    video_url: 'https://www.instagram.com/reel/DIV3FZZACMb/',
    duration: '0:45 min',
    featured: false,
    views: '24.1K'
  },
  {
    id: 'static-9',
    type: 'video',
    category: 'dental',
    name: 'Ms. Jerlin',
    location: 'Chennai',
    rating: 5,
    treatment: 'Jerushaligne Aligners',
    procedure: 'Overcrowding & Bite Alignment',
    video_thumbnail: '/images/testimonials/jerlin-jerushaligne.webp',
    text: 'Jerlin talks about her 8-month smile transformation journey using our custom in-house engineered Jerushaligne clear aligners.',
    video_url: 'https://www.youtube.com/watch?v=wDrLjQpwOf0',
    duration: '2:20 min',
    featured: false,
    views: '10.3K'
  },
  {
    id: 'static-10',
    type: 'video',
    category: 'hair',
    name: 'Mr. Julian',
    location: 'Trichy',
    rating: 5,
    treatment: 'GFC Hair Growth Therapy',
    procedure: 'Autologous Growth Factor Scalp Injections',
    video_thumbnail: '/images/testimonials/julian-hair-transplant.webp',
    text: 'Julian shares how Growth Factor Concentrate therapy halted active hair fall and promoted new follicular thickness within 3 months.',
    video_url: 'https://www.youtube.com/watch?v=2Bo8CwRZ5XE',
    duration: '2:50 min',
    featured: false,
    views: '15.7K'
  }
];

// Parser helper for URLs
const parseVideoLink = (url, type) => {
  if (!url) return null;
  if (type === 'video' || url.includes('youtube.com') || url.includes('youtu.be')) {
    const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(ytRegex);
    return match ? match[1] : null;
  } else if (type === 'instagram' || url.includes('instagram.com')) {
    const instaRegex = /instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/;
    const match = url.match(instaRegex);
    return match ? match[1] : null;
  }
  return null;
};

export default function VideoTestimonialsPage() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState(STATIC_VIDEOS);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  // Auto-sliding Carousel State for Featured Spotlight
  const [currentFeaturedIdx, setCurrentFeaturedIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [slideDirection, setSlideDirection] = useState(1);

  // Close video modal on Escape key press with continuous focus reclamation for iframes
  useEffect(() => {
    if (!activeVideo) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
        setActiveVideo(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);

    // Continuous check to reclaim window focus from cross-origin iframe so ESC key always works
    const interval = setInterval(() => {
      if (document.activeElement && document.activeElement.tagName === 'IFRAME') {
        window.focus();
      }
    }, 250);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      clearInterval(interval);
    };
  }, [activeVideo]);

  useEffect(() => {
    const fetchVideoReviews = async () => {
      setLoading(true);
      try {
        const dbReviews = await reviewService.getReviews();
        if (dbReviews && dbReviews.length > 0) {
          const dbVideos = dbReviews
            .filter(r => r.type === 'video' || r.type === 'instagram')
            .map(r => ({
              id: r.id,
              type: r.type,
              category: r.category || 'dental',
              name: r.name,
              location: r.location || 'Tamil Nadu',
              rating: r.rating || 5,
              treatment: r.treatment || 'Specialist Treatment',
              procedure: r.procedure || 'Clinical Care',
              video_thumbnail: String(r.video_thumbnail || r.image || '/images/placeholder-video.webp').replace(/\\/g, '/'),
              text: r.text,
              video_url: r.video_url,
              duration: r.duration || '2:00 min',
              views: r.views || '5.2K',
              featured: r.featured || false
            }));

          const merged = [...dbVideos];
          STATIC_VIDEOS.forEach(staticItem => {
            const exists = merged.some(m => m.name?.toLowerCase() === staticItem.name?.toLowerCase() || m.video_url === staticItem.video_url);
            if (!exists) {
              merged.push(staticItem);
            }
          });
          setVideos(merged);
        } else {
          setVideos(STATIC_VIDEOS);
        }
      } catch (err) {
        console.warn("Failed to fetch dynamic video reviews, using static:", err);
        setVideos(STATIC_VIDEOS);
      } finally {
        setLoading(false);
      }
    };

    fetchVideoReviews();
  }, []);

  // Filtered list for the main grid
  const filteredVideos = useMemo(() => {
    return videos.filter(v => {
      if (searchQuery.trim() === '') return true;
      const query = searchQuery.toLowerCase();
      return (
        v.name?.toLowerCase().includes(query) ||
        v.treatment?.toLowerCase().includes(query) ||
        v.location?.toLowerCase().includes(query) ||
        v.text?.toLowerCase().includes(query)
      );
    });
  }, [videos, searchQuery]);

  // Featured videos list for auto-sliding banner
  const featuredVideos = useMemo(() => {
    const list = videos.filter(v => v.featured);
    return list.length > 0 ? list : videos.slice(0, 6);
  }, [videos]);

  // 8-Second Auto Sliding Timer
  useEffect(() => {
    if (isPaused || featuredVideos.length <= 1) return;
    const timer = setInterval(() => {
      setSlideDirection(1);
      setCurrentFeaturedIdx((prev) => (prev + 1) % featuredVideos.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [isPaused, featuredVideos.length, currentFeaturedIdx]);

  const handlePrevSlide = () => {
    setSlideDirection(-1);
    setCurrentFeaturedIdx((prev) => (prev - 1 + featuredVideos.length) % featuredVideos.length);
  };

  const handleNextSlide = () => {
    setSlideDirection(1);
    setCurrentFeaturedIdx((prev) => (prev + 1) % featuredVideos.length);
  };

  const handleSelectSlide = (idx) => {
    setSlideDirection(idx > currentFeaturedIdx ? 1 : -1);
    setCurrentFeaturedIdx(idx);
  };

  const currentFeatured = featuredVideos[currentFeaturedIdx] || featuredVideos[0];

  const handleBookClick = (e) => {
    e.preventDefault();
    navigate('/contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPlayer = (video) => {
    const videoId = parseVideoLink(video.video_url, video.type);
    if (videoId) {
      setActiveVideo({ ...video, parsedId: videoId });
    } else {
      setActiveVideo({ ...video, parsedId: video.video_url });
    }
  };

  // Curated 5-tile Hero Mosaic — guarantees 5 distinct patients & thumbnails
  const heroMosaic = useMemo(() => {
    const usedThumbs = new Set();
    const pickUnique = (staticFallback) => {
      const normalizedTargetName = staticFallback.name.toLowerCase();
      const found = videos.find((v) => {
        const vName = String(v?.name || '').toLowerCase();
        const vThumb = String(v?.video_thumbnail || '').replace(/\\/g, '/');
        if (vThumb && usedThumbs.has(vThumb)) return false;
        return vName === normalizedTargetName;
      });
      const chosen = found
        ? {
            ...staticFallback,
            ...found,
            video_thumbnail:
              found.video_thumbnail && !found.video_thumbnail.includes('placeholder')
                ? String(found.video_thumbnail).replace(/\\/g, '/')
                : staticFallback.video_thumbnail
          }
        : staticFallback;
      usedThumbs.add(chosen.video_thumbnail);
      return chosen;
    };
    return {
      center: pickUnique(STATIC_VIDEOS[0]),      // Ms. Lajona (Clear Aligners)
      topLeft: pickUnique(STATIC_VIDEOS[1]),     // Mr. Arul (Hair Transplant)
      bottomLeft: pickUnique(STATIC_VIDEOS[5]),  // Mrs. Jeba Priya (Root Canal)
      topRight: pickUnique(STATIC_VIDEOS[3]),    // Brylin Shijo (Dental Crowns)
      bottomRight: pickUnique(STATIC_VIDEOS[2])  // Mr. Austin (CO2 Laser Skin)
    };
  }, [videos]);

  const HERO_EASE = [0.22, 1, 0.36, 1];

  const renderHeroVideoTile = (
    video,
    fallbackThumb,
    className = '',
    delay = 0.08,
    playSize = 'sm'
  ) => (
    <motion.button
      type="button"
      onClick={() => openPlayer(video)}
      aria-label={`Play patient story by ${video?.name || 'Jerush patient'}`}
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay, ease: HERO_EASE }}
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`group relative text-left cursor-pointer focus:outline-none bg-white p-1.5 sm:p-2 rounded-2xl sm:rounded-[22px] shadow-[0_18px_40px_-14px_rgba(12,91,198,0.22)] hover:shadow-[0_24px_48px_-12px_rgba(30,151,212,0.34)] border border-sky-100/95 transition-shadow duration-300 ${className}`}
    >
      <div className="relative w-full h-full rounded-[12px] sm:rounded-[15px] overflow-hidden bg-slate-200">
        <img
          src={video?.video_thumbnail || fallbackThumb}
          alt={`${video?.name || 'Jerush patient'} - ${video?.treatment || 'Video Testimonial'}`}
          loading="eager"
          decoding="async"
          onError={(e) => {
            const el = e.currentTarget;
            if (el.dataset.fallbackApplied === '1') {
              el.onerror = null;
              return;
            }
            el.dataset.fallbackApplied = '1';
            el.src = fallbackThumb;
          }}
          className="w-full h-full object-cover object-top md:skew-x-[4deg] scale-[1.12] group-hover:scale-[1.17] transition-transform duration-500 ease-out"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent group-hover:from-brandBlue/25 transition-colors duration-300 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className={`absolute inset-x-0 bottom-3 sm:bottom-4 mx-auto rounded-full bg-slate-900/35 group-hover:bg-brandBlue/90 backdrop-blur-[3px] border-2 border-white/95 text-white flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 ${
            playSize === 'lg' ? 'w-12 h-12 sm:w-14 sm:h-14' : 'w-9 h-9 sm:w-10 sm:h-10'
          }`}
        >
          <Play
            className={`${
              playSize === 'lg' ? 'w-5 h-5 sm:w-6 sm:h-6' : 'w-4 h-4'
            } fill-current ml-0.5`}
          />
        </span>
      </div>
    </motion.button>
  );

  return (
    <div className="w-full bg-slate-50 text-slate-800 font-body text-left relative pt-0 pb-24 min-h-screen overflow-hidden">

      {/* ══════════════════════════════════════════════════════════════════════
          1. FULL-BLEED LUMINOUS VIDEO TESTIMONIALS HERO (Transparent Navbar Ready)
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#F9FCFF] via-[#EFF6FF] to-[#DFEEFF] pt-24 sm:pt-28 min-[1281px]:pt-36 pb-12 sm:pb-16 lg:pb-20 border-b border-sky-100/80">
        {/* Clean Radiant Top Clearance Behind Light-Hero Navbar */}
        <div
          className="absolute inset-x-0 top-0 h-28 sm:h-32 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(244,249,255,0.5) 60%, rgba(244,249,255,0) 100%)'
          }}
        />

        {/* Subtle Geometric Sky Accents Matching Clinic Design Language */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute left-0 top-28 w-16 lg:w-24 h-64 -translate-x-4 rounded-r-3xl bg-gradient-to-b from-sky-200/35 to-brandSky/10 -skew-x-[12deg] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 right-1/4 w-[520px] h-[520px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(30,151,212,0.04) 60%, transparent 75%)' }}
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-[460px] h-[460px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.08) 0%, transparent 70%)' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

            {/* LEFT COLUMN: Editorial Eyebrow, Two-Color 1.40 Title, Copy & 3 KPI Blocks */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: HERO_EASE }}
              className="lg:col-span-5 space-y-5 sm:space-y-6 text-left"
            >
              {/* Clean Play Eyebrow */}
              <div className="inline-flex items-center gap-2 text-brandBlue text-[11px] sm:text-xs font-headline font-extrabold uppercase tracking-[0.18em]">
                <span className="w-6 h-6 rounded-full border border-brandBlue/25 bg-white/85 flex items-center justify-center text-brandBlue shadow-xs shrink-0">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
                <span>Patient Video Testimonials</span>
              </div>

              {/* Bold Two-Color Headline (1.40 Line-Height Standard) with Curved Sky Underline */}
              <h1
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-[2.25rem] sm:text-[3.1rem] lg:text-[3.25rem] xl:text-[3.65rem] text-slate-900 tracking-tight leading-[1.4]"
              >
                Real Patient{' '}
                <span className="block">
                  <span className="relative inline-block bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent pb-1">
                    Stories
                    <svg
                      viewBox="0 0 220 16"
                      fill="none"
                      aria-hidden="true"
                      className="absolute -bottom-0.5 left-0 w-full h-3 sm:h-3.5 text-brandSky/85 pointer-events-none"
                    >
                      <path
                        d="M4 11.5C58 3.5 148 2.5 216 9.5"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              {/* Concise Editorial Intro */}
              <p className="text-slate-600 text-sm sm:text-[15.5px] leading-relaxed max-w-md font-medium">
                Hear directly from our patients about their treatment experience, journey and results at Jerush.
              </p>

              {/* 3 Signature Bottom Metrics (Outline Icons + Clean Typography) */}
              <div className="pt-2 grid grid-cols-3 gap-3 sm:gap-5 max-w-lg border-t border-sky-200/70">
                <div className="pt-4 flex items-start gap-2 sm:gap-2.5">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-brandBlue shrink-0 mt-0.5 stroke-[1.9]" />
                  <div>
                    <span className="font-headline font-black text-base sm:text-xl lg:text-[22px] text-slate-900 leading-none block">
                      80K+
                    </span>
                    <span className="text-[10.5px] sm:text-xs font-medium text-slate-600 block mt-1 leading-tight">
                      Happy Patients
                    </span>
                  </div>
                </div>

                <div className="pt-4 flex items-start gap-2 sm:gap-2.5">
                  <PlayCircle className="w-5 h-5 sm:w-6 sm:h-6 text-brandBlue shrink-0 mt-0.5 stroke-[1.9]" />
                  <div>
                    <span className="font-headline font-black text-base sm:text-xl lg:text-[22px] text-slate-900 leading-none block">
                      100+
                    </span>
                    <span className="text-[10.5px] sm:text-xs font-medium text-slate-600 block mt-1 leading-tight">
                      Video Stories
                    </span>
                  </div>
                </div>

                <div className="pt-4 flex items-start gap-2 sm:gap-2.5">
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 text-brandBlue shrink-0 mt-0.5 stroke-[1.9]" />
                  <div>
                    <span className="font-headline font-black text-base sm:text-xl lg:text-[22px] text-slate-900 leading-none block">
                      4.9/5
                    </span>
                    <span className="text-[10.5px] sm:text-xs font-medium text-slate-600 block mt-1 leading-tight">
                      Google Reviews
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Animated 5-Card Slanted Architectural Video Collage */}
            <div className="lg:col-span-7 relative py-2 sm:py-4">
              {/* Tilted Sky-Blue Geometric Backing Plates */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-0 left-[25%] w-24 h-28 rounded-2xl bg-gradient-to-br from-brandSky/35 to-sky-300/20 -skew-x-[6deg] pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="hidden md:block absolute bottom-0 right-[17%] w-32 h-24 rounded-2xl bg-gradient-to-tr from-brandBlue/15 to-brandSky/30 -skew-x-[6deg] pointer-events-none"
              />

              {/* Mobile Layout (< md): Prominent Top Story + Balanced 2x2 Thumbnail Grid */}
              <div className="md:hidden space-y-3 relative z-10">
                {renderHeroVideoTile(heroMosaic.center, '/images/testimonials/lajona-clear-aligner-jerushaligne.webp', 'w-full aspect-[16/10]', 0.05, 'lg')}
                <div className="grid grid-cols-2 gap-3">
                  {renderHeroVideoTile(heroMosaic.topLeft, '/images/testimonials/arul-hair-transplant.webp', 'w-full aspect-[4/3]', 0.1, 'sm')}
                  {renderHeroVideoTile(heroMosaic.topRight, '/images/testimonials/brylin-shijo-tooth-crown.webp', 'w-full aspect-[4/3]', 0.14, 'sm')}
                  {renderHeroVideoTile(heroMosaic.bottomLeft, '/images/testimonials/jeba-priya-root-canal.webp', 'w-full aspect-[4/3]', 0.18, 'sm')}
                  {renderHeroVideoTile(heroMosaic.bottomRight, '/images/testimonials/austin-skin-treatment.webp', 'w-full aspect-[4/3]', 0.22, 'sm')}
                </div>
              </div>

              {/* Tablet & Desktop Layout (md+): True 3-Column Slanted Video Mosaic */}
              <div className="hidden md:grid grid-cols-12 gap-3.5 lg:gap-4 items-center relative z-10">
                {/* Left Stacked Pair */}
                <div className="col-span-3 flex flex-col gap-3.5 lg:gap-4 -mt-2">
                  {renderHeroVideoTile(heroMosaic.topLeft, '/images/testimonials/arul-hair-transplant.webp', 'w-full aspect-[5/4] -skew-x-[4deg]', 0.1, 'sm')}
                  {renderHeroVideoTile(heroMosaic.bottomLeft, '/images/testimonials/jeba-priya-root-canal.webp', 'w-full aspect-[5/4] -skew-x-[4deg]', 0.18, 'sm')}
                </div>

                {/* Tall Focal Center Video Frame */}
                <div className="col-span-6">
                  {renderHeroVideoTile(heroMosaic.center, '/images/testimonials/lajona-clear-aligner-jerushaligne.webp', 'w-full aspect-[4/3.85] -skew-x-[4deg]', 0.06, 'lg')}
                </div>

                {/* Right Stacked Pair */}
                <div className="col-span-3 flex flex-col gap-3.5 lg:gap-4 mt-2">
                  {renderHeroVideoTile(heroMosaic.topRight, '/images/testimonials/brylin-shijo-tooth-crown.webp', 'w-full aspect-[5/4] -skew-x-[4deg]', 0.14, 'sm')}
                  {renderHeroVideoTile(heroMosaic.bottomRight, '/images/testimonials/austin-skin-treatment.webp', 'w-full aspect-[5/4] -skew-x-[4deg]', 0.22, 'sm')}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 pt-10 sm:pt-14">

        {/* ─── 3. FEATURED SPOTLIGHT AUTO-SLIDING CAROUSEL (8-SEC INTERVAL) ─── */}
        {featuredVideos.length > 0 && currentFeatured && (
          <section
            className="mb-14 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">

              {/* Ambient Glows */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-brandSky/5 rounded-full blur-3xl pointer-events-none" />

              {/* Top Bar with Slide Counter, Timer Badge, and Prev/Next Navigation */}
              <div className="flex items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brandSky/10 border border-brandSky/20 rounded-full text-[10px] sm:text-xs font-bold font-headline uppercase tracking-wider text-brandBlue">
                    <Sparkles className="w-3.5 h-3.5 text-brandBlue" />
                    Featured Spotlight ({currentFeaturedIdx + 1} of {featuredVideos.length})
                  </div>
                </div>

                {/* Arrow Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevSlide}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-600 hover:text-white hover:bg-brandBlue hover:border-brandBlue flex items-center justify-center transition-all cursor-pointer shadow-xs"
                    title="Previous Featured Story"
                    aria-label="Previous Featured Story"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNextSlide}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-600 hover:text-white hover:bg-brandBlue hover:border-brandBlue flex items-center justify-center transition-all cursor-pointer shadow-xs"
                    title="Next Featured Story"
                    aria-label="Next Featured Story"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Slide Content with Framer Motion AnimatePresence */}
              <div className="relative min-h-[320px] sm:min-h-[280px] z-10">
                <AnimatePresence mode="wait" custom={slideDirection}>
                  <motion.div
                    key={currentFeatured.id}
                    custom={slideDirection}
                    initial={{ opacity: 0, x: slideDirection > 0 ? 50 : -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: slideDirection > 0 ? -50 : 50 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                  >
                    {/* Video Player Card */}
                    <div
                      onClick={() => openPlayer(currentFeatured)}
                      className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border border-slate-200 group cursor-pointer bg-slate-900"
                    >
                      <img
                        src={currentFeatured.video_thumbnail}
                        alt={currentFeatured.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="w-16 h-16 rounded-full bg-white text-brandBlue flex items-center justify-center shadow-2xl group-hover:scale-115 transition-transform duration-300">
                          <Play className="w-7 h-7 fill-current ml-1" />
                        </span>
                      </div>

                    </div>

                    {/* Video Description */}
                    <div className="lg:col-span-7 space-y-4 text-left">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-brandSky/10 text-brandBlue border border-brandSky/20 text-xs font-headline font-bold uppercase tracking-wider">
                          {currentFeatured.treatment}
                        </span>
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      </div>

                      <h2
                        style={{ lineHeight: 1.4 }}
                        className="font-headline font-black text-xl sm:text-3xl text-slate-900 leading-[1.4]"
                      >
                        "{currentFeatured.text}"
                      </h2>

                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                        Patient: <strong className="text-slate-900">{currentFeatured.name}</strong> • Location: <strong className="text-slate-900">{currentFeatured.location}</strong> • Procedure: <strong className="text-brandBlue">{currentFeatured.procedure}</strong>
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-4">
                        <button
                          onClick={() => openPlayer(currentFeatured)}
                          className="px-6 py-3 bg-gradient-to-r from-brandBlue to-brandSky hover:brightness-110 text-white rounded-2xl font-headline font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-brandBlue/20 transition-all cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          Watch Full Story
                        </button>
                        <button
                          onClick={handleBookClick}
                          className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-headline font-bold text-xs uppercase tracking-wider border border-slate-200 transition-all cursor-pointer"
                        >
                          Consult This Doctor
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Interactive Pagination Progress Bar and Dots */}
              <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {featuredVideos.map((item, idx) => {
                    const isActive = currentFeaturedIdx === idx;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectSlide(idx)}
                        className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer relative overflow-hidden ${isActive
                          ? 'w-10 sm:w-14 bg-slate-200'
                          : 'w-2.5 sm:w-3 bg-slate-200 hover:bg-slate-300'
                          }`}
                        title={`Go to ${item.name} (${item.treatment})`}
                      >
                        {isActive && (
                          <motion.div
                            key={`progress-${currentFeaturedIdx}-${isPaused}`}
                            initial={{ width: "0%" }}
                            animate={{ width: isPaused ? undefined : "100%" }}
                            transition={{ duration: isPaused ? 0 : 8, ease: "linear" }}
                            className="h-full bg-gradient-to-r from-brandBlue to-brandSky rounded-full"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="text-[11px] text-slate-500 font-headline font-semibold flex items-center gap-2">
                  <span>Showing story {currentFeaturedIdx + 1} of {featuredVideos.length}</span>
                </div>
              </div>

            </div>
          </section>
        )}

        {/* ─── 4. SECTION HEADER & SEARCH ─── */}
        <section className="mb-8 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            {/* Left: Clean Heading & Live Review Count */}
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-brandSky/10 border border-brandSky/20 rounded-full text-[10px] sm:text-xs font-bold font-headline uppercase tracking-wider text-brandBlue">
                <span className="w-1.5 h-1.5 rounded-full bg-brandSky animate-pulse" />
                Verified Patient Stories
              </div>
              <h2
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-2xl sm:text-3xl text-slate-900 tracking-tight leading-[1.4] flex flex-wrap items-baseline gap-2.5"
              >
                <span>
                  All Patient{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Video Stories
                  </span>
                </span>
                <span className="text-xs font-semibold text-slate-500 font-body">
                  ({filteredVideos.length} {filteredVideos.length === 1 ? 'review' : 'reviews'})
                </span>
              </h2>
            </div>

            {/* Right: Sleek Search Bar */}
            <div className="relative w-full sm:w-80 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patient, treatment, town..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-brandSky rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brandSky/30 transition-all shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ─── 5. VIDEO REEL GRID ─── */}
        <section className="space-y-6 mb-20">
          {loading ? (
            <div className="py-20 flex justify-center items-center">
              <div className="w-10 h-10 border-4 border-brandBlue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredVideos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-4 shadow-sm">
              <Smile className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="font-headline font-bold text-lg text-slate-900">No video testimonials found</h3>
              <p className="text-slate-600 text-xs">Try searching with a different name, procedure, or town.</p>
              <button
                onClick={() => setSearchQuery('')}
                className="px-5 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold rounded-xl font-headline shadow-md hover:brightness-105 transition-all cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredVideos.map((video, idx) => {
                const videoId = parseVideoLink(video.video_url, video.type);
                return (
                  <motion.div
                    key={video.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: idx * 0.04 }}
                    onClick={() => openPlayer(video)}
                    className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col p-3 group cursor-pointer"
                  >
                    {/* Video Thumbnail (Reels 9:16 Aspect Ratio) */}
                    <div className="relative aspect-[9/16] w-full overflow-hidden bg-slate-900 rounded-2xl border border-slate-100">
                      <img
                        src={video.video_thumbnail}
                        alt={video.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />

                      {/* Top Gradient Overlay */}
                      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/80 to-transparent pointer-events-none"></div>

                      {/* Bottom Gradient Overlay */}
                      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none"></div>

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-brandSky border border-white/10 uppercase tracking-wider font-headline">
                          {video.treatment}
                        </span>

                        {video.type === 'video' ? (
                          <div className="w-6 h-6 rounded-lg bg-[#FF0000] flex items-center justify-center shadow-md">
                            <svg className="w-3.5 h-3.5 text-white fill-current" viewBox="0 0 24 24">
                              <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.516 3.5 12 3.5 12 3.5s-7.516 0-9.387.555A3.003 3.003 0 0 0 .502 6.163C0 8.07 0 12 0 12s0 3.93.502 5.837a3.003 3.003 0 0 0 2.11 2.108C4.484 20.5 12 20.5 12 20.5s7.516 0 9.387-.555a3.003 3.003 0 0 0 2.11-2.108C24 15.93 24 12 24 12s0-3.93-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#F77737] flex items-center justify-center shadow-md">
                            <svg className="w-3.5 h-3.5 text-white fill-current" viewBox="0 0 24 24">
                              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-13 h-13 rounded-full bg-white/95 text-brandBlue flex items-center justify-center shadow-xl group-hover:scale-115 transition-transform duration-300">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </div>

                      {/* In-Video Bottom Overlay Info */}
                      <div className="absolute bottom-3 left-3 right-3 z-10 text-left space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-headline font-extrabold text-sm text-white drop-shadow">
                            {video.name}
                          </h4>
                          <div className="flex text-amber-400">
                            {[...Array(video.rating || 5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-200 font-semibold flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-brandSky" />
                          {video.location}
                        </p>
                      </div>
                    </div>

                    {/* Card Body Snippet */}
                    <div className="p-3 text-left space-y-2 flex-grow flex flex-col justify-between">
                      <p className="text-slate-600 text-xs leading-relaxed italic line-clamp-2">
                        "{video.text}"
                      </p>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                        <span className="text-brandBlue flex items-center gap-1">
                          <Play className="w-2.5 h-2.5 fill-current" />
                          Watch Video
                        </span>
                        <span className="text-slate-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          Verified Story
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* ─── 6. VIDEO MODAL PLAYER (Smartphone / Cinema Frame) ─── */}
        {typeof document !== 'undefined' &&
          createPortal(
            <AnimatePresence>
              {activeVideo && (
                <div
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
                      setActiveVideo(null);
                    }
                  }}
                  onMouseEnter={() => window.focus()}
                  onMouseMove={() => {
                    if (document.activeElement?.tagName === 'IFRAME') {
                      window.focus();
                    }
                  }}
                  className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl focus:outline-none"
                >
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 cursor-pointer"
                    onClick={() => setActiveVideo(null)}
                  />

                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 20 }}
                    transition={{ duration: 0.25 }}
                    className="bg-slate-900 w-full max-w-[380px] sm:w-[400px] aspect-[9/16] max-h-[88vh] relative border-[6px] border-slate-800 rounded-[2.5rem] shadow-2xl z-10 flex flex-col justify-between overflow-hidden"
                  >
                    {/* Close Button */}
                    <button
                      onClick={() => setActiveVideo(null)}
                      className="absolute top-4 right-4 z-50 w-9 h-9 rounded-full bg-black/80 border border-white/20 text-white hover:text-brandSky hover:scale-110 flex items-center justify-center shadow-lg transition-all cursor-pointer"
                      aria-label="Close video player"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    {/* Video Stream Area */}
                    <div className="w-full h-full rounded-[2rem] overflow-hidden bg-black relative">
                      {activeVideo.type === 'video' ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${activeVideo.parsedId}?autoplay=1&rel=0`}
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="YouTube video player"
                        ></iframe>
                      ) : (
                        <iframe
                          src={`https://www.instagram.com/reel/${activeVideo.parsedId}/embed/`}
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                          allowFullScreen
                          title="Instagram Reel Player"
                        ></iframe>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>,
            document.body
          )}

        {/* ─── 7. BOTTOM CTA BANNER (New Dark Navy Aesthetic) ─── */}
        <TreatmentCtaBanner
          badgeText="Founder & Chief Surgeon"
          titlePrefix="Ready to Experience Exceptional"
          highlightWord="Dental & Aesthetic Care?"
          titleSuffix=""
          subtitle="Join thousands of smiling, satisfied patients across Tamil Nadu and abroad. Schedule your digital consultation with Dr. Bladbin and our specialist team today."
          primaryBtnText="Book Your Consultation"
          onPrimaryClick={handleBookClick}
          secondaryBtnText="Call +91 94891 60055"
          secondaryBtnPhone="+919489160055"
          doctorImage="/images/doctors/dr-bladbin-portrait.webp"
          doctorName="DR. A. BLADBIN LLB, MDS, PhD"
          doctorRole="Founder & Chief Surgeon"
          doctorAlt="DR. A. BLADBIN - Founder & Chief Surgeon"
        />

      </div>
    </div>
  );
}
