import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Camera, Maximize2, ArrowRight, ChevronLeft, ChevronRight,
  ChevronDown, Image as ImageIcon, Search, Layers, Sparkles, Filter,
  CheckCircle2, Award, Eye, X, Star, RefreshCw, AlertCircle
} from 'lucide-react';
import { galleryService, normalizeImageUrl } from '../services/galleryService';

// Organic Constellation Slot Geometry around Hero (populated strictly from live uploaded albums)
const HERO_CARD_SLOTS = [
  {
    pos: 'top-24 sm:top-28 left-3 sm:left-6 lg:left-8 xl:left-14',
    size: 'w-36 sm:w-44 lg:w-48 xl:w-52',
    rotate: -7,
    duration: 6.2,
    delay: 0
  },
  {
    pos: 'top-1/2 -translate-y-24 left-2 sm:left-4 lg:left-6 xl:left-10',
    size: 'w-36 sm:w-44 lg:w-48 xl:w-52',
    rotate: 5,
    duration: 7.1,
    delay: 0.6
  },
  {
    pos: 'bottom-16 sm:bottom-20 left-3 sm:left-6 lg:left-10 xl:left-16',
    size: 'w-36 sm:w-44 lg:w-48 xl:w-52',
    rotate: -4,
    duration: 6.8,
    delay: 1.2
  },
  {
    pos: 'top-24 sm:top-28 right-3 sm:right-6 lg:right-8 xl:left-auto xl:right-14',
    size: 'w-36 sm:w-44 lg:w-48 xl:w-52',
    rotate: 8,
    duration: 6.5,
    delay: 0.3
  },
  {
    pos: 'top-1/2 -translate-y-24 right-2 sm:right-4 lg:right-6 xl:left-auto xl:right-10',
    size: 'w-36 sm:w-44 lg:w-48 xl:w-52',
    rotate: -6,
    duration: 7.4,
    delay: 0.9
  },
  {
    pos: 'bottom-16 sm:bottom-20 right-3 sm:right-6 lg:right-10 xl:left-auto xl:right-16',
    size: 'w-36 sm:w-44 lg:w-48 xl:w-52',
    rotate: 5,
    duration: 6.0,
    delay: 1.5
  }
];

// Category Definitions for Filter Pills
const CATEGORIES = [
  { id: 'all', label: 'All Celebrations' },
  { id: 'inauguration', label: 'Inaugurations & Tech' },
  { id: 'milestones', label: 'Milestones & Leadership' },
  { id: 'cultural', label: 'Cultural & Festivals' },
  { id: 'outreach', label: 'Community Outreach' }
];

// Helper to categorize events dynamically
const getEventCategory = (ev) => {
  const t = ((ev.title || '') + ' ' + (ev.description || '')).toLowerCase();
  if (t.includes('opening') || t.includes('inaugur') || t.includes('unit') || t.includes('technology') || t.includes('jerushaligne')) {
    return { id: 'inauguration', label: 'Inauguration & Tech', badge: 'Flagship Inauguration' };
  }
  if (t.includes('birthday') || t.includes('bladbin') || t.includes('founder') || t.includes('chairman') || t.includes('crescita') || t.includes('anniversary')) {
    return { id: 'milestones', label: 'Milestones & Leadership', badge: 'Leadership Milestone' };
  }
  if (t.includes('onam') || t.includes('christmas') || t.includes('estrella') || t.includes('festival') || t.includes('pookolam') || t.includes('pookalam')) {
    return { id: 'cultural', label: 'Cultural & Festivals', badge: 'Cultural Festival' };
  }
  if (t.includes('camp') || t.includes('screening') || t.includes('community') || t.includes('health')) {
    return { id: 'outreach', label: 'Community Outreach', badge: 'Medical Camp' };
  }
  return { id: 'celebration', label: 'Celebrations', badge: 'Hospital Celebration' };
};

// Helper function for SEO-friendly image alt tags derived from descriptive filenames or title
const getSeoAltText = (imageUrl, eventTitle, index = 0) => {
  const displayName = getImageDisplayName(imageUrl, index, eventTitle);
  return `${displayName} - Jerush Dentofacial`;
};

// Helper function to derive clean human-readable image names from caption, filename, title, or index
const getImageDisplayName = (photo, index = 0, eventTitle = '') => {
  if (!photo) return '';
  if (typeof photo === 'object') {
    if (photo.caption && photo.caption.trim()) return photo.caption.trim();
    if (photo.name && !photo.name.startsWith('event_photo') && !photo.name.startsWith('photo_')) return photo.name;
    if (photo.title && !photo.title.startsWith('event_photo') && !photo.title.startsWith('photo_')) return photo.title;
  }

  const url = typeof photo === 'object' ? (photo.image_url || photo.url || '') : String(photo);
  if (url) {
    let filename = url.split('/').pop()?.split('.')[0] || '';
    if (filename && !filename.startsWith('data:')) {
      // Strip timestamp + numeric/hex unique suffix if present (e.g. _1796449762_90815d)
      filename = filename.replace(/_\d{8,}(_[a-f0-9]+)?$/i, '');

      if (filename && !filename.startsWith('photo') && !filename.startsWith('event_photo')) {
        const readable = filename.replace(/[-_]/g, ' ').trim().replace(/\b\w/g, l => l.toUpperCase());
        if (readable.length > 1) {
          return readable;
        }
      }
    }
  }

  if (eventTitle) {
    return `${eventTitle} - Photo ${index + 1}`;
  }
  return `Jerush Event Photo ${index + 1}`;
};

// Smooth Image Loader component supporting both portrait and landscape aspect ratios neatly
// Safe against browser-cached images and CSS multi-column lazy-load stalls
function EventImage({ src, alt, className, aspect: initialAspect, eager = false, ...props }) {
  const normalizedSrc = normalizeImageUrl(src);
  const imgRef = useRef(null);
  const prevSrcRef = useRef(normalizedSrc);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [aspect, setAspect] = useState(initialAspect || 'landscape');

  useEffect(() => {
    if (prevSrcRef.current !== normalizedSrc) {
      prevSrcRef.current = normalizedSrc;
      setError(false);
      setLoaded(false);
    }

    // If image is already complete in browser cache on mount/update, mark loaded immediately
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setLoaded(true);
      if (imgEl.naturalHeight > imgEl.naturalWidth * 1.1) {
        setAspect('portrait');
      } else {
        setAspect('landscape');
      }
    }
  }, [normalizedSrc]);

  const handleImageLoad = (e) => {
    setLoaded(true);
    setError(false);
    if (e.target.naturalHeight > e.target.naturalWidth * 1.1) {
      setAspect('portrait');
    } else {
      setAspect('landscape');
    }
  };

  const handleImageError = () => {
    setError(true);
  };

  const isMissingSrc = !normalizedSrc || typeof normalizedSrc !== 'string' || normalizedSrc.trim() === '';

  if (error || isMissingSrc) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 border border-slate-200/80 flex flex-col items-center justify-center p-8 text-center min-h-[220px] group ${className || ''}`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brandSky/10 via-transparent to-transparent pointer-events-none" />
        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-brandBlue shadow-sm mb-3 relative z-10 group-hover:scale-105 group-hover:border-brandSky/50 transition-all duration-300">
          <Camera className="w-7 h-7" />
        </div>
        <span className="text-[11px] font-extrabold text-slate-500 font-headline uppercase tracking-widest relative z-10">
          Jerush Event
        </span>
      </div>
    );
  }

  return (
    <div className={`relative isolate overflow-hidden bg-slate-100 ${!loaded ? (aspect === 'portrait' ? 'min-h-[280px]' : 'min-h-[200px]') : ''} ${className || ''}`}>
      {!loaded && (
        <div className="absolute inset-0 bg-slate-100 animate-pulse flex items-center justify-center pointer-events-none z-0">
          <ImageIcon className="w-6 h-6 text-slate-300" />
        </div>
      )}
      <img
        ref={imgRef}
        src={normalizedSrc}
        alt={alt || 'Event image'}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleImageLoad}
        onError={handleImageError}
        className={`relative z-10 block w-full ${className && className.includes('h-full') ? 'h-full' : 'h-auto'} object-cover transition-transform duration-500`}
        {...props}
      />
    </div>
  );
}

// Helper to sort events descending by year and date
const sortEventsByDate = (eventList) => {
  if (!Array.isArray(eventList)) return [];
  return [...eventList].sort((a, b) => {
    const dateA = a.event_date ? new Date(a.event_date).getTime() : 0;
    const dateB = b.event_date ? new Date(b.event_date).getTime() : 0;

    if (!isNaN(dateA) && dateA > 0 && !isNaN(dateB) && dateB > 0 && dateA !== dateB) {
      return dateB - dateA;
    }

    const yearA = parseInt((a.event_date || a.title || '').match(/\b(20\d\d)\b/)?.[1] || '0', 10);
    const yearB = parseInt((b.event_date || b.title || '').match(/\b(20\d\d)\b/)?.[1] || '0', 10);

    if (yearA !== yearB) {
      return yearB - yearA;
    }

    return (b.id || 0) - (a.id || 0);
  });
};

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  // Jerush Events States
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingAlbumPhotos, setLoadingAlbumPhotos] = useState(false);
  const [albumLoadError, setAlbumLoadError] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Load published events list on mount
  useEffect(() => {
    setLoadingEvents(true);
    galleryService.getEvents()
      .then(data => {
        const publishedEvents = (data || []).filter(e => e.status !== 'draft');
        const sortedEvents = sortEventsByDate(publishedEvents);
        setEvents(sortedEvents);
        setLoadingEvents(false);
      })
      .catch(err => {
        console.error("Error loading events:", err);
        setLoadingEvents(false);
      });
  }, []);

  // Check URL parameter for specific event linking & reset to events list on navigation
  useEffect(() => {
    const eventIdParam = searchParams.get('eventId');
    if (eventIdParam) {
      setLoadingEvents(true);
      setLoadingAlbumPhotos(true);
      setAlbumLoadError('');
      galleryService.getEventById(eventIdParam)
        .then(data => {
          if (data && data.status === 'draft') {
            setSelectedEvent(null);
          } else {
            setSelectedEvent(data);
          }
          setLoadingEvents(false);
          setLoadingAlbumPhotos(false);
        })
        .catch(err => {
          console.error("Error loading event photos from parameter:", err);
          setAlbumLoadError(err?.message || 'Unable to load album photos right now.');
          setLoadingEvents(false);
          setLoadingAlbumPhotos(false);
        });
    } else {
      setSelectedEvent(null);
      setLoadingAlbumPhotos(false);
      setAlbumLoadError('');
    }
  }, [searchParams, location.key, location.pathname, location.state]);

  const fetchSelectedEventDetails = (eventId) => {
    setAlbumLoadError('');
    setLoadingAlbumPhotos(true);

    galleryService.getEventById(eventId)
      .then(data => {
        if (data) {
          setSelectedEvent(prev =>
            prev && String(prev.id) === String(data.id)
              ? { ...prev, ...data, photos: Array.isArray(data.photos) ? data.photos : [] }
              : prev
          );
          if (Array.isArray(data.photos)) {
            setEvents(prevList =>
              prevList.map(ev =>
                String(ev.id) === String(data.id)
                  ? { ...ev, photo_count: data.photos.length }
                  : ev
              )
            );
          }
        }
        setLoadingAlbumPhotos(false);
      })
      .catch(err => {
        console.error("Error updating detailed event photos:", err);
        setAlbumLoadError(err?.message || 'Unable to load album photos right now.');
        setLoadingAlbumPhotos(false);
      });
  };

  const handleEventClick = (eventItem) => {
    setSelectedEvent(eventItem);
    setAlbumLoadError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (eventItem && Array.isArray(eventItem.photos) && eventItem.photos.length > 0) {
      setLoadingAlbumPhotos(false);
    } else {
      setLoadingAlbumPhotos(true);
    }

    fetchSelectedEventDetails(eventItem.id);
  };

  const openLightbox = (photo, index) => {
    setLightboxPhoto(photo);
    setLightboxIndex(index);
  };

  const handleNextPhoto = () => {
    if (!selectedEvent || !selectedEvent.photos || selectedEvent.photos.length === 0) return;
    const nextIdx = (lightboxIndex + 1) % selectedEvent.photos.length;
    setLightboxPhoto(selectedEvent.photos[nextIdx]);
    setLightboxIndex(nextIdx);
  };

  const handlePrevPhoto = () => {
    if (!selectedEvent || !selectedEvent.photos || selectedEvent.photos.length === 0) return;
    const prevIdx = (lightboxIndex - 1 + selectedEvent.photos.length) % selectedEvent.photos.length;
    setLightboxPhoto(selectedEvent.photos[prevIdx]);
    setLightboxIndex(prevIdx);
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!lightboxPhoto) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      } else if (e.key === 'ArrowRight') {
        handleNextPhoto();
      } else if (e.key === 'ArrowLeft') {
        handlePrevPhoto();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxPhoto, lightboxIndex, selectedEvent]);

  // Extract available event years dynamically
  const availableYears = useMemo(() => {
    const yearsSet = new Set();
    events.forEach(ev => {
      const match = (ev.event_date || ev.title || '').match(/\b(20\d\d)\b/);
      if (match && match[1]) {
        yearsSet.add(match[1]);
      }
    });
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [events]);

  // Total high-resolution photo count across all events
  const totalPhotosCount = useMemo(() => {
    return events.reduce((sum, e) => sum + (e.photo_count || (e.photos ? e.photos.length : 0)), 0);
  }, [events]);

  // Spotlight flagship event (Jerushaligne 2026 Opening or the top event)
  const spotlightEvent = useMemo(() => {
    if (!events || events.length === 0) return null;
    return events.find(e => {
      const t = (e.title || '').toLowerCase();
      return t.includes('jerushaligne') || t.includes('advanced technology');
    }) || events[0];
  }, [events]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter(ev => {
      const matchYear = selectedYear === 'all' || (ev.event_date || ev.title || '').includes(selectedYear);
      const cat = getEventCategory(ev);
      const matchCat = selectedCategory === 'all' || cat.id === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || (ev.title || '').toLowerCase().includes(q) || (ev.description || '').toLowerCase().includes(q);
      return matchYear && matchCat && matchSearch;
    });
  }, [events, selectedYear, selectedCategory, searchQuery]);

  // Live floating hero cards built strictly from real published events in MySQL (zero old hardcoded photos)
  const liveFloatingHeroCards = useMemo(() => {
    return events.slice(0, HERO_CARD_SLOTS.length).map((ev, idx) => {
      const slot = HERO_CARD_SLOTS[idx];
      const liveCount = ev.photo_count !== undefined && ev.photo_count !== null
        ? Number(ev.photo_count)
        : (Array.isArray(ev.photos) ? ev.photos.length : 0);
      return {
        ...slot,
        id: ev.id,
        eventId: ev.id,
        title: ev.title,
        fullTitle: ev.title,
        date: ev.event_date || '',
        photoCount: liveCount,
        image: normalizeImageUrl(ev.cover_image || '')
      };
    });
  }, [events]);

  // Photos inside selected event
  const displayedPhotos = useMemo(() => {
    return selectedEvent?.photos || [];
  }, [selectedEvent]);

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen pt-0 font-body relative overflow-hidden text-left">

      {/* Atmospheric Background Lights for main content */}
      <div className="absolute top-[600px] left-1/4 w-[600px] h-[600px] bg-brandBlue/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[900px] right-10 w-[500px] h-[500px] bg-brandSky/5 rounded-full blur-[140px] pointer-events-none" />

      {/* ─── 1. GRAND CELEBRATION EXHIBITION PAVILION & SHOWCASE FAN HERO ─── */}
      {/* ─── 1A. GRAND CELEBRATION EXHIBITION PAVILION HERO (ALL EVENTS VIEW) ─── */}
      {!selectedEvent && (
        <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#0F294D] via-[#1B4B82] to-[#2563A6] text-white min-h-screen min-h-[100dvh] flex flex-col justify-between pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 select-none">

          {/* Ambient atmospheric sunburst & celebratory flares */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[850px] bg-white/15 rounded-full blur-[140px]" />
            <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] bg-brandSky/25 rounded-full blur-[120px]" />
            <div className="absolute top-1/3 -right-48 w-[500px] h-[500px] bg-amber-300/15 rounded-full blur-[120px]" />
            <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-transparent" />
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              GIANT ARCHITECTURAL BACKDROP TYPOGRAPHY: "JERUSH CELEBRATIONS"
              ══════════════════════════════════════════════════════════════════ */}
          <div className="flex absolute top-20 sm:top-24 md:top-28 lg:top-32 xl:top-36 inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-2 sm:px-4">
            <span className="font-headline font-black text-3xl sm:text-5xl md:text-7xl lg:text-[88px] xl:text-[115px] 2xl:text-[145px] uppercase tracking-wider text-white/20 sm:text-white/25 leading-none drop-shadow-sm whitespace-nowrap text-center">
              JERUSH CELEBRATIONS
            </span>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              SMALL FLOATING CELEBRATION CARDS (Organic Constellation Around Hero)
              ══════════════════════════════════════════════════════════════════ */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 hidden md:block">
            {liveFloatingHeroCards.map((card) => (
              <div
                key={card.id}
                onClick={() => {
                  const targetId = card.eventId || card.id;
                  const ev = events.find(e => String(e.id) === String(targetId)) || {
                    id: targetId,
                    title: card.fullTitle,
                    event_date: card.date,
                    cover_image: card.image,
                    photo_count: card.photoCount
                  };
                  handleEventClick(ev);
                }}
                className={`absolute ${card.pos} ${card.size} p-3 -m-3 pointer-events-auto select-none cursor-pointer group`}
              >
                {/* Continuous Floating Bobbing Physics (Translates Y only, smooth loop) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    y: [-6, 6, -6],
                  }}
                  transition={{
                    duration: card.duration,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: card.delay
                  }}
                  className="w-full h-full transform-gpu"
                >
                  {/* Frosted Apple Glassmorphic Floating Card with Stable Hit Boundary */}
                  <div
                    style={{
                      transform: `rotate(${card.rotate}deg)`,
                      transformOrigin: 'center center'
                    }}
                    className="relative p-2 sm:p-2.5 rounded-2xl bg-white/20 group-hover:bg-white/35 backdrop-blur-xl border border-white/40 group-hover:border-white/70 shadow-[0_14px_36px_rgba(7,20,45,0.35)] group-hover:shadow-[0_20px_50px_rgba(30,151,212,0.5)] transform-gpu transition-all duration-300 ease-out group-hover:scale-105"
                  >
                    {/* Top specular shine */}
                    <div className="absolute top-0 inset-x-4 h-[1px] bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none" />

                    {/* Thumbnail Image */}
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900/40 shadow-inner flex items-center justify-center">
                      {card.image ? (
                        <img
                          src={card.image}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <Camera className="w-7 h-7 text-sky-200/60" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-white text-[9px] font-bold border border-white/20 shadow-xs flex items-center gap-1">
                        <Layers className="w-2.5 h-2.5 text-brandSky" />
                        <span>{card.photoCount}</span>
                      </div>
                    </div>

                    {/* Title and Action Link */}
                    <div className="mt-2 px-0.5 text-left">
                      <p className="text-[11px] sm:text-xs font-headline font-bold text-white group-hover:text-sky-200 transition-colors truncate">
                        {card.title}
                      </p>
                      <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-sky-200/90 mt-0.5 font-semibold">
                        <span className="truncate">{card.date}</span>
                        <span className="text-white group-hover:text-brandSky font-bold flex items-center gap-0.5 transition-colors">
                          <span>View</span>
                          <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              FOREGROUND HERO STAGE (Center-Focused Typography & Quick CTAs)
              ══════════════════════════════════════════════════════════════════ */}
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex-1 flex flex-col justify-center items-center w-full my-auto py-8">

            {/* Two-Color Title with Cursive Accent Font, conforming to 1.40 Line Height */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              style={{ lineHeight: 1.4 }}
              className="text-3xl sm:text-5xl md:text-6xl font-headline font-black text-white leading-[1.4] tracking-tight drop-shadow-sm max-w-4xl mx-auto"
            >
              Moments of Joy, Milestones &amp;{' '}
              <span className="font-cursive font-normal text-transparent bg-clip-text bg-gradient-to-r from-brandSky via-cyan-300 to-sky-200 text-4xl sm:text-6xl md:text-7xl lg:text-[76px] capitalize px-2 tracking-normal inline-block overflow-visible drop-shadow-[0_2px_20px_rgba(30,151,212,0.4)]">
                Grand Celebrations
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-sm sm:text-base text-slate-100 font-normal leading-relaxed max-w-2xl mx-auto mt-4 px-2"
            >
              Immerse yourself in our clinical inaugurations, surgical milestones, hospital anniversaries, and vibrant team celebrations across Jerush Centre of Excellence.
            </motion.p>

            {/* Scroll Action Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 flex items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('exhibition-gallery');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="py-3 px-8 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md text-white border border-white/50 font-headline font-bold text-xs sm:text-sm shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2 group"
              >
                <span>Browse All Albums</span>
                <ChevronDown className="w-4 h-4 text-sky-200 group-hover:translate-y-0.5 transition-transform" />
              </button>
            </motion.div>

            {/* Mobile Floating Cards Mini Strip (Only visible on small screens < md) */}
            <div className="md:hidden mt-6 w-full overflow-x-auto pb-2 scrollbar-none flex items-center gap-3 px-2">
              {liveFloatingHeroCards.slice(0, 4).map((card) => (
                <div
                  key={card.id}
                  onClick={() => {
                    const targetId = card.eventId || card.id;
                    const ev = events.find(e => String(e.id) === String(targetId)) || {
                      id: targetId,
                      title: card.fullTitle,
                      event_date: card.date,
                      cover_image: card.image,
                      photo_count: card.photoCount
                    };
                    handleEventClick(ev);
                  }}
                  className="shrink-0 w-36 rounded-2xl p-2 bg-white/15 backdrop-blur-xl border border-white/30 text-left shadow-lg cursor-pointer active:scale-95 transition-all"
                >
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900/40 mb-1.5 flex items-center justify-center">
                    {card.image ? (
                      <img src={card.image} alt={card.title} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <Camera className="w-5 h-5 text-sky-200/60" />
                    )}
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.2 rounded-md bg-slate-950/80 text-white text-[9px] font-bold">
                      {card.photoCount}
                    </span>
                  </div>
                  <p className="text-[10px] font-headline font-bold text-white truncate">{card.title}</p>
                  <span className="text-[8px] text-sky-200 font-semibold">{card.date}</span>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* ─── 1B. DETAILED EVENT EXHIBITION HERO BANNER (Full-width Dark Navy) ─── */}
      {selectedEvent && (
        <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#0F294D] via-[#1B4B82] to-[#2563A6] text-white pt-28 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 select-none shadow-lg">
          {/* Cover image ambient background */}
          {selectedEvent.cover_image && (
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
              <img
                src={normalizeImageUrl(selectedEvent.cover_image)}
                alt=""
                className="w-full h-full object-cover object-center opacity-25 scale-110 filter blur-sm"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0F294D]/90 via-[#1B4B82]/85 to-[#0F294D]" />
            </div>
          )}

          {/* Atmospheric Lights */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[850px] bg-white/10 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute top-1/4 -right-48 w-[500px] h-[500px] bg-brandSky/20 rounded-full blur-[120px] pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            {/* Top Navigation & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/20">
              <button
                onClick={() => setSelectedEvent(null)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 text-xs sm:text-sm font-headline font-bold shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer group"
              >
                <ChevronLeft className="w-4 h-4 text-sky-200 group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to All Exhibitions</span>
              </button>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-md text-sky-200 border border-white/25 text-xs font-bold shadow-sm">
                <Layers className="w-4 h-4 text-brandSky" />
                <span className="text-white font-extrabold">
                  {loadingAlbumPhotos ? (selectedEvent.photo_count || displayedPhotos.length) : displayedPhotos.length}
                </span>
                <span>Photographs in Exhibition</span>
              </div>
            </div>

            {/* Badges: Date + Category */}
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-200 uppercase tracking-wider bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/25 shadow-xs">
                <Calendar className="w-3.5 h-3.5 text-brandSky" />
                <span>{selectedEvent.event_date}</span>
              </span>
              <span className="text-xs font-bold text-white uppercase tracking-wider bg-brandSky/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-brandSky/50 shadow-xs">
                {getEventCategory(selectedEvent).badge}
              </span>
              <span className="text-xs font-semibold text-slate-300 bg-white/10 px-3 py-1.5 rounded-full border border-white/15">
                Jerush Regional Centre
              </span>
            </div>

            {/* Event Headline conforming to 1.40 Line Height */}
            <h1
              style={{ lineHeight: 1.4 }}
              className="font-headline font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-[1.4] max-w-4xl"
            >
              {selectedEvent.title}
            </h1>

            {/* Description */}
            {selectedEvent.description && (
              <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed font-normal max-w-3xl">
                {selectedEvent.description}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ─── 2. MAIN CONTENT AREA: EXHIBITIONS GALLERY ─── */}
      <div id="exhibition-gallery" className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 2xl:px-16 relative z-10 py-8 sm:py-12">

        {/* Section Heading above controls (When viewing all events) */}
        {!selectedEvent && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brandBlue font-headline">
                Photographic Archives
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl font-headline font-black text-slate-900 tracking-tight leading-[1.4] mt-1"
              >
                Explore Every{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Milestone &amp; Album
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md font-normal">
              Filter by celebration category or select by year to explore our complete photographic history across all regional centres.
            </p>
          </div>
        )}

        {/* ─── 4. CONTROLS & FILTER BAR ─── */}
        {!selectedEvent && (
          <div className="mb-10 space-y-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-sm">

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                {CATEGORIES.map(cat => {
                  const isActive = selectedCategory === cat.id;
                  const count = cat.id === 'all'
                    ? events.length
                    : events.filter(e => getEventCategory(e).id === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-headline font-bold uppercase tracking-wider transition-all duration-200 shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-md shadow-brandBlue/20 scale-[1.02]'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70 hover:border-slate-300'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                        isActive ? 'bg-white/25 text-white' : 'bg-slate-200/80 text-slate-600'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Year Switcher & Search */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                {/* Year segmented toggle */}
                <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/60 shadow-inner">
                  <button
                    onClick={() => setSelectedYear('all')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedYear === 'all'
                        ? 'bg-white text-slate-900 shadow-xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    All Years
                  </button>
                  {availableYears.map(year => (
                    <button
                      key={year}
                      onClick={() => setSelectedYear(year)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        selectedYear === year
                          ? 'bg-white text-slate-900 shadow-xs font-bold'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>

                {/* Search Box */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search celebration albums..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium rounded-xl placeholder-slate-400 focus:outline-none focus:border-brandSky focus:bg-white transition-all shadow-xs"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ─── 5. EVENTS LIST / ALBUM DECK GRID ─── */}
        <div className="min-h-[450px]">

          {!selectedEvent && (
            <div>
              {loadingEvents ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden h-[420px] shadow-sm animate-pulse">
                      <div className="aspect-[16/10] bg-slate-100" />
                      <div className="p-6 space-y-3">
                        <div className="h-3 bg-slate-200 rounded w-1/3" />
                        <div className="h-5 bg-slate-200 rounded w-2/3" />
                        <div className="h-4 bg-slate-100 rounded w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* 3-Column Layered Photo Deck Album Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
                    {filteredEvents.map((ev) => {
                      const categoryInfo = getEventCategory(ev);
                      const photoCount = ev.photo_count || (ev.photos ? ev.photos.length : 0);
                      return (
                        <div
                          key={ev.id}
                          onClick={() => handleEventClick(ev)}
                          className="relative group cursor-pointer text-left flex flex-col p-2.5 -m-2.5"
                        >
                          {/* Physical Photo Deck Effect: Layer 2 */}
                          <div className="absolute inset-2.5 rounded-3xl bg-slate-200/50 transform rotate-1 group-hover:rotate-2.5 group-hover:scale-[1.01] group-hover:-translate-y-1.5 transition-transform duration-300 pointer-events-none" />

                          {/* Physical Photo Deck Effect: Layer 1 */}
                          <div className="absolute inset-2.5 rounded-3xl bg-slate-100 transform -rotate-1 group-hover:-rotate-2 group-hover:scale-[1.01] group-hover:-translate-y-2 transition-transform duration-300 pointer-events-none" />

                          {/* Main Card Surface with glitch-free CSS hover lift */}
                          <div className="relative bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm group-hover:shadow-2xl group-hover:border-brandSky/60 transform transition-all duration-300 ease-out group-hover:-translate-y-2 flex flex-col justify-between h-full">

                            <div>
                              {/* Cover Image Frame */}
                              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 p-2.5">
                                <div className="w-full h-full rounded-2xl overflow-hidden relative shadow-inner">
                                  <EventImage
                                    src={ev.cover_image}
                                    alt={ev.title}
                                    eager
                                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-70 group-hover:opacity-40 transition-opacity" />

                                  {/* Top Left: Category Badge */}
                                  <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl border border-white/40 shadow-sm">
                                    <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-slate-800">
                                      {categoryInfo.badge}
                                    </span>
                                  </div>

                                  {/* Top Right: Photo Counter Badge */}
                                  <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-xl border border-white/20 shadow-md">
                                    <Layers className="w-3.5 h-3.5 text-brandSky" />
                                    <span className="text-[10px] font-black uppercase tracking-wider text-white">
                                      {photoCount} Photos
                                    </span>
                                  </div>

                                  {/* Bottom Left on Image: Event Date */}
                                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/60 backdrop-blur-md border border-white/10">
                                    <Calendar className="w-3 h-3 text-brandSky" />
                                    <span>{ev.event_date}</span>
                                  </div>

                                  {/* Hover overlay hint */}
                                  <div className="absolute inset-0 bg-brandBlue/20 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                    <span className="px-4 py-2 rounded-xl bg-white text-slate-900 font-headline font-bold text-xs uppercase tracking-wider shadow-xl border border-slate-200 flex items-center gap-2 transform group-hover:scale-105 transition-transform">
                                      <Maximize2 className="w-3.5 h-3.5 text-brandBlue" /> Open Exhibition Album
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Card Content */}
                              <div className="p-6 pb-4">
                                <h3 className="font-headline font-black text-xl leading-snug text-slate-900 group-hover:text-brandBlue transition-colors line-clamp-2">
                                  {ev.title}
                                </h3>
                                <p className="text-slate-600 text-xs sm:text-sm mt-2.5 leading-relaxed line-clamp-2 font-normal">
                                  {ev.description}
                                </p>
                              </div>
                            </div>

                            {/* Card Footer: Photo Stack Preview Strip & Explore Button */}
                            <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                              {/* Mini Photo Strip */}
                              {ev.photos && ev.photos.length > 0 ? (
                                <div className="flex items-center -space-x-2">
                                  {ev.photos.slice(0, 3).map((p, idx) => (
                                    <img
                                      key={idx}
                                      src={normalizeImageUrl(p.image_url)}
                                      alt=""
                                      className="w-8 h-8 rounded-full object-cover ring-2 ring-white shadow-xs"
                                      loading="lazy"
                                    />
                                  ))}
                                  {photoCount > 3 && (
                                    <span className="flex items-center justify-center w-8 h-8 rounded-full ring-2 ring-white bg-slate-100 text-[10px] font-bold text-slate-600 shadow-xs">
                                      +{photoCount - 3}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[11px] font-semibold text-slate-400">
                                  Exhibition Album
                                </span>
                              )}

                              {/* Action Link */}
                              <div className="flex items-center gap-1.5 text-xs font-bold text-brandBlue group-hover:text-brandSky transition-colors">
                                <span>Explore</span>
                                <div className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-gradient-to-r group-hover:from-brandBlue group-hover:to-brandSky text-slate-500 group-hover:text-white flex items-center justify-center shadow-xs group-hover:scale-110 transition-all duration-300">
                                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </div>
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {filteredEvents.length === 0 && (
                    <div className="col-span-full py-20 text-center bg-white border border-slate-200/90 rounded-3xl shadow-sm">
                      <Camera className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <p className="text-sm text-slate-600 font-medium">No published event albums found matching criteria.</p>
                      <button
                        onClick={() => { setSelectedCategory('all'); setSelectedYear('all'); setSearchQuery(''); }}
                        className="mt-4 px-5 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-brandBlue hover:text-white text-xs font-bold transition-all"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          )}

          {/* ─── 6. DETAILED EVENT ALBUM PHOTOS VIEW ─── */}
          {selectedEvent && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              {/* Exhibition Gallery Subheader */}
              <div className="pb-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brandBlue/10 flex items-center justify-center text-brandBlue">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-slate-900 text-lg sm:text-xl">
                      Exhibition Gallery
                    </h3>
                    <p className="text-xs text-slate-500">
                      Click any photograph to view in high-resolution full-screen mode.
                    </p>
                  </div>
                </div>

                {/* Return button shortcut */}
                <button
                  onClick={() => {
                    setSelectedEvent(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-brandBlue hover:text-white text-slate-700 text-xs font-headline font-bold transition-all shadow-xs cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>All Events</span>
                </button>
              </div>

              {/* Photos Masonry Column Grid */}
              {loadingAlbumPhotos ? (
                <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 2xl:columns-5 3xl:columns-6 gap-6 sm:gap-8 space-y-6 sm:space-y-8 block">
                  {[320, 240, 380, 260, 340, 220, 300, 280].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}px` }}
                      className="break-inside-avoid rounded-3xl bg-slate-200/60 border border-slate-200 animate-pulse mb-8"
                    />
                  ))}
                </div>
              ) : displayedPhotos.length > 0 ? (
                <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 2xl:columns-5 3xl:columns-6 gap-6 sm:gap-8 space-y-6 sm:space-y-8 block">
                  {displayedPhotos.map((photo, index) => {
                    const originalIndex = (selectedEvent.photos || []).findIndex(p => p.id === photo.id);
                    const photoIdx = originalIndex !== -1 ? originalIndex : index;
                    const displayName = getImageDisplayName(photo, photoIdx, selectedEvent?.title);
                    return (
                      <div
                        key={photo.id || index}
                        onClick={() => openLightbox(photo, photoIdx)}
                        className="break-inside-avoid group relative rounded-3xl overflow-hidden border border-slate-200/90 bg-white cursor-pointer shadow-sm hover:shadow-xl hover:border-brandSky/60 transform transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] mb-8"
                      >
                        <EventImage
                          src={photo.image_url}
                          alt={getSeoAltText(photo.image_url, selectedEvent?.title, photoIdx)}
                          aspect={photo.aspect}
                          eager={index < 12}
                          className="w-full h-auto"
                        />

                        {/* Hover Overlay & Expand Button */}
                        <div className="absolute inset-0 z-20 bg-gradient-to-t from-slate-900/80 via-slate-900/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                          <div className="flex justify-end">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white flex items-center justify-center shadow-xl transform group-hover:scale-110 transition-transform">
                              <Maximize2 className="w-5 h-5" />
                            </div>
                          </div>

                          {displayName && (
                            <div className="bg-slate-900/85 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-lg">
                              <p className="text-xs font-headline font-bold text-white tracking-wide truncate">
                                {displayName}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : albumLoadError ? (
                <div className="max-w-xl mx-auto py-14 px-8 text-center bg-white border border-red-200/90 rounded-3xl shadow-sm relative overflow-hidden">
                  <div className="w-20 h-20 rounded-3xl bg-red-50 border border-red-200 shadow-xs flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-10 h-10 text-red-500" />
                  </div>
                  <h3 className="text-xl font-headline font-extrabold text-slate-900 mb-2">
                    Unable to Load Album Photos
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm mb-6">
                    {albumLoadError}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => fetchSelectedEventDetails(selectedEvent.id)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold uppercase tracking-wider cursor-pointer shadow-md"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Retry Loading
                    </button>
                    <button
                      onClick={() => setSelectedEvent(null)}
                      className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      &larr; Return to All Events
                    </button>
                  </div>
                </div>
              ) : (
                <div className="max-w-xl mx-auto py-14 px-8 text-center bg-white border border-slate-200/90 rounded-3xl shadow-sm relative overflow-hidden">
                  <div className="w-20 h-20 rounded-3xl bg-brandSky/10 border border-brandSky/30 shadow-xs flex items-center justify-center mx-auto mb-6">
                    <Camera className="w-10 h-10 text-brandBlue" />
                  </div>
                  <h3 className="text-xl font-headline font-extrabold text-slate-900 mb-2">
                    Album Photos Coming Soon
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm mb-6">
                    We are currently curating and publishing official photos for this celebration album. Please check back soon!
                  </p>
                  <button
                    onClick={() => setSelectedEvent(null)}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    &larr; Return to All Events
                  </button>
                </div>
              )}
            </motion.div>
          )}

        </div>

      </div>

      {/* ─── 7. ULTRA-PREMIUM LIGHTBOX MODAL WITH FILMSTRIP CAROUSEL ─── */}
      <AnimatePresence>
        {lightboxPhoto && (
          <div className="fixed inset-0 z-[2000] flex flex-col items-center justify-between p-2 sm:p-6 overflow-hidden">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
            />

            {/* Lightbox Top Header Controls */}
            <div className="relative z-20 w-full max-w-[1800px] flex items-center justify-between py-3 px-4 bg-white/90 border border-white/40 rounded-2xl backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold font-headline uppercase tracking-widest text-brandBlue bg-brandSky/10 px-3 py-1 rounded-lg border border-brandSky/20">
                  Photo {lightboxIndex + 1} of {selectedEvent?.photos?.length || 0}
                </span>
                {getImageDisplayName(lightboxPhoto, lightboxIndex, selectedEvent?.title) && (
                  <span className="text-xs font-medium text-slate-800 hidden sm:inline-block truncate max-w-md">
                    {getImageDisplayName(lightboxPhoto, lightboxIndex, selectedEvent?.title)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLightboxPhoto(null)}
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-lg cursor-pointer transition-all border border-slate-200"
                  title="Close (Esc)"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Main Lightbox Photo Display */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-w-[1800px] w-full flex-1 flex items-center justify-center z-10 py-2"
            >
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={normalizeImageUrl(lightboxPhoto.image_url)}
                  alt={getSeoAltText(lightboxPhoto.image_url, selectedEvent?.title, lightboxIndex)}
                  className="max-w-full max-h-[72vh] object-contain rounded-2xl shadow-2xl border border-white/20 bg-black/60"
                />

                {/* Glowing Circular Nav Buttons */}
                {selectedEvent && selectedEvent.photos && selectedEvent.photos.length > 1 && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); handlePrevPhoto(); }}
                      className="absolute left-1 sm:left-4 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-brandBlue hover:text-white border border-slate-200 text-slate-800 flex items-center justify-center transition-all shadow-xl active:scale-95 cursor-pointer backdrop-blur-md z-20 group"
                      title="Previous photo (←)"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleNextPhoto(); }}
                      className="absolute right-1 sm:right-4 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-brandBlue hover:text-white border border-slate-200 text-slate-800 flex items-center justify-center transition-all shadow-xl active:scale-95 cursor-pointer backdrop-blur-md z-20 group"
                      title="Next photo (→)"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>

            {/* Lightbox Bottom Thumbnail Filmstrip Carousel */}
            {selectedEvent && selectedEvent.photos && selectedEvent.photos.length > 1 && (
              <div className="relative z-20 w-full max-w-5xl py-2 px-3 bg-slate-900/80 border border-white/10 rounded-2xl backdrop-blur-md shadow-2xl flex items-center gap-2 overflow-x-auto scrollbar-hide">
                {selectedEvent.photos.map((thumb, idx) => (
                  <button
                    key={thumb.id || idx}
                    onClick={() => { setLightboxPhoto(thumb); setLightboxIndex(idx); }}
                    className={`w-14 h-14 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer relative ${idx === lightboxIndex
                        ? 'border-brandSky scale-105 shadow-[0_0_12px_#1E97D4]'
                        : 'border-slate-700 opacity-60 hover:opacity-100 hover:border-slate-500'
                      }`}
                  >
                    <img
                      src={normalizeImageUrl(thumb.image_url)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
