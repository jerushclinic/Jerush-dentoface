import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useLocation, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Camera, Maximize2, ArrowRight, ChevronLeft, ChevronRight,
  ChevronDown, Image as ImageIcon, Search, Layers, Sparkles, Filter,
  CheckCircle2, Award, Eye, X, Star, RefreshCw, AlertCircle, Share2, Check
} from 'lucide-react';
import { galleryService, normalizeImageUrl, toEventSlug, resolveEventFallbackCover } from '../services/galleryService';
import { applySeoMetadata } from '../components/common/SeoManager';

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

// Helper to categorize events dynamically (uses word-boundary matching so "community" doesn't match "unit")
const getEventCategory = (ev) => {
  const t = ((ev.title || '') + ' ' + (ev.description || '')).toLowerCase();
  if (/\b(onam|christmas|estrella|festival|pookolam|pookalam|diwali|pongal)\b/.test(t)) {
    return { id: 'cultural', label: 'Cultural & Festivals', badge: 'Cultural Festival' };
  }
  if (/\b(camp|screening|community|outreach)\b/.test(t)) {
    return { id: 'outreach', label: 'Community Outreach', badge: 'Medical Camp' };
  }
  if (/\b(opening|inauguration|inaugural|units?|technology|jerushaligne|launch)\b/.test(t)) {
    return { id: 'inauguration', label: 'Inauguration & Tech', badge: 'Flagship Inauguration' };
  }
  if (/\b(birthday|bladbin|founder|chairman|crescita|anniversary|milestone)\b/.test(t)) {
    return { id: 'milestones', label: 'Milestones & Leadership', badge: 'Leadership Milestone' };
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
function EventImage({ src, fallbackSrc = '', alt, className, aspect: initialAspect, eager = false, ...props }) {
  const normalizedSrc = normalizeImageUrl(src);
  const normalizedFallback = normalizeImageUrl(fallbackSrc);
  const imgRef = useRef(null);
  const prevSrcRef = useRef(normalizedSrc);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const [aspect, setAspect] = useState(initialAspect || 'landscape');

  useEffect(() => {
    if (prevSrcRef.current !== normalizedSrc) {
      prevSrcRef.current = normalizedSrc;
      setError(false);
      setLoaded(false);
      setUsedFallback(false);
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

  const activeSrc = usedFallback && normalizedFallback ? normalizedFallback : normalizedSrc;

  const handleImageError = () => {
    if (!usedFallback && normalizedFallback && normalizedFallback !== normalizedSrc) {
      setUsedFallback(true);
      return;
    }
    setError(true);
  };

  const isMissingSrc = !activeSrc || typeof activeSrc !== 'string' || activeSrc.trim() === '';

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
        src={activeSrc}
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
  const { eventSlug } = useParams();
  const navigate = useNavigate();

  // Jerush Events States
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingAlbumPhotos, setLoadingAlbumPhotos] = useState(false);
  const [albumLoadError, setAlbumLoadError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const touchStartXRef = useRef(null);

  // Load published events list on mount
  useEffect(() => {
    setLoadingEvents(true);
    galleryService.getEvents()
      .then(data => {
        const publishedEvents = (data || []).filter(e => String(e.status || 'published').toLowerCase() !== 'draft');
        const sortedEvents = sortEventsByDate(publishedEvents);
        setEvents(sortedEvents);
        setLoadingEvents(false);
      })
      .catch(err => {
        console.error("Error loading events:", err);
        setLoadingEvents(false);
      });
  }, []);

  // Update browser tab title & meta description dynamically when opening/closing an event album
  useEffect(() => {
    if (selectedEvent?.title) {
      applySeoMetadata({
        title: `${selectedEvent.title} | Event Album | Jerush`,
        description:
          selectedEvent.description ||
          `View celebration highlights and event photography from ${selectedEvent.title} at Jerush Dentofacial.`,
        canonicalPath: `/events/${toEventSlug(selectedEvent)}`
      });
    } else {
      applySeoMetadata({
        title: 'Events & Celebration Albums | Jerush',
        description:
          'Browse photo galleries from Jerush inaugurations, clinical milestones, community outreach events, and annual team celebrations.',
        canonicalPath: '/events'
      });
    }
  }, [selectedEvent?.title, selectedEvent?.description, selectedEvent?.id]);

  const fetchSelectedEventDetails = (eventId) => {
    setAlbumLoadError('');
    setLoadingAlbumPhotos(true);

    galleryService.getEventById(eventId)
      .then(data => {
        if (data) {
          setSelectedEvent(prev =>
            !prev || String(prev.id) === String(data.id)
              ? { ...(prev || {}), ...data, photos: Array.isArray(data.photos) ? data.photos : [] }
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

  // Sync URL (/events/:eventSlug or legacy /events?eventId=...) with active album
  useEffect(() => {
    const eventIdParam = searchParams.get('eventId');

    // 1. Legacy ?eventId= link: load event and replace URL with clean event-name slug
    if (eventIdParam) {
      setLoadingAlbumPhotos(true);
      setAlbumLoadError('');
      galleryService.getEventById(eventIdParam)
        .then(data => {
          if (data && String(data.status || 'published').toLowerCase() !== 'draft') {
            setSelectedEvent(data);
            navigate(`/events/${toEventSlug(data)}`, { replace: true });
          } else {
            setSelectedEvent(null);
            navigate('/events', { replace: true });
          }
          setLoadingAlbumPhotos(false);
        })
        .catch(err => {
          console.error("Error loading event photos from parameter:", err);
          setAlbumLoadError(err?.message || 'Unable to load album photos right now.');
          setLoadingAlbumPhotos(false);
        });
      return;
    }

    // 2. Clean slug route (/events/<event-name>)
    if (eventSlug) {
      const normalizedSlug = decodeURIComponent(eventSlug).toLowerCase().trim();

      // If already selected and matches slug, ensure photos are loaded
      if (selectedEvent && (toEventSlug(selectedEvent) === normalizedSlug || String(selectedEvent.id) === normalizedSlug)) {
        if (!Array.isArray(selectedEvent.photos) && !loadingAlbumPhotos && !albumLoadError) {
          fetchSelectedEventDetails(selectedEvent.id);
        }
        return;
      }

      if (events.length > 0) {
        const matched = events.find(
          (ev) => toEventSlug(ev) === normalizedSlug || String(ev.id) === normalizedSlug
        );
        if (matched) {
          setSelectedEvent(matched);
          fetchSelectedEventDetails(matched.id);
        } else if (!loadingEvents) {
          // Unknown/draft slug -> return cleanly to all events
          setSelectedEvent(null);
          navigate('/events', { replace: true });
        }
      } else if (!loadingEvents) {
        setSelectedEvent(null);
        navigate('/events', { replace: true });
      }
      return;
    }

    // 3. Base /events route -> show all albums grid
    setSelectedEvent(null);
    setLightboxPhoto(null);
    setLoadingAlbumPhotos(false);
    setAlbumLoadError('');
  }, [eventSlug, searchParams, events, loadingEvents, location.state]);

  const handleBackToAllEvents = () => {
    setSelectedEvent(null);
    setLightboxPhoto(null);
    setAlbumLoadError('');
    navigate('/events');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEventClick = (eventItem) => {
    if (!eventItem) return;
    const slug = toEventSlug(eventItem);
    setSelectedEvent(eventItem);
    setAlbumLoadError('');
    navigate(`/events/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (Array.isArray(eventItem.photos) && eventItem.photos.length > 0) {
      setLoadingAlbumPhotos(false);
    } else {
      setLoadingAlbumPhotos(true);
    }

    fetchSelectedEventDetails(eventItem.id);
  };

  const handleCopyAlbumLink = () => {
    if (!selectedEvent) return;
    const url = `${window.location.origin}/events/${toEventSlug(selectedEvent)}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2200);
      }).catch(() => {});
    }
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

  // Mobile fanned photo cards (only events with a real uploaded cover image, up to 5)
  const mobileHeroFanCards = useMemo(() => {
    return liveFloatingHeroCards.filter((c) => Boolean(c.image)).slice(0, 5);
  }, [liveFloatingHeroCards]);

  // Photos inside selected event
  const displayedPhotos = useMemo(() => {
    return selectedEvent?.photos || [];
  }, [selectedEvent]);

  const isResolvingRouteEvent = Boolean((eventSlug || searchParams.get('eventId')) && !selectedEvent);

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen pt-0 font-body relative overflow-hidden text-left">

      {/* Atmospheric Background Lights for main content */}
      <div className="absolute top-[600px] left-1/4 w-[600px] h-[600px] bg-brandBlue/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[900px] right-10 w-[500px] h-[500px] bg-brandSky/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Direct-Link Event Resolution Skeleton (avoids flashing all-events hero on direct /events/:slug visit or refresh) */}
      {isResolvingRouteEvent && (
        <>
          <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#0A1F3D] via-[#153F73] to-[#1E5494] text-white pt-24 pb-10 sm:pt-32 sm:pb-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
              <div className="h-9 w-40 rounded-full bg-white/15 animate-pulse" />
              <div className="h-10 sm:h-12 w-3/4 max-w-2xl rounded-2xl bg-white/15 animate-pulse" />
              <div className="h-4 w-2/3 max-w-xl rounded-full bg-white/10 animate-pulse" />
            </div>
          </section>
          <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 2xl:px-16 py-10">
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-6">
              {[220, 180, 240, 200, 210, 190, 230, 175].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}px` }}
                  className="break-inside-avoid rounded-2xl sm:rounded-3xl bg-slate-200/70 animate-pulse mb-4 sm:mb-6"
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* ─── 1. GRAND CELEBRATION EXHIBITION PAVILION & SHOWCASE FAN HERO ─── */}
      {/* ─── 1A. GRAND CELEBRATION EXHIBITION PAVILION HERO (ALL EVENTS VIEW) ─── */}
      {!selectedEvent && !isResolvingRouteEvent && (
        <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#0A1F3D] via-[#153F73] to-[#1E5494] text-white min-h-0 md:min-h-[100dvh] flex flex-col justify-between pt-[104px] pb-14 sm:pt-32 sm:pb-16 md:pt-32 md:pb-10 select-none">

          {/* Ambient atmospheric sunburst, subtle blurred cover tint (mobile), & celebratory flares */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {mobileHeroFanCards[0]?.image && (
              <img
                src={mobileHeroFanCards[0].image}
                alt=""
                aria-hidden="true"
                className="md:hidden absolute inset-0 w-full h-full object-cover object-center opacity-20 blur-xl scale-110 mix-blend-soft-light"
              />
            )}
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] md:w-[850px] h-[520px] md:h-[850px] bg-white/10 rounded-full blur-[120px] md:blur-[140px]" />
            <div className="absolute top-1/4 -left-48 w-[360px] md:w-[500px] h-[360px] md:h-[500px] bg-brandSky/20 rounded-full blur-[110px]" />
            <div className="absolute top-1/3 -right-48 w-[360px] md:w-[500px] h-[360px] md:h-[500px] bg-amber-300/10 rounded-full blur-[110px]" />
            <div className="absolute inset-0 opacity-35 mix-blend-overlay bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/25 via-transparent to-transparent" />
            <div
              className="md:hidden absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
                backgroundSize: '26px 26px'
              }}
            />
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              SUBTLE ARCHITECTURAL BACKDROP WATERMARK (Mobile — fluid vw prevents clipping)
              ══════════════════════════════════════════════════════════════════ */}
          <div className="md:hidden flex absolute top-[72px] sm:top-[82px] inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-4">
            <span className="font-headline font-black text-[clamp(15px,5.8vw,42px)] uppercase tracking-[0.07em] text-white/15 leading-none whitespace-nowrap text-center max-w-full">
              JERUSH CELEBRATIONS
            </span>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              GIANT ARCHITECTURAL BACKDROP TYPOGRAPHY: "JERUSH CELEBRATIONS"
              (Desktop & tablet — fluid vw ensures full text stays visible across all widths)
              ══════════════════════════════════════════════════════════════════ */}
          <div className="hidden md:flex absolute md:top-28 lg:top-32 xl:top-36 inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-6">
            <span className="font-headline font-black text-[clamp(48px,6.8vw,142px)] uppercase tracking-wider text-white/20 leading-none drop-shadow-sm whitespace-nowrap text-center">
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
                          onError={(e) => {
                            const el = e.currentTarget;
                            if (el.dataset.fallbackApplied === '1') {
                              el.onerror = null;
                              return;
                            }
                            el.dataset.fallbackApplied = '1';
                            el.src = resolveEventFallbackCover(card.fullTitle || card.title);
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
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
          <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 text-center flex-1 flex flex-col justify-center items-center w-full my-auto py-3 md:py-8">

            {/* Two-Color Title with Cursive Accent Font, conforming to 1.40 Line Height */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              style={{ lineHeight: 1.4 }}
              className="text-[28px] sm:text-5xl md:text-6xl font-headline font-black text-white leading-[1.4] tracking-tight drop-shadow-sm max-w-4xl mx-auto"
            >
              Moments of Joy, Milestones &amp;{' '}
              <span className="font-cursive font-normal text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-200 to-cyan-200 text-[42px] sm:text-6xl md:text-7xl lg:text-[76px] capitalize px-1 sm:px-2 tracking-normal inline-block overflow-visible drop-shadow-[0_2px_18px_rgba(14,165,233,0.45)]">
                Grand Celebrations
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="text-[13px] sm:text-base text-slate-100/90 font-normal leading-relaxed max-w-md sm:max-w-2xl mx-auto mt-3 sm:mt-4"
            >
              Explore our clinical inaugurations, surgical milestones, hospital anniversaries, and team celebrations across Jerush Centres of Excellence.
            </motion.p>

            {/* Compact Live Archive Counters + Scroll Action Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-5 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto"
            >
              {!loadingEvents && events.length > 0 && (
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-semibold text-sky-100 md:hidden shadow-sm">
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-sky-300" />
                    <strong className="text-white font-extrabold">{events.length}</strong> {events.length === 1 ? 'Album' : 'Albums'}
                  </span>
                  {totalPhotosCount > 0 && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-white/40" />
                      <span className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-sky-300" />
                        <strong className="text-white font-extrabold">{totalPhotosCount}</strong> Photos
                      </span>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('exhibition-gallery');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="py-2.5 sm:py-3 px-7 sm:px-8 rounded-full bg-white text-[#0F294D] md:bg-white/20 md:hover:bg-white/35 md:text-white backdrop-blur-md border border-white/60 md:border-white/50 font-headline font-bold text-xs sm:text-sm shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2 group"
              >
                <span>Browse All Albums</span>
                <ChevronDown className="w-4 h-4 text-brandBlue md:text-sky-200 group-hover:translate-y-0.5 transition-transform" />
              </button>
            </motion.div>

            {/* ── MOBILE LIVE FANNED ALBUM PHOTO SHOWCASE (tappable, clean unobstructed photos) ── */}
            {!loadingEvents && mobileHeroFanCards.length > 0 && (
              <div className="md:hidden relative w-full max-w-[440px] h-[152px] sm:h-[184px] mx-auto mt-5 mb-1 flex items-center justify-center">
                {/* Soft radial glow beneath the fanned album stack */}
                <div
                  className="absolute inset-x-10 bottom-1 h-20 rounded-full pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at center, rgba(125,211,252,0.35) 0%, transparent 72%)' }}
                />

                {mobileHeroFanCards.map((card, idx) => {
                  const total = mobileHeroFanCards.length;
                  let slot;
                  if (total === 1) {
                    slot = { x: 0, y: 0, rotate: 0, z: 30, opacity: 1, delay: 0.25, widthCls: 'w-[205px] sm:w-[240px]' };
                  } else if (total === 2) {
                    slot = idx === 0
                      ? { x: -56, y: 6, rotate: -6, z: 20, opacity: 1, delay: 0.25, widthCls: 'w-[162px] sm:w-[192px]' }
                      : { x: 56, y: -2, rotate: 6, z: 30, opacity: 1, delay: 0.33, widthCls: 'w-[162px] sm:w-[192px]' };
                  } else if (total === 4) {
                    const fourPresets = [
                      { x: -112, y: 18, rotate: -11, z: 10, opacity: 0.9, delay: 0.36, widthCls: 'w-[126px] sm:w-[152px]' },
                      { x: -38, y: 0, rotate: -4, z: 30, opacity: 1, delay: 0.24, widthCls: 'w-[152px] sm:w-[182px]' },
                      { x: 38, y: 2, rotate: 4, z: 25, opacity: 1, delay: 0.28, widthCls: 'w-[152px] sm:w-[182px]' },
                      { x: 112, y: 18, rotate: 11, z: 10, opacity: 0.9, delay: 0.36, widthCls: 'w-[126px] sm:w-[152px]' }
                    ];
                    slot = fourPresets[idx];
                  } else {
                    const presets = [
                      { x: 0, y: -2, rotate: 0, z: 30, opacity: 1, delay: 0.24, widthCls: 'w-[168px] sm:w-[202px]' },
                      { x: -86, y: 12, rotate: -8, z: 20, opacity: 0.96, delay: 0.32, widthCls: 'w-[140px] sm:w-[168px]' },
                      { x: 86, y: 12, rotate: 8, z: 20, opacity: 0.96, delay: 0.32, widthCls: 'w-[140px] sm:w-[168px]' },
                      { x: -152, y: 26, rotate: -15, z: 10, opacity: 0.86, delay: 0.4, widthCls: 'w-[116px] sm:w-[140px]' },
                      { x: 152, y: 26, rotate: 15, z: 10, opacity: 0.86, delay: 0.4, widthCls: 'w-[116px] sm:w-[140px]' }
                    ];
                    slot = presets[idx] || presets[0];
                  }

                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      aria-label={`Open ${card.title} album`}
                      onClick={() => {
                        const targetId = card.eventId || card.id;
                        const ev = events.find((e) => String(e.id) === String(targetId)) || {
                          id: targetId,
                          title: card.fullTitle,
                          event_date: card.date,
                          cover_image: card.image,
                          photo_count: card.photoCount
                        };
                        handleEventClick(ev);
                      }}
                      initial={{ opacity: 0, x: 0, y: 22, rotate: 0, scale: 0.9 }}
                      animate={{
                        opacity: slot.opacity,
                        x: slot.x,
                        y: slot.y,
                        rotate: slot.rotate,
                        scale: 1
                      }}
                      transition={{ duration: 0.92, delay: slot.delay, ease: [0.22, 1, 0.36, 1] }}
                      whileTap={{ scale: 0.96 }}
                      style={{ zIndex: slot.z }}
                      className={`absolute ${slot.widthCls} p-1.5 rounded-2xl bg-white/25 backdrop-blur-md border border-white/50 shadow-[0_14px_34px_rgba(6,18,40,0.45)] cursor-pointer focus:outline-none`}
                    >
                      <div className="absolute top-0 inset-x-3 h-[1px] bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none" />
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-900/30">
                        <img
                          src={card.image}
                          alt={card.title}
                          onError={(e) => {
                            const el = e.currentTarget;
                            if (el.dataset.fallbackApplied === '1') {
                              el.onerror = null;
                              return;
                            }
                            el.dataset.fallbackApplied = '1';
                            el.src = resolveEventFallbackCover(card.fullTitle || card.title);
                          }}
                          className="w-full h-full object-cover object-center block"
                          loading="eager"
                          decoding="async"
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}

          </div>
        </section>
      )}

      {/* ─── 1B. DETAILED EVENT EXHIBITION HERO BANNER (Full-width Dark Navy) ─── */}
      {selectedEvent && (
        <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#0A1F3D] via-[#153F73] to-[#1E5494] text-white pt-24 pb-8 sm:pt-32 sm:pb-14 lg:pt-36 lg:pb-16 select-none shadow-lg">
          {/* Cover image ambient background */}
          {selectedEvent.cover_image && (
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
              <img
                src={normalizeImageUrl(selectedEvent.cover_image)}
                alt=""
                onError={(e) => {
                  const el = e.currentTarget;
                  if (el.dataset.fallbackApplied === '1') {
                    el.onerror = null;
                    return;
                  }
                  el.dataset.fallbackApplied = '1';
                  el.src = resolveEventFallbackCover(selectedEvent);
                }}
                className="w-full h-full object-cover object-center opacity-25 scale-110 filter blur-sm"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A1F3D]/90 via-[#153F73]/85 to-[#0A1F3D]" />
            </div>
          )}

          {/* Atmospheric Lights */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] sm:w-[850px] h-[520px] sm:h-[850px] bg-white/10 rounded-full blur-[120px] sm:blur-[140px] pointer-events-none" />
          <div className="absolute top-1/4 -right-48 w-[360px] sm:w-[500px] h-[360px] sm:h-[500px] bg-brandSky/20 rounded-full blur-[110px] pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            {/* Top Navigation & Controls (Single crisp row on mobile) */}
            <div className="flex items-center justify-between gap-2 mb-5 sm:mb-6 pb-3.5 sm:pb-4 border-b border-white/20">
              <button
                onClick={handleBackToAllEvents}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 text-xs sm:text-sm font-headline font-bold shadow-md active:scale-95 transition-all cursor-pointer group shrink-0"
              >
                <ChevronLeft className="w-4 h-4 text-sky-200 group-hover:-translate-x-0.5 transition-transform" />
                <span className="sm:hidden">All Events</span>
                <span className="hidden sm:inline">Back to All Events</span>
              </button>

              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-white/15 backdrop-blur-md text-sky-200 border border-white/25 text-[11px] sm:text-xs font-bold shadow-sm shrink-0">
                <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brandSky" />
                <span className="text-white font-extrabold">
                  {loadingAlbumPhotos ? (selectedEvent.photo_count || displayedPhotos.length) : displayedPhotos.length}
                </span>
                <span className="sm:hidden">Photos</span>
                <span className="hidden sm:inline">Photos in Album</span>
              </div>
            </div>

            {/* Badges: Date + Category */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {selectedEvent.event_date && (
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold text-sky-200 uppercase tracking-wider bg-white/15 backdrop-blur-md px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-white/25 shadow-xs">
                  <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brandSky" />
                  <span>{selectedEvent.event_date}</span>
                </span>
              )}
              <span className="text-[10px] sm:text-xs font-bold text-white uppercase tracking-wider bg-brandSky/30 backdrop-blur-md px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-brandSky/50 shadow-xs">
                {getEventCategory(selectedEvent).badge}
              </span>
              <span className="hidden sm:inline-flex text-xs font-semibold text-slate-300 bg-white/10 px-3 py-1.5 rounded-full border border-white/15">
                Jerush Regional Centre
              </span>
            </div>

            {/* Event Headline conforming to 1.40 Line Height & Two-Color Title Convention */}
            {(() => {
              const words = String(selectedEvent.title || '').trim().split(/\s+/).filter(Boolean);
              const splitIdx = words.length > 2 ? Math.max(1, words.length - 2) : (words.length > 1 ? 1 : words.length);
              const basePart = words.slice(0, splitIdx).join(' ');
              const accentPart = words.slice(splitIdx).join(' ');
              return (
                <h1
                  style={{ lineHeight: 1.4 }}
                  className="font-headline font-black text-2xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-[1.4] max-w-4xl"
                >
                  {basePart}
                  {accentPart && (
                    <>
                      {' '}
                      <span className="bg-gradient-to-r from-brandSky via-sky-300 to-white bg-clip-text text-transparent">
                        {accentPart}
                      </span>
                    </>
                  )}
                </h1>
              );
            })()}

            {/* Description */}
            {selectedEvent.description && (
              <p className="mt-2.5 sm:mt-3 text-[13px] sm:text-base text-slate-200/95 leading-relaxed font-normal max-w-3xl">
                {selectedEvent.description}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ─── 2. MAIN CONTENT AREA: EXHIBITIONS GALLERY ─── */}
      {!isResolvingRouteEvent && (
      <div
        id="exhibition-gallery"
        className={`w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 2xl:px-16 relative z-10 pb-24 md:pb-14 ${
          !selectedEvent
            ? '-mt-5 md:mt-0 rounded-t-[28px] md:rounded-none bg-slate-50 pt-6 sm:pt-8 md:pt-12 shadow-[0_-12px_30px_rgba(10,31,61,0.18)] md:shadow-none'
            : 'pt-6 sm:pt-10 md:pt-12'
        }`}
      >

        {/* Section Heading above controls (When viewing all events) */}
        {!selectedEvent && (
          <div className="mb-4 sm:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 sm:border-b sm:border-slate-200/80 sm:pb-5">
            <div>
              <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-brandBlue font-headline">
                Photographic Archives
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-xl sm:text-3xl font-headline font-black text-slate-900 tracking-tight leading-[1.4] mt-0.5"
              >
                Explore Every{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Milestone &amp; Album
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md font-normal hidden sm:block">
              Filter by celebration category or select by year to explore our complete photographic history across all regional centres.
            </p>
          </div>
        )}

        {/* ─── 4. CONTROLS & FILTER BAR (Sleek 2-row borderless layout on mobile, unified toolbar on desktop) ─── */}
        {!selectedEvent && (
          <div className="mb-6 sm:mb-9">
            {/* Mobile & Tablet Compact Controls (< lg) */}
            <div className="lg:hidden space-y-3">
              {/* Row 1: Search Input + Compact Year Select Pill side-by-side */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search albums..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200/90 text-slate-900 text-xs font-medium rounded-full placeholder-slate-400 focus:outline-none focus:border-brandSky focus:ring-2 focus:ring-brandSky/15 transition-all shadow-xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {availableYears.length > 0 && (
                  <div className="relative shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-brandBlue absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      aria-label="Filter by year"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="appearance-none bg-white border border-slate-200/90 text-slate-800 text-xs font-headline font-bold rounded-full pl-8 pr-7 py-2.5 focus:outline-none focus:border-brandSky shadow-xs cursor-pointer"
                    >
                      <option value="all">All Years</option>
                      {availableYears.map((year) => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                )}
              </div>

              {/* Row 2: Clean edge-to-edge scrollable Category Pills (only populated categories) */}
              <div className="-mx-4 px-4 flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
                {CATEGORIES.map(cat => {
                  const count = cat.id === 'all'
                    ? events.length
                    : events.filter(e => getEventCategory(e).id === cat.id).length;
                  if (cat.id !== 'all' && count === 0) return null;
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-full text-[11px] font-headline font-bold tracking-wide transition-all duration-200 shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-md shadow-brandBlue/20'
                          : 'bg-white text-slate-600 border border-slate-200/90 hover:border-brandSky/40'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop Single-Row Filter Bar (lg+) */}
            <div className="hidden lg:flex items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-sm">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {CATEGORIES.map(cat => {
                  const count = cat.id === 'all'
                    ? events.length
                    : events.filter(e => getEventCategory(e).id === cat.id).length;
                  if (cat.id !== 'all' && count === 0) return null;
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-headline font-bold uppercase tracking-wider transition-all duration-200 shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-md shadow-brandBlue/20'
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
              <div className="flex items-center gap-2.5 shrink-0">
                {availableYears.length > 0 && (
                  <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/60 shadow-inner">
                    <button
                      type="button"
                      onClick={() => setSelectedYear('all')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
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
                        type="button"
                        onClick={() => setSelectedYear(year)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                          selectedYear === year
                            ? 'bg-white text-slate-900 shadow-xs font-bold'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative w-64">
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
                      type="button"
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 lg:gap-10">
                    {filteredEvents.map((ev) => {
                      const categoryInfo = getEventCategory(ev);
                      const photoCount = ev.photo_count || (ev.photos ? ev.photos.length : 0);
                      return (
                        <div
                          key={ev.id}
                          onClick={() => handleEventClick(ev)}
                          className="relative group cursor-pointer text-left flex flex-col md:p-2.5 md:-m-2.5"
                        >
                          {/* Physical Photo Deck Effect: Layer 2 (Desktop only for clean mobile alignment) */}
                          <div className="hidden md:block absolute inset-2.5 rounded-3xl bg-slate-200/50 transform rotate-1 group-hover:rotate-2.5 group-hover:scale-[1.01] group-hover:-translate-y-1.5 transition-transform duration-300 pointer-events-none" />

                          {/* Physical Photo Deck Effect: Layer 1 */}
                          <div className="hidden md:block absolute inset-2.5 rounded-3xl bg-slate-100 transform -rotate-1 group-hover:-rotate-2 group-hover:scale-[1.01] group-hover:-translate-y-2 transition-transform duration-300 pointer-events-none" />

                          {/* Main Card Surface with glitch-free CSS hover lift */}
                          <div className="relative bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm group-hover:shadow-2xl group-hover:border-brandSky/60 transform transition-all duration-300 ease-out md:group-hover:-translate-y-2 active:scale-[0.99] flex flex-col justify-between h-full">

                            <div>
                              {/* Clean, Unobstructed Cover Image Frame */}
                              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 p-2 sm:p-2.5">
                                <div className="w-full h-full rounded-xl sm:rounded-2xl overflow-hidden relative shadow-inner">
                                  <EventImage
                                    src={ev.cover_image}
                                    fallbackSrc={resolveEventFallbackCover(ev)}
                                    alt={ev.title}
                                    eager
                                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                                  />

                                  {/* Hover overlay hint (Desktop only) */}
                                  <div className="hidden md:flex absolute inset-0 bg-brandBlue/20 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center">
                                    <span className="px-4 py-2 rounded-xl bg-white text-slate-900 font-headline font-bold text-xs uppercase tracking-wider shadow-xl border border-slate-200 flex items-center gap-2 transform group-hover:scale-105 transition-transform">
                                      <Maximize2 className="w-3.5 h-3.5 text-brandBlue" /> Open Exhibition Album
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Card Content with Clean Metadata Row (Zero text overlays covering photos) */}
                              <div className="p-4 sm:p-6 pb-3 sm:pb-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                  <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-brandBlue bg-brandBlue/8 px-2.5 py-0.5 rounded-full">
                                    {categoryInfo.badge}
                                  </span>
                                  {ev.event_date && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                                      <Calendar className="w-3 h-3 text-brandSky shrink-0" />
                                      <span>{ev.event_date}</span>
                                    </span>
                                  )}
                                </div>
                                <h3 className="font-headline font-black text-base sm:text-xl leading-snug text-slate-900 group-hover:text-brandBlue transition-colors line-clamp-2">
                                  {ev.title}
                                </h3>
                                {ev.description && (
                                  <p className="text-slate-600 text-xs sm:text-sm mt-1.5 sm:mt-2.5 leading-relaxed line-clamp-2 font-normal">
                                    {ev.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Card Footer: Photo Count / Preview Strip & Explore Button */}
                            <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                              {/* Mini Photo Strip or Clean Photo Count Pill */}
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
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                                  <Layers className="w-3.5 h-3.5 text-brandSky" />
                                  <span>{photoCount > 0 ? `${photoCount} Photos` : 'Coming Soon'}</span>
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
              {/* Clean Photo Gallery Header Bar & Prominent Action Buttons */}
              <div className="pb-4 sm:pb-5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3">
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="font-headline font-black text-xl sm:text-2xl text-slate-900 leading-[1.4] tracking-tight"
                  >
                    Photo{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Gallery
                    </span>
                  </h2>
                  {!loadingAlbumPhotos && displayedPhotos.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brandBlue/8 border border-brandBlue/15 text-brandBlue text-[11px] font-headline font-extrabold">
                      <Layers className="w-3.5 h-3.5 text-brandSky" />
                      {displayedPhotos.length} {displayedPhotos.length === 1 ? 'Photo' : 'Photos'}
                    </span>
                  )}
                </div>

                {/* High-Contrast Action Buttons: Copy Link + Back to All Events */}
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyAlbumLink}
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white hover:bg-brandBlue/5 text-brandBlue border border-brandBlue/25 hover:border-brandBlue/50 text-xs font-headline font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
                    title="Copy direct link to this event album"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share Album</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleBackToAllEvents}
                    className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white hover:brightness-110 text-xs font-headline font-bold uppercase tracking-wider shadow-md shadow-brandBlue/20 hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>All Events</span>
                  </button>
                </div>
              </div>

              {/* Photos Masonry Column Grid (Crisp 2-column gallery on mobile, scaling up to 6 cols on wide screens) */}
              {loadingAlbumPhotos ? (
                <div className="columns-2 md:columns-3 lg:columns-4 2xl:columns-5 3xl:columns-6 gap-3 sm:gap-6 lg:gap-8 block">
                  {[220, 170, 250, 190, 230, 180, 210, 200].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}px` }}
                      className="break-inside-avoid rounded-2xl sm:rounded-3xl bg-slate-200/60 border border-slate-200 animate-pulse mb-3 sm:mb-6 lg:mb-8"
                    />
                  ))}
                </div>
              ) : displayedPhotos.length > 0 ? (
                <div className="columns-2 md:columns-3 lg:columns-4 2xl:columns-5 3xl:columns-6 gap-3 sm:gap-6 lg:gap-8 block">
                  {displayedPhotos.map((photo, index) => {
                    const originalIndex = (selectedEvent.photos || []).findIndex(p => p.id === photo.id);
                    const photoIdx = originalIndex !== -1 ? originalIndex : index;
                    const displayName = getImageDisplayName(photo, photoIdx, selectedEvent?.title);
                    return (
                      <div
                        key={photo.id || index}
                        onClick={() => openLightbox(photo, photoIdx)}
                        className="break-inside-avoid group relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 bg-white cursor-pointer shadow-sm hover:shadow-xl hover:border-brandSky/60 transform transition-all duration-300 ease-out sm:hover:-translate-y-1 sm:hover:scale-[1.01] active:scale-[0.98] mb-3 sm:mb-6 lg:mb-8"
                      >
                        <EventImage
                          src={photo.image_url}
                          alt={getSeoAltText(photo.image_url, selectedEvent?.title, photoIdx)}
                          aspect={photo.aspect}
                          eager={index < 12}
                          className="w-full h-auto"
                        />

                        {/* Hover Overlay & Expand Button (Desktop hover only — clean tap on mobile) */}
                        <div className="hidden sm:flex absolute inset-0 z-20 bg-gradient-to-t from-slate-900/80 via-slate-900/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-col justify-between p-4">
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
                      onClick={handleBackToAllEvents}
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
                    onClick={handleBackToAllEvents}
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
      )}

      {/* ─── 7. ULTRA-PREMIUM LIGHTBOX MODAL WITH TOUCH SWIPE & FILMSTRIP CAROUSEL ─── */}
      <AnimatePresence>
        {lightboxPhoto && (
          <div
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-between p-3 pb-5 sm:p-6 overflow-hidden"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX = e.changedTouches?.[0]?.clientX ?? null;
              if (endX !== null) {
                const deltaX = endX - touchStartXRef.current;
                if (Math.abs(deltaX) > 45) {
                  if (deltaX < 0) handleNextPhoto();
                  else handlePrevPhoto();
                }
              }
              touchStartXRef.current = null;
            }}
          >
            {/* True Deep Obsidian Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
              style={{ backgroundColor: 'rgba(2, 6, 23, 0.94)' }}
              className="absolute inset-0 bg-slate-950/95 backdrop-blur-md"
            />

            {/* Compact Floating Top Bar */}
            <div className="relative z-20 w-full flex items-center justify-center pointer-events-none pt-0.5">
              <div className="pointer-events-auto inline-flex items-center gap-2 sm:gap-3 max-w-[calc(100%-96px)] sm:max-w-2xl px-3.5 sm:px-5 py-2 rounded-full bg-slate-900/90 border border-white/15 shadow-2xl backdrop-blur-md">
                <span className="text-[11px] sm:text-xs font-headline font-extrabold text-brandSky tabular-nums shrink-0">
                  {lightboxIndex + 1} / {selectedEvent?.photos?.length || 0}
                </span>
                {getImageDisplayName(lightboxPhoto, lightboxIndex, selectedEvent?.title) && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-white/30 shrink-0" />
                    <span className="text-[11.5px] sm:text-[13px] font-headline font-bold text-white truncate">
                      {getImageDisplayName(lightboxPhoto, lightboxIndex, selectedEvent?.title)}
                    </span>
                  </>
                )}
              </div>

              <button
                onClick={() => setLightboxPhoto(null)}
                className="pointer-events-auto absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-all border border-white/20 shadow-xl backdrop-blur-md active:scale-90 focus:outline-none"
                title="Close (Esc)"
                aria-label="Close photo viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Lightbox Photo Display */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-w-[1800px] w-full flex-1 flex items-center justify-center z-10 py-2 min-h-0"
            >
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={normalizeImageUrl(lightboxPhoto.image_url)}
                  alt={getSeoAltText(lightboxPhoto.image_url, selectedEvent?.title, lightboxIndex)}
                  className="max-w-full max-h-[68vh] sm:max-h-[72vh] object-contain rounded-2xl shadow-2xl border border-white/20 bg-black/60 select-none"
                />

                {/* Glowing Circular Nav Buttons */}
                {selectedEvent && selectedEvent.photos && selectedEvent.photos.length > 1 && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); handlePrevPhoto(); }}
                      className="absolute left-1 sm:left-4 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-brandBlue hover:text-white border border-slate-200 text-slate-800 flex items-center justify-center transition-all shadow-xl active:scale-95 cursor-pointer backdrop-blur-md z-20 group"
                      title="Previous photo (←)"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleNextPhoto(); }}
                      className="absolute right-1 sm:right-4 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-brandBlue hover:text-white border border-slate-200 text-slate-800 flex items-center justify-center transition-all shadow-xl active:scale-95 cursor-pointer backdrop-blur-md z-20 group"
                      title="Next photo (→)"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>

            {/* Lightbox Bottom Thumbnail Filmstrip Carousel */}
            {selectedEvent && selectedEvent.photos && selectedEvent.photos.length > 1 && (
              <div className="relative z-20 w-full max-w-5xl py-2 px-2.5 sm:px-3 bg-slate-900/85 border border-white/15 rounded-2xl backdrop-blur-md shadow-2xl flex items-center gap-2 overflow-x-auto scrollbar-hide">
                {selectedEvent.photos.map((thumb, idx) => (
                  <button
                    key={thumb.id || idx}
                    onClick={() => { setLightboxPhoto(thumb); setLightboxIndex(idx); }}
                    className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer relative ${idx === lightboxIndex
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
