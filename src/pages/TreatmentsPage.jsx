import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Info, Calendar, ArrowRight, X, ChevronDown, ChevronRight,
  Filter, Grid, List, CheckCircle2, Phone, RotateCcw, ExternalLink
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import { treatmentService } from '../services/treatmentService';

export default function TreatmentsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  const initialCategory = searchParams.get('category') || 'all';
  const initialSubcategory = searchParams.get('sub') || 'all';
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeSubcategory, setActiveSubcategory] = useState(initialSubcategory);
  const [searchQuery, setSearchQuery] = useState('');

  // Accordion state for left sidebar: keeps track of open category panels
  const [openAccordions, setOpenAccordions] = useState({
    dental: true,
    cosmetic: false,
    hair: false,
    body: false
  });

  // Mobile accordion drawer state
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync category state with URL param
  useEffect(() => {
    const cat = searchParams.get('category');
    const sub = searchParams.get('sub');
    if (cat && ['dental', 'cosmetic', 'hair', 'body'].includes(cat)) {
      setActiveCategory(cat);
      setActiveSubcategory(sub || 'all');
      setOpenAccordions(prev => ({ ...prev, [cat]: true }));
    } else if (cat === 'all') {
      setActiveCategory('all');
      setActiveSubcategory('all');
    } else if (sub) {
      setActiveSubcategory(sub);
    }
  }, [searchParams]);

  const toggleAccordion = (catId, e) => {
    if (e) e.stopPropagation();
    setOpenAccordions(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const scrollToPageTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDepartmentToggle = (catId) => {
    const willBeOpen = !openAccordions[catId];
    setOpenAccordions(prev => ({
      ...prev,
      [catId]: willBeOpen
    }));

    if (willBeOpen) {
      setActiveCategory(catId);
      setActiveSubcategory('all');
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('category', catId);
      nextParams.delete('sub');
      setSearchParams(nextParams, { replace: true });
      scrollToPageTop();
    }
  };

  const handleCategorySelect = (catId) => {
    setActiveCategory(catId);
    setActiveSubcategory('all');
    if (catId !== 'all') {
      setOpenAccordions(prev => ({ ...prev, [catId]: true }));
    }
    const nextParams = new URLSearchParams(searchParams);
    if (catId === 'all') {
      nextParams.delete('category');
      nextParams.delete('sub');
    } else {
      nextParams.set('category', catId);
      nextParams.delete('sub');
    }
    setSearchParams(nextParams, { replace: true });
    scrollToPageTop();
  };

  const handleSubcategorySelect = (catId, sub) => {
    setActiveCategory(catId);
    setActiveSubcategory(sub);
    setOpenAccordions(prev => ({ ...prev, [catId]: true }));
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('category', catId);
    if (sub === 'all') {
      nextParams.delete('sub');
    } else {
      nextParams.set('sub', sub);
    }
    setSearchParams(nextParams, { replace: true });
    // Auto-close mobile drawer if open
    setMobileFilterOpen(false);
    scrollToPageTop();
  };

  const getTreatmentPath = (id, item) => {
    if (item && item.link) return item.link;
    if (id === 'oral-cancer-screening') return '/dental-care/community-dentistry/oral-cancer-screening';
    if (id === 'gfc-hair') return '/hair-care/growth-factor-therapy/gfc-hair';
    if (id === 'acne-treatment') return '/skin-care/acne-and-pigmentation/acne-treatment';
    if (id === 'pigmentation-treatment' || id === 'melasma-treatment' || id === 'melasma') return '/skin-care/acne-and-pigmentation/melasma-treatment';
    if (id === 'uneven-skin-tone' || id === 'uneven-skin-tone-treatment') return '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment';
    if (id === 'freckles-removal' || id === 'freckle-removal') return '/skin-care/acne-and-pigmentation/freckles-removal';
    if (id === 'botox' || id === 'botox-fillers') return '/skin-care/anti-ageing-and-aesthetics/botox-treatment';
    if (id === 'dermal-fillers' || id === 'botox-fillers-1') return '/skin-care/anti-ageing-and-aesthetics/dermal-fillers';
    if (id === 'hifu-skin-tightening') return '/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening';
    if (id === 'wrinkle-correction' || id === 'wrinkle-treatment') return '/skin-care/anti-ageing-and-aesthetics/wrinkle-correction';
    if (id === 'fractional-co2-laser' || id === 'co2-fractional-laser-therapy') return '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy';
    if (id === 'carbon-peel-laser' || id === 'carbon-peel-laser-treatment') return '/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser';
    if (id === 'chemical-peel' || id === 'chemical-peels') return '/skin-care/skin-glow-and-rejuvenation/chemical-peel';
    if (id === 'hydrafacial') return '/skin-care/skin-glow-and-rejuvenation/hydrafacial';
    if (id === 'mole-removal') return '/skin-care/mole-and-skin-growth-removal/mole-removal';
    if (id === 'skin-tag-removal' || id === 'mole-removal-1') return '/skin-care/mole-and-skin-growth-removal/skin-tag-removal';
    if (id === 'wart-removal') return '/skin-care/mole-and-skin-growth-removal/wart-removal';
    if (id === 'xanthelasma-removal') return '/skin-care/mole-and-skin-growth-removal/xanthelasma-removal';
    if (id === 'facial-surgery' || id === 'facial-surgery-treatment') return '/skin-care/cosmetic-surgery/facial-surgery';
    if (id === 'rhinoplasty') return '/skin-care/cosmetic-surgery/rhinoplasty';
    if (id === 'lip-correction-surgery') return '/skin-care/cosmetic-surgery/lip-correction-surgery';
    if (id === 'scar-revision-surgery' || id === 'rhinoplasty-1') return '/skin-care/cosmetic-surgery/scar-revision-surgery';
    if (id === 'psoriasis-treatment' || id === 'psoriasis') return '/skin-care/medical-skin-care/psoriasis-treatment';
    if (id === 'vitiligo-treatment' || id === 'vitiligo') return '/skin-care/medical-skin-care/vitiligo-treatment';
    if (id === 'excimer-laser-therapy' || id === 'excimer-laser') return '/skin-care/medical-skin-care/excimer-laser-therapy';
    if (id === 'cryo-sculpting' || id === 'cryolipolysis-fat-reduction') return '/body-care/fat-reduction/cryolipolysis-fat-reduction';
    if (id === 'emsculpt-body-contouring' || id === 'em-sculpting') return '/body-care/fat-reduction/emsculpt-body-contouring';
    if (id === 'hair-transplant' || id === 'fue-transplant') return '/hair-care/hair-transplant/fue-hair-transplant';
    if (id === 'oral-pathology') return '/dental-care/oral-pathology/oral-pathology-screening';
    if (id === 'dental-implants') return '/dental-care/prosthodontic-care/dental-implants';
    if (id === 'crowns-bridges' || id === 'dental-crowns-bridges') return '/dental-care/prosthodontic-care/dental-crowns-bridges';
    if (id === 'fixed-partial-dentures-crowns-bridges' || id === 'fixed-partial-dentures' || id === 'fixed-partial-denture') return '/dental-care/prosthodontic-care/fixed-partial-dentures';
    if (id === 'root-canal' || id === 'root-canal-treatment-in-tamilnadu' || id === 'single-visit-root-canal-treatment') return '/dental-care/endodontic-care/single-visit-root-canal-treatment';
    if (id === 'surgical-extrusion') return '/dental-care/endodontic-care/surgical-extrusion';
    if (id === 'multiple-visit-root-canal-treatment' || id === 'multiple-visit-root-canal') return '/dental-care/endodontic-care/multiple-visit-root-canal-treatment';
    if (id === 'apexification') return '/dental-care/endodontic-care/apexification';
    if (id === 'metal-braces') return '/dental-care/orthodontic-care/metal-braces';
    if (id === 'jerushaligne' || id === 'clear-aligners' || id === 'top-quality-invisible-clear-aligners-jerushaligne') return '/dental-care/orthodontic-care/clear-aligners-jerushaligne';
    if (id === 'dentures' || id === 'removable-partial-dentures') return '/dental-care/prosthodontic-care/removable-partial-dentures';
    if (id === 'pediatric-dental-care' || id === 'pediatric-dentistry' || id === 'dental-consultation') return '/dental-care/kids-dentistry/pediatric-dental-care';
    if (id === 'pedo-extractions') return '/dental-care/kids-dentistry/pedo-extractions';
    if (id === 'pit-fissure-sealants') return '/dental-care/kids-dentistry/pit-fissure-sealants';
    if (id === 'tooth-jewellery' || id === 'dental-jewellery') return '/dental-care/cosmetic-dentistry/tooth-jewellery';
    if (id === 'smile-designing' || id === 'smile-design') return '/dental-care/cosmetic-dentistry/smile-designing';
    if (id === 'veneers-laminates' || id === 'dental-veneers' || id === 'veneers-and-laminates') return '/dental-care/cosmetic-dentistry/veneers-and-laminates';
    if (id === 'ceramic-braces') return '/dental-care/orthodontic-care/ceramic-braces';
    if (id === 'lingual-braces') return '/dental-care/orthodontic-care/lingual-braces';
    if (id === 'self-ligating-braces') return '/dental-care/orthodontic-care/self-ligating-braces';
    if (id === 'post-and-core' || id === 'metal-post' || id === 'post-core' || id === 'post-core-metal-post' || id === 'metal-post-core') return '/dental-care/prosthodontic-care/metal-post-core';
    if (id === 'fibre-post' || id === 'fibre-post-core' || id === 'fiber-post' || id === 'fiber-post-core' || id === 'post-core-fibre-post') return '/dental-care/prosthodontic-care/fibre-post-core';
    if (id === 'geriatric-dental-care' || id === 'geriatric-dentistry') return '/dental-care/geriatric-dentistry/geriatric-dental-care';
    if (id === 'dentures-1' || (id === 'dentures' && item?.subcategory === 'Geriatric Dentistry')) return '/dental-care/geriatric-dentistry/dentures';
    if (id === 'habit-breaking-appliances' || id === 'habit-appliances') return '/dental-care/kids-dentistry/habit-breaking-appliances';
    if (id === 'scaling-curettage' || id === 'scaling-and-curettage') return '/dental-care/periodontal-gum-care/scaling-and-curettage';
    if (id === 'flap-surgery' || id === 'gum-surgery' || id === 'periodontal-flap-surgery') return '/dental-care/periodontal-gum-care/flap-surgery';
    if (id === 'bone-tissue-grafting' || id === 'bone-grafting' || id === 'gum-grafting') return '/dental-care/periodontal-gum-care/bone-tissue-grafting';
    if (id === 'crown-lengthening') return '/dental-care/periodontal-gum-care/crown-lengthening';
    if (id === 'wisdom-tooth-removal' || id === 'wisdom-tooth') return '/dental-care/oral-maxillofacial-care/wisdom-tooth-removal';
    if (id === 'corrective-jaw-surgery' || id === 'jaw-surgery') return '/dental-care/oral-maxillofacial-care/corrective-jaw-surgery';
    if (id === 'cleft-lip-palate-surgery' || id === 'cleft-lip-palate' || id === 'cleft-lip-palate-correction') return '/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery';
    if (id === 'cyst-tumour-surgery' || id === 'tumour-cyst-surgery' || id === 'cyst-tumor-surgery' || id === 'tumor-cyst-surgery') return '/dental-care/oral-maxillofacial-care/cyst-tumour-surgery';
    if (id === 'oral-disease-management') return '/dental-care/oral-medicine/oral-disease-management';
    if (id === 'precancerous-lesion-management' || id === 'management-of-precancerous-cervical-lesions-conditions' || id === 'management-of-precancerous-oral-lesions' || id === 'management-of-precancerous-oral-lesions-conditions') return '/dental-care/oral-medicine/precancerous-lesion-management';
    if (id === 'cbct-3d') return '/dental-care/radiology/cbct-3d';
    if (id === 'opg') return '/dental-care/radiology/opg';
    if (id === 'cephalo-frontal-view') return '/dental-care/radiology/cephalo-frontal-view';
    if (id === 'tmj-diagnosis-treatment') return '/dental-care/tmj-care/tmj-diagnosis-treatment';
    if (id === 'tmj-appliances' || id === 'tmj-splints') return '/dental-care/tmj-care/tmj-appliances';
    if (id === 'soft-splints') return '/dental-care/tmj-care/soft-splints';
    if (id === 'hard-splints') return '/dental-care/tmj-care/hard-splints';
    if (id === 'night-guards') return '/dental-care/tmj-care/night-guards';
    if (id === 'botox-treatment') return '/dental-care/tmj-care/botox-treatment';
    if (id === 'dental-health-camps') return '/dental-care/community-dentistry/dental-health-camps';
    if (id === 'oral-health-care') return '/dental-care/community-dentistry/oral-health-care';
    
    // Dynamic hierarchy for all other catalogue treatments
    if (item && item.category && item.subcategory) {
      const catSlug = item.category === 'dental' ? 'dental-care' : item.category === 'cosmetic' ? 'skin-care' : item.category === 'hair' ? 'hair-care' : 'body-contouring';
      const subSlug = item.subcategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      return `/${catSlug}/${subSlug}/${id}`;
    }
    return `/treatments/${id}`;
  };

  const getDepartmentBadge = (category) => {
    switch (category) {
      case 'hair':
        return { label: 'Hair Restoration', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' };
      case 'body':
        return { label: 'Body Contouring', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80' };
      case 'cosmetic':
        return { label: 'Skin & Laser', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/80' };
      default:
        return { label: 'Dental Care', badgeClass: 'bg-sky-50 text-brandBlue border-sky-200/80' };
    }
  };

  useEffect(() => {
    const fetchTreatments = async () => {
      setLoading(true);
      try {
        const data = await treatmentService.getTreatments();
        const parsed = data.map(t => {
          let parsedBenefits = [];
          if (Array.isArray(t.benefits)) {
            parsedBenefits = t.benefits;
          } else if (typeof t.benefits === 'string') {
            try {
              parsedBenefits = JSON.parse(t.benefits);
            } catch (e) {
              parsedBenefits = t.benefits.split(',').map(b => b.trim());
            }
          }
          return {
            ...t,
            benefits: parsedBenefits
          };
        });
        setTreatments(parsed);
      } catch (err) {
        console.error("Failed to load treatments:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTreatments();
  }, []);

  const categories = [
    { id: 'all', name: 'All Medical Services', count: treatments.length },
    { id: 'dental', name: 'Dental Care', count: treatments.filter(t => t.category === 'dental').length },
    { id: 'cosmetic', name: 'Laser & Cosmetic', count: treatments.filter(t => t.category === 'cosmetic').length },
    { id: 'hair', name: 'Hair Restoration', count: treatments.filter(t => t.category === 'hair').length },
    { id: 'body', name: 'Body Contouring', count: treatments.filter(t => t.category === 'body').length },
  ];

  // Map subcategories dynamically for each department
  const subcategoriesByCategory = useMemo(() => {
    const map = {
      dental: new Set(),
      cosmetic: new Set(),
      hair: new Set(),
      body: new Set()
    };
    treatments.forEach(t => {
      if (map[t.category] && t.subcategory) {
        map[t.category].add(t.subcategory);
      }
    });
    return {
      dental: Array.from(map.dental).sort(),
      cosmetic: Array.from(map.cosmetic).sort(),
      hair: Array.from(map.hair).sort(),
      body: Array.from(map.body).sort()
    };
  }, [treatments]);

  const filteredData = treatments.filter(t => {
    const matchesCategory = activeCategory === 'all' || t.category === activeCategory;
    const matchesSubcategory = activeSubcategory === 'all' || t.subcategory === activeSubcategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      t.title.toLowerCase().includes(query) ||
      (t.desc && t.desc.toLowerCase().includes(query)) ||
      (t.subcategory && t.subcategory.toLowerCase().includes(query)) ||
      (Array.isArray(t.benefits) && t.benefits.some(b => b.toLowerCase().includes(query)));
    return matchesCategory && matchesSubcategory && matchesSearch;
  });

  const handleBookClick = (e) => {
    e.preventDefault();
    navigate('/contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setActiveCategory('all');
    setActiveSubcategory('all');
    setSearchQuery('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('category');
    nextParams.delete('sub');
    setSearchParams(nextParams, { replace: true });
    scrollToPageTop();
  };

  const getPageTitleAndCrumbs = () => {
    if (activeCategory === 'dental') {
      if (activeSubcategory !== 'all') {
        const subClean = activeSubcategory.replace(' / Pedodontics', '').replace(' / Tooth Replacement', '');
        return {
          title: activeSubcategory,
          breadcrumbs: [
            { label: 'Dental Care', path: '/dental-care' },
            { label: subClean, active: true }
          ]
        };
      }
      return {
        title: 'Dental Care & Procedures',
        breadcrumbs: [{ label: 'Dental Care', active: true }]
      };
    }
    if (activeCategory === 'cosmetic') {
      if (activeSubcategory !== 'all') {
        return {
          title: activeSubcategory,
          breadcrumbs: [
            { label: 'Skin & Laser', path: '/treatments?category=cosmetic' },
            { label: activeSubcategory, active: true }
          ]
        };
      }
      return {
        title: 'Skin & Laser Treatments',
        breadcrumbs: [{ label: 'Skin & Laser', active: true }]
      };
    }
    if (activeCategory === 'hair') {
      if (activeSubcategory !== 'all') {
        return {
          title: activeSubcategory,
          breadcrumbs: [
            { label: 'Hair Care', path: '/treatments?category=hair' },
            { label: activeSubcategory, active: true }
          ]
        };
      }
      return {
        title: 'Hair Restoration Treatments',
        breadcrumbs: [{ label: 'Hair Care', active: true }]
      };
    }
    if (activeCategory === 'body') {
      if (activeSubcategory !== 'all') {
        return {
          title: activeSubcategory,
          breadcrumbs: [
            { label: 'Body Contouring', path: '/treatments?category=body' },
            { label: activeSubcategory, active: true }
          ]
        };
      }
      return {
        title: 'Body Contouring & Wellness',
        breadcrumbs: [{ label: 'Body Contouring', active: true }]
      };
    }
    return {
      title: 'Our Medical Services',
      breadcrumbs: [{ label: 'Medical Services', active: true }]
    };
  };

  const { title: heroTitle, breadcrumbs: heroBreadcrumbs } = getPageTitleAndCrumbs();

  return (
    <div className="bg-slate-50/70 text-slate-800 min-h-screen pt-0 font-body relative text-left pb-24">
      <PageBreadcrumbHero
        title={heroTitle}
        breadcrumbs={heroBreadcrumbs}
      />

      {/* Decorative ambient background glows contained without trapping sticky */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brandSky/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-0 w-[600px] h-[600px] bg-brandBlue/5 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10 mt-6 sm:mt-8">

        {/* ─── Mobile Header Controls: Search Bar & Filter Accordion (< lg) ─── */}
        <div className="block lg:hidden mb-4 space-y-2.5">
          {/* Quick Search Bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search medical services & specialised treatments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200/90 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brandSky/25 focus:border-brandSky text-xs sm:text-sm shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Mobile Accordion Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="w-full flex items-center justify-between p-3 px-3.5 bg-white border border-slate-200/90 rounded-xl text-xs font-headline font-bold text-slate-800 shadow-sm cursor-pointer"
          >
            <span className="uppercase tracking-wider font-headline font-bold text-xs text-slate-800 flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-brandBlue" />
              <span>Browse by Department &amp; Specialty</span>
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileFilterOpen ? 'rotate-180 text-brandBlue' : ''}`} />
          </button>

          {/* Mobile Accordion Drawer Content */}
          <AnimatePresence>
            {mobileFilterOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden bg-white border border-slate-200 rounded-2xl p-3 shadow-md space-y-2"
              >
                {['dental', 'cosmetic', 'hair', 'body'].map(catId => {
                  const cat = categories.find(c => c.id === catId);
                  const subs = subcategoriesByCategory[catId] || [];
                  const isOpen = openAccordions[catId];
                  return (
                    <div key={catId} className="border border-slate-100 rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => handleDepartmentToggle(catId)}
                        className={`w-full flex items-center justify-between p-2.5 px-3 text-xs font-headline font-bold uppercase tracking-wider transition-colors outline-none focus:outline-none focus:ring-0 ${activeCategory === catId ? 'bg-brandBlue/10 text-brandBlue' : 'bg-slate-50 text-slate-700'
                          }`}
                        aria-expanded={isOpen}
                      >
                        <span className="font-headline font-bold text-xs uppercase tracking-wide truncate text-left">
                          {cat?.name}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-brandBlue' : 'text-slate-400'}`} />
                      </button>
                      {isOpen && (
                        <div className="p-2 space-y-1 bg-white border-t border-slate-100">
                          <button
                            onClick={() => handleSubcategorySelect(catId, 'all')}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold ${activeCategory === catId && activeSubcategory === 'all'
                                ? 'bg-brandBlue text-white'
                                : 'text-slate-600 hover:bg-slate-50'
                              }`}
                          >
                            All {cat?.name}
                          </button>
                          {subs.map(sub => {
                            const isSubActive = activeCategory === catId && activeSubcategory === sub;
                            return (
                              <button
                                key={sub}
                                onClick={() => handleSubcategorySelect(catId, sub)}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs truncate ${isSubActive
                                    ? 'bg-brandBlue text-white font-bold'
                                    : 'text-slate-600 hover:bg-slate-50'
                                  }`}
                              >
                                {sub}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── Main Two-Column Layout: Left Side Accordion Sidebar + Right Compact Cards Grid ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,285px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-6 lg:gap-7 items-start">

          {/* ══════════════════════════════════════════════════════════════════
              LEFT SIDE ACCORDION NAVIGATION SIDEBAR (Desktop & Tablet)
              ══════════════════════════════════════════════════════════════════ */}
          <aside className="hidden lg:block w-[285px] xl:w-[300px] min-w-[285px] xl:min-w-[300px] max-w-[285px] xl:max-w-[300px] shrink-0 jerush-treatments-sidebar self-start space-y-3">

            <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-sm p-3.5 space-y-2 w-full box-border overflow-hidden">

              {/* 1. All Treatments Top-Level Pill */}
              <div>
                <button
                  onClick={() => handleCategorySelect('all')}
                  className={`w-full flex items-center justify-center px-3.5 py-2.5 rounded-xl font-headline font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer ${activeCategory === 'all'
                      ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm shadow-brandBlue/20'
                      : 'bg-slate-50/80 hover:bg-slate-100/90 text-slate-700 border border-slate-200/70 hover:border-slate-300'
                    }`}
                >
                  <span>All Procedures</span>
                </button>
              </div>

              {/* 2. Department Accordion Panels */}
              <div className="space-y-1.5 w-full">
                {[
                  { id: 'dental', name: 'Dental Care' },
                  { id: 'cosmetic', name: 'Laser & Cosmetic' },
                  { id: 'hair', name: 'Hair Restoration' },
                  { id: 'body', name: 'Body Contouring' }
                ].map((dept) => {
                  const subs = subcategoriesByCategory[dept.id] || [];
                  const isDeptActive = activeCategory === dept.id;
                  const isOpen = !!openAccordions[dept.id];

                  return (
                    <div
                      key={dept.id}
                      className={`rounded-xl border transition-colors overflow-hidden w-full ${isDeptActive
                          ? 'border-brandBlue/40 bg-slate-50/40 shadow-xs'
                          : 'border-slate-200/70 bg-white hover:border-slate-300'
                        }`}
                    >
                      {/* Accordion Trigger Header: Whole line toggles show/hide */}
                      <button
                        type="button"
                        onClick={() => handleDepartmentToggle(dept.id)}
                        className={`w-full flex items-center justify-between p-2.5 px-3.5 cursor-pointer select-none transition-colors min-w-0 outline-none focus:outline-none focus:ring-0 ${isDeptActive && activeSubcategory === 'all'
                            ? 'bg-brandBlue/10 text-brandBlue font-bold'
                            : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        aria-expanded={isOpen}
                        aria-label={`Toggle ${dept.name} specialty options`}
                      >
                        <span className="font-headline font-bold text-xs uppercase tracking-wide truncate min-w-0 flex-1 text-left">
                          {dept.name}
                        </span>

                        <div className="flex items-center shrink-0 ml-2 pointer-events-none">
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-brandBlue' : 'text-slate-400'}`} />
                        </div>
                      </button>

                      {/* Accordion Content: Sub-Specialties List */}
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                            className="overflow-hidden w-full"
                          >
                            <div className="p-2 pt-1 pb-2.5 bg-slate-50/60 border-t border-slate-100 space-y-0.5 max-h-56 overflow-y-auto pr-1 scrollbar-thin min-w-0 w-full">
                              {/* "All in this department" option */}
                              <button
                                onClick={() => handleSubcategorySelect(dept.id, 'all')}
                                className={`w-full text-left flex items-center px-2.5 py-1.5 rounded-lg text-[11px] font-headline transition-colors cursor-pointer min-w-0 ${isDeptActive && activeSubcategory === 'all'
                                    ? 'bg-brandBlue text-white font-bold shadow-xs'
                                    : 'text-slate-600 hover:text-brandBlue hover:bg-white font-medium'
                                  }`}
                              >
                                <span className="truncate min-w-0 flex-1">All {dept.name}</span>
                              </button>

                              {/* Individual Subcategories */}
                              {subs.map(sub => {
                                const isSubActive = isDeptActive && activeSubcategory === sub;

                                return (
                                  <button
                                    key={sub}
                                    onClick={() => handleSubcategorySelect(dept.id, sub)}
                                    className={`w-full text-left flex items-center px-2.5 py-1.5 rounded-lg text-[11px] transition-colors cursor-pointer min-w-0 ${isSubActive
                                        ? 'bg-brandBlue text-white font-bold shadow-xs'
                                        : 'text-slate-600 hover:text-brandBlue hover:bg-white font-medium'
                                      }`}
                                  >
                                    <span className="truncate min-w-0 flex-1">{sub}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* Reset Filters Option */}
              {(activeCategory !== 'all' || activeSubcategory !== 'all' || searchQuery) && (
                <div className="pt-3 mt-3 border-t border-slate-100">
                  <button
                    onClick={resetFilters}
                    className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-headline flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-brandBlue" />
                    <span>Reset All Filters</span>
                  </button>
                </div>
              )}
            </div>

            {/* Quick Doctor Assistance Box */}
            <div className="bg-gradient-to-br from-[#071324] via-[#0E2752] to-[#071324] text-white rounded-2xl p-4 shadow-md border border-white/10 relative overflow-hidden group w-full box-border">
              {/* Atmospheric Glow Blurs */}
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-brandSky/20 rounded-full blur-2xl pointer-events-none"></div>
              <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-brandBlue/30 rounded-full blur-2xl pointer-events-none"></div>

              {/* Header Title with Live Pulse Indicator */}
              <div className="flex items-center gap-2 mb-2 relative z-10">
                <span className="w-2 h-2 rounded-full bg-brandSky animate-pulse shrink-0"></span>
                <h4 className="font-headline font-bold text-xs uppercase tracking-wider text-white">
                  Need Help Choosing?
                </h4>
              </div>

              {/* Big Doctor Portrait Cutout */}
              <div className="relative z-10 flex flex-col items-center pt-1 mb-2">
                {/* Ambient Halo behind Dr. Bladbin */}
                <div className="relative flex justify-center w-full">
                  <div className="absolute w-40 h-40 bg-brandSky/25 rounded-full blur-2xl pointer-events-none top-6" />
                  <img
                    src="/images/doctors/dr-bladbin-portrait.webp"
                    alt="Dr. A. Bladbin"
                    className="h-44 sm:h-48 w-auto max-w-full object-contain object-bottom drop-shadow-[0_16px_28px_rgba(0,0,0,0.65)] relative z-10 transition-transform duration-300 hover:scale-[1.03]"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = '/images/doctors/bladbin1.webp';
                    }}
                  />
                </div>

                {/* Doctor Name */}
                <Link
                  to="/leadership/dr-a-bladbin-chairman-founder"
                  className="font-headline font-extrabold text-sm sm:text-base text-white hover:text-brandSky tracking-wide text-center mt-2 relative z-10 transition-colors"
                >
                  Dr. A. Bladbin
                </Link>
              </div>

              {/* Guidance Description */}
              <p className="text-[11px] text-slate-300 leading-relaxed text-center mb-3.5 relative z-10">
                Consult our senior medical directors across 4 regional centres in Tamil Nadu & Dubai.
              </p>

              {/* Action Buttons */}
              <div className="flex gap-2 relative z-10">
                <button
                  onClick={handleBookClick}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue hover:brightness-110 active:scale-[0.99] text-white rounded-xl text-xs font-headline font-bold shadow-md shadow-brandBlue/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Appt</span>
                </button>
                <a
                  href="tel:+919489160000"
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 hover:border-brandSky/40 text-xs font-headline font-bold flex items-center justify-center gap-1 transition-all"
                  title="Call +91 94891 60000"
                >
                  <Phone className="w-3.5 h-3.5 text-brandSky" />
                </a>
              </div>
            </div>

          </aside>

          {/* ══════════════════════════════════════════════════════════════════
              RIGHT MAIN CONTENT: SEARCH + METADATA + COMPACT TREATMENT CARDS
              ══════════════════════════════════════════════════════════════════ */}
          <main className="min-w-0 space-y-4">

            {/* Top Toolbar: Search Bar (lg+) + View Switch + Live Count & Active Filters */}
            <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-3 sm:p-4 shadow-sm space-y-3">
              {/* Desktop Search & Tablet+ View Switch (hidden cleanly on < sm so no empty gap renders) */}
              <div className="hidden sm:flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                {/* Search Bar (Desktop) */}
                <div className="relative flex-1 hidden lg:block">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search procedures by name, condition, or keyword..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-brandSky rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brandSky/20 text-xs sm:text-sm transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Tablet label when desktop search is handled above */}
                <span className="text-xs font-headline font-semibold text-slate-500 lg:hidden">
                  Layout View
                </span>

                {/* View Mode Toggle (Grid vs List) */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0 ml-auto">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'grid'
                        ? 'bg-white text-brandBlue shadow-xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                      }`}
                    title="Grid View"
                    aria-label="Grid View"
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'list'
                        ? 'bg-white text-brandBlue shadow-xs font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                      }`}
                    title="List View"
                    aria-label="List View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Active Filter Pills Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-600 font-medium text-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Showing <strong className="text-slate-900 font-bold">{filteredData.length}</strong> procedures
                  </span>

                  {activeCategory !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue font-bold text-[11px]">
                      <span>{categories.find(c => c.id === activeCategory)?.name}</span>
                      <button type="button" onClick={() => handleCategorySelect('all')} className="hover:text-red-500 cursor-pointer">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}

                  {activeSubcategory !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brandSky/15 text-brandSky text-[11px] font-bold">
                      <span>{activeSubcategory}</span>
                      <button type="button" onClick={() => handleSubcategorySelect(activeCategory, 'all')} className="hover:text-red-500 cursor-pointer">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}

                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      <span>"{searchQuery}"</span>
                      <button type="button" onClick={() => setSearchQuery('')} className="hover:text-red-500 cursor-pointer">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  )}
                </div>

                {(activeCategory !== 'all' || activeSubcategory !== 'all' || searchQuery) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-brandBlue hover:text-brandSky font-bold text-[11px] underline cursor-pointer ml-auto"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {/* Loading Spinner */}
            {loading ? (
              <div className="py-20 flex justify-center items-center">
                <div className="w-9 h-9 border-[3px] border-brandBlue border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
                <p className="text-slate-800 font-headline font-bold text-base">No procedures match your selection.</p>
                <p className="text-slate-400 text-xs mt-1">Try selecting another department or resetting your search keywords.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 px-4 py-2 rounded-xl bg-brandBlue text-white font-headline font-bold text-xs shadow-sm hover:bg-brandSky transition-colors cursor-pointer"
                >
                  View All Procedures
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              /* ══════════════════════════════════════════════════════════════════
                 REFINED EDITORIAL GRID VIEW (Padded 4:3 Image Frame, Zero Overlays)
                 ══════════════════════════════════════════════════════════════════ */
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeCategory}-${activeSubcategory}-${searchQuery}-grid`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                >
                  {filteredData.map((treatment, idx) => {
                    const { label: deptLabel, badgeClass: deptBadgeClass } = getDepartmentBadge(treatment.category);

                    return (
                      <motion.div
                        key={treatment.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.18) }}
                        className="group bg-white border border-slate-200/85 hover:border-brandSky/60 rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-brandBlue/10 hover:-translate-y-1"
                      >
                        <div className="flex flex-col flex-1">
                          {/* Framed 4:3 Clinical Photograph — Clean Frame, Zero Text Overlays */}
                          <div
                            onClick={() => {
                              navigate(getTreatmentPath(treatment.id, treatment));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="p-3 pb-0 cursor-pointer"
                          >
                            <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-[4/3] border border-slate-100 shadow-inner">
                              {treatment.image ? (
                                <img
                                  src={treatment.image}
                                  alt={treatment.title}
                                  className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 ease-out group-hover:scale-105"
                                  loading="lazy"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    if (treatment.category === 'hair') e.target.src = '/images/medical-services/gfc_hair_therapy.png';
                                    else if (treatment.category === 'cosmetic') e.target.src = '/images/medical-services/botox_fillers.png';
                                    else if (treatment.category === 'body') e.target.src = '/images/medical-services/cryo_sculpting.png';
                                    else e.target.src = '/images/medical-services/dental_implants.png';
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-brandBlue/5 to-brandSky/5 flex items-center justify-center">
                                  <span className="text-xs font-bold text-slate-300 uppercase tracking-widest font-headline">Jerush</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="p-4 sm:p-5 text-left flex-1 flex flex-col justify-between">
                            <div>
                              {/* Category & Subspecialty Header Below Image */}
                              <div className="flex items-center justify-between gap-2 mb-2.5">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-headline font-bold uppercase tracking-wider border shrink-0 ${deptBadgeClass}`}>
                                  {deptLabel}
                                </span>
                                {treatment.subcategory && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 truncate text-right">
                                    {treatment.subcategory.replace(' / Pedodontics', '').replace(' / Tooth Replacement', '')}
                                  </span>
                                )}
                              </div>

                              <h3
                                onClick={() => {
                                  navigate(getTreatmentPath(treatment.id, treatment));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="font-headline font-bold text-base sm:text-[17px] text-slate-900 group-hover:text-brandBlue transition-colors line-clamp-2 leading-snug cursor-pointer"
                              >
                                {treatment.title}
                              </h3>
                              <p className="text-slate-600 text-xs sm:text-[13px] leading-relaxed mt-2 line-clamp-2">
                                {treatment.desc}
                              </p>
                            </div>

                            {/* Clean Full-Width Check Highlights */}
                            {treatment.benefits && treatment.benefits.length > 0 && (
                              <div className="space-y-1.5 mt-3.5 pt-3 border-t border-slate-100">
                                {treatment.benefits.slice(0, 2).map((b, bIdx) => (
                                  <div
                                    key={bIdx}
                                    className="flex items-start gap-2 text-xs text-slate-600"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                                    <span className="leading-snug line-clamp-1">{b}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Sleek Action Footer */}
                        <div className="px-4 sm:px-5 py-3 mt-auto border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/60">
                          <button
                            type="button"
                            onClick={() => {
                              navigate(getTreatmentPath(treatment.id, treatment));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-xs font-headline font-bold text-brandBlue hover:text-brandSky flex items-center gap-1.5 transition-colors cursor-pointer group-hover:translate-x-0.5"
                          >
                            <span>View Details</span>
                            <ArrowRight className="w-3.5 h-3.5 text-brandSky" />
                          </button>

                          <button
                            type="button"
                            onClick={handleBookClick}
                            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky hover:brightness-105 text-white font-headline font-bold text-[11px] uppercase tracking-wider shadow-sm hover:shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Book Visit</span>
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            ) : (
              /* ══════════════════════════════════════════════════════════════════
                 REFINED LIST VIEW (Balanced 4:3 Frame, Zero Image Overlays)
                 ══════════════════════════════════════════════════════════════════ */
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeCategory}-${activeSubcategory}-${searchQuery}-list`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3.5"
                >
                  {filteredData.map((treatment, idx) => {
                    const { label: deptLabel, badgeClass: deptBadgeClass } = getDepartmentBadge(treatment.category);

                    return (
                      <motion.div
                        key={treatment.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.15) }}
                        className="group bg-white border border-slate-200/85 hover:border-brandSky/60 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm hover:shadow-lg transition-all"
                      >
                        {/* Clean 4:3 Thumbnail with Zero Overlaid Badges */}
                        <div className="relative w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden shrink-0 bg-slate-50 border border-slate-100">
                          {treatment.image && (
                            <img
                              src={treatment.image}
                              alt={treatment.title}
                              className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          )}
                        </div>

                        {/* Info Body */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-headline font-bold uppercase tracking-wider border ${deptBadgeClass}`}>
                              {deptLabel}
                            </span>
                            {treatment.subcategory && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                                {treatment.subcategory}
                              </span>
                            )}
                          </div>
                          <h4 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors truncate">
                            {treatment.title}
                          </h4>
                          <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                            {treatment.desc}
                          </p>
                          {treatment.benefits && treatment.benefits.length > 0 && (
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                              {treatment.benefits.slice(0, 2).map((b, bi) => (
                                <span key={bi} className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
                                  <CheckCircle2 className="w-3 h-3 text-brandSky shrink-0" />
                                  <span className="truncate max-w-[220px]">{b}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex sm:flex-col items-stretch sm:items-end justify-end gap-2 shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              navigate(getTreatmentPath(treatment.id, treatment));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:text-brandBlue hover:border-brandSky/60 text-xs font-headline font-bold transition-colors cursor-pointer text-center"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={handleBookClick}
                            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-headline font-bold shadow-sm hover:brightness-105 transition-all text-center cursor-pointer"
                          >
                            Book Visit
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            )}

          </main>
        </div>

      </div>

      {/* ─── Bottom CTA Banner (Unified Dark Navy Format) ─── */}
      <TreatmentCtaBanner
        badgeText="World-Class Care"
        titlePrefix="Book Your"
        highlightWord="Appointment"
        titleSuffix="Today"
        subtitle="Take the first step toward a healthier, brighter smile. Our expert multidisciplinary team is ready to provide personalized care just for you."
        primaryBtnText="Book Your Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
      />
    </div>
  );
}

