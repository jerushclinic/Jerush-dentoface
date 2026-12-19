import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Phone,
  PhoneCall,
  Globe,
  Search,
  Bell,
  X,
  ChevronDown,
  Building2,
  Calendar,
  Sparkles,
  Check,
  Home,
  Info,
  MapPin,
  Stethoscope,
  Smile,
  Plane,
  Users,
  BookOpen,
  Briefcase,
  Mail
} from 'lucide-react';
import MarqueeNewsBar from '../components/common/MarqueeNewsBar';

const renderDentalIconItem = (to, label, iconFile, handleLinkClick, isMobile = false) => {
  const iconSrc = iconFile ? `/images/icons/dental/${iconFile}` : null;
  if (isMobile) {
    return (
      <Link to={to} onClick={handleLinkClick} className="flex flex-row items-center gap-3 py-1.5 group w-full text-left">
        <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 p-1 shrink-0 group-hover:scale-105 group-hover:border-brandSky/60 transition-all overflow-hidden">
          {iconSrc ? (
            <>
              <img
                src={iconSrc}
                alt={label}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                }}
              />
              <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandSky">
                <Sparkles className="w-4 h-4" />
              </span>
            </>
          ) : (
            <span className="w-full h-full flex items-center justify-center text-brandSky">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
        </span>
        <span className="text-slate-200 font-medium text-[0.875rem] group-hover:text-white transition-colors leading-snug">{label}</span>
      </Link>
    );
  }

  return (
    <Link to={to} onClick={handleLinkClick} className="flex items-center gap-2.5 py-0.5 group text-slate-800 hover:text-brandBlue transition-all">
      <span className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50/90 via-sky-50/80 to-white border border-sky-100 p-1 shadow-[0_1px_4px_rgba(30,151,212,0.1)] shrink-0 group-hover:scale-105 group-hover:shadow-[0_3px_10px_rgba(30,151,212,0.2)] group-hover:border-brandSky/40 transition-all overflow-hidden">
        {iconSrc ? (
          <>
            <img
              src={iconSrc}
              alt={label}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
              }}
            />
            <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandBlue">
              <Sparkles className="w-3.5 h-3.5 text-brandSky" />
            </span>
          </>
        ) : (
          <span className="w-full h-full flex items-center justify-center text-brandBlue">
            <Sparkles className="w-3.5 h-3.5 text-brandSky" />
          </span>
        )}
      </span>
      <span className="font-semibold text-[13px] leading-tight group-hover:translate-x-0.5 transition-transform">{label}</span>
    </Link>
  );
};

const renderSkinIconItem = (to, label, iconFile, handleLinkClick, isMobile = false) => {
  const iconSrc = iconFile ? `/images/icons/skin/${iconFile}` : null;
  if (isMobile) {
    return (
      <Link to={to} onClick={handleLinkClick} className="flex flex-row items-center gap-3 py-1.5 group w-full text-left">
        <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 p-1 shrink-0 group-hover:scale-105 group-hover:border-brandSky/60 transition-all overflow-hidden">
          {iconSrc ? (
            <>
              <img
                src={iconSrc}
                alt={label}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                }}
              />
              <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandSky">
                <Sparkles className="w-4 h-4" />
              </span>
            </>
          ) : (
            <span className="w-full h-full flex items-center justify-center text-brandSky">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
        </span>
        <span className="text-slate-200 font-medium text-[0.875rem] group-hover:text-white transition-colors leading-snug">{label}</span>
      </Link>
    );
  }

  return (
    <Link to={to} onClick={handleLinkClick} className="flex items-center gap-2.5 py-0.5 group text-slate-800 hover:text-brandBlue transition-all">
      <span className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50/90 via-sky-50/80 to-white border border-sky-100 p-1 shadow-[0_1px_4px_rgba(30,151,212,0.1)] shrink-0 group-hover:scale-105 group-hover:shadow-[0_3px_10px_rgba(30,151,212,0.2)] group-hover:border-brandSky/40 transition-all overflow-hidden">
        {iconSrc ? (
          <>
            <img
              src={iconSrc}
              alt={label}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
              }}
            />
            <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandBlue">
              <Sparkles className="w-3.5 h-3.5 text-brandSky" />
            </span>
          </>
        ) : (
          <span className="w-full h-full flex items-center justify-center text-brandBlue">
            <Sparkles className="w-3.5 h-3.5 text-brandSky" />
          </span>
        )}
      </span>
      <span className="font-semibold text-[13px] leading-tight group-hover:translate-x-0.5 transition-transform">{label}</span>
    </Link>
  );
};

const renderHairIconItem = (to, label, iconFile, handleLinkClick, isMobile = false) => {
  const iconSrc = iconFile ? `/images/icons/hair/${iconFile}` : null;
  if (isMobile) {
    return (
      <Link to={to} onClick={handleLinkClick} className="flex flex-row items-center gap-3 py-1.5 group w-full text-left">
        <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 p-1 shrink-0 group-hover:scale-105 group-hover:border-brandSky/60 transition-all overflow-hidden">
          {iconSrc ? (
            <>
              <img
                src={iconSrc}
                alt={label}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                }}
              />
              <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandSky">
                <Sparkles className="w-4 h-4" />
              </span>
            </>
          ) : (
            <span className="w-full h-full flex items-center justify-center text-brandSky">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
        </span>
        <span className="text-slate-200 font-medium text-[0.875rem] group-hover:text-white transition-colors leading-snug">{label}</span>
      </Link>
    );
  }

  return (
    <Link to={to} onClick={handleLinkClick} className="flex items-center gap-2.5 py-0.5 group text-slate-800 hover:text-brandBlue transition-all">
      <span className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50/90 via-sky-50/80 to-white border border-sky-100 p-1 shadow-[0_1px_4px_rgba(30,151,212,0.1)] shrink-0 group-hover:scale-105 group-hover:shadow-[0_3px_10px_rgba(30,151,212,0.2)] group-hover:border-brandSky/40 transition-all overflow-hidden">
        {iconSrc ? (
          <>
            <img
              src={iconSrc}
              alt={label}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
              }}
            />
            <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandBlue">
              <Sparkles className="w-3.5 h-3.5 text-brandSky" />
            </span>
          </>
        ) : (
          <span className="w-full h-full flex items-center justify-center text-brandBlue">
            <Sparkles className="w-3.5 h-3.5 text-brandSky" />
          </span>
        )}
      </span>
      <span className="font-semibold text-[13px] leading-tight group-hover:translate-x-0.5 transition-transform">{label}</span>
    </Link>
  );
};

const renderBodyIconItem = (to, label, iconFile, handleLinkClick, isMobile = false) => {
  const iconSrc = iconFile ? `/images/icons/body/${iconFile}` : null;
  if (isMobile) {
    return (
      <Link to={to} onClick={handleLinkClick} className="flex flex-row items-center gap-3 py-1.5 group w-full text-left">
        <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 p-1 shrink-0 group-hover:scale-105 group-hover:border-brandSky/60 transition-all overflow-hidden">
          {iconSrc ? (
            <>
              <img
                src={iconSrc}
                alt={label}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                }}
              />
              <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandSky">
                <Sparkles className="w-4 h-4" />
              </span>
            </>
          ) : (
            <span className="w-full h-full flex items-center justify-center text-brandSky">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
        </span>
        <span className="text-slate-200 font-medium text-[0.875rem] group-hover:text-white transition-colors leading-snug">{label}</span>
      </Link>
    );
  }

  return (
    <Link to={to} onClick={handleLinkClick} className="flex items-center gap-2.5 py-0.5 group text-slate-800 hover:text-brandBlue transition-all">
      <span className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-50/90 via-sky-50/80 to-white border border-sky-100 p-1 shadow-[0_1px_4px_rgba(30,151,212,0.1)] shrink-0 group-hover:scale-105 group-hover:shadow-[0_3px_10px_rgba(30,151,212,0.2)] group-hover:border-brandSky/40 transition-all overflow-hidden">
        {iconSrc ? (
          <>
            <img
              src={iconSrc}
              alt={label}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
              }}
            />
            <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandBlue">
              <Sparkles className="w-3.5 h-3.5 text-brandSky" />
            </span>
          </>
        ) : (
          <span className="w-full h-full flex items-center justify-center text-brandBlue">
            <Sparkles className="w-3.5 h-3.5 text-brandSky" />
          </span>
        )}
      </span>
      <span className="font-semibold text-[13px] leading-tight group-hover:translate-x-0.5 transition-transform">{label}</span>
    </Link>
  );
};

const MOBILE_SCREEN_TITLES = {
  root: 'Menu',
  about: 'About Jerush',
  'about-story': 'The Jerush Story',
  'about-leadership': 'Leadership',
  'about-team': 'Doctors & Specialists',
  centres: 'Our Centres',
  services: 'Medical Services',
  'services-dental': 'Dental Care',
  'services-skin': 'Skin & Laser',
  'services-hair': 'Hair Restoration',
  'services-body': 'Body Contouring',
  stories: 'Smile Stories'
};

const renderMobileTreatmentItem = (to, label, iconFile, folder, handleLinkClick) => {
  const iconSrc = iconFile ? `/images/icons/${folder}/${iconFile}` : null;
  return (
    <Link
      key={to + label}
      to={to}
      onClick={handleLinkClick}
      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-brandSky/50 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-all group"
    >
      <span className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-sky-50/70 border border-sky-100 p-1 shrink-0 group-hover:border-sky-200 transition-colors overflow-hidden">
        {iconSrc ? (
          <>
            <img
              src={iconSrc}
              alt={label}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
              }}
            />
            <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-brandBlue">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          </>
        ) : (
          <span className="w-full h-full flex items-center justify-center text-brandBlue">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
        )}
      </span>
      <span className="text-[12px] font-semibold text-slate-800 group-hover:text-brandBlue transition-colors leading-snug line-clamp-2">
        {label}
      </span>
    </Link>
  );
};


export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const normalizedPath = (location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  const hasHeroBanner = normalizedPath === '/' ||
    normalizedPath === '/about' ||
    normalizedPath === '/about/milestones-legacy' ||
    normalizedPath === '/careers' ||
    normalizedPath === '/doctors' ||
    normalizedPath === '/find-doctors' ||
    normalizedPath === '/events' ||
    normalizedPath.startsWith('/events/') ||
    normalizedPath === '/medical-tourism' ||
    normalizedPath === '/video-testimonials';
  const isLightHeroBanner =
    normalizedPath === '/about' ||
    normalizedPath === '/about/milestones-legacy' ||
    normalizedPath === '/video-testimonials';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileNavStack, setMobileNavStack] = useState(['root']);
  const mobileDrawerBodyRef = useRef(null);
  const currentScreen = mobileNavStack[mobileNavStack.length - 1] || 'root';
  const previousScreen = mobileNavStack.length > 1 ? mobileNavStack[mobileNavStack.length - 2] : 'root';
  const scrollDrawerTop = () => {
    if (mobileDrawerBodyRef.current) mobileDrawerBodyRef.current.scrollTop = 0;
  };
  const pushNav = (screen) => {
    setMobileNavStack((prev) => [...prev, screen]);
    scrollDrawerTop();
  };
  const popNav = () => {
    setMobileNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['root']));
    scrollDrawerTop();
  };
  const resetNav = () => {
    setMobileNavStack(['root']);
    scrollDrawerTop();
  };

  const [activeAccordion, setActiveAccordion] = useState(null);
  const [activeSubAccordion, setActiveSubAccordion] = useState(null);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileLangOpen, setMobileLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavHidden, setIsNavHidden] = useState(false);
  const isTransparentNav = hasHeroBanner && !isScrolled;
  const navLogoSrc =
    isTransparentNav && !isLightHeroBanner
      ? '/images/logo/logo-white.webp'
      : '/images/logo/logo-black.webp';
  const isScrolledRef = useRef(false);
  const isNavHiddenRef = useRef(false);
  const lastScrollY = useRef(0);
  const headerRef = useRef(null);

  // Preload alternate navbar logo so transparent <-> solid swap is instant with zero flicker
  useEffect(() => {
    const preloadWhite = new Image();
    preloadWhite.src = '/images/logo/logo-white.webp';
    const preloadBlack = new Image();
    preloadBlack.src = '/images/logo/logo-black.webp';
  }, []);

  // Dynamically measure header and topbar heights and set CSS variables cleanly (without thrashing mid-scroll)
  useEffect(() => {
    let prevHeaderH = -1;
    let prevTopbarH = -1;
    let measureRaf = 0;

    const updateHeaderHeights = () => {
      if (measureRaf) return;
      measureRaf = window.requestAnimationFrame(() => {
        measureRaf = 0;
        if (headerRef.current) {
          const height = Math.round(headerRef.current.offsetHeight);
          if (height > 0 && height !== prevHeaderH) {
            prevHeaderH = height;
            document.documentElement.style.setProperty('--header-height', `${height}px`);
          }
        }
        const topbarEl = document.querySelector('.jerush-topbar');
        const nextTopbarH =
          topbarEl && window.innerWidth >= 1281
            ? topbarEl.offsetHeight > 10
              ? Math.round(topbarEl.offsetHeight)
              : 44
            : 0;
        if (nextTopbarH !== prevTopbarH) {
          prevTopbarH = nextTopbarH;
          document.documentElement.style.setProperty('--topbar-height', `${nextTopbarH}px`);
        }
      });
    };

    updateHeaderHeights();

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateHeaderHeights);
      if (headerRef.current) resizeObserver.observe(headerRef.current);
      const topbarEl = document.querySelector('.jerush-topbar');
      if (topbarEl) resizeObserver.observe(topbarEl);
    }
    window.addEventListener('resize', updateHeaderHeights, { passive: true });

    return () => {
      if (measureRaf) window.cancelAnimationFrame(measureRaf);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', updateHeaderHeights);
    };
  }, []);

  // Desktop Megamenu Category tabs state
  const [aboutActiveTab, setAboutActiveTab] = useState('about-legacy');
  const [treatmentsActiveTab, setTreatmentsActiveTab] = useState('dental-services');
  const [galleryActiveTab, setGalleryActiveTab] = useState('gallery-media');
  const [activeHoverMenu, setActiveHoverMenu] = useState(null);
  const hoverTimeoutRef = useRef(null);

  const handleMenuEnter = (menu) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setActiveHoverMenu(menu);
  };

  const handleMenuLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveHoverMenu(null);
      hoverTimeoutRef.current = null;
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  // Synchronize nav-hidden class on <html> document element for smooth sticky sub-nav coordination
  useEffect(() => {
    if (isNavHidden) {
      document.documentElement.classList.add('nav-hidden');
    } else {
      document.documentElement.classList.remove('nav-hidden');
    }
    return () => {
      document.documentElement.classList.remove('nav-hidden');
    };
  }, [isNavHidden]);

  // Listen for programmatic subnav scroll events to immediately hide header
  useEffect(() => {
    const handleHideNav = () => {
      isNavHiddenRef.current = true;
      setIsNavHidden(true);
      document.documentElement.classList.add('nav-hidden');
    };
    window.addEventListener('jerush:hide-nav', handleHideNav);
    return () => window.removeEventListener('jerush:hide-nav', handleHideNav);
  }, []);

  // Handle scroll events for sticky header and smooth hide-on-scroll-down / show-on-scroll-up
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const safeScrollY = Math.max(0, window.scrollY);

          // Scrolled state: update React state ONLY when boolean crosses threshold
          const nextScrolled = safeScrollY > 40;
          if (nextScrolled !== isScrolledRef.current) {
            isScrolledRef.current = nextScrolled;
            setIsScrolled(nextScrolled);
          }

          // If mobile menu is open, keep navbar visible
          if (isMobileMenuOpen) {
            if (isNavHiddenRef.current) {
              isNavHiddenRef.current = false;
              setIsNavHidden(false);
            }
            lastScrollY.current = safeScrollY;
            ticking = false;
            return;
          }

          // When near the top of the page, always show navbar
          if (safeScrollY <= 60) {
            if (isNavHiddenRef.current) {
              isNavHiddenRef.current = false;
              setIsNavHidden(false);
            }
            lastScrollY.current = safeScrollY;
          } else {
            // If programmatic subnav scrolling is active, maintain hidden header
            if (window.__jerush_subnav_scrolling) {
              if (!isNavHiddenRef.current) {
                isNavHiddenRef.current = true;
                setIsNavHidden(true);
              }
              lastScrollY.current = safeScrollY;
              ticking = false;
              return;
            }

            const scrollDelta = safeScrollY - lastScrollY.current;
            const maxScroll = (document.documentElement.scrollHeight || document.body.scrollHeight) - window.innerHeight;
            const isNearBottom = maxScroll > 0 && safeScrollY >= maxScroll - 25;

            // Scroll down: hide navbar smoothly once past banner threshold
            if (scrollDelta > 8 && safeScrollY > 90) {
              if (!isNavHiddenRef.current) {
                isNavHiddenRef.current = true;
                setIsNavHidden(true);
                setActiveHoverMenu(null);
                setLangDropdownOpen(false);
                setMobileLangOpen(false);
              }
              lastScrollY.current = safeScrollY;
            }
            // Scroll up: reveal navbar smoothly unless bouncing at page bottom
            else if (scrollDelta < -6 && !isNearBottom) {
              if (isNavHiddenRef.current) {
                isNavHiddenRef.current = false;
                setIsNavHidden(false);
              }
              lastScrollY.current = safeScrollY;
            }
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileMenuOpen]);

  // Load translation state from cookie on mount
  useEffect(() => {
    const getTranslateCookie = () => {
      const match = document.cookie.match(/googtrans=\/en\/([a-z]{2})/);
      return match ? match[1] : 'en';
    };
    setSelectedLang(getTranslateCookie());
  }, []);

  // Handle window resize to automatically close mobile drawer on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1281) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Reset navigation and scroll states on page navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
    resetNav();
    isScrolledRef.current = false;
    isNavHiddenRef.current = false;
    setIsScrolled(false);
    setIsNavHidden(false);
    setActiveHoverMenu(null);
    lastScrollY.current = 0;
    document.documentElement.classList.remove('nav-hidden');
  }, [location.pathname]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('jerush-mobile-nav-open');
    } else {
      document.body.classList.remove('jerush-mobile-nav-open');
      resetNav();
      setLangDropdownOpen(false);
    }
    return () => {
      document.body.classList.remove('jerush-mobile-nav-open');
    };
  }, [isMobileMenuOpen]);

  const toggleLangDropdown = () => setLangDropdownOpen(!langDropdownOpen);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.jerush-lang-selector')) {
        setLangDropdownOpen(false);
        setMobileLangOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const selectLanguage = (langCode) => {
    setSelectedLang(langCode);
    setLangDropdownOpen(false);
    setMobileLangOpen(false);

    const domain = window.location.hostname;

    // 1. Clear existing conflicting cookies
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${domain};`;
    if (domain !== 'localhost' && domain !== '127.0.0.1') {
      const parts = domain.split('.');
      if (parts.length > 2) {
        const parentDomain = parts.slice(-2).join('.');
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${parentDomain};`;
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${parentDomain};`;
      }
    }

    // 2. Set the new cookie value
    const cookieVal = `/en/${langCode}`;
    document.cookie = `googtrans=${cookieVal}; path=/;`;
    if (domain !== 'localhost' && domain !== '127.0.0.1') {
      document.cookie = `googtrans=${cookieVal}; path=/; domain=.${domain}`;
    }

    // 3. Force reload to ensure Google Translate element initializes clean translation
    window.location.reload();
  };

  const [isForceClosed, setIsForceClosed] = useState(false);

  const handleLinkClick = () => {
    setIsForceClosed(true);
    setActiveHoverMenu(null);
    setTimeout(() => setIsForceClosed(false), 350);
    setIsMobileMenuOpen(false);
    resetNav();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleScrollToSection = (sectionId, e) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  // Toggle Accordion for Mobile Drawer
  const handleAccordionToggle = (menuName) => {
    setActiveAccordion(activeAccordion === menuName ? null : menuName);
    setActiveSubAccordion(null);
  };

  const handleSubAccordionToggle = (subMenuName) => {
    setActiveSubAccordion(activeSubAccordion === subMenuName ? null : subMenuName);
  };

  const langLabels = {
    en: 'en',
    ta: 'ta',
    ar: 'ar',
    hi: 'hi',
    ml: 'ml',
    te: 'te',
  };

  const langRegions = {
    en: 'us',
    ta: 'in',
    ar: 'ae',
    hi: 'in',
    ml: 'in',
    te: 'in',
  };

  // Shared Desktop Megamenu Quick Links list
  const renderQuickLinks = () => (
    <div className="jerush-megamenu-quicklinks">
      <h5 className="jerush-ql-title">Quick Links</h5>
      <div className="jerush-ql-list">
        {/* Emergency Support */}
        <a href="tel:+919489160055" className="jerush-ql-item ql-item-emergency">
          <div className="jerush-ql-item-icon">
            <svg className="jerush-ql-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
          </div>
          <div className="jerush-ql-item-text">
            <span className="jerush-ql-item-label">Emergency Support</span>
            <span className="jerush-ql-item-val">+91 94891 60055</span>
          </div>
          <svg className="jerush-ql-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </a>

        {/* Dubai Helpline */}
        <a href="tel:+971507253105" className="jerush-ql-item ql-item-dubai">
          <div className="jerush-ql-item-icon">
            <svg className="jerush-ql-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
          </div>
          <div className="jerush-ql-item-text">
            <span className="jerush-ql-item-label">Dubai Helpline</span>
            <span className="jerush-ql-item-val">+971 50725 3105</span>
          </div>
          <svg className="jerush-ql-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </a>

        {/* General Inquiry */}
        <a href="tel:+919751010107" className="jerush-ql-item ql-item-inquiry">
          <div className="jerush-ql-item-icon">
            <svg className="jerush-ql-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div className="jerush-ql-item-text">
            <span className="jerush-ql-item-label">General Inquiry</span>
            <span className="jerush-ql-item-val">+91 97510 10107</span>
          </div>
          <svg className="jerush-ql-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </a>

        {/* Online Booking */}
        <Link to="/contact" onClick={handleLinkClick} className="jerush-ql-item ql-item-appointment">
          <div className="jerush-ql-item-icon">
            <svg className="jerush-ql-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <div className="jerush-ql-item-text">
            <span className="jerush-ql-item-label">Online Booking</span>
            <span className="jerush-ql-item-val">Book Appointment</span>
          </div>
          <svg className="jerush-ql-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </Link>

        {/* Our Specialists */}
        <Link to="/find-doctors" onClick={handleLinkClick} className="jerush-ql-item ql-item-doctors">
          <div className="jerush-ql-item-icon">
            <svg className="jerush-ql-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div className="jerush-ql-item-text">
            <span className="jerush-ql-item-label">Our Specialists</span>
            <span className="jerush-ql-item-val">Find Doctors</span>
          </div>
          <svg className="jerush-ql-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </Link>

        {/* Contact Us */}
        <Link to="/contact" onClick={handleLinkClick} className="jerush-ql-item ql-item-contact">
          <div className="jerush-ql-item-icon">
            <svg className="jerush-ql-icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
          </div>
          <div className="jerush-ql-item-text">
            <span className="jerush-ql-item-label">Clinic Locations</span>
            <span className="jerush-ql-item-val">Contact Us</span>
          </div>
          <svg className="jerush-ql-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="jerush-wrapper">
      {/* Top Bar / Contact Information Area */}
      <div className="jerush-topbar">
        <div className="jerush-container">
          <div className="jerush-topbar-inner">
            <div className="jerush-topbar-contacts">
              <a href="tel:+919489160055" className="jerush-contact-item">
                <svg className="jerush-icon shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span className="jerush-loc-name">Thuckalay:</span>
                <span className="jerush-loc-phone">+91 94891 60055</span>
              </a>
              <a href="tel:+919489160011" className="jerush-contact-item">
                <svg className="jerush-icon shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span className="jerush-loc-name">Trichy:</span>
                <span className="jerush-loc-phone">+91 94891 60011</span>
              </a>
              <a href="tel:+919751010107" className="jerush-contact-item">
                <svg className="jerush-icon shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span className="jerush-loc-name">Chennai:</span>
                <span className="jerush-loc-phone">+91 97510 10107</span>
              </a>
              <a href="tel:+971507253105" className="jerush-contact-item">
                <svg className="jerush-icon shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span className="jerush-loc-name">Dubai:</span>
                <span className="jerush-loc-phone">+971 50725 3105</span>
              </a>

              {/* Book Appointment CTA Button Placed Next to Dubai */}
              <Link
                to="/contact"
                onClick={handleLinkClick}
                className="jerush-topbar-cta inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-brandSky to-[#1686bd] hover:from-[#38bdf8] hover:to-brandSky text-white font-headline font-bold text-xs shadow-xs hover:shadow transition-all uppercase tracking-wider shrink-0 ml-1"
              >
                <svg className="w-3.5 h-3.5 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar Anchor & Wrapper to prevent layout shift */}
      <div className={`jerush-header-placeholder ${hasHeroBanner ? 'has-hero-banner' : ''} ${isScrolled ? 'is-scrolled' : ''}`}>
        <header
          ref={headerRef}
          className={`jerush-header ${hasHeroBanner ? 'hero-banner-header' : 'non-home-header'} ${isLightHeroBanner ? 'light-hero-header' : ''} ${isScrolled ? 'sticky-nav is-fixed mobile-scrolled' : ''} ${isNavHidden ? 'nav-hide' : ''}`}
        >
          {/* Top Marquee News Bar */}
          <MarqueeNewsBar />

          <div className="jerush-container">
            <div className="jerush-navbar jerush-split-navbar">
              {/* Mobile & Tablet Navigation Header (<= 1280px including Nest Hub Max) */}
              <div className="flex min-[1281px]:hidden items-center justify-between gap-2.5 sm:gap-3 w-full h-full">
                {/* Brand Logo */}
                <div className="jerush-logo min-w-0 shrink">
                  <Link to="/" onClick={handleLinkClick} rel="home">
                    <img
                      src={navLogoSrc}
                      alt="Jerush Logo"
                      className="jerush-logo-img"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const fallback = document.getElementById('mobile-logo-text-fallback');
                        if (fallback) fallback.style.display = 'block';
                      }}
                    />
                    <span id="mobile-logo-text-fallback" style={{ display: 'none' }} className="jerush-logo-text">JERUSH DENTOFACE</span>
                  </Link>
                </div>

                {/* Mobile Right Controls: Book Appt CTA + Language Switcher + Hamburger */}
                <div className="jerush-mobile-right-actions">
                  {/* Mobile Book Appointment Button (Circle Icon on Phone, Pill on Tablet) */}
                  <Link
                    to="/contact"
                    onClick={handleLinkClick}
                    title="Book Appointment"
                    aria-label="Book Appointment"
                    className="jerush-mobile-top-cta shrink-0"
                  >
                    <svg className="w-4 h-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span className="hidden sm:inline lg:hidden">Book Appt</span>
                    <span className="hidden lg:inline">Book Appointment</span>
                  </Link>

                  {/* Mobile Language Selector Dropdown */}
                  <div className="jerush-lang-selector relative notranslate z-30 shrink-0">
                    <button
                      type="button"
                      id="mobileLangSelectBtn"
                      onClick={() => setMobileLangOpen(!mobileLangOpen)}
                      aria-haspopup="true"
                      aria-expanded={mobileLangOpen}
                    >
                      <span className="uppercase">{selectedLang}</span>
                      <svg className="w-3 h-3 arrow-icon shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {mobileLangOpen && (
                      <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50">
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('en'); setMobileLangOpen(false); }} className={`lang-dropdown-item ${selectedLang === 'en' ? 'active' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="lang-country-code">US</span>
                            <span className="lang-name">English</span>
                          </span>
                          {selectedLang === 'en' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('ta'); setMobileLangOpen(false); }} className={`lang-dropdown-item ${selectedLang === 'ta' ? 'active' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Tamil</span>
                          </span>
                          {selectedLang === 'ta' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('ar'); setMobileLangOpen(false); }} className={`lang-dropdown-item ${selectedLang === 'ar' ? 'active' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="lang-country-code">AE</span>
                            <span className="lang-name">Arabic</span>
                          </span>
                          {selectedLang === 'ar' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('hi'); setMobileLangOpen(false); }} className={`lang-dropdown-item ${selectedLang === 'hi' ? 'active' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Hindi</span>
                          </span>
                          {selectedLang === 'hi' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('ml'); setMobileLangOpen(false); }} className={`lang-dropdown-item ${selectedLang === 'ml' ? 'active' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Malayalam</span>
                          </span>
                          {selectedLang === 'ml' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('te'); setMobileLangOpen(false); }} className={`lang-dropdown-item ${selectedLang === 'te' ? 'active' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Telugu</span>
                          </span>
                          {selectedLang === 'te' && <span className="lang-checkmark">✓</span>}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Mobile Menu Toggle Button (Hamburger) */}
                  <button
                    className="jerush-hamburger"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-expanded={isMobileMenuOpen}
                    aria-label="Toggle Navigation"
                  >
                    <span className="jerush-bar"></span>
                    <span className="jerush-bar"></span>
                    <span className="jerush-bar"></span>
                  </button>
                </div>
              </div>

              {/* Desktop Left Wing (4 Tabs): Home, About Jerush, Medical Services, Smile Stories */}
              <div className="hidden min-[1281px]:flex jerush-nav-wing jerush-nav-wing-left">
                <nav className="jerush-nav" aria-label="Main Navigation Left Wing" onMouseLeave={handleMenuLeave}>
                  <ul className="jerush-nav-list">

                    {/* Home Nav Link */}
                    <li className="jerush-nav-item" onMouseEnter={() => handleMenuEnter(null)}>
                      <NavLink to="/" className={({ isActive }) => `jerush-nav-link ${isActive && location.pathname === '/' ? 'active-trigger' : ''}`} onClick={handleLinkClick}>
                        Home
                      </NavLink>
                    </li>

                    {/* About Us Mega Menu Trigger */}
                    <li className={`jerush-nav-item jerush-mega-trigger ${activeHoverMenu === 'about' ? 'open' : ''}`}>
                      <Link
                        to="/about"
                        onClick={handleLinkClick}
                        onMouseEnter={() => handleMenuEnter('about')}
                        onMouseLeave={handleMenuLeave}
                        className="jerush-nav-link font-headline"
                      >
                        About Jerush <span className="jerush-arrow"></span>
                      </Link>

                      {/* About Us Mega Menu Panel - Clean Multi-Column Layout (No Vertical Tabs) */}
                      <div
                        className={`jerush-megamenu ${isForceClosed ? 'force-closed' : ''}`}
                        onMouseEnter={() => handleMenuEnter('about')}
                        onMouseLeave={handleMenuLeave}
                      >
                        <div className="jerush-megamenu-inner">
                          {/* Full-width Multi-Column Content */}
                          <div className="jerush-megamenu-content !p-6 flex-grow">
                            <div className="grid grid-cols-4 gap-6">
                              {/* Col 1: Our Legacy & History */}
                              <div className="jerush-grid-column">
                                <h5 className="font-headline font-bold text-sm text-primary mb-3 pb-2 border-b border-slate-200/80">Our Legacy</h5>
                                <ul className="space-y-2">
                                  <li><Link to="/about" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">About Our Hospital</Link></li>
                                  <li><Link to="/about/milestones-legacy" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Milestones &amp; Legacy</Link></li>
                                  <li><Link to="/technologies" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Advanced Technologies</Link></li>
                                  {/* Temporarily disabled for future re-enable
                                  <li><Link to="/about" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Modern Facilities</Link></li>
                                  <li><Link to="/about" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Precision Diagnostics</Link></li>
                                  */}
                                </ul>
                              </div>

                              {/* Col 2: Leadership */}
                              <div className="jerush-grid-column">
                                <h5 className="font-headline font-bold text-sm text-primary mb-3 pb-2 border-b border-slate-200/80">Leadership</h5>
                                <ul className="space-y-2">
                                  <li><Link to="/leadership/dr-a-bladbin-chairman-founder" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Dr. A. Bladbin (Chairman & Founder)</Link></li>
                                  <li><Link to="/leadership/dr-c-binila-bladbin-managing-director" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Dr. C. Binila Bladbin (MD)</Link></li>
                                  <li><Link to="/leadership/dr-a-prabin-chief-executive-officer" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Dr. A. Prabin (CEO)</Link></li>
                                  <li><Link to="/leadership/mr-rajesh-kumar-pious-manager-jerush-groups" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Mr. Rajesh Kumar Pious (Manager, Jerush Groups)</Link></li>
                                </ul>
                              </div>

                              {/* Col 3: Medical Team & Care */}
                              <div className="jerush-grid-column">
                                <h5 className="font-headline font-bold text-sm text-primary mb-3 pb-2 border-b border-slate-200/80">Doctors & Team</h5>
                                <ul className="space-y-2">
                                  <li><Link to="/find-doctors" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Find Doctors</Link></li>
                                  {/* Temporarily disabled for future re-enable
                                  <li><Link to="/meet-our-team" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Clinical & Support Team</Link></li>
                                  <li><Link to="/careers" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Careers at Jerush</Link></li>
                                  <li><Link to="/events" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Events & Seminars</Link></li>
                                  */}
                                </ul>
                              </div>

                              {/* Col 4: Quality & Ethics */}
                              <div className="jerush-grid-column">
                                <h5 className="font-headline font-bold text-sm text-primary mb-3 pb-2 border-b border-slate-200/80">Quality & Standards</h5>
                                <ul className="space-y-2">
                                  {/* Temporarily disabled for future re-enable
                                  <li><Link to="/about/clinical-excellence" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Clinical Excellence</Link></li>
                                  */}
                                  <li><Link to="/about/ethical-healthcare" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Ethical Healthcare</Link></li>
                                  <li><Link to="/editorial-standards" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Editorial Standards</Link></li>
                                  <li><Link to="/reviews" onClick={handleLinkClick} className="text-xs font-semibold text-slate-700 hover:text-brandBlue transition-colors block">Patient Reviews</Link></li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          {/* Right Sidebar: Quick Links */}
                          {renderQuickLinks()}
                        </div>
                      </div>
                    </li>

                    {/* Medical Services Mega Menu Trigger */}
                    <li className={`jerush-nav-item jerush-mega-trigger ${activeHoverMenu === 'treatments' ? 'open' : ''}`}>
                      <Link
                        to="/medical-services"
                        onClick={handleLinkClick}
                        onMouseEnter={() => handleMenuEnter('treatments')}
                        onMouseLeave={handleMenuLeave}
                        className="jerush-nav-link font-headline"
                      >
                        Medical Services <span className="jerush-arrow"></span>
                      </Link>

                      {/* Treatments Mega Menu Panel */}
                      <div
                        className={`jerush-megamenu ${isForceClosed ? 'force-closed' : ''}`}
                        onMouseEnter={() => handleMenuEnter('treatments')}
                        onMouseLeave={handleMenuLeave}
                      >
                        <div className="jerush-megamenu-inner">
                          {/* Left Sidebar Categories */}
                          <div className="jerush-megamenu-sidebar">
                            <button
                              className={`jerush-category-tab ${treatmentsActiveTab === 'dental-services' ? 'active' : ''}`}
                              onMouseEnter={() => setTreatmentsActiveTab('dental-services')}
                              onClick={() => setTreatmentsActiveTab('dental-services')}
                            >
                              <span className="flex items-center gap-3 pointer-events-none">
                                <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-slate-950 border border-brandSky/60 shadow-[0_0_10px_rgba(30,151,212,0.5)] overflow-hidden shrink-0 isolate pointer-events-none">
                                  <img src="/gifs/dental-care.gif" alt="Dental Treatments" loading="eager" className="w-full h-full object-cover scale-110 pointer-events-none" />
                                  <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-brandSky/40 pointer-events-none" />
                                </span>
                                <span>Dental Treatments</span>
                              </span>
                              <span className="jerush-tab-arrow"></span>
                            </button>
                            <button
                              className={`jerush-category-tab ${treatmentsActiveTab === 'cosmetic-dermatology' ? 'active' : ''}`}
                              onMouseEnter={() => setTreatmentsActiveTab('cosmetic-dermatology')}
                              onClick={() => setTreatmentsActiveTab('cosmetic-dermatology')}
                            >
                              <span className="flex items-center gap-3 pointer-events-none">
                                <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-slate-950 border border-brandSky/60 shadow-[0_0_10px_rgba(30,151,212,0.5)] overflow-hidden shrink-0 isolate pointer-events-none">
                                  <img src="/gifs/cosmetic.gif" alt="Skin & Laser Treatments" loading="eager" className="w-full h-full object-cover scale-110 pointer-events-none" />
                                  <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-brandSky/40 pointer-events-none" />
                                </span>
                                <span>Skin & Laser Treatments</span>
                              </span>
                              <span className="jerush-tab-arrow"></span>
                            </button>
                            <button
                              className={`jerush-category-tab ${treatmentsActiveTab === 'hair-restoration' ? 'active' : ''}`}
                              onMouseEnter={() => setTreatmentsActiveTab('hair-restoration')}
                              onClick={() => setTreatmentsActiveTab('hair-restoration')}
                            >
                              <span className="flex items-center gap-3 pointer-events-none">
                                <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-slate-950 border border-brandSky/60 shadow-[0_0_10px_rgba(30,151,212,0.5)] overflow-hidden shrink-0 isolate pointer-events-none">
                                  <img src="/gifs/hair.gif" alt="Hair Restoration" loading="eager" className="w-full h-full object-cover scale-110 pointer-events-none" />
                                  <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-brandSky/40 pointer-events-none" />
                                </span>
                                <span>Hair Restoration</span>
                              </span>
                              <span className="jerush-tab-arrow"></span>
                            </button>
                            <button
                              className={`jerush-category-tab ${treatmentsActiveTab === 'body-contouring' ? 'active' : ''}`}
                              onMouseEnter={() => setTreatmentsActiveTab('body-contouring')}
                              onClick={() => setTreatmentsActiveTab('body-contouring')}
                            >
                              <span className="flex items-center gap-3 pointer-events-none">
                                <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-slate-950 border border-brandSky/60 shadow-[0_0_10px_rgba(30,151,212,0.5)] overflow-hidden shrink-0 isolate pointer-events-none">
                                  <img src="/gifs/body-reduction.gif" alt="Body Contouring & Wellness" loading="eager" className="w-full h-full object-cover scale-110 pointer-events-none" />
                                  <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-brandSky/40 pointer-events-none" />
                                </span>
                                <span>Body Contouring & Wellness</span>
                              </span>
                              <span className="jerush-tab-arrow"></span>
                            </button>
                          </div>

                          {/* Right Content Panel */}
                          <div className="jerush-megamenu-content">
                            {/* Dental Treatments Pane */}
                            <div className={`jerush-megamenu-pane ${treatmentsActiveTab === 'dental-services' ? 'active' : ''}`}>
                              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                                <div>
                                  <h4 className="jerush-pane-title !mb-0.5">Dental Treatments</h4>
                                  <p className="text-xs text-slate-500 font-medium">Specialized Departments & Clinical Procedures</p>
                                </div>
                                <Link
                                  to="/dental-care"
                                  onClick={handleLinkClick}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50/80 hover:bg-brandBlue text-brandBlue hover:text-white font-headline text-xs font-bold transition-all shadow-xs group"
                                >
                                  <span>Explore All Dental Procedures</span>
                                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>

                              <div className="jerush-grid-4cols">
                                {/* Column 1: Kids, Cosmetic, Orthodontic */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/kids-dentistry" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Kids Dentistry / Pedodontics
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/kids-dentistry/pediatric-dental-care', 'Pediatric Dental Care', 'pediatric-dental-care.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/kids-dentistry/pedo-extractions', 'Pedo Extractions', 'pedo-extractions.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/kids-dentistry/pit-fissure-sealants', 'Pit & Fissure Sealants', 'pit-fissure-sealants.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/kids-dentistry/habit-breaking-appliances', 'Habit Appliances', 'habit-breaking-appliances.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/cosmetic-dentistry" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Cosmetic Dentistry
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/cosmetic-dentistry/smile-designing', 'Smile Designing', 'smile-designing.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/cosmetic-dentistry/veneers-and-laminates', 'Veneers & Laminates', 'veneers.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/cosmetic-dentistry/tooth-jewellery', 'Tooth Jewellery', 'tooth-jewellery.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/orthodontic-care" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Orthodontic Care
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/orthodontic-care/clear-aligners-jerushaligne', 'Jerushaligne Clear Aligners', 'clear-aligner.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/orthodontic-care/metal-braces', 'Metal Braces', 'metal-braces.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/orthodontic-care/ceramic-braces', 'Ceramic Braces', 'ceramic-braces.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Column 2: Prosthodontic, Endodontic, Geriatric */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/prosthodontic-care" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Prosthodontic Care
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/prosthodontic-care/dental-implants', 'Dental Implants & All-on-4', 'dental-implant.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/prosthodontic-care/dental-crowns-bridges', 'Crowns & Bridges', 'dental-crown-bridge.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/prosthodontic-care/removable-partial-dentures', 'Removable Partial Dentures', 'denture.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/prosthodontic-care/fixed-partial-dentures', 'Fixed Partial Dentures', 'fixed-partial-dentures.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/endodontic-care" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Endodontic Care
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/endodontic-care/single-visit-root-canal-treatment', 'Single-Visit Root Canal Treatment', 'root-canal.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/endodontic-care/multiple-visit-root-canal-treatment', 'Multiple-Visit Root Canal Treatment', 'root-canal.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/endodontic-care/surgical-extrusion', 'Surgical Extrusion', 'root-canal.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/endodontic-care/apexification', 'Apexification', 'root-canal.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/geriatric-dentistry" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Geriatric Dentistry
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/geriatric-dentistry/geriatric-dental-care', 'Geriatric Dental Care', 'denture.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/geriatric-dentistry/dentures', 'Dentures', 'denture.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Column 3: Periodontal, Maxillofacial, Oral Medicine (4, 4, 2) */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/periodontal-gum-care" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Periodontal / Gum Care
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/periodontal-gum-care/scaling-and-curettage', 'Deep Scaling & Curettage', 'deep-teeth-cleaning.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/periodontal-gum-care/flap-surgery', 'Regenerative Flap Surgery', 'gum-surgery.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/periodontal-gum-care/bone-tissue-grafting', 'Bone & Tissue Grafting', 'gum-grafting.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/periodontal-gum-care/crown-lengthening', 'Crown Lengthening', 'crown-lengthening.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/oral-maxillofacial-care" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Oral & Maxillofacial Care
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/oral-maxillofacial-care/wisdom-tooth-removal', 'Wisdom Tooth Removal', 'wisdom-tooth.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/oral-maxillofacial-care/corrective-jaw-surgery', 'Corrective Jaw Surgery', 'jaw-surgery.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery', 'Cleft Lip & Palate Surgery', 'cleft-lip-palate.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/oral-maxillofacial-care/cyst-tumour-surgery', 'Cyst & Tumour Surgery', 'oral-cancer-screen.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/oral-medicine" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Oral Medicine
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/oral-medicine/oral-disease-management', 'Oral Disease Management', 'pediatric-dental-care.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/oral-medicine/precancerous-lesion-management', 'Precancerous Lesion Care', 'oral-cancer-screen.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Column 4: Dental Radiology, TMJ Care, Community Dentistry */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/radiology" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Dental Radiology
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/radiology/cbct-3d', 'CBCT 3D Cone Beam Imaging', 'cbct-3d.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/radiology/opg', 'OPG Panoramic Digital X-Ray', 'opg.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/radiology/cephalo-frontal-view', 'Cephalo Frontal View', 'cephalo-frontal-view.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/tmj-care" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        TMJ Care
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/tmj-care/tmj-diagnosis-treatment', 'TMJ Diagnosis & Treatment', 'soft-splints.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/tmj-care/tmj-appliances', 'TMJ Appliances', 'soft-splints.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/tmj-care/botox-treatment', 'Botox Treatment', 'botox-treatment.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>
                                      <Link to="/dental-care/community-dentistry" onClick={handleLinkClick} className="hover:text-brandBlue transition-colors block w-full">
                                        Community Dentistry
                                      </Link>
                                    </h5>
                                    <ul>
                                      <li>{renderDentalIconItem('/dental-care/community-dentistry/dental-health-camps', 'Dental Health Camps', 'dental-health-camps.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/community-dentistry/oral-cancer-screening', 'Oral Cancer Screening', 'oral-cancer-screen.webp', handleLinkClick)}</li>
                                      <li>{renderDentalIconItem('/dental-care/community-dentistry/oral-health-care', 'Community Oral Health Care', 'oral-health-care.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Skin & Laser Treatments Pane */}
                            <div className={`jerush-megamenu-pane ${treatmentsActiveTab === 'cosmetic-dermatology' ? 'active' : ''}`}>
                              <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-100">
                                <div>
                                  <h4 className="jerush-pane-title !mb-0.5">Skin & Laser Treatments</h4>
                                  <p className="text-xs text-slate-500 font-medium">8 Clinical Disciplines • 41 Advanced Procedures</p>
                                </div>
                                <Link
                                  to="/treatments?category=cosmetic"
                                  onClick={handleLinkClick}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50/80 hover:bg-brandBlue text-brandBlue hover:text-white font-headline text-xs font-bold transition-all shadow-xs group"
                                >
                                  <span>Explore All 41 Skin & Laser Procedures</span>
                                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>

                              <div className="jerush-grid-4cols">
                                {/* Col 1: Acne & Pigmentation & Laser Hair Reduction */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Acne & Pigmentation / Pimple Care</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/skin-care/acne-and-pigmentation/acne-treatment', 'Acne Treatment', 'acne-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/acne-and-pigmentation/melasma-treatment', 'Melasma', 'melasma-teatment.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment', 'Uneven Skin Tone', 'uneven-skin-tone.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/acne-and-pigmentation/freckles-removal', 'Freckles Removal', 'freckles-removal.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Laser Hair Reduction / Diode Lasers</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/treatments/laser-hair-removal', 'Full Body Laser Hair Reduction', 'full-body-laser-hair-removal.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/treatments/facial-laser-hair-removal', 'Facial Hair Reduction', 'facial-hair-removal.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Col 2: Skin Glow & Rejuvenation & Lip & Laser Therapy */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Skin Glow & Rejuvenation</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/skin-care/skin-glow-and-rejuvenation/hydrafacial', 'HydraFacial', 'hydrafacial.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser', 'Carbon Peel Laser', 'carbon-peel-laser.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/skin-glow-and-rejuvenation/chemical-peel', 'Chemical Peel', 'carbon-peel-laser.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy', 'CO2 Fractional Laser Therapy', 'acne-scar.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Lip & Laser Therapy</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/treatments/lip-brightening', 'Lip Lightening Laser Therapy', 'lip-brightening.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/treatments/lip-lightening-peel-therapy', 'Lip Lightening Peel Therapy', 'lip-brightening.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Col 3: Anti-Ageing & Aesthetics & Cosmetic Surgery */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Anti-Ageing & Aesthetics</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/skin-care/anti-ageing-and-aesthetics/wrinkle-correction', 'Wrinkle Correction', 'wrinkle-reduction.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/anti-ageing-and-aesthetics/botox-treatment', 'Botox', 'botox-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/anti-ageing-and-aesthetics/dermal-fillers', 'Dermal Fillers', 'dermal-fillers.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening', 'HIFU Skin Tightening', 'hifu-skin-tightening.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Cosmetic Surgery</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/skin-care/cosmetic-surgery/facial-surgery', 'Facial Surgery', 'facial-surgery-icon.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/cosmetic-surgery/rhinoplasty', 'Rhinoplasty', 'rhinoplasty.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/cosmetic-surgery/lip-correction-surgery', 'Lip Correction Surgery', 'lip-correction-surgery.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/cosmetic-surgery/scar-revision-surgery', 'Scar Revision Surgery', 'scar-revision-surgery.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Col 4: Mole & Skin Growth Removal & Medical Skin Care */}
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Mole & Skin Growth Removal</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/skin-care/mole-and-skin-growth-removal/mole-removal', 'Mole Removal', 'mole-removal.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/mole-and-skin-growth-removal/wart-removal', 'Wart Removal', 'wart-removal-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/mole-and-skin-growth-removal/skin-tag-removal', 'Skin Tag Removal', 'benign-skin-growth-removal.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/mole-and-skin-growth-removal/xanthelasma-removal', 'Xanthelasma Removal', 'xanthelasma-removal.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Medical Skin Care</h5>
                                    <ul>
                                      <li>{renderSkinIconItem('/skin-care/medical-skin-care/psoriasis-treatment', 'Psoriasis Treatment', 'psoriasis-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/medical-skin-care/vitiligo-treatment', 'Vitiligo Treatment', 'vitiligo-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/skin-care/medical-skin-care/excimer-laser-therapy', 'Excimer Laser Therapy', 'excimer-laser-therapy.webp', handleLinkClick)}</li>
                                      <li>{renderSkinIconItem('/treatments/keloid-treatment', 'Keloid Treatment', 'keloid-treatment.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                              </div>

                              {/* Bottom Highlight Strip */}
                              <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-medium">Looking for customized laser or skin rejuvenation? View the complete dermatology suite.</span>
                                <Link to="/treatments?category=cosmetic" onClick={handleLinkClick} className="font-bold text-brandBlue hover:text-brandSky flex items-center gap-1 transition-colors">
                                  <span>Search Dermatology Catalogue</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>

                            {/* Hair Restoration Pane */}
                            <div className={`jerush-megamenu-pane ${treatmentsActiveTab === 'hair-restoration' ? 'active' : ''}`}>
                              <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-100">
                                <div>
                                  <h4 className="jerush-pane-title !mb-0.5">Hair Restoration</h4>
                                  <p className="text-xs text-slate-500 font-medium">3 Clinical Disciplines • 12 Advanced Protocols</p>
                                </div>
                                <Link
                                  to="/treatments?category=hair"
                                  onClick={handleLinkClick}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50/80 hover:bg-brandBlue text-brandBlue hover:text-white font-headline text-xs font-bold transition-all shadow-xs group"
                                >
                                  <span>Explore All 12 Hair Procedures</span>
                                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>

                              <div className="jerush-grid-4cols">
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Regenerative Therapies</h5>
                                    <ul>
                                      <li>{renderHairIconItem('/treatments/prp-hair-treatment', 'PRP Hair Therapy', 'prp-hair-therapy.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/hair-restoration-treatments/gfc-growth-factor-concentrate', 'GFC Growth Factor Therapy', 'gfc-hair-therapy.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/qr678-hair-treatment', 'QR678 Neo Bio-Therapy', 'qr678-hair-therapy.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/exocell-hair-treatment', 'Exocell Cellular Therapy', 'exocell-therapy.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/biocell-hair-treatment', 'Bio Cell Regenerative Care', 'biocell-therapy.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Hair Transplantation</h5>
                                    <ul>
                                      <li>{renderHairIconItem('/hair-restoration-treatments/hair-transplant', 'Micro-FUE Hair Transplant', 'hair-transplant.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/beard-transplant', 'Beard & Moustache Transplant', 'beard-transplant.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/hairline-correction', 'Natural Hairline Design', 'hairline-correction.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Scalp Health & Detox</h5>
                                    <ul>
                                      <li>{renderHairIconItem('/treatments/dandruff-treatment', 'Anti-Dandruff Clinical Protocol', 'dandruff-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/scalp-cleansing', 'Deep Scalp Detoxification', 'scalp-cleansing-treatment.webp', handleLinkClick)}</li>
                                      <li>{renderHairIconItem('/treatments/hair-growth-booster', 'Laser Scalp Growth Booster', 'hair-growth-booster.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                                <div className="jerush-grid-column">
                                  <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-50/80 via-sky-50/50 to-white border border-sky-100 flex flex-col justify-between h-full">
                                    <div>
                                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-[10px] font-bold uppercase tracking-wider font-headline mb-2">
                                        Clinical Excellence
                                      </span>
                                      <h5 className="!border-none !mb-1 font-headline font-bold text-sm text-[#0E2752]">
                                        Hair Restoration Care
                                      </h5>
                                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                                        High-density FUE follicle grafting & personalized growth protocols across 4 Regional Centres.
                                      </p>
                                    </div>
                                    <div className="mt-3 flex flex-col gap-1.5">
                                      <Link
                                        to="/hair-regrowth-results"
                                        onClick={handleLinkClick}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-brandBlue hover:text-brandSky transition-colors"
                                      >
                                        <span>View Hair Regrowth Cases</span>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                      </Link>
                                      <Link
                                        to="/treatments?category=hair"
                                        onClick={handleLinkClick}
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-brandBlue transition-colors"
                                      >
                                        <span>Browse All Hair Treatments →</span>
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Body Contouring Pane */}
                            <div className={`jerush-megamenu-pane ${treatmentsActiveTab === 'body-contouring' ? 'active' : ''}`}>
                              <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-100">
                                <div>
                                  <h4 className="jerush-pane-title !mb-0.5">Body Contouring & Wellness</h4>
                                  <p className="text-xs text-slate-500 font-medium">3 Clinical Disciplines • 8 Specialized Procedures</p>
                                </div>
                                <Link
                                  to="/treatments?category=body"
                                  onClick={handleLinkClick}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50/80 hover:bg-brandBlue text-brandBlue hover:text-white font-headline text-xs font-bold transition-all shadow-xs group"
                                >
                                  <span>Explore All 8 Body Procedures</span>
                                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>

                              <div className="jerush-grid-4cols">
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Fat Reduction</h5>
                                    <ul>
                                      <li>{renderBodyIconItem('/body-care/fat-reduction/cryolipolysis-fat-reduction', 'Cryolipolysis 360° Fat Freeze', 'cryolipolysis-fat-reduction.webp', handleLinkClick)}</li>
                                      <li>{renderBodyIconItem('/body-care/fat-reduction/emsculpt-body-contouring', 'Emsculpt Body Contouring', 'emsculpt-body-contouring.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Body Sculpting</h5>
                                    <ul>
                                      <li>{renderBodyIconItem('/treatments/muscle-toning', 'High-Intensity Muscle Toning', 'muscle-toning.webp', handleLinkClick)}</li>
                                      <li>{renderBodyIconItem('/treatments/rf-body-tightening', 'Multi-Polar RF Body Tightening', 'rf-body-tightening.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                                <div className="jerush-grid-column">
                                  <div className="jerush-megamenu-subgroup">
                                    <h5>Pelvic Health & Wellness</h5>
                                    <ul>
                                      <li>{renderBodyIconItem('/treatments/emsella-chair', 'Emsella Chair Pelvic Therapy', 'emsella-chair-therapy.webp', handleLinkClick)}</li>
                                      <li>{renderBodyIconItem('/treatments/pelvic-floor-treatment', 'Pelvic Floor Strengthening', 'pelvic-floor-strengthening.webp', handleLinkClick)}</li>
                                      <li>{renderBodyIconItem('/treatments/clinical-wellness', 'Clinical Wellness Protocols', 'clinical-wellness-programs.webp', handleLinkClick)}</li>
                                    </ul>
                                  </div>
                                </div>
                                <div className="jerush-grid-column">
                                  <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-50/80 via-sky-50/50 to-white border border-sky-100 flex flex-col justify-between h-full">
                                    <div>
                                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-[10px] font-bold uppercase tracking-wider font-headline mb-2">
                                        Non-Invasive Suite
                                      </span>
                                      <h5 className="!border-none !mb-1 font-headline font-bold text-sm text-[#0E2752]">
                                        Body Transformation
                                      </h5>
                                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                                        Zero-downtime inch loss, medical muscle definition, and FDA-cleared pelvic floor rehabilitation.
                                      </p>
                                    </div>
                                    <div className="mt-3 flex flex-col gap-1.5">
                                      <Link
                                        to="/body-contouring-cases"
                                        onClick={handleLinkClick}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-brandBlue hover:text-brandSky transition-colors"
                                      >
                                        <span>View Transformation Cases</span>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                      </Link>
                                      <Link
                                        to="/treatments?category=body"
                                        onClick={handleLinkClick}
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-brandBlue transition-colors"
                                      >
                                        <span>Browse All Body Contouring →</span>
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Right Sidebar: Quick Links */}
                          {renderQuickLinks()}
                        </div>
                      </div>
                    </li>

                    {/* Smile Stories Mega Menu Trigger */}
                    <li className={`jerush-nav-item jerush-mega-trigger ${activeHoverMenu === 'gallery' ? 'open' : ''}`}>
                      <Link
                        to="/smile-stories"
                        onClick={handleLinkClick}
                        onMouseEnter={() => handleMenuEnter('gallery')}
                        onMouseLeave={handleMenuLeave}
                        className="jerush-nav-link font-headline"
                      >
                        Smile Stories <span className="jerush-arrow"></span>
                      </Link>

                      {/* Gallery Mega Menu Panel */}
                      <div
                        className={`jerush-megamenu ${isForceClosed ? 'force-closed' : ''}`}
                        onMouseEnter={() => handleMenuEnter('gallery')}
                        onMouseLeave={handleMenuLeave}
                      >
                        <div className="jerush-megamenu-inner">
                          {/* Left Sidebar Categories */}
                          <div className="jerush-megamenu-sidebar">
                            {/* Temporarily disabled Transformations tab for future re-enable
                            <button
                              className={`jerush-category-tab ${galleryActiveTab === 'gallery-cases' ? 'active' : ''}`}
                              onMouseEnter={() => setGalleryActiveTab('gallery-cases')}
                            >
                              Transformations
                              <span className="jerush-tab-arrow"></span>
                            </button>
                            */}
                            <button
                              className={`jerush-category-tab ${galleryActiveTab === 'gallery-media' ? 'active' : ''}`}
                              onMouseEnter={() => setGalleryActiveTab('gallery-media')}
                            >
                              Media & Events
                              <span className="jerush-tab-arrow"></span>
                            </button>
                            <button
                              className={`jerush-category-tab ${galleryActiveTab === 'gallery-reviews' ? 'active' : ''}`}
                              onMouseEnter={() => setGalleryActiveTab('gallery-reviews')}
                            >
                              Patient Stories
                              <span className="jerush-tab-arrow"></span>
                            </button>
                          </div>

                          {/* Right Content Panel */}
                          <div className="jerush-megamenu-content">
                            {/* Temporarily disabled Transformations Pane for future re-enable
                            <div className={`jerush-megamenu-pane ${galleryActiveTab === 'gallery-cases' ? 'active' : ''}`}>
                              <h4 className="jerush-pane-title">Before & After Results</h4>
                              <div className="jerush-grid-3cols">
                                <div className="jerush-grid-column">
                                  <h5>Dentistry</h5>
                                  <ul>
                                    <li><Link to="/smile-transformations" onClick={handleLinkClick}>Smile Transformations</Link></li>
                                  </ul>
                                </div>
                                <div className="jerush-grid-column">
                                  <h5>Aesthetics</h5>
                                  <ul>
                                    <li><Link to="/cosmetic-resurfacing" onClick={handleLinkClick}>Cosmetic Resurfacing</Link></li>
                                    <li><Link to="/hair-regrowth-results" onClick={handleLinkClick}>Hair Regrowth Results</Link></li>
                                    <li><Link to="/body-contouring-cases" onClick={handleLinkClick}>Body Contouring Cases</Link></li>
                                  </ul>
                                </div>
                              </div>
                            </div>
                            */}

                            {/* Media & Tours Pane */}
                            <div className={`jerush-megamenu-pane ${galleryActiveTab === 'gallery-media' ? 'active' : ''}`}>
                              <h4 className="jerush-pane-title">Media & Celebrations</h4>
                              <div className="jerush-grid-3cols">
                                <div className="jerush-grid-column">
                                  <h5>Hospital Tours</h5>
                                  <ul>
                                    <li><Link to="/video-testimonials" onClick={handleLinkClick}>Clinic Video Tour</Link></li>
                                    <li><Link to="/events" onClick={handleLinkClick}>Hospital Facilities</Link></li>
                                  </ul>
                                </div>
                                {/* Temporarily disabled Community & Outreach for future re-enable
                                <div className="jerush-grid-column">
                                  <h5>Community & Outreach</h5>
                                  <ul>
                                    <li><Link to="/camps" onClick={handleLinkClick}>Dental Health Camps</Link></li>
                                    <li><Link to="/events" onClick={handleLinkClick}>Wellness Seminars</Link></li>
                                  </ul>
                                </div>
                                */}
                              </div>
                            </div>

                            {/* Patient Stories Pane */}
                            <div className={`jerush-megamenu-pane ${galleryActiveTab === 'gallery-reviews' ? 'active' : ''}`}>
                              <h4 className="jerush-pane-title">Patient Testimonials</h4>
                              <div className="jerush-grid-3cols">
                                <div className="jerush-grid-column">
                                  <h5>Direct Reviews</h5>
                                  <ul>
                                    <li><Link to="/video-testimonials" onClick={handleLinkClick}>Video Testimonials</Link></li>
                                    {/* Temporarily disabled for future re-enable
                                    <li><Link to="/smile-transformations" onClick={handleLinkClick}>Photo Stories</Link></li>
                                    */}
                                  </ul>
                                </div>
                                <div className="jerush-grid-column">
                                  <h5>Third Party Feed</h5>
                                  <ul>
                                    <li><Link to="/reviews" onClick={handleLinkClick}>Google Reviews Feed</Link></li>
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Right Sidebar: Quick Links */}
                          {renderQuickLinks()}
                        </div>
                      </div>
                    </li>

                  </ul>
                </nav>
              </div>

              {/* Desktop Center: Prominent Enlarged Logo */}
              <div className="jerush-logo jerush-logo-center hidden min-[1281px]:flex">
                <Link to="/" onClick={handleLinkClick} rel="home" className="flex items-center group">
                  <img
                    src={navLogoSrc}
                    alt="Jerush Logo"
                    className="jerush-logo-img group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = document.getElementById('logo-text-fallback');
                      if (fallback) fallback.style.display = 'block';
                    }}
                  />
                  <span id="logo-text-fallback" style={{ display: 'none' }} className="jerush-logo-text">JERUSH DENTOFACE</span>
                </Link>
              </div>

              {/* Desktop Right Wing: Careers, Medical Tourism, Event Albums, Contact Us (Medical Insights temporarily disabled) */}
              <div className="hidden min-[1281px]:flex jerush-nav-wing jerush-nav-wing-right">
                <nav className="jerush-nav" aria-label="Main Navigation Right Wing" onMouseLeave={handleMenuLeave}>
                  <ul className="jerush-nav-list">
                    {/* Temporarily disabled Medical Insights for future re-enable
                    <li className="jerush-nav-item" onMouseEnter={() => handleMenuEnter(null)}>
                      <NavLink to="/blog" className={({ isActive }) => `jerush-nav-link ${isActive ? 'active-trigger' : ''}`} onClick={handleLinkClick}>
                        Medical Insights
                      </NavLink>
                    </li>
                    */}
                    <li className="jerush-nav-item" onMouseEnter={() => handleMenuEnter(null)}>
                      <NavLink to="/careers" className={({ isActive }) => `jerush-nav-link ${isActive ? 'active-trigger' : ''}`} onClick={handleLinkClick}>
                        Careers
                      </NavLink>
                    </li>
                    <li className="jerush-nav-item" onMouseEnter={() => handleMenuEnter(null)}>
                      <NavLink to="/medical-tourism" className={({ isActive }) => `jerush-nav-link ${isActive ? 'active-trigger' : ''}`} onClick={handleLinkClick}>
                        Medical Tourism
                      </NavLink>
                    </li>
                    <li className="jerush-nav-item" onMouseEnter={() => handleMenuEnter(null)}>
                      <NavLink to="/events" state={{ reset: Date.now() }} className={({ isActive }) => `jerush-nav-link ${isActive ? 'active-trigger' : ''}`} onClick={handleLinkClick}>
                        Event Albums
                      </NavLink>
                    </li>
                    <li className="jerush-nav-item" onMouseEnter={() => handleMenuEnter(null)}>
                      <NavLink to="/contact" className={({ isActive }) => `jerush-nav-link ${isActive ? 'active-trigger' : ''}`} onClick={handleLinkClick}>
                        Contact Us
                      </NavLink>
                    </li>
                  </ul>
                </nav>

                {/* Action Buttons: Language Selector Dropdown & Book Appointment CTA */}
                <div className="jerush-nav-cta flex items-center gap-2 shrink-0">
                  {/* Language Selector Dropdown */}
                  <div className="jerush-lang-selector notranslate z-30 mr-1">
                    <button
                      id="langSelectBtn"
                      onClick={toggleLangDropdown}
                      aria-haspopup="true"
                      aria-expanded={langDropdownOpen}
                    >
                      <span className="flex items-center gap-0.5">
                        <span className="text-[10px] text-slate-400 font-semibold lowercase">{langRegions[selectedLang]}</span>
                        <span className="font-bold uppercase ml-0.5">{langLabels[selectedLang]}</span>
                      </span>
                      <svg className="arrow-icon" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {langDropdownOpen && (
                      <div id="langDropdown" className="block">
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('en'); }} className={`lang-dropdown-item ${selectedLang === 'en' ? 'active' : ''}`}>
                          <span className="flex items-center gap-3">
                            <span className="lang-country-code">US</span>
                            <span className="lang-name">English</span>
                          </span>
                          {selectedLang === 'en' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('ta'); }} className={`lang-dropdown-item ${selectedLang === 'ta' ? 'active' : ''}`}>
                          <span className="flex items-center gap-3">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Tamil</span>
                          </span>
                          {selectedLang === 'ta' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('ar'); }} className={`lang-dropdown-item ${selectedLang === 'ar' ? 'active' : ''}`}>
                          <span className="flex items-center gap-3">
                            <span className="lang-country-code">AE</span>
                            <span className="lang-name">Arabic</span>
                          </span>
                          {selectedLang === 'ar' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('hi'); }} className={`lang-dropdown-item ${selectedLang === 'hi' ? 'active' : ''}`}>
                          <span className="flex items-center gap-3">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Hindi</span>
                          </span>
                          {selectedLang === 'hi' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('ml'); }} className={`lang-dropdown-item ${selectedLang === 'ml' ? 'active' : ''}`}>
                          <span className="flex items-center gap-3">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Malayalam</span>
                          </span>
                          {selectedLang === 'ml' && <span className="lang-checkmark">✓</span>}
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); selectLanguage('te'); }} className={`lang-dropdown-item ${selectedLang === 'te' ? 'active' : ''}`}>
                          <span className="flex items-center gap-3">
                            <span className="lang-country-code">IN</span>
                            <span className="lang-name">Telugu</span>
                          </span>
                          {selectedLang === 'te' && <span className="lang-checkmark">✓</span>}
                        </a>
                      </div>
                    )}
                  </div>

                  <Link to="/contact" onClick={handleLinkClick} className="jerush-cta-btn-premium whitespace-nowrap shrink-0">
                    <span className="cta-icon-wrapper shrink-0">
                      <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    </span>
                    <span className="cta-text-wrapper whitespace-nowrap">Book Appointment</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Navigation Drawer Overlay */}
      <div
        className={`jerush-mobile-overlay ${isMobileMenuOpen ? 'active' : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
      ></div>

      {/* Mobile Navigation Drawer Container - Clean Mild Light Drill-down Navigation */}
      <div className={`jerush-mobile-drawer ${isMobileMenuOpen ? 'active' : ''}`}>
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200/80 bg-white shadow-[0_1px_8px_rgba(15,23,42,0.04)] sticky top-0 z-20 shrink-0">
          {/* Logo - Natural crisp brand logo on white */}
          <Link to="/" onClick={handleLinkClick} className="flex items-center shrink-0">
            <img
              src="/images/logo/logo-black.webp"
              alt="Jerush Dentofacial Logo"
              className="h-10 sm:h-11 w-auto object-contain"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </Link>

          {/* Crisp Mild Action Buttons - Call & Close */}
          <div className="flex items-center gap-2.5">
            <a
              href="tel:+919489160055"
              className="w-9 h-9 rounded-full bg-sky-50 hover:bg-sky-100 text-brandBlue border border-sky-200/90 flex items-center justify-center active:scale-95 transition-all shrink-0 shadow-sm"
              title="Call Jerush Hospital"
              aria-label="Call Jerush Hospital"
            >
              <Phone className="w-4 h-4 stroke-[2.2]" />
            </a>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-950 border border-slate-200/90 flex items-center justify-center active:scale-95 transition-all shrink-0 cursor-pointer"
              aria-label="Close Navigation Drawer"
            >
              <X className="w-4 h-4 stroke-[2.4]" />
            </button>
          </div>
        </div>

        {/* Drawer Scrollable Body with Soft Tinted Surface for Crisp White Card Contrast */}
        <div
          ref={mobileDrawerBodyRef}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-5 py-4 pb-6 bg-[#F4F7FB] text-left"
        >
          {/* Contextual Submenu Back Bar */}
          {currentScreen !== 'root' && (
            <div className="pb-3 mb-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={popNav}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-sky-200 text-slate-700 hover:text-brandBlue shadow-sm transition-colors group cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-slate-700 group-hover:text-brandBlue transition-colors stroke-[2.4]" />
                <span className="font-headline font-bold text-xs">
                  {MOBILE_SCREEN_TITLES[previousScreen] || 'Menu'}
                </span>
              </button>
              <span className="text-xs font-headline font-bold text-slate-800 truncate">
                {MOBILE_SCREEN_TITLES[currentScreen] || ''}
              </span>
            </div>
          )}

          {/* ───────── SCREEN 1: ROOT MENU (Refined Mild Light Card UI) ───────── */}
          {currentScreen === 'root' && (
            <div className="jerush-mobile-screen space-y-5">
              {/* Primary Navigation Grouped White Card */}
              <nav
                aria-label="Mobile menu"
                className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] divide-y divide-slate-100 overflow-hidden"
              >
                <NavLink
                  to="/"
                  end
                  onClick={handleLinkClick}
                  className={({ isActive }) =>
                    `w-full flex items-center justify-between px-3.5 py-3 text-left transition-colors group ${isActive ? 'bg-sky-50/70 text-brandBlue' : 'text-slate-900 hover:bg-slate-50/90'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${isActive
                              ? 'bg-brandBlue border-brandBlue text-white shadow-sm'
                              : 'bg-sky-50/80 border-sky-100 text-brandBlue group-hover:bg-sky-100'
                            }`}
                        >
                          <Home className="w-[17px] h-[17px] stroke-[2]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-headline font-bold text-[14.5px] leading-tight">
                            Home
                          </span>
                          <span className="block text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                            Main landing overview
                          </span>
                        </span>
                      </span>
                      {isActive ? (
                        <span className="px-2 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-[10px] font-headline font-bold">
                          Current
                        </span>
                      ) : (
                        <span className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-sky-100 flex items-center justify-center shrink-0 transition-colors">
                          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-brandBlue stroke-[2.2]" />
                        </span>
                      )}
                    </>
                  )}
                </NavLink>

                {[
                  { id: 'about', label: 'About Jerush', sub: 'Legacy, leadership & standards', icon: Info },
                  { id: 'services', label: 'Medical Services', sub: 'Dental, skin, hair & body care', icon: Stethoscope },
                  { id: 'stories', label: 'Smile Stories', sub: 'Testimonials & patient reviews', icon: Smile },
                  { id: 'centres', label: 'Find a Centre', sub: 'Thuckalay, Trichy, Chennai & Dubai', icon: MapPin }
                ].map((item) => {
                  const RowIcon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => pushNav(item.id)}
                      className="w-full flex items-center justify-between px-3.5 py-3 text-left text-slate-900 hover:bg-slate-50/90 active:bg-sky-50/60 transition-colors group cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-sky-50/90 border border-sky-100 text-brandBlue group-hover:bg-sky-100/90 group-hover:border-sky-200 flex items-center justify-center shrink-0 transition-colors">
                          <RowIcon className="w-[17px] h-[17px] stroke-[2]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-headline font-bold text-[14.5px] text-slate-900 group-hover:text-brandBlue leading-tight transition-colors">
                            {item.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                            {item.sub}
                          </span>
                        </span>
                      </span>
                      <span className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-brandBlue/10 flex items-center justify-center shrink-0 transition-colors">
                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
                      </span>
                    </button>
                  );
                })}
              </nav>

              {/* Quick Links Section */}
              <div>
                <p className="text-[10.5px] font-headline font-extrabold uppercase tracking-[0.14em] text-slate-500 mb-2 px-1">
                  Explore
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { to: '/find-doctors', label: 'Find Doctors', icon: Users },
                    { to: '/events', label: 'Event Albums', icon: Calendar, state: { reset: Date.now() } },
                    { to: '/medical-tourism', label: 'Medical Tourism', icon: Plane },
                    { to: '/blog', label: 'Medical Insights', icon: BookOpen },
                    { to: '/careers', label: 'Careers', icon: Briefcase }
                  ].map((navItem) => {
                    const ItemIcon = navItem.icon;
                    return (
                      <NavLink
                        key={navItem.to}
                        to={navItem.to}
                        state={navItem.state}
                        onClick={handleLinkClick}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-[12.5px] shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-all ${isActive
                            ? 'bg-sky-50 border-brandSky/60 text-brandBlue font-bold'
                            : 'bg-white hover:bg-sky-50/50 border-slate-200/90 hover:border-sky-200 text-slate-800 hover:text-brandBlue font-semibold'
                          }`
                        }
                      >
                        <ItemIcon className="w-4 h-4 text-brandBlue stroke-[2] shrink-0" />
                        <span className="truncate">{navItem.label}</span>
                      </NavLink>
                    );
                  })}

                  <NavLink
                    to="/contact"
                    onClick={handleLinkClick}
                    className={({ isActive }) =>
                      `col-span-2 flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-all group ${isActive
                        ? 'bg-sky-50 border-brandSky/60 text-brandBlue font-bold'
                        : 'bg-white hover:bg-sky-50/50 border-slate-200/90 hover:border-sky-200 text-slate-800 hover:text-brandBlue font-semibold'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-brandBlue stroke-[2] shrink-0" />
                      <span>Contact Us &amp; Locations</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.2] transition-all" />
                  </NavLink>
                </div>
              </div>

              {/* Crisp, Calm Helplines Card */}
              <div>
                <div className="flex items-center justify-between mb-2 px-1">
                  <p className="text-[10.5px] font-headline font-extrabold uppercase tracking-[0.14em] text-slate-500">
                    Helplines
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    24/7 Desk
                  </span>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] divide-y divide-slate-100 overflow-hidden">
                  {[
                    { label: 'Thuckalay HQ', phone: '+91 94891 60055', href: 'tel:+919489160055' },
                    { label: 'Trichy Centre', phone: '+91 94891 60011', href: 'tel:+919489160011' },
                    { label: 'Chennai Centre', phone: '+91 97510 10107', href: 'tel:+919751010107' },
                    { label: 'Dubai UAE', phone: '+971 50 725 3105', href: 'tel:+971507253105' }
                  ].map((line) => (
                    <a
                      key={line.href}
                      href={line.href}
                      className="flex items-center justify-between px-3.5 py-2.5 hover:bg-sky-50/50 active:bg-sky-50 transition-colors group"
                    >
                      <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                        {line.label}
                      </span>
                      <span className="inline-flex items-center gap-2 text-[13px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">
                        <span>{line.phone}</span>
                        <span className="w-6 h-6 rounded-full bg-sky-50 border border-sky-100 group-hover:bg-brandBlue group-hover:border-brandBlue flex items-center justify-center transition-colors">
                          <Phone className="w-3 h-3 text-brandBlue group-hover:text-white stroke-[2.2] transition-colors" />
                        </span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ───────── SCREEN 2: SUBMENU ABOUT JERUSH ───────── */}
          {currentScreen === 'about' && (
            <div className="jerush-mobile-screen rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] divide-y divide-slate-100 overflow-hidden">
              <button
                type="button"
                onClick={() => pushNav('about-story')}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group cursor-pointer transition-colors"
              >
                <span>The Jerush Story</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </button>

              <button
                type="button"
                onClick={() => pushNav('about-leadership')}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group cursor-pointer transition-colors"
              >
                <span>Leadership</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </button>

              <button
                type="button"
                onClick={() => pushNav('about-team')}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group cursor-pointer transition-colors"
              >
                <span>Doctors &amp; Specialists</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </button>

              <Link
                to="/about/milestones-legacy"
                onClick={handleLinkClick}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group transition-colors"
              >
                <span>Milestones &amp; Legacy</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </Link>

              <Link
                to="/technologies"
                onClick={handleLinkClick}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group transition-colors"
              >
                <span>Advanced Technologies</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </Link>

              {/* Temporarily disabled for future re-enable
              <Link
                to="/about/clinical-excellence"
                onClick={handleLinkClick}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group transition-colors"
              >
                <span>Clinical Excellence</span>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              */}

              <Link
                to="/about/ethical-healthcare"
                onClick={handleLinkClick}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group transition-colors"
              >
                <span>Ethical Healthcare</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </Link>

              <Link
                to="/editorial-standards"
                onClick={handleLinkClick}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group transition-colors"
              >
                <span>Editorial Standards</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </Link>

              <Link
                to="/reviews"
                onClick={handleLinkClick}
                className="w-full flex items-center justify-between py-3.5 px-4 text-left font-headline font-bold text-[14.5px] text-slate-900 hover:bg-slate-50 hover:text-brandBlue group transition-colors"
              >
                <span>Patient Testimonials &amp; Reviews</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
              </Link>
            </div>
          )}

          {/* ───────── SCREEN 3: THE JERUSH STORY ───────── */}
          {currentScreen === 'about-story' && (
            <div className="jerush-mobile-screen py-0.5">
              <div className="grid grid-cols-2 gap-2.5">
                <Link to="/about" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Overview
                </Link>
                <Link to="/about" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Vision &amp; Mission
                </Link>
                <Link to="/about" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Our History
                </Link>
                <Link to="/about/milestones-legacy" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Milestones &amp; Legacy
                </Link>
                {/* Temporarily disabled for future re-enable
                <Link to="/about/clinical-excellence" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white border border-slate-200/90 text-[13px] font-semibold text-slate-800 leading-snug">
                  Clinical Excellence
                </Link>
                */}
                <Link to="/about/ethical-healthcare" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Ethical Healthcare
                </Link>
                <Link to="/about" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Hospital Facilities
                </Link>
                <Link to="/technologies" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Technologies
                </Link>
                <Link to="/editorial-standards" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Editorial Standards
                </Link>
                <Link to="/reviews" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Patient Reviews
                </Link>
                <Link to="/careers" onClick={handleLinkClick} className="block p-3.5 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/90 hover:border-sky-200 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13px] font-semibold text-slate-800 hover:text-brandBlue transition-colors leading-snug">
                  Careers
                </Link>
              </div>
            </div>
          )}

          {/* ───────── SCREEN: LEADERSHIP ───────── */}
          {currentScreen === 'about-leadership' && (
            <div className="jerush-mobile-screen rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] divide-y divide-slate-100 overflow-hidden">
              <Link
                to="/leadership/dr-a-bladbin-chairman-founder"
                onClick={handleLinkClick}
                className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
              >
                <div>
                  <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Dr. A. Bladbin</div>
                  <div className="text-xs text-brandBlue/80 font-medium mt-0.5">Chairman &amp; Founder</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              <Link
                to="/leadership/dr-c-binila-bladbin-managing-director"
                onClick={handleLinkClick}
                className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
              >
                <div>
                  <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Dr. C. Binila Bladbin</div>
                  <div className="text-xs text-brandBlue/80 font-medium mt-0.5">Managing Director</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              <Link
                to="/leadership/dr-a-prabin-chief-executive-officer"
                onClick={handleLinkClick}
                className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
              >
                <div>
                  <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Dr. A. Prabin</div>
                  <div className="text-xs text-brandBlue/80 font-medium mt-0.5">Chief Executive Officer</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              <Link
                to="/leadership/mr-rajesh-kumar-pious-manager-jerush-groups"
                onClick={handleLinkClick}
                className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
              >
                <div>
                  <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Mr. Rajesh Kumar Pious</div>
                  <div className="text-xs text-brandBlue/80 font-medium mt-0.5">Manager, Jerush Groups</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              {/* Temporarily disabled for future re-enable
              <Link to="/meet-our-team" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 group">
                <div>
                  <div className="text-[14.5px] font-headline font-bold text-slate-900">Specialist Faculty</div>
                  <div className="text-xs text-slate-500 mt-0.5">Clinical Leadership</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              */}
            </div>
          )}

          {/* ───────── SCREEN: DOCTORS & SPECIALISTS ───────── */}
          {currentScreen === 'about-team' && (
            <div className="jerush-mobile-screen space-y-4">
              <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] divide-y divide-slate-100 overflow-hidden">
                <Link
                  to="/find-doctors"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
                >
                  <div>
                    <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Senior Surgeons</div>
                    <div className="text-xs text-slate-500 mt-0.5">Maxillofacial &amp; Dental</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>

                <Link
                  to="/find-doctors"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
                >
                  <div>
                    <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Aesthetic Doctors</div>
                    <div className="text-xs text-slate-500 mt-0.5">Dermatology &amp; Lasers</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>

                <Link
                  to="/find-doctors"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between py-3.5 px-4 hover:bg-slate-50 group transition-colors"
                >
                  <div>
                    <div className="text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors">Hair Specialists</div>
                    <div className="text-xs text-slate-500 mt-0.5">Transplants &amp; Bio-PRP</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>

                {/* Temporarily disabled for future re-enable
                <Link to="/meet-our-team" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 group">
                  <div>
                    <div className="text-[14.5px] font-headline font-bold text-slate-900">Clinical Care Team</div>
                    <div className="text-xs text-slate-500 mt-0.5">4 Regional Centres</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
                </Link>
                */}
              </div>

              <Link
                to="/find-doctors"
                onClick={handleLinkClick}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-sky-200 text-brandBlue font-headline font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <span>View All Doctors &amp; Specialists</span>
                <ChevronRight className="w-3.5 h-3.5 stroke-[2.4]" />
              </Link>
            </div>
          )}

          {/* ───────── SCREEN: FIND A CENTRE ───────── */}
          {currentScreen === 'centres' && (
            <div className="jerush-mobile-screen py-0.5 space-y-2.5">
              <Link
                to="/centres/thuckalay"
                onClick={handleLinkClick}
                className="block p-4 rounded-2xl bg-white hover:bg-sky-50/50 border border-slate-200/90 hover:border-sky-200 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline font-bold text-[14.5px] text-slate-900 group-hover:text-brandBlue transition-colors">
                    Thuckalay Centre (HQ)
                  </span>
                  <span className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-sky-100 flex items-center justify-center shrink-0 transition-colors">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-brandBlue stroke-[2.3]" />
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Near Bus Stand, Brammapuram South, Kanyakumari</p>
                <div className="text-xs font-bold text-brandBlue mt-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> +91 94891 60055
                </div>
              </Link>

              <Link
                to="/centres/trichy"
                onClick={handleLinkClick}
                className="block p-4 rounded-2xl bg-white hover:bg-sky-50/50 border border-slate-200/90 hover:border-sky-200 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline font-bold text-[14.5px] text-slate-900 group-hover:text-brandBlue transition-colors">
                    Trichy Regional Centre
                  </span>
                  <span className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-sky-100 flex items-center justify-center shrink-0 transition-colors">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-brandBlue stroke-[2.3]" />
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Thenur, Trichy, Tamil Nadu</p>
                <div className="text-xs font-bold text-brandBlue mt-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> +91 94891 60011
                </div>
              </Link>

              <Link
                to="/centres/chennai"
                onClick={handleLinkClick}
                className="block p-4 rounded-2xl bg-white hover:bg-sky-50/50 border border-slate-200/90 hover:border-sky-200 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline font-bold text-[14.5px] text-slate-900 group-hover:text-brandBlue transition-colors">
                    Chennai Regional Centre
                  </span>
                  <span className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-sky-100 flex items-center justify-center shrink-0 transition-colors">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-brandBlue stroke-[2.3]" />
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Adyar, Chennai, Tamil Nadu</p>
                <div className="text-xs font-bold text-brandBlue mt-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> +91 97510 10107
                </div>
              </Link>

              <a
                href="tel:+971507253105"
                className="block p-4 rounded-2xl bg-white hover:bg-sky-50/50 border border-slate-200/90 hover:border-sky-200 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline font-bold text-[14.5px] text-slate-900 group-hover:text-brandBlue transition-colors">
                    Dubai / UAE Centre
                  </span>
                  <span className="text-[10px] font-bold text-brandBlue bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                    International
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">United Arab Emirates</p>
                <div className="text-xs font-bold text-brandBlue mt-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> +971 50 725 3105
                </div>
              </a>
            </div>
          )}

          {/* ───────── SCREEN: MEDICAL SERVICES (Submenu Level 1 - Crisp White Cards) ───────── */}
          {currentScreen === 'services' && (
            <div className="jerush-mobile-screen space-y-2.5 pt-0.5">
              {[
                { id: 'services-dental', title: 'Dental Treatments', sub: 'Specialised Departments & Procedures', gif: '/gifs/dental-care.gif' },
                { id: 'services-skin', title: 'Skin & Laser Treatments', sub: '8 Departments • 41 Procedures', gif: '/gifs/cosmetic.gif' },
                { id: 'services-hair', title: 'Hair Restoration', sub: '3 Departments • 12 Procedures', gif: '/gifs/hair.gif' },
                { id: 'services-body', title: 'Body Contouring & Wellness', sub: '3 Departments • 8 Procedures', gif: '/gifs/body-reduction.gif' }
              ].map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => pushNav(dept.id)}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-sky-50/60 border border-slate-200/90 hover:border-brandSky/50 shadow-[0_2px_8px_rgba(15,23,42,0.03)] text-left transition-all group cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-sky-50 border border-sky-200/80 shadow-sm overflow-hidden shrink-0">
                      <img src={dept.gif} alt={dept.title} className="w-full h-full object-cover scale-105" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[14.5px] font-headline font-bold text-slate-900 group-hover:text-brandBlue transition-colors truncate">{dept.title}</span>
                      <span className="text-[11.5px] text-slate-500 font-medium">{dept.sub}</span>
                    </div>
                  </span>
                  <span className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-brandBlue/10 flex items-center justify-center shrink-0 transition-colors">
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-brandBlue group-hover:translate-x-0.5 stroke-[2.3] transition-all" />
                  </span>
                </button>
              ))}

              <div className="pt-2">
                <Link
                  to="/treatments"
                  onClick={handleLinkClick}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 text-brandBlue font-headline font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/90 hover:border-sky-200 shadow-sm transition-colors"
                >
                  <span>Explore All Medical Treatments</span>
                  <ChevronRight className="w-3.5 h-3.5 stroke-[2.4]" />
                </Link>
              </div>
            </div>
          )}

          {/* ───────── SCREEN: DENTAL TREATMENTS (All 12 Clinical Categories!) ───────── */}
          {currentScreen === 'services-dental' && (
            <div className="jerush-mobile-screen py-1">
              {/* Department Header Banner */}
              <div className="flex items-center gap-3 mb-5 p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200/80 shadow-sm overflow-hidden shrink-0">
                  <img src="/gifs/dental-care.gif" alt="Dental Care" className="w-full h-full object-cover scale-105" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-headline font-bold text-sm text-slate-900 leading-snug">
                    Dental Treatments
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    Specialised Departments &amp; Clinical Procedures
                  </p>
                </div>
              </div>

              {/* Kids Dentistry / Pedodontics */}
              <div className="mb-4">
                <Link
                  to="/dental-care/kids-dentistry"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Kids Dentistry / Pedodontics
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/kids-dentistry/pediatric-dental-care', 'Pediatric Care', 'pediatric-dental-care.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/kids-dentistry/pedo-extractions', 'Pedo Extractions', 'wisdom-tooth.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/kids-dentistry/pit-fissure-sealants', 'Pit & Fissure Sealants', 'tooth-colored-fillings.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/kids-dentistry/habit-breaking-appliances', 'Habit Appliances', 'clear-aligner.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Cosmetic Dentistry */}
              <div className="mb-4">
                <Link
                  to="/dental-care/cosmetic-dentistry"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Cosmetic Dentistry
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/cosmetic-dentistry/smile-designing', 'Smile Designing', 'veneers.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/cosmetic-dentistry/veneers-and-laminates', 'Veneers & Laminates', 'veneers.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/cosmetic-dentistry/tooth-jewellery', 'Tooth Jewellery', 'tooth-colored-fillings.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/cosmetic-dentistry/full-mouth-rehabilitation', 'Full Mouth Rehab', 'dental-crown-bridge.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Orthodontic Care */}
              <div className="mb-4">
                <Link
                  to="/dental-care/orthodontic-care"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Orthodontic Care
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/orthodontic-care/clear-aligners-jerushaligne', 'Jerushaligne Clear Aligners', 'clear-aligner.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/orthodontic-care/metal-braces', 'Metal Braces', 'metal-braces.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/orthodontic-care/ceramic-braces', 'Ceramic Braces', 'ceramic-braces.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Prosthodontic Care */}
              <div className="mb-4">
                <Link
                  to="/dental-care/prosthodontic-care"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Prosthodontic Care
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/prosthodontic-care/dental-implants', 'Dental Implants & All-on-4', 'dental-implant.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/prosthodontic-care/dental-crowns-bridges', 'Crowns & Bridges', 'dental-crown-bridge.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/prosthodontic-care/removable-partial-dentures', 'Removable Partials', 'denture.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/prosthodontic-care/fixed-partial-dentures', 'Fixed Partials', 'fixed-partial-dentures.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Endodontic Care */}
              <div className="mb-4">
                <Link
                  to="/dental-care/endodontic-care"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Endodontic Care
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/endodontic-care/single-visit-root-canal-treatment', 'Single-Visit Root Canal', 'root-canal.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/endodontic-care/multiple-visit-root-canal-treatment', 'Multiple-Visit RCT', 'root-canal.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/endodontic-care/surgical-extrusion', 'Surgical Extrusion', 'root-canal.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Geriatric Dentistry */}
              <div className="mb-4">
                <Link
                  to="/dental-care/geriatric-dentistry"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Geriatric Dentistry
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/geriatric-dentistry/geriatric-dental-care', 'Geriatric Dental Care', 'denture.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/geriatric-dentistry/dentures', 'Dentures', 'denture.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Periodontal / Gum Care */}
              <div className="mb-4">
                <Link
                  to="/dental-care/periodontal-gum-care"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Periodontal / Gum Care
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/periodontal-gum-care/scaling-and-curettage', 'Deep Scaling & Curettage', 'deep-teeth-cleaning.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/periodontal-gum-care/flap-surgery', 'Flap Surgery', 'gum-surgery.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/periodontal-gum-care/bone-tissue-grafting', 'Bone Grafting', 'gum-grafting.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/periodontal-gum-care/crown-lengthening', 'Crown Lengthening', 'gum-surgery.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Oral & Maxillofacial Care */}
              <div className="mb-4">
                <Link
                  to="/dental-care/oral-maxillofacial-care"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Oral &amp; Maxillofacial Care
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/oral-maxillofacial-care/wisdom-tooth-removal', 'Wisdom Tooth Removal', 'wisdom-tooth.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/oral-maxillofacial-care/corrective-jaw-surgery', 'Corrective Jaw Surgery', 'jaw-surgery.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery', 'Cleft Lip & Palate', 'cleft-lip-palate.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/oral-maxillofacial-care/cyst-tumour-surgery', 'Cyst & Tumour Surgery', 'oral-cancer-screen.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Oral Medicine */}
              <div className="mb-4">
                <Link
                  to="/dental-care/oral-medicine"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Oral Medicine
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/oral-medicine/oral-disease-management', 'Disease Management', 'gum-disease.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/oral-medicine/oral-health-evaluation', 'Oral Health Evaluation', 'pediatric-dental-care.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/oral-medicine/precancerous-lesion-management', 'Precancerous Lesions', 'oral-cancer-screen.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/oral-medicine/oral-pathology-screening', 'Pathology Screening', 'oral-cancer-screen.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Dental Radiology */}
              <div className="mb-4">
                <Link
                  to="/dental-care/radiology"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Dental Radiology
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/radiology/cbct-3d', 'CBCT 3D Cone Beam Imaging', 'jaw-surgery.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/radiology/opg', 'OPG Panoramic Digital X-Ray', 'dental-implant.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/radiology/cephalo-frontal-view', 'Cephalo Frontal View', 'jaw-surgery.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* TMJ Care */}
              <div className="mb-4">
                <Link
                  to="/dental-care/tmj-care"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      TMJ Care
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/tmj-care/tmj-diagnosis-treatment', 'TMJ Diagnosis & Treatment', 'jaw-surgery.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/tmj-care/tmj-appliances', 'TMJ Appliances', 'clear-aligner.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/tmj-care/botox-treatment', 'Botox Treatment', 'jaw-surgery.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Community Dentistry */}
              <div className="mb-4">
                <Link
                  to="/dental-care/community-dentistry"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80 group/hdr"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky group-hover/hdr:scale-125 transition-transform"></span>
                    <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700 group-hover/hdr:text-brandBlue transition-colors">
                      Community Dentistry
                    </h5>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover/hdr:text-brandBlue stroke-[2.3] transition-colors" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/dental-care/community-dentistry/dental-health-camps', 'Dental Health Camps', 'deep-teeth-cleaning.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/community-dentistry/oral-cancer-screening', 'Oral Cancer Screening', 'oral-cancer-screen.webp', 'dental', handleLinkClick)}
                  {renderMobileTreatmentItem('/dental-care/community-dentistry/oral-health-care', 'Community Oral Care', 'tooth-colored-fillings.webp', 'dental', handleLinkClick)}
                </div>
              </div>

              {/* Bottom CTA to view all treatments */}
              <div className="mt-5 pt-4 border-t border-slate-200/80">
                <Link
                  to="/dental-care"
                  onClick={handleLinkClick}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 text-brandBlue font-headline font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/90 hover:border-sky-200 shadow-sm transition-colors"
                >
                  <span>Explore All Dental Procedures</span>
                  <ChevronRight className="w-3.5 h-3.5 text-brandBlue stroke-[2.4]" />
                </Link>
              </div>
            </div>
          )}

          {/* ───────── SCREEN: SKIN & LASER TREATMENTS (Categorized 2-Column Grid with WebP Icons!) ───────── */}
          {currentScreen === 'services-skin' && (
            <div className="jerush-mobile-screen py-1">
              {/* Department Header Banner */}
              <div className="flex items-center gap-3 mb-5 p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200/80 shadow-sm overflow-hidden shrink-0">
                  <img src="/gifs/cosmetic.gif" alt="Skin & Laser" className="w-full h-full object-cover scale-105" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-headline font-bold text-sm text-slate-900 leading-snug">
                    Skin &amp; Laser Treatments
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Cosmetic Dermatology &amp; Advanced Laser Technology</p>
                </div>
              </div>

              {/* Group 1: Acne & Pigmentation / Pimple Care */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Acne & Pigmentation / Pimple Care
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/skin-care/acne-and-pigmentation/acne-treatment', 'Acne Treatment', 'acne-treatment.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/acne-and-pigmentation/melasma-treatment', 'Melasma', 'melasma-teatment.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment', 'Uneven Skin Tone', 'uneven-skin-tone.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/acne-and-pigmentation/freckles-removal', 'Freckles Removal', 'freckles-removal.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 2: Skin Glow & Rejuvenation */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Skin Glow & Rejuvenation
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/skin-care/skin-glow-and-rejuvenation/hydrafacial', 'HydraFacial', 'hydrafacial.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser', 'Carbon Peel Laser', 'carbon-peel-laser.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/skin-glow-and-rejuvenation/chemical-peel', 'Chemical Peel', 'carbon-peel-laser.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy', 'CO2 Fractional Laser', 'acne-scar.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 3: Laser Hair Reduction / Diode Lasers */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Laser Hair Reduction / Diode Lasers
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/treatments/laser-hair-removal', 'Full Body Laser Hair Reduction', 'full-body-laser-hair-removal.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/facial-laser-hair-removal', 'Facial Hair Reduction', 'facial-hair-removal.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 4: Anti-Ageing & Aesthetics */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Anti-Ageing & Aesthetics
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/skin-care/anti-ageing-and-aesthetics/wrinkle-correction', 'Wrinkle Correction', 'wrinkle-reduction.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/anti-ageing-and-aesthetics/botox-treatment', 'Botox', 'botox-treatment.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/anti-ageing-and-aesthetics/dermal-fillers', 'Dermal Fillers', 'dermal-fillers.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening', 'HIFU Skin Tightening', 'hifu-skin-tightening.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 5: Mole & Skin Growth Removal */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Mole & Skin Growth Removal
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/skin-care/mole-and-skin-growth-removal/mole-removal', 'Mole Removal', 'mole-removal.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/mole-and-skin-growth-removal/wart-removal', 'Wart Removal', 'wart-removal-treatment.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/mole-and-skin-growth-removal/skin-tag-removal', 'Skin Tag Removal', 'benign-skin-growth-removal.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/mole-and-skin-growth-removal/xanthelasma-removal', 'Xanthelasma Removal', 'xanthelasma-removal.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 6: Cosmetic Surgery */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Cosmetic Surgery
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/skin-care/cosmetic-surgery/facial-surgery', 'Facial Surgery', 'facial-surgery-icon.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/cosmetic-surgery/rhinoplasty', 'Rhinoplasty', 'rhinoplasty.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/cosmetic-surgery/lip-correction-surgery', 'Lip Correction Surgery', 'lip-correction-surgery.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/cosmetic-surgery/scar-revision-surgery', 'Scar Revision Surgery', 'scar-revision-surgery.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 7: Medical Skin Care */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Medical Skin Care
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/skin-care/medical-skin-care/psoriasis-treatment', 'Psoriasis Treatment', 'psoriasis-treatment.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/medical-skin-care/vitiligo-treatment', 'Vitiligo Treatment', 'vitiligo-treatment.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/skin-care/medical-skin-care/excimer-laser-therapy', 'Excimer Laser Therapy', 'excimer-laser-therapy.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/keloid-treatment', 'Keloid Treatment', 'keloid-treatment.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Group 8: Lip & Laser Therapy */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Lip & Laser Therapy
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/treatments/lip-brightening', 'Lip Lightening Laser', 'lip-brightening.webp', 'skin', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/lip-lightening-peel-therapy', 'Lip Lightening Peel', 'lip-brightening.webp', 'skin', handleLinkClick)}
                </div>
              </div>

              {/* Bottom CTA to view all treatments */}
              <div className="mt-5 pt-4 border-t border-slate-200/80">
                <Link
                  to="/treatments?category=cosmetic"
                  onClick={handleLinkClick}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 text-brandBlue font-headline font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/90 hover:border-sky-200 shadow-sm transition-colors"
                >
                  <span>Explore All 41 Skin & Laser Procedures</span>
                  <ChevronRight className="w-3.5 h-3.5 text-brandBlue stroke-[2.4]" />
                </Link>
              </div>
            </div>
          )}

          {/* ───────── SCREEN: HAIR RESTORATION (Categorized 2-Column Grid with WebP Icons!) ───────── */}
          {currentScreen === 'services-hair' && (
            <div className="jerush-mobile-screen py-1">
              {/* Department Header Banner */}
              <div className="flex items-center gap-3 mb-5 p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200/80 shadow-sm overflow-hidden shrink-0">
                  <img src="/gifs/hair.gif" alt="Hair Restoration" className="w-full h-full object-cover scale-105" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-headline font-bold text-sm text-slate-900 leading-snug">
                    Hair Restoration
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Transplants, Regenerative Therapies &amp; Scalp Care</p>
                </div>
              </div>

              {/* Group 1: Hair Fall Treatments */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Hair Fall Therapies
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/treatments/prp-hair-treatment', 'PRP Hair Therapy', 'prp-hair-therapy.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/hair-restoration-treatments/gfc-growth-factor-concentrate', 'GFC Growth Factor', 'gfc-hair-therapy.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/qr678-hair-treatment', 'QR678 Hair Therapy', 'qr678-hair-therapy.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/exocell-hair-treatment', 'Exocell Therapy', 'exocell-therapy.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/biocell-hair-treatment', 'Bio Cell Therapy', 'biocell-therapy.webp', 'hair', handleLinkClick)}
                </div>
              </div>

              {/* Group 2: Hair Transplant */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Hair Transplant
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/hair-restoration-treatments/hair-transplant', 'Micro-FUE Transplant', 'hair-transplant.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/beard-transplant', 'Beard Transplant', 'beard-transplant.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/hairline-correction', 'Hairline Correction', 'hairline-correction.webp', 'hair', handleLinkClick)}
                </div>
              </div>

              {/* Group 3: Scalp Care */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Scalp Care & Boosters
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/treatments/dandruff-treatment', 'Dandruff Treatment', 'dandruff-treatment.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/scalp-cleansing', 'Scalp Cleansing', 'scalp-cleansing-treatment.webp', 'hair', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/hair-growth-booster', 'Hair Growth Booster', 'hair-growth-booster.webp', 'hair', handleLinkClick)}
                </div>
              </div>

              {/* Bottom CTA to view all treatments */}
              <div className="mt-5 pt-4 border-t border-slate-200/80">
                <Link
                  to="/treatments?category=hair"
                  onClick={handleLinkClick}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 text-brandBlue font-headline font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/90 hover:border-sky-200 shadow-sm transition-colors"
                >
                  <span>Explore All 12 Hair Procedures</span>
                  <ChevronRight className="w-3.5 h-3.5 text-brandBlue stroke-[2.4]" />
                </Link>
              </div>
            </div>
          )}

          {/* ───────── SCREEN: BODY CONTOURING & WELLNESS (Categorized 2-Column Grid with WebP Icons!) ───────── */}
          {currentScreen === 'services-body' && (
            <div className="jerush-mobile-screen py-1">
              {/* Department Header Banner */}
              <div className="flex items-center gap-3 mb-5 p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200/80 shadow-sm overflow-hidden shrink-0">
                  <img src="/gifs/body-reduction.gif" alt="Body Contouring" className="w-full h-full object-cover scale-105" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-headline font-bold text-sm text-slate-900 leading-snug">
                    Body Contouring &amp; Wellness
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Non-Invasive Sculpting &amp; Pelvic Rehabilitation</p>
                </div>
              </div>

              {/* Group 1: Fat Reduction & Sculpting */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Fat Reduction & Sculpting
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/body-care/fat-reduction/cryolipolysis-fat-reduction', 'Cryo Fat Freeze', 'cryolipolysis-fat-reduction.webp', 'body', handleLinkClick)}
                  {renderMobileTreatmentItem('/body-care/fat-reduction/emsculpt-body-contouring', 'Emsculpt Contouring', 'emsculpt-body-contouring.webp', 'body', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/muscle-toning', 'Muscle Toning', 'muscle-toning.webp', 'body', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/rf-body-tightening', 'RF Tightening', 'rf-body-tightening.webp', 'body', handleLinkClick)}
                </div>
              </div>

              {/* Group 2: Women's Wellness & Therapy */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-200/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky"></span>
                  <h5 className="font-headline font-extrabold text-[11px] uppercase tracking-wider text-slate-700">
                    Women's Wellness & Therapy
                  </h5>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {renderMobileTreatmentItem('/treatments/emsella-chair', 'Emsella Chair', 'emsella-chair-therapy.webp', 'body', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/pelvic-floor-treatment', 'Pelvic Floor Care', 'pelvic-floor-strengthening.webp', 'body', handleLinkClick)}
                  {renderMobileTreatmentItem('/treatments/clinical-wellness', 'Clinical Wellness', 'clinical-wellness-programs.webp', 'body', handleLinkClick)}
                </div>
              </div>

              {/* Bottom CTA to view all treatments */}
              <div className="mt-5 pt-4 border-t border-slate-200/80">
                <Link
                  to="/treatments?category=body"
                  onClick={handleLinkClick}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-sky-50 text-brandBlue font-headline font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/90 hover:border-sky-200 shadow-sm transition-colors"
                >
                  <span>Explore All 8 Body Procedures</span>
                  <ChevronRight className="w-3.5 h-3.5 text-brandBlue stroke-[2.4]" />
                </Link>
              </div>
            </div>
          )}

          {/* ───────── SCREEN: SMILE STORIES & RESULTS ───────── */}
          {currentScreen === 'stories' && (
            <div className="jerush-mobile-screen rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] divide-y divide-slate-100 overflow-hidden">
              {/* Temporarily disabled Transformations & Community Outreach for future re-enable
              <Link to="/smile-transformations" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Smile Transformations</span>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              */}
              <Link to="/video-testimonials" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Video Testimonials</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              {/*
              <Link to="/cosmetic-resurfacing" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Cosmetic Resurfacing</span>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              */}
              <Link to="/reviews" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Google Reviews Feed</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              {/*
              <Link to="/hair-regrowth-results" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Hair Regrowth Cases</span>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              */}
              <Link to="/events" state={{ reset: Date.now() }} onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Hospital Facilities &amp; Events</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-brandBlue stroke-[2.3] transition-colors" />
              </Link>

              {/*
              <Link to="/body-contouring-cases" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Body Contouring Cases</span>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              <Link to="/camps" onClick={handleLinkClick} className="flex items-center justify-between py-3.5 px-4 text-[14.5px] font-headline font-bold text-slate-900 hover:bg-slate-50 hover:text-brandBlue transition-colors group">
                <span>Community Outreach</span>
                <ChevronRight className="w-4 h-4 text-slate-500 stroke-[2.3]" />
              </Link>
              */}
            </div>
          )}
        </div>

        {/* Sticky Bottom Book Appointment Footer Inside Mobile Drawer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200/80 bg-white shadow-[0_-4px_16px_rgba(15,23,42,0.04)] shrink-0">
          <Link
            to="/contact"
            onClick={handleLinkClick}
            className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-brandBlue via-[#187AC2] to-brandSky hover:opacity-95 text-white font-headline font-bold text-[13.5px] tracking-wide flex items-center justify-center gap-2 shadow-md shadow-brandBlue/20 active:scale-[0.98] transition-all group"
          >
            <Calendar className="w-4 h-4 text-white" />
            <span>Book Appointment</span>
            <ChevronRight className="w-4 h-4 text-white stroke-[2.4] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
