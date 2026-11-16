import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search, X, Star, Calendar, Phone, Award, ShieldCheck,
  CheckCircle2, MapPin, Clock, Sparkles, ArrowRight, ChevronDown,
  Activity, HeartPulse, Building2, Users, Check, Stethoscope,
  Smile, UserCheck, Zap, Compass, Heart
} from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { doctors as mockDoctors } from '../data/doctors';
import DoctorProfileModal from '../components/common/DoctorProfileModal';

// Animated floating glassy cards data for the Hero Banner
const FLOATING_GLASS_CARDS = [
  {
    id: 'diagnostics',
    category: '3D Diagnostics',
    title: 'CBCT & Digital Scans',
    metric: 'Sub-mm Precision',
    badge: '99.4% Accuracy',
    icon: Activity,
    accent: 'from-sky-400 to-brandSky',
    tilt: 'rotate-[-6deg] lg:-translate-y-4'
  },
  {
    id: 'specialists',
    category: 'Specialist Faculty',
    title: 'Dental, Hair & Skin Board',
    metric: 'Coordinated Clinical Care',
    badge: 'Personalised Plans',
    icon: Users,
    accent: 'from-blue-500 to-brandBlue',
    tilt: 'rotate-[-2deg] lg:translate-y-2'
  },
  {
    id: 'surgeries',
    category: 'Surgical Milestone',
    title: '15,000+ Complex Surgeries',
    metric: '27+ Yrs Leadership',
    badge: 'Global Trust',
    icon: HeartPulse,
    accent: 'from-brandBlue via-brandSky to-sky-400',
    tilt: 'rotate-[0deg] lg:-translate-y-8 scale-105 z-20 ring-2 ring-white/60 shadow-brandBlue/30'
  },
  {
    id: 'lasers',
    category: 'Aesthetic Suite',
    title: 'FDA-Approved Lasers',
    metric: 'Advanced Cosmetology',
    badge: 'Zero Downtime',
    icon: Sparkles,
    accent: 'from-sky-500 to-indigo-600',
    tilt: 'rotate-[3deg] lg:translate-y-3'
  },
  {
    id: 'emergency',
    category: '24/7 Trauma Care',
    title: '4 Regional Centres',
    metric: 'Thuckalay • Trichy • Chennai • Dubai',
    badge: 'SOS Emergency Ready',
    icon: Building2,
    accent: 'from-brandSky to-brandBlue',
    tilt: 'rotate-[6deg] lg:-translate-y-3'
  }
];

// 4 Regional Hospital Centres for Location Filtering
const REGIONAL_CENTRES = [
  { id: 'all', label: 'All Centres', shortLabel: 'All Centres' },
  { id: 'thuckalay', label: 'Thuckalay - Kanyakumari (HQ)', shortLabel: 'Thuckalay (HQ)', city: 'Thuckalay' },
  { id: 'trichy', label: 'Trichy Centre', shortLabel: 'Trichy', city: 'Trichy' },
  { id: 'chennai', label: 'Chennai Centre', shortLabel: 'Chennai', city: 'Chennai' },
  { id: 'dubai', label: 'Dubai (UAE)', shortLabel: 'Dubai', city: 'Dubai' }
];

// Doctor to Regional Hospital Centres Mapping
const DOCTOR_CENTRES = {
  // Dr. A. Bladbin (Chairman & Chief Maxillofacial Surgeon - All Centres, HQ Thuckalay)
  1: ['thuckalay', 'trichy', 'chennai', 'dubai'],
  // Dr. C. Binila Bladbin (Director & Oral Surgeon - Thuckalay HQ, Chennai, Dubai)
  2: ['thuckalay', 'chennai', 'dubai'],
  // Dr. Sherine Ponraj (Prosthodontist - Thuckalay)
  3: ['thuckalay'],
  // Dr. S. Brindha (Prosthodontist & Implantologist - Thuckalay & Trichy)
  4: ['thuckalay', 'trichy'],
  // Dr. U. Nivedan (Dental Surgeon & Cosmetologist - Thuckalay & Chennai)
  5: ['thuckalay', 'chennai'],
  // Dr. V. Jasmin Shamili (Endodontist - Thuckalay & Chennai)
  6: ['thuckalay', 'chennai'],
  // Dr. C. J. Aishwarya (Dental Surgeon - Thuckalay HQ)
  7: ['thuckalay'],
  // Dr. L. V. Saru Padma (Aesthetic Medicine Specialist - Chennai & Thuckalay)
  8: ['thuckalay', 'chennai'],
  // Dr. S. Geetha Priya (Dental Surgeon & Regenerative Cosmetologist - Thuckalay & Trichy)
  9: ['thuckalay', 'trichy'],
  // Dr. T. Ameega Jolly (Cosmetologist - Thuckalay HQ)
  10: ['thuckalay'],
  // Dr. S. Abiram Prasaanth (Dental Surgeon & Implantologist - Thuckalay & Trichy)
  11: ['thuckalay', 'trichy'],
  // Dr. A. Vijayalakshmi (Cosmetologist - Thuckalay HQ)
  12: ['thuckalay'],
  // Dr. R. Ranisha (Cosmetologist - Thuckalay HQ)
  13: ['thuckalay'],
  // Dr. Priyadharshini (Dental Surgeon - Thuckalay HQ)
  14: ['thuckalay'],
  // Dr. P. G. Suryambika (Dental Surgeon - Thuckalay HQ)
  15: ['thuckalay'],
  // Dr. C. Monicka (Radiologist & Implantologist - Chennai Clinic Lead)
  16: ['chennai'],
  // Dr. E. S. Jincy (Resident Dental Surgeon - Jerush Dubai)
  17: ['dubai']
};

const getDoctorCentreBadge = (doc, currentActiveCentre) => {
  if (currentActiveCentre === 'trichy') return 'Trichy Centre';
  if (currentActiveCentre === 'chennai') return 'Chennai Centre';
  if (currentActiveCentre === 'dubai') return 'Dubai Centre';
  if (currentActiveCentre === 'thuckalay') return 'Thuckalay - Kanyakumari (HQ)';

  if (doc.id === 1) return 'All Centres (HQ Thuckalay)';
  if (doc.id === 2) return 'HQ Thuckalay & Chennai';
  if (doc.id === 17) return 'Dubai Centre';
  if (doc.id === 16) return 'Chennai Centre';
  if (doc.id === 8 || doc.id === 5) return 'Chennai & Thuckalay';
  if (doc.id === 3 || doc.id === 4 || doc.id === 9 || doc.id === 11) return 'Thuckalay & Trichy';
  return 'Thuckalay - Kanyakumari';
};

// Specialty Categories for Filtering (Dental / Hair / Skin / Body focus)
const SPECIALTY_CATEGORIES = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'dental', label: 'Dental Care & Surgery' },
  { id: 'hair', label: 'Hair Restoration & Trichology' },
  { id: 'skin', label: 'Skin Aesthetics & Laser' },
  { id: 'body', label: 'Body Contouring & Cosmetology' },
  { id: 'omfs', label: 'Oral & Maxillofacial' },
  { id: 'prostho', label: 'Implants & Prosthodontics' },
  { id: 'endo', label: 'Endodontics (Root Canal)' }
];

// Dedicated Transparent Cutout Images for All Specialists
const DOCTOR_CUTOUTS = {
  1: '/images/doctors/dr-bladbin-portrait.webp',
  2: '/images/doctors/dr-binila-portrait.webp',
  3: '/images/doctors/dr-sherine-ponraj-prosthodontist.webp',
  4: '/images/doctors/brindha2.webp',
  5: '/images/doctors/nivethan2.webp',
  6: '/images/doctors/dr-jasmin-endodontist.webp',
  7: '/images/doctors/aishwarya2.webp',
  8: '/images/doctors/saaru2.webp',
  9: '/images/doctors/geetha-priya2.webp',
  10: '/images/doctors/ameega2.webp',
  11: '/images/doctors/abiram2.webp',
  12: '/images/doctors/viji2.webp',
  13: '/images/doctors/renisha2.webp',
  14: '/images/doctors/priya2.webp',
  15: '/images/doctors/suryambika2.webp',
  16: '/images/doctors/monicka2.webp',
  17: '/images/doctors/jincy2.webp'
};

const getDoctorCutout = (doc) => {
  if (!doc) return '/images/doctors/dr-bladbin-portrait.webp';
  if (DOCTOR_CUTOUTS[doc.id]) return DOCTOR_CUTOUTS[doc.id];
  const name = (doc.name || '').toUpperCase();
  if (name.includes('BLADBIN') && !name.includes('BINILA')) return '/images/doctors/dr-bladbin-portrait.webp';
  if (name.includes('BINILA')) return '/images/doctors/dr-binila-portrait.webp';
  if (name.includes('SHERINE')) return '/images/doctors/dr-sherine-ponraj-prosthodontist.webp';
  if (name.includes('BRINDHA')) return '/images/doctors/brindha2.webp';
  if (name.includes('NIVEDAN') || name.includes('NIVETHAN')) return '/images/doctors/nivethan2.webp';
  if (name.includes('JASMIN')) return '/images/doctors/dr-jasmin-endodontist.webp';
  if (name.includes('AISHWARYA')) return '/images/doctors/aishwarya2.webp';
  if (name.includes('SARU') || name.includes('SAARU')) return '/images/doctors/saaru2.webp';
  if (name.includes('GEETHA')) return '/images/doctors/geetha-priya2.webp';
  if (name.includes('AMEEGA')) return '/images/doctors/ameega2.webp';
  if (name.includes('ABIRAM')) return '/images/doctors/abiram2.webp';
  if (name.includes('VIJAYA') || name.includes('VIJI')) return '/images/doctors/viji2.webp';
  if (name.includes('RANISHA') || name.includes('RENISHA')) return '/images/doctors/renisha2.webp';
  if (name.includes('PRIYA') || name.includes('PRIYADHARSHINI')) return '/images/doctors/priya2.webp';
  if (name.includes('SURYAMBIKA')) return '/images/doctors/suryambika2.webp';
  if (name.includes('MONICKA')) return '/images/doctors/monicka2.webp';
  if (name.includes('JINCY')) return '/images/doctors/jincy2.webp';
  if (name.includes('AJAI') || name.includes('SHALU')) return '/images/doctors/dr-ajaishalu-periodontologist.webp';
  if (name.includes('NERANJANA') || name.includes('NIRANJANA')) return '/images/doctors/neranjana2.webp';
  if (name.includes('SHANIKA')) return '/images/doctors/shanika2.webp';
  if (name.includes('IVILIN')) return '/images/doctors/ivilin2.webp';
  if (name.includes('AAHINA')) return '/images/doctors/dr-aahina-david-dental-surgeon.webp';
  return doc.image || '/images/doctors/dr-bladbin-portrait.webp';
};

export default function DoctorsPage() {
  const navigate = useNavigate();
  const [doctorsList, setDoctorsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeCentre, setActiveCentre] = useState('all');
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState(null);

  // Load doctors from service with fallback
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const data = await doctorService.getDoctors();
        if (Array.isArray(data) && data.length > 0) {
          setDoctorsList(data);
        } else {
          setDoctorsList(mockDoctors);
        }
      } catch (err) {
        console.warn("Failed to fetch doctors, using fallback:", err);
        setDoctorsList(mockDoctors);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();

    const handleUpdated = (e) => {
      if (e.detail && Array.isArray(e.detail) && e.detail.length > 0) {
        setDoctorsList(e.detail);
      }
    };
    window.addEventListener('jerush_doctors_updated', handleUpdated);
    return () => window.removeEventListener('jerush_doctors_updated', handleUpdated);
  }, []);

  // Filter doctors based on regional centre, category, and search query
  const filteredDoctors = useMemo(() => {
    return doctorsList.filter((doc) => {
      // 1. Regional Hospital Centre match
      let matchesCentre = true;
      if (activeCentre !== 'all') {
        const docCentres = DOCTOR_CENTRES[doc.id] || ['thuckalay'];
        matchesCentre = docCentres.includes(activeCentre);
      }

      // 2. Discipline / Category match
      let matchesCategory = true;
      if (activeCategory !== 'all') {
        const role = (doc.role || '').toLowerCase();
        const specialties = (doc.specialties || []).map(s => s.toLowerCase()).join(' ');
        const bio = (doc.bio || '').toLowerCase();
        const combined = `${role} ${specialties} ${bio}`;

        if (activeCategory === 'dental') {
          matchesCategory = combined.includes('dent') || combined.includes('oral') || combined.includes('implant') || combined.includes('endo') || combined.includes('prostho') || combined.includes('maxillofacial');
        } else if (activeCategory === 'hair') {
          matchesCategory = combined.includes('hair') || combined.includes('trichology') || combined.includes('transplant');
        } else if (activeCategory === 'skin') {
          matchesCategory = combined.includes('skin') || combined.includes('laser') || combined.includes('aesthetic') || combined.includes('cosmeto') || combined.includes('dermat');
        } else if (activeCategory === 'body') {
          matchesCategory = combined.includes('body') || combined.includes('slimming') || combined.includes('cosmeto') || combined.includes('aesthetic') || combined.includes('dimple');
        } else if (activeCategory === 'omfs') {
          matchesCategory = combined.includes('maxillofacial') || combined.includes('oral surgeon') || combined.includes('omfs');
        } else if (activeCategory === 'prostho') {
          matchesCategory = combined.includes('prostho') || combined.includes('implant') || combined.includes('crown') || combined.includes('bridge') || combined.includes('denture');
        } else if (activeCategory === 'endo') {
          matchesCategory = combined.includes('endo') || combined.includes('root canal') || combined.includes('operative');
        }
      }

      // 3. Search text match
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query ||
        (doc.name || '').toLowerCase().includes(query) ||
        (doc.role || '').toLowerCase().includes(query) ||
        (doc.qualification || '').toLowerCase().includes(query) ||
        (Array.isArray(doc.specialties) && doc.specialties.some(spec => spec.toLowerCase().includes(query))) ||
        (doc.bio || '').toLowerCase().includes(query);

      return matchesCentre && matchesCategory && matchesSearch;
    });
  }, [doctorsList, activeCentre, activeCategory, searchQuery]);

  const handleBookClick = (doc) => {
    setBookingDoctor(doc);
    navigate('/contact', { state: { preferredDoctor: doc?.name || '' } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToDirectory = () => {
    const el = document.getElementById('specialists-directory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-slate-50 font-body text-left relative pt-0 pb-20 min-h-screen overflow-x-hidden">

      {/* ══════════════════════════════════════════════════════════════════
          1. UNIQUE ANIMATED HERO BANNER SECTION (Beloved First Desktop + Clean Mobile)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#1C4D82] via-[#2A65A3] to-[#6FA3D8] text-white pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-20 select-none">

        {/* Ambient atmospheric sunburst & soft clouds */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[850px] bg-white/20 rounded-full blur-[140px]" />
          <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] bg-brandSky/25 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -right-48 w-[500px] h-[500px] bg-brandBlue/30 rounded-full blur-[120px]" />
          <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-transparent" />
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            GIANT ARCHITECTURAL BACKDROP TYPOGRAPHY: "JERUSH SPECIALISTS"
            (Restored & Responsively Scaled: Flawless on Mobile, Tablet & Desktop)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="flex absolute top-16 sm:top-20 md:top-24 lg:top-28 inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-2 sm:px-4">
          <span className="font-headline font-black text-3xl sm:text-5xl md:text-7xl lg:text-[88px] xl:text-[115px] 2xl:text-[145px] uppercase tracking-wider text-white/60 sm:text-white/70 leading-none drop-shadow-sm whitespace-nowrap text-center">
            JERUSH SPECIALISTS
          </span>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            DESKTOP & TABLET VIEW (md+ screens: Original Beloved Composition)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="hidden md:flex flex-col items-center text-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Central Specialist Stage: Arched Frosted Portal with Founding Directors (Shifted down for perfect alignment) */}
          <div className="relative mt-8 sm:mt-12 md:mt-16 lg:mt-20 -mb-6 sm:-mb-8 md:-mb-12 w-full flex justify-center items-end">

            {/* Central Arched Window Portal Frame (Wider arch for Dr. Bladbin & Dr. Binila) */}
            <div className="relative z-10 w-[340px] sm:w-[440px] md:w-[500px] lg:w-[540px] h-84 sm:h-92 md:h-96 rounded-t-[140px] sm:rounded-t-[170px] md:rounded-t-[200px] bg-white/20 backdrop-blur-md border border-white/50 shadow-[0_25px_60px_rgba(14,39,82,0.25)] flex items-end justify-center overflow-visible">

              {/* Inner Radiant Halo Glow */}
              <div className="absolute top-6 w-72 md:w-80 h-72 md:h-80 bg-brandSky/35 rounded-full blur-2xl pointer-events-none" />

              {/* Top Arched Highlight Rim */}
              <div className="absolute -top-1 inset-x-12 h-1 bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full" />

              {/* Primary Central Doctors Cutout: Dr. A. Bladbin & Dr. C. Binila Bladbin */}
              <motion.img
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                src="/images/doctors/bladbin-binila.webp"
                alt="Dr. A. Bladbin & Dr. C. Binila Bladbin - Founding Directors"
                className="relative z-10 h-[370px] sm:h-[390px] md:h-[420px] w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_35px_rgba(0,0,0,0.45)] -mb-1 transform-gpu hover:scale-[1.02] transition-transform duration-300"
                onError={(e) => { e.target.src = '/images/dr-bladbin-binila.webp'; }}
              />
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              ANIMATED FLOATING GLASSY CARDS FAN-OUT / ARC (The Beloved 5 Cards)
              ══════════════════════════════════════════════════════════════════ */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.12,
                  delayChildren: 0.25
                }
              }
            }}
            className="w-full relative z-20 mt-4 sm:mt-6 mb-8 max-w-6xl mx-auto"
          >
            <div className="grid grid-cols-5 gap-3 lg:gap-4 items-center">
              {FLOATING_GLASS_CARDS.map((card) => {
                const IconComponent = card.icon;
                return (
                  <motion.div
                    key={card.id}
                    variants={{
                      hidden: { opacity: 0, y: 50, scale: 0.85, rotateX: 15 },
                      show: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        rotateX: 0,
                        transition: {
                          duration: 0.65,
                          ease: [0.16, 1, 0.3, 1]
                        }
                      }
                    }}
                    whileHover={{ y: -10, scale: 1.04, zIndex: 40 }}
                    className={`bg-white/85 backdrop-blur-xl border border-white/80 shadow-[0_16px_36px_rgba(14,39,82,0.14)] rounded-2xl p-3.5 lg:p-4 text-left transition-all duration-300 transform-gpu cursor-pointer group ${card.tilt}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500">
                        {card.category}
                      </span>
                      <div className={`w-7 h-7 rounded-xl bg-gradient-to-br ${card.accent} text-white flex items-center justify-center shadow-xs`}>
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <h4 className="font-headline font-bold text-xs lg:text-[13px] text-slate-900 group-hover:text-brandBlue transition-colors leading-snug line-clamp-2">
                      {card.title}
                    </h4>

                    <p className="text-[11px] text-slate-600 font-medium mt-1 truncate">
                      {card.metric}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-100/80 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="text-[10px] font-bold text-brandBlue tracking-tight truncate">
                        {card.badge}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Desktop Headline & Buttons (Positioned below the cards, exactly as originally designed) */}
          <div className="max-w-3xl mx-auto space-y-4">
            <h1
              style={{ lineHeight: 1.4 }}
              className="text-3xl sm:text-4xl md:text-5xl font-headline font-black text-white leading-[1.4] tracking-tight drop-shadow-sm"
            >
              South India's Foremost{' '}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-100 bg-clip-text text-transparent">
                Dental, Hair, Skin &amp; Body Specialists
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-100 font-normal leading-relaxed max-w-2xl mx-auto">
              Find senior specialists in advanced dentistry, hair restoration, clinical skin aesthetics &amp; body contouring across our 4 regional hospital centres in Tamil Nadu &amp; Dubai.
            </p>

            <div className="pt-2 flex items-center justify-center gap-3.5">
              <button
                onClick={() => handleBookClick(null)}
                className="py-3.5 px-8 rounded-full bg-gradient-to-r from-brandBlue via-[#1860a4] to-brandSky hover:from-brandSky hover:to-brandBlue text-white font-headline font-bold text-sm shadow-xl shadow-brandBlue/30 hover:shadow-brandSky/40 hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Specialist Consultation</span>
              </button>

              <button
                onClick={scrollToDirectory}
                className="py-3.5 px-7 rounded-full bg-white/35 backdrop-blur-md hover:bg-white/50 text-slate-900 border border-white/70 font-headline font-bold text-sm shadow-sm hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Explore Doctors Directory</span>
                <ChevronDown className="w-4 h-4 text-brandBlue" />
              </button>
            </div>
          </div>

        </div>

        {/* ══════════════════════════════════════════════════════════════════
            MOBILE VIEW (< md screens: Clean, compact, natural button widths)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="flex md:hidden flex-col items-center text-center px-4 relative z-10 max-w-lg mx-auto">

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold font-headline mb-3 border border-white/30 shadow-xs">
            <span>SOUTH INDIA'S PREMIER MEDICAL BOARD</span>
          </div>

          <h1
            style={{ lineHeight: 1.35 }}
            className="text-2xl sm:text-3xl font-headline font-black text-white leading-[1.35] tracking-tight mb-2.5 px-1"
          >
            South India's Foremost{' '}
            <span className="text-sky-200 underline decoration-sky-300 decoration-2 underline-offset-4">
              Multi-Specialty Board
            </span>
          </h1>

          <p className="text-xs text-sky-100 font-normal leading-relaxed max-w-sm mx-auto mb-4 px-2">
            Consult senior surgical directors &amp; 16+ certified specialists across 4 regional hospital centres in Tamil Nadu &amp; Dubai.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-sm mx-auto mb-5 px-1">
            <button
              onClick={() => handleBookClick(null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs shadow-md shadow-brandBlue/30 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Book Consultation</span>
            </button>

            <button
              onClick={scrollToDirectory}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/40 font-headline font-bold text-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Explore Doctors ↓</span>
            </button>
          </div>

          {/* Clean Doctor Center Stage on Mobile with Founding Directors */}
          <div className="relative mt-1 mb-4 w-full flex justify-center">
            <div className="relative w-72 sm:w-80 h-76 rounded-t-[110px] bg-gradient-to-b from-white/30 via-white/20 to-white/10 backdrop-blur-md border border-white/40 shadow-xl flex items-end justify-center overflow-hidden">
              <div className="absolute top-4 w-48 h-48 bg-brandSky/40 rounded-full blur-2xl pointer-events-none" />
              <img
                src="/images/doctors/bladbin-binila.webp"
                alt="Dr. A. Bladbin & Dr. C. Binila Bladbin - Founding Directors"
                className="relative z-10 h-[275px] sm:h-[290px] w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.45)]"
                onError={(e) => { e.target.src = '/images/dr-bladbin-binila.webp'; }}
              />
            </div>
          </div>

          {/* Clean 2x2 Glass Feature Grid on Mobile (No Horizontal Scroll, 100% Screen-Fitted) */}
          <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm mx-auto mt-2 mb-2 px-1">
            {FLOATING_GLASS_CARDS.slice(0, 4).map((card) => {
              const IconComponent = card.icon;
              return (
                <div
                  key={card.id}
                  className="bg-white/95 backdrop-blur-xl border border-white/90 shadow-[0_6px_20px_rgba(14,39,82,0.09)] rounded-2xl p-3 text-left transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-headline font-bold uppercase tracking-wider text-slate-400 truncate">
                      {card.category}
                    </span>
                    <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${card.accent} text-white flex items-center justify-center shrink-0 shadow-xs`}>
                      <IconComponent className="w-3 h-3" />
                    </div>
                  </div>
                  <h4 className="font-headline font-black text-xs text-slate-900 leading-snug line-clamp-1">
                    {card.title}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5 truncate">
                    {card.metric}
                  </p>
                  <div className="mt-1.5 pt-1.5 border-t border-slate-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0" />
                    <span className="text-[9px] font-bold text-brandBlue truncate">
                      {card.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </section>

      {/* ══════════════════════════════════════════════════════════════════
          2. COUNTER & KEY STATS BAR (Jerush Deep Navy Center Gradient per Rule)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-8 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-brandSky/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-brandBlue/30 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 text-center relative z-10">
          <div className="p-1 sm:p-2">
            <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              15,000+
            </div>
            <div className="text-brandSky text-[11px] sm:text-sm font-bold uppercase tracking-wider mt-1">
              Surgeries Performed
            </div>
          </div>
          <div className="p-1 sm:p-2">
            <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              27+
            </div>
            <div className="text-brandSky text-[11px] sm:text-sm font-bold uppercase tracking-wider mt-1">
              Years Surgical Excellence
            </div>
          </div>
          <div className="p-1 sm:p-2">
            <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              100,000+
            </div>
            <div className="text-brandSky text-[11px] sm:text-sm font-bold uppercase tracking-wider mt-1">
              Patients Treated
            </div>
          </div>
          <div className="p-1 sm:p-2">
            <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              4
            </div>
            <div className="text-brandSky text-[11px] sm:text-sm font-bold uppercase tracking-wider mt-1">
              Regional Centres
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          3. DOCTORS DIRECTORY & SEARCH BAR (Matching 2-doctors-section.png)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="specialists-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20">

        {/* Section Header: Two-Color Convention & 1.40 Line-Height */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 px-2">
          <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-3.5 py-1.5 rounded-full">
            Specialist Directory
          </span>
          <h2
            style={{ lineHeight: 1.4 }}
            className="text-2xl sm:text-4xl font-headline font-black text-slate-900 leading-[1.4] tracking-tight mt-2.5"
          >
            Your Trusted{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Dental, Hair, Skin &amp; Body Specialists
            </span>
          </h2>
          <p className="text-slate-600 text-xs sm:text-base font-normal mt-2">
            Dedicated specialists delivering personalised dental surgery, hair restoration, clinical skin aesthetics &amp; body contouring across Tamil Nadu &amp; Dubai.
          </p>
        </div>

        {/* Filter & Search Bar Container (Clean, no negative margins, no viewport clipping) */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs mb-8 sm:mb-10 space-y-3 sm:space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">

            {/* Left: Category Badges */}
            <div className="flex flex-col gap-2 w-full lg:w-auto overflow-hidden">
              <span className="text-xs font-headline font-bold text-slate-700 whitespace-nowrap">
                Doctors Category:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap scrollbar-none pb-1 touch-pan-x w-full">
                {SPECIALTY_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-all cursor-pointer ${isActive
                        ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-xs shadow-brandBlue/30 scale-102'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/60'
                        }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Search Box */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search doctors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-full text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-brandSky text-xs transition-colors shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

          </div>

          {/* Active Filter Tags Status */}
          {(activeCategory !== 'all' || searchQuery) && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>
                Showing <strong>{filteredDoctors.length}</strong> matching specialists
              </span>
              <button
                onClick={() => { setActiveCentre('all'); setActiveCategory('all'); setSearchQuery(''); }}
                className="text-brandBlue hover:text-brandSky font-bold text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            DOCTOR CARDS GRID (Clean, balanced framing like 2-doctors-section.png)
            ══════════════════════════════════════════════════════════════════ */}
        {loading ? (
          <div className="py-24 flex justify-center items-center">
            <div className="w-10 h-10 border-4 border-brandBlue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {filteredDoctors.map((doc, idx) => {
              // Harmonic Jerush soft medical gradients across cards
              const cardGradients = [
                'from-[#DDEEFD] via-[#EEF6FE] to-[#FBFDFF]',
                'from-[#E2F0FD] via-[#F0F7FE] to-[#FBFDFF]',
                'from-[#DEF0FB] via-[#EFF6FC] to-[#FBFDFF]'
              ];
              const cardGradient = cardGradients[idx % cardGradients.length];

              return (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: (idx % 3) * 0.08 }}
                  className={`bg-gradient-to-b ${cardGradient} rounded-[28px] p-5 sm:p-6 border border-[#CFE4F6] hover:border-brandSky/60 shadow-[0_6px_24px_rgba(26,75,140,0.07)] hover:shadow-[0_18px_40px_rgba(26,75,140,0.13)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden`}
                >
                  {/* Atmospheric subtle corner glow */}
                  <div className="absolute top-0 right-0 w-44 h-44 bg-brandSky/15 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex flex-col">
                    {/* Top Header: Doctor Name & Specialty */}
                    <div className="mb-2 pt-0.5">
                      <h3
                        onClick={() => setSelectedDoctor(doc)}
                        className="font-headline font-extrabold text-[18px] sm:text-[19px] text-slate-900 group-hover:text-brandBlue transition-colors tracking-tight line-clamp-1 cursor-pointer"
                      >
                        {doc.name}
                      </h3>
                      <p className="text-xs sm:text-[13px] font-semibold text-brandBlue tracking-wide line-clamp-1 mt-0.5">
                        {doc.role}
                      </p>
                    </div>

                    {/* Photo Stage: Full seamless canvas integration (NO inner white box/border) */}
                    <div
                      onClick={() => setSelectedDoctor(doc)}
                      className="relative w-full h-72 sm:h-80 flex items-end justify-center cursor-pointer my-2"
                    >
                      {/* Soft ambient back-glow behind doctor */}
                      <div className="absolute top-6 w-48 h-48 bg-brandSky/25 rounded-full blur-2xl pointer-events-none" />

                      {/* Transparent Doctor Cutout Image */}
                      <img
                        src={getDoctorCutout(doc)}
                        alt={doc.name}
                        className="relative z-10 h-full w-auto max-w-full object-contain object-bottom group-hover:scale-105 transition-transform duration-500 ease-out filter drop-shadow-[0_12px_24px_rgba(14,39,82,0.16)]"
                        loading="lazy"
                        onError={(e) => {
                          if (doc.image && e.target.src !== doc.image) {
                            e.target.src = doc.image;
                          }
                        }}
                      />

                      {/* Experience Pill on bottom left */}
                      <div className="absolute bottom-2 left-1.5 z-20 bg-white/95 backdrop-blur-md text-slate-700 font-headline font-bold text-[10px] px-2.5 py-1 rounded-full border border-slate-200/90 shadow-xs">
                        {doc.experience || '20+ Yrs Exp'}
                      </div>

                      {/* Regional Centre Tag on bottom right */}
                      <div className="absolute bottom-2 right-1.5 z-20 bg-slate-900/85 backdrop-blur-md text-white font-semibold text-[10px] px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5 text-brandSky shrink-0" />
                        <span>{getDoctorCentreBadge(doc, activeCentre)}</span>
                      </div>
                    </div>

                    {/* Bio / Clinical Expertise summary */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 my-3">
                      <strong className="text-slate-800 font-bold">Bio: </strong>
                      {doc.bio || `${doc.name} is an experienced medical specialist dedicated to providing advanced clinical care and personalised treatments with precision.`}
                    </p>
                  </div>

                  {/* Card Action Buttons: Two Rounded Pills Side by Side */}
                  <div className="grid grid-cols-2 gap-2.5 pt-3.5 border-t border-slate-200/70 relative z-10">
                    {/* View Details Pill Button */}
                    <button
                      onClick={() => setSelectedDoctor(doc)}
                      className="w-full py-2.5 px-3 rounded-full bg-white/90 hover:bg-white border border-brandBlue/70 text-brandBlue hover:text-brandBlue font-headline font-bold text-xs flex items-center justify-center transition-all cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      <span>View Details</span>
                    </button>

                    {/* Book Appointment Pill Button */}
                    <button
                      onClick={() => handleBookClick(doc)}
                      className="w-full py-2.5 px-3 rounded-full bg-gradient-to-r from-brandBlue to-brandSky hover:from-brandSky hover:to-brandBlue text-white font-headline font-bold text-xs shadow-sm shadow-brandBlue/20 hover:shadow-md hover:scale-[1.02] flex items-center justify-center transition-all cursor-pointer gap-1 whitespace-nowrap"
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Book Appt</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Empty Search Result */}
        {filteredDoctors.length === 0 && !loading && (
          <div className="text-center py-16 sm:py-20 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 max-w-lg mx-auto">
            <Stethoscope className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-slate-800 font-headline font-bold text-base sm:text-lg">No specialists found</h3>
            <p className="text-slate-500 text-xs mt-1 mb-4">
              We couldn't find any doctors matching your search query "${searchQuery}".
            </p>
            <button
              onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
              className="py-2 px-5 rounded-full bg-brandBlue text-white text-xs font-headline font-bold"
            >
              Show All Specialists
            </button>
          </div>
        )}

      </section>

      {/* ══════════════════════════════════════════════════════════════════
          4. 4 REGIONAL CENTRES OF EXCELLENCE HIGHLIGHT
          ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20">
        <div className="bg-white rounded-3xl p-5 sm:p-10 border border-slate-200/80 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
            <span className="text-[10px] sm:text-[11px] font-headline font-bold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-3 py-1 rounded-full">
              4 Regional Hospital Centres
            </span>
            <h3
              style={{ lineHeight: 1.4 }}
              className="font-headline font-extrabold text-xl sm:text-3xl text-slate-900 mt-2.5 px-2"
            >
              Consult Our Specialists at Your Nearest Centre
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                id: 'thuckalay',
                name: 'Thuckalay Centre',
                tag: 'Main Hospital & Surgical HQ',
                address: 'Near Old Bus Stand, Thuckalay, Kanyakumari Dist',
                phone: '+91 94891 60000',
                doctor: 'Dr. A. Bladbin & Senior Team'
              },
              {
                id: 'trichy',
                name: 'Trichy Centre',
                tag: 'Advanced Dental & Facial Wing',
                address: 'Thillai Nagar Main Road, Tiruchirappalli',
                phone: '+91 94891 60000',
                doctor: 'Senior Implantologists & Surgeons'
              },
              {
                id: 'chennai',
                name: 'Chennai Centre',
                tag: 'Laser & Cosmetology Centre',
                address: 'Anna Nagar West, Chennai',
                phone: '+91 94891 60000',
                doctor: 'Aesthetic & Laser Surgeons'
              },
              {
                id: 'dubai',
                name: 'Dubai (UAE) Centre',
                tag: 'International Specialist Wing',
                address: 'Hamad Bin Abdulla Rd, Fujairah / Dubai, UAE',
                phone: '+971 9 222 4111',
                doctor: 'Dr. E. S. Jincy & Visiting Faculty'
              }
            ].map((loc, i) => (
              <div
                key={i}
                onClick={() => {
                  setActiveCentre(loc.id);
                  scrollToDirectory();
                }}
                className="bg-slate-50 hover:bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 hover:border-brandSky/40 hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-brandBlue/10 group-hover:bg-brandBlue text-brandBlue group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-sm text-slate-900 group-hover:text-brandBlue transition-colors">
                      {loc.name}
                    </h4>
                    <span className="text-[10px] text-brandSky font-bold uppercase tracking-wider block">
                      {loc.tag}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                  {loc.address}
                </p>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-600 font-semibold">{loc.phone}</span>
                  <a
                    href={`tel:${loc.phone.replace(/[^0-9+]/g, '')}`}
                    className="p-1 text-brandBlue hover:text-brandSky font-bold"
                    aria-label={`Call ${loc.name}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          5. UNIFIED DARK NAVY APPOINTMENT CTA BANNER (Per Custom Rule)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="w-full pt-12 sm:pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#071324] via-[#0E2752] to-[#071324] border border-white/10 shadow-[0_25px_60px_rgba(7,19,36,0.6)]">

          {/* Atmospheric Glow Blurs */}
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-brandSky/20 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brandBlue/30 rounded-full blur-[120px] pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center p-5 sm:p-10 lg:p-14">

            {/* Left Specialist Doctor Cutout with Frosted Dark Tag */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
              <div className="relative flex justify-center w-full">
                <div className="absolute w-56 sm:w-64 h-56 sm:h-64 bg-brandSky/25 rounded-full blur-3xl pointer-events-none top-6" />
                <img
                  src="/images/doctors/dr-bladbin-portrait.webp"
                  alt="Dr. A. Bladbin"
                  className="h-64 sm:h-80 md:h-96 w-auto object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)] relative z-10"
                  onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
                />
              </div>

              {/* Frosted Dark Name & Specialty Overlay Tag */}
              <div className="bg-slate-900/85 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 px-3.5 sm:px-4 border border-white/10 shadow-xl text-center relative z-20 -mt-5 sm:-mt-6 max-w-xs w-full">
                <h4 className="font-headline font-extrabold text-sm sm:text-base text-white">
                  Dr. A. Bladbin
                </h4>
                <p className="text-[10px] sm:text-[11px] text-brandSky font-bold uppercase tracking-wider mt-0.5">
                  Chairman &amp; Senior Oral Maxillofacial Surgeon
                </p>
                <p className="text-[9px] sm:text-[10px] text-slate-300 font-medium mt-0.5">
                  27+ Years Experience • 15,000+ Surgeries
                </p>
              </div>
            </div>

            {/* Right Side: Copy & Direct Action Buttons */}
            <div className="lg:col-span-7 flex flex-col text-left">
              {/* Translucent sky-blue pill badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-brandSky/15 border border-brandSky/30 backdrop-blur-md text-brandSky w-fit mb-4 sm:mb-5 shadow-sm">
                <Stethoscope className="w-3.5 h-3.5 text-brandSky" />
                <span className="text-[11px] sm:text-xs font-bold font-headline uppercase tracking-wider">
                  CONSULT OUR SPECIALISTS
                </span>
              </div>

              {/* Large bold headline with curved sky-blue brush underline accent */}
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-4xl md:text-5xl font-black font-headline text-white leading-[1.4] mb-3 sm:mb-4 tracking-tight"
              >
                Schedule Your Consultation with{' '}
                <span className="relative inline-block text-white">
                  Our Leading Doctors
                  <svg
                    className="absolute -bottom-2 left-0 w-full h-3 text-brandSky"
                    viewBox="0 0 200 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M2 8C50 2 150 2 198 8"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>

              <p className="text-slate-300 text-xs sm:text-base leading-relaxed mb-5 sm:mb-6 max-w-xl">
                Get dedicated clinical advice, personalized treatment roadmaps, and advanced surgical care from Jerush Dentofacial &amp; Cosmetic Laser Centre's multi-specialty medical directors.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <button
                  onClick={() => handleBookClick(null)}
                  className="w-full sm:w-auto bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue hover:from-brandBlue hover:to-brandSky text-white px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-headline font-bold text-xs sm:text-sm shadow-xl shadow-brandSky/30 hover:shadow-brandSky/50 hover:scale-105 transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  <span>Book Free Consultation</span>
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5 text-white" />
                  </div>
                </button>

                <a
                  href="tel:+919489160000"
                  className="w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-headline font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-md transition-all flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Call Hospital Helpline</span>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          DOCTOR PROFILE MODAL (When clicking "View Details" or Doctor Card)
          ══════════════════════════════════════════════════════════════════ */}
      {selectedDoctor && (
        <DoctorProfileModal
          doctor={selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
        />
      )}

    </div>
  );
}
