import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Play,
  HeartHandshake,
  Target,
  Eye
} from 'lucide-react';

const SMOOTH_EASE = [0.25, 0.88, 0.32, 1];
const VIEWPORT_CFG = { once: true, amount: 0.12 };

const HERO_PILLARS = [
  {
    id: 'dental',
    title: 'Advanced Dental Care',
    targetId: 'our-philosophy',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M7.5 3.5C5.2 3.5 3.5 5.4 3.5 8c0 2.6 1 5.1 2 7.5.8 2 1.4 4.5 2.4 4.5.9 0 1.4-2.1 2.2-4.2.5-1.2 1.2-1.8 1.9-1.8s1.4.6 1.9 1.8c.8 2.1 1.3 4.2 2.2 4.2 1 0 1.6-2.5 2.4-4.5 1-2.4 2-4.9 2-7.5 0-2.6-1.7-4.5-4-4.5-1.4 0-2.6.8-3.6 1.2-.5.2-1.3.2-1.8 0C10.1 4.3 8.9 3.5 7.5 3.5Z" />
      </svg>
    )
  },
  {
    id: 'skin',
    title: 'Cosmetic & Skin Care',
    targetId: 'our-philosophy',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M12 3a6.5 6.5 0 0 0-6.5 6.5c0 4.2 2.9 8.5 6.5 8.5s6.5-4.3 6.5-8.5A6.5 6.5 0 0 0 12 3Z" />
        <path d="M9.5 10.5c.3-.4.8-.4 1.1 0" />
        <path d="M13.4 10.5c.3-.4.8-.4 1.1 0" />
        <path d="M10.2 14c1 .8 2.6.8 3.6 0" />
        <path d="M18 4l1.5 1.5M5 4L3.5 5.5" />
      </svg>
    )
  },
  {
    id: 'hair',
    title: 'Hair Care & Restoration',
    targetId: 'our-core-values',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M4 17c4-2 12-2 16 0" />
        <path d="M12 16V7c0-2.2 1.3-3.8 3-4.5" />
        <path d="M12 16c0 1.4-.9 2.5-2 2.5s-2-1.1-2-2.5 2-3.5 2-3.5 2 2.1 2 3.5Z" />
      </svg>
    )
  },
  {
    id: 'tech',
    title: 'Evolving with Technology',
    targetId: 'founders-directors',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
        <path d="m3.5 12 8.5 4.5 8.5-4.5" />
        <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
      </svg>
    )
  }
];

const CORE_VALUE_PILLARS = [
  {
    id: 'patient-first',
    title: 'Patient First',
    desc: 'Care that is personal, respectful and comfortable',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
        <path d="M5 14l4.5-4.5a3 3 0 0 1 4.2 0l1.8 1.8" />
        <path d="M31 14l-4.5-4.5a3 3 0 0 0-4.2 0L18 13.8a2.5 2.5 0 0 1-3.5 0l-1-1" />
        <path d="M6.5 19.5l5.2 5.2a2.2 2.2 0 0 0 3.1-3.1l-1.3-1.3" />
        <path d="M14.8 24.7l2.1 2.1a2.2 2.2 0 0 0 3.1-3.1l-4.2-4.2" />
        <path d="M20 23.7l2 2a2.2 2.2 0 0 0 3.1-3.1l-5.6-5.6" />
        <path d="M25.1 22.6l1.7 1.7a2.2 2.2 0 0 0 3.1-3.1l-6.4-6.4" />
        <path d="M3.5 15.5l4-4 3 3-4 4z" />
      </svg>
    )
  },
  {
    id: 'quality-safety',
    title: 'Quality & Safety',
    desc: 'Evidence-based, standardised and safe treatments',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
        <circle cx="18" cy="14" r="8.5" />
        <path d="M18 9.2l1.4 2.8 3.1.5-2.2 2.2.5 3.1L18 16.3l-2.8 1.5.5-3.1-2.2-2.2 3.1-.5L18 9.2z" />
        <path d="M13 21.2L10.5 31l7.5-3.4 7.5 3.4L23 21.2" />
      </svg>
    )
  },
  {
    id: 'innovation',
    title: 'Innovation',
    desc: 'Modern technology for better, longer-lasting results',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
        <path d="M18 6.5a7.5 7.5 0 0 0-4.7 13.3c.9.8 1.4 1.8 1.6 3h6.2c.2-1.2.7-2.2 1.6-3A7.5 7.5 0 0 0 18 6.5Z" />
        <path d="M14.8 26.2h6.4" />
        <path d="M15.8 29.5h4.4" />
        <path d="M18 2v2" />
        <path d="M7.5 6.5l1.4 1.4" />
        <path d="M28.5 6.5l-1.4 1.4" />
        <path d="M4.5 14h2" />
        <path d="M29.5 14h2" />
      </svg>
    )
  },
  {
    id: 'trust-care',
    title: 'Trust & Care',
    desc: 'A dependable team with a long-term focus on your well-being',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
        <path d="M18 11.2c-.8-1.4-2.5-1.8-3.6-.8-1 .9-.9 2.6.2 3.7L18 17l3.4-2.9c1.1-1.1 1.2-2.8.2-3.7-1.1-1-2.8-.6-3.6.8Z" />
        <circle cx="18" cy="21" r="2.7" />
        <path d="M12.8 30.2a5.2 5.2 0 0 1 10.4 0" />
        <circle cx="9.8" cy="22.8" r="2.2" />
        <path d="M5.5 30.2a4.3 4.3 0 0 1 6-3.9" />
        <circle cx="26.2" cy="22.8" r="2.2" />
        <path d="M24.5 26.3a4.3 4.3 0 0 1 6 3.9" />
      </svg>
    )
  }
];

const LEADERSHIP_PROFILES = [
  {
    num: '01',
    name: 'Dr. A. Bladbin',
    role: 'Founder & Chairman',
    division: 'Jerush Groups',
    credentials: 'MBBS, LLB, MDS (OMFS), PhD, FAM (Ger), MCHT (Ger), MCDC (Ger)',
    specialty: 'Oral & Maxillofacial Surgeon • Implantology & Aesthetic Medicine',
    bio: 'With over two decades of surgical innovation spanning Germany, Switzerland, and India, Dr. Bladbin established Jerush on clinical mastery, ethical clarity, and holistic facial aesthetics across Thuckalay, Chennai, Trichy, and UAE.',
    highlights: ['24+ Years Clinical Vision', 'International German Fellowships', 'Full-Arch Implant Pioneer'],
    image: '/images/doctors/dr-bladbin-profile2.webp',
    profileLink: '/leadership/dr-a-bladbin-chairman-founder',
    ctaLabel: 'View Biography'
  },
  {
    num: '02',
    name: 'Dr. C. Binila Bladbin',
    role: 'Managing Director & Co-Founder',
    division: 'Clinical & Cosmetic Governance',
    credentials: 'MDS (Oral & Maxillofacial Surgery), Clinical Cosmetologist',
    specialty: 'Oral & Maxillofacial Surgery • Restorative & Laser Aesthetics',
    bio: 'Bringing over 20 years of hands-on surgical and aesthetic expertise, Dr. Binila directs multi-speciality clinical protocols, sterilization governance, and compassionate patient care standards across all Jerush Centres.',
    highlights: ['20+ Years Surgical Practice', 'Multi-Centre Quality Standards', 'Aesthetic & Dental Lead'],
    image: '/images/doctors/dr-binila-parallax.webp',
    profileLink: '/leadership/dr-c-binila-bladbin-managing-director',
    ctaLabel: 'View Biography'
  },
  {
    num: '03',
    name: 'Dr. A. Prabin',
    role: 'Chief Executive Officer',
    division: 'Strategy & Healthcare Systems',
    credentials: 'PhD (Electrical Engineering), MBA',
    specialty: 'Healthcare Operations, Digital Innovation & Quality Systems',
    bio: 'Blending 25+ years of engineering leadership and healthcare management, Dr. Prabin drives digital diagnostic integration, ISO-grade safety workflows, and strategic multi-centre growth across India and the UAE.',
    highlights: ['25+ Years Healthcare Systems', 'ISO Safety Workflows', 'Multi-Centre Expansion'],
    image: '/images/adminstration/prabin-chief-executive-officer.webp',
    profileLink: '/leadership/dr-a-prabin-chief-executive-officer',
    ctaLabel: 'View Biography'
  },
  {
    num: '04',
    name: 'Mr. Rajesh Kumar Pious',
    role: 'Manager',
    division: 'Jerush Groups',
    credentials: 'Hospital Operations & Multi-Centre Administration',
    specialty: 'Facility Management, Team Coordination & Patient Services',
    bio: 'Coordinating day-to-day hospital administration, clinical support teams, and seamless front-to-back patient hospitality across Jerush Groups so doctors and patients experience effortless care at every visit.',
    highlights: ['Hospital Operations Lead', 'Jerush Groups Administration', 'Patient Experience Coordination'],
    image: '/images/team/management/rajesh-kumar.webp',
    profileLink: '/leadership/mr-rajesh-kumar-pious-manager-jerush-groups',
    ctaLabel: 'View Profile'
  }
];

export default function AboutPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetEl = document.getElementById(hash.slice(1));
      if (targetEl) {
        setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [hash]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePillarClick = (pillar) => {
    scrollToSection(pillar.targetId);
  };

  return (
    <div className="w-full bg-white font-body text-left relative overflow-x-hidden selection:bg-brandSky selection:text-white">
      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 1: FULL-BLEED LUMINOUS JOURNEY HERO (Transparent Navbar Ready)
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[100dvh] min-[1281px]:min-h-[calc(100dvh-var(--topbar-height,44px))] flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F9FCFF] via-[#EEF6FF] to-[#DDEEFF] pt-20 sm:pt-28 lg:pt-32 pb-24 lg:pb-8">
        {/* Top Clean Radiant Zone behind Transparent Light-Hero Navbar */}
        <div
          className="absolute inset-x-0 top-0 h-28 sm:h-32 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(248, 251, 255, 0.92) 0%, rgba(244, 249, 255, 0.55) 65%, rgba(244, 249, 255, 0) 100%)'
          }}
        />

        {/* Soft Ambient Radial Glows */}
        <div
          className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(219,238,255,0.25) 65%, transparent 100%)' }}
        />
        <div
          className="absolute top-1/4 right-1/4 w-[620px] h-[620px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(30,151,212,0.06) 55%, transparent 75%)' }}
        />

        {/* Sweeping Translucent Blue Ribbon Waves (Matching section-1.png Bottom/Right Flow) */}
        <div className="absolute inset-x-0 bottom-0 h-[55%] pointer-events-none overflow-hidden z-0">
          <svg
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="jerushHeroWaveBack" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E0F0FF" stopOpacity="0.6" />
                <stop offset="45%" stopColor="#62BAFF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1E97D4" stopOpacity="0.58" />
              </linearGradient>
              <linearGradient id="jerushHeroWaveFront" x1="0%" y1="20%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#CBE5FF" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#3B9AE8" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#0C6CC4" stopOpacity="0.82" />
              </linearGradient>
              <linearGradient id="jerushHeroWaveRim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            {/* Outer upper soft ribbon */}
            <path
              d="M0,295 C260,340 420,255 710,205 C1000,155 1190,115 1440,65 L1440,420 L0,420 Z"
              fill="url(#jerushHeroWaveBack)"
            />
            {/* Main vibrant cyan-blue wave */}
            <path
              d="M0,255 C210,210 385,320 690,265 C980,212 1180,150 1440,125 L1440,420 L0,420 Z"
              fill="url(#jerushHeroWaveFront)"
            />
            {/* Soft icy sheen fading into clean white dock base */}
            <path
              d="M0,295 C320,355 580,320 880,275 C1130,238 1310,265 1440,305 L1440,420 L0,420 Z"
              fill="#F3F9FF"
              fillOpacity="0.92"
            />
            {/* Luminous highlight crest */}
            <path
              d="M0,255 C210,210 385,320 690,265 C980,212 1180,150 1440,125"
              fill="none"
              stroke="url(#jerushHeroWaveRim)"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Main Split Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20 my-auto pt-4 sm:pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy & Actions */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, delay: 0.08, ease: SMOOTH_EASE }}
              className="lg:col-span-5 xl:col-span-5 space-y-5 sm:space-y-6"
            >
              {/* Clean Eyebrow + Horizontal Rule (Zero pill box above H1) */}
              <div className="flex items-center gap-3.5">
                <span className="font-headline font-bold text-xs sm:text-[13px] tracking-[0.22em] text-slate-800 uppercase">
                  OUR HISTORY
                </span>
                <span className="h-[1.5px] w-14 sm:w-16 bg-gradient-to-r from-brandBlue to-brandSky rounded-full" />
              </div>

              {/* H1 Two-Color Headline + Strict 1.40 Line-Height */}
              <h1
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-4xl sm:text-5xl lg:text-[50px] xl:text-[56px] text-slate-900 tracking-tight leading-[1.4]"
              >
                The Journey <br className="hidden sm:block" />
                of{' '}
                <span className="bg-gradient-to-r from-brandBlue via-[#157DC2] to-brandSky bg-clip-text text-transparent">
                  Jerush
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-lg font-medium">
                From a dental care initiative in 2002 to a growing multi-specialty healthcare brand, explore the milestones and people that shaped Jerush.
              </p>

              {/* Pill Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('our-philosophy')}
                  className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-brandBlue via-[#198BC8] to-brandSky text-white font-headline font-bold text-xs sm:text-sm tracking-wide shadow-[0_10px_28px_rgba(30,151,212,0.34)] hover:shadow-[0_14px_34px_rgba(30,151,212,0.48)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
                >
                  <span>Explore Our Journey</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('founders-directors')}
                  className="inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white/90 hover:bg-white border border-slate-300/80 hover:border-brandBlue/50 text-slate-800 font-headline font-bold text-xs sm:text-sm tracking-wide shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group backdrop-blur-md"
                >
                  <span className="w-5 h-5 rounded-full bg-brandBlue/10 text-brandBlue flex items-center justify-center group-hover:bg-brandBlue group-hover:text-white transition-colors">
                    <Play className="w-2.5 h-2.5 ml-0.5 fill-current" />
                  </span>
                  <span>Our Milestones</span>
                </button>
              </div>
            </motion.div>

            {/* Right Multi-Panel Slanted Clinical Windows (Zero Overlay Content Inside Images) */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.15, delay: 0.32, ease: SMOOTH_EASE }}
              className="lg:col-span-7 xl:col-span-7 relative"
            >
              {/* Soft Luminous Backing Ring Behind Collage */}
              <div
                className="hidden sm:block absolute -inset-6 rounded-[40px] pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.65) 0%, rgba(147,197,253,0.18) 60%, transparent 80%)' }}
              />

              {/* Responsive 3-Panel Slanted Architecture */}
              <div className="relative grid grid-cols-12 gap-3 sm:gap-4 items-center max-w-2xl lg:max-w-none mx-auto py-2">
                {/* Panel 1 (Left Curved Architectural Card - Modern Operatory) */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.05, delay: 0.38, ease: SMOOTH_EASE }}
                  whileHover={{ y: -6, transition: { duration: 0.28, ease: 'easeOut' } }}
                  className="col-span-4 relative aspect-[3/4.3] rounded-[24px] sm:rounded-[32px] overflow-hidden border-[3px] border-white/95 shadow-[0_18px_40px_rgba(14,39,82,0.16)] bg-white -rotate-2 translate-y-4 sm:translate-y-6"
                >
                  <img
                    src="/images/infrastructure/sterile-operatory-suites.webp"
                    alt="Jerush Sterile Dental Operatory Suite"
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                </motion.div>

                {/* Panel 2 (Center Flagship Showcase Window - Personalised Specialist Care) */}
                <motion.div
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 0.64, ease: SMOOTH_EASE }}
                  whileHover={{ y: -8, transition: { duration: 0.28, ease: 'easeOut' } }}
                  className="col-span-4 relative aspect-[3/4.8] rounded-[26px] sm:rounded-[36px] overflow-hidden border-[4px] border-white shadow-[0_24px_55px_rgba(14,39,82,0.22)] bg-white z-10 -translate-y-2 sm:-translate-y-3"
                >
                  <img
                    src="/images/infrastructure/superior-patient-care.webp"
                    alt="Specialist Consultation at Jerush Centre"
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                  />
                </motion.div>

                {/* Panel 3 (Right High-Tech Wing - Jerushaligne & Digital Systems) */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.05, delay: 0.9, ease: SMOOTH_EASE }}
                  whileHover={{ y: -6, transition: { duration: 0.28, ease: 'easeOut' } }}
                  className="col-span-4 relative aspect-[3/4.3] rounded-[24px] sm:rounded-[32px] overflow-hidden border-[3px] border-white/95 shadow-[0_18px_40px_rgba(14,39,82,0.16)] bg-white rotate-2 translate-y-3 sm:translate-y-4"
                >
                  <img
                    src="/images/equipments/cosmetic/pico-laser-machine-full-view.webp"
                    alt="Jerush Cosmetic & Laser Technology Suite"
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Floating 4-Pillar Capsule Bar + Scroll Cue (Matching section-1.png) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.95, ease: SMOOTH_EASE }}
          className="max-w-5xl mx-auto px-4 sm:px-6 w-full relative z-20 mt-4 sm:mt-6 space-y-4"
        >
          <div className="bg-white/90 backdrop-blur-xl border border-white rounded-2xl sm:rounded-3xl shadow-[0_18px_48px_rgba(14,39,82,0.10)] px-3 sm:px-6 py-3.5 sm:py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200/75">
              {HERO_PILLARS.map((pillar) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => handlePillarClick(pillar)}
                  className="flex items-center justify-start md:justify-center gap-3 px-3 py-2.5 md:py-1 text-left group hover:text-brandBlue transition-colors cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-brandBlue flex items-center justify-center shrink-0 group-hover:bg-brandBlue group-hover:text-white group-hover:scale-105 transition-all duration-300">
                    {pillar.icon}
                  </span>
                  <span className="font-headline font-bold text-xs sm:text-[13px] text-slate-800 group-hover:text-brandBlue leading-snug">
                    {pillar.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Scroll to Explore Indicator */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => scrollToSection('our-philosophy')}
              className="inline-flex flex-col items-center gap-1 text-slate-600 hover:text-brandBlue transition-colors cursor-pointer group"
            >
              <span className="w-5 h-7 rounded-full border-2 border-slate-400 group-hover:border-brandBlue flex items-start justify-center p-1 transition-colors">
                <span className="w-1 h-1.5 rounded-full bg-slate-600 group-hover:bg-brandBlue animate-bounce" />
              </span>
              <span className="text-[11px] font-headline font-semibold tracking-wide">
                Scroll to Explore Our Journey
              </span>
              <ChevronDown className="w-3.5 h-3.5 -mt-0.5 text-slate-500 group-hover:text-brandBlue transition-colors" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 2: OUR PHILOSOPHY — UNCROPED RECEPTION & MISSION / VISION
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="our-philosophy"
        className="w-full py-14 sm:py-20 lg:py-24 bg-gradient-to-br from-[#F7FBFF] via-[#F2F8FF] to-[#E8F3FF] border-t border-sky-100/70 relative overflow-hidden"
      >
        <div
          className="hidden sm:block absolute -top-24 right-0 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(56,189,248,0.12) 0%, transparent 72%)'
          }}
        />
        <div
          className="hidden sm:block absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(30,151,212,0.08) 0%, transparent 72%)'
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Full Natural Uncropped Reception Image (Zero Cropping / Zero Overlay Content) */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VIEWPORT_CFG}
              transition={{ duration: 1.15, delay: 0.08, ease: SMOOTH_EASE }}
              className="lg:col-span-5"
            >
              <div className="relative max-w-[440px] lg:max-w-full mx-auto">
                <div className="rounded-[28px] overflow-hidden shadow-[0_22px_55px_rgba(14,39,82,0.12)] border-[3px] border-white bg-white">
                  <img
                    src="/images/infrastructure/modern-outpatient.webp"
                    alt="Jerush Dentofacial & Cosmetic Laser Centre Reception Desk"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: Our Philosophy Copy + Frosted Sky Mission & Vision Cards */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VIEWPORT_CFG}
              transition={{ duration: 1.15, delay: 0.28, ease: SMOOTH_EASE }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="space-y-3.5">
                {/* Clean Hairline + Label Eyebrow */}
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-7 bg-gradient-to-r from-brandBlue to-brandSky rounded-full" />
                  <span className="font-headline font-bold text-xs uppercase tracking-[0.18em] text-brandBlue">
                    Our Philosophy
                  </span>
                </div>

                {/* H2 Two-Color Title + Strict 1.40 Line-Height */}
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="font-headline font-black text-3xl sm:text-4xl lg:text-[42px] text-slate-900 leading-[1.4]"
                >
                  Health, Aesthetics{' '}
                  <br className="hidden sm:block" />
                  and Confidence —{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Together
                  </span>
                </h2>

                <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-2xl">
                  We bring together dental excellence and aesthetic care under one roof, helping you look better, feel better and live with confidence across every stage of life.
                </p>
              </div>

              {/* Dual Frosted Sky-Tinted Cards (Our Mission & Our Vision) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-1">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                  className="bg-gradient-to-br from-[#EAF4FF] via-[#F4FAFF] to-white/95 border border-sky-200/80 hover:border-brandSky/60 rounded-2xl p-5 sm:p-6 shadow-[0_12px_32px_rgba(30,151,212,0.08)] hover:shadow-[0_18px_40px_rgba(30,151,212,0.14)] transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-sky-100 text-brandSky flex items-center justify-center mb-4 shadow-xs">
                    <Target className="w-6 h-6" strokeWidth={1.85} />
                  </div>
                  <h3 className="font-headline font-black text-lg text-slate-900 mb-2">
                    Our Mission
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    To deliver safe, ethical and advanced treatments that enhance health, appearance and quality of life.
                  </p>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                  className="bg-gradient-to-br from-[#EAF4FF] via-[#F4FAFF] to-white/95 border border-sky-200/80 hover:border-brandSky/60 rounded-2xl p-5 sm:p-6 shadow-[0_12px_32px_rgba(30,151,212,0.08)] hover:shadow-[0_18px_40px_rgba(30,151,212,0.14)] transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-sky-100 text-brandSky flex items-center justify-center mb-4 shadow-xs">
                    <Eye className="w-6 h-6" strokeWidth={1.85} />
                  </div>
                  <h3 className="font-headline font-black text-lg text-slate-900 mb-2">
                    Our Vision
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    To be a leading centre for dental and aesthetic care, known for clinical excellence, innovation and patient trust.
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 3: LEADERSHIP SPOTLIGHT (FOUNDERS & DIRECTORS)
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="founders-directors"
        className="w-full py-14 sm:py-20 lg:py-24 bg-gradient-to-b from-[#EAF4FF]/70 via-white to-white relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CFG}
            transition={{ duration: 1.05, ease: SMOOTH_EASE }}
            className="text-center max-w-3xl mx-auto space-y-3"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brandBlue/5 border border-brandBlue/15 text-brandBlue font-headline font-bold text-[10px] uppercase tracking-wider">
              <HeartHandshake className="w-3.5 h-3.5 text-brandSky" />
              <span>Clinical Leadership</span>
            </div>

            <h2
              style={{ lineHeight: 1.4 }}
              className="font-headline font-black text-3xl sm:text-4xl text-slate-900 leading-[1.4]"
            >
              Meet Our{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Founders & Directors
              </span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Guided by surgical specialists and healthcare leaders committed to clinical integrity, continuous training, and warm patient trust.
            </p>
          </motion.div>

          {/* Alternating Zig-Zag Executive Leadership Showcase (Zero Overlays Inside Portraits) */}
          <div className="max-w-6xl mx-auto space-y-14 sm:space-y-16 lg:space-y-20 pt-2">
            {LEADERSHIP_PROFILES.map((leader, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <motion.div
                  key={leader.name}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_CFG}
                  transition={{ duration: 1.05, ease: SMOOTH_EASE }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                >
                  {/* Unobstructed Portrait Frame (Left on Even, Right on Odd) */}
                  <motion.div
                    initial={{ opacity: 0, x: isReversed ? 26 : -26 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VIEWPORT_CFG}
                    transition={{ duration: 1.15, delay: 0.1, ease: SMOOTH_EASE }}
                    className={`lg:col-span-5 relative group ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <div
                      className={`hidden sm:block absolute -inset-3 rounded-[34px] bg-gradient-to-tr from-sky-200/55 via-white/80 to-brandSky/25 pointer-events-none transition-transform duration-500 ${
                        isReversed ? 'rotate-2 group-hover:rotate-1' : '-rotate-2 group-hover:-rotate-1'
                      }`}
                    />
                    <div className="relative max-w-[390px] lg:max-w-full mx-auto rounded-[28px] overflow-hidden border-[4px] border-white bg-slate-100 shadow-[0_22px_55px_rgba(14,55,120,0.14)] aspect-[4/4.2]">
                      <img
                        src={leader.image}
                        alt={`${leader.name} - ${leader.role}`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                  </motion.div>

                  {/* Executive Content Column (Right on Even, Left on Odd) */}
                  <motion.div
                    initial={{ opacity: 0, x: isReversed ? -26 : 26 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VIEWPORT_CFG}
                    transition={{ duration: 1.15, delay: 0.3, ease: SMOOTH_EASE }}
                    className={`lg:col-span-7 space-y-4 sm:space-y-5 ${isReversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'}`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brandBlue/10 text-brandBlue font-headline font-black text-xs">
                        {leader.num}
                      </span>
                      <span className="px-3.5 py-1 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-[11px] uppercase tracking-wider">
                        {leader.role} • {leader.division}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3
                        style={{ lineHeight: 1.4 }}
                        className="font-headline font-black text-2xl sm:text-3xl text-slate-900 leading-[1.4]"
                      >
                        {leader.name}
                      </h3>
                      <p className="text-xs sm:text-sm font-headline font-bold text-brandBlue">
                        {leader.credentials}
                      </p>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brandSky">
                        {leader.specialty}
                      </p>
                    </div>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {leader.bio}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {leader.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-slate-700 text-xs font-semibold shadow-sm"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2">
                      <Link
                        to={leader.profileLink}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md transition-all group/btn"
                      >
                        <span>{leader.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 4: OUR CORE VALUES (ANIMATED WAVE MEDALLION BAND)
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="our-core-values"
        className="w-full relative overflow-hidden bg-gradient-to-b from-[#EAF4FF] via-[#DCEEFF] to-[#EAF4FF] pt-14 pb-16 sm:pt-20 sm:pb-24"
      >
        {/* Top Organic Wave Contour from Section 3 */}
        <div className="absolute inset-x-0 top-0 pointer-events-none leading-none z-0">
          <svg viewBox="0 0 1440 72" preserveAspectRatio="none" className="w-full h-10 sm:h-14" aria-hidden="true">
            <path
              d="M0,0 L1440,0 L1440,26 C1160,64 880,10 560,38 C280,62 110,44 0,18 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        {/* Soft Luminous Sky Ambient Glows */}
        <div
          className="hidden sm:block absolute top-1/2 left-1/4 -translate-y-1/2 w-[380px] h-[380px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.65) 0%, transparent 72%)' }}
        />
        <div
          className="hidden sm:block absolute top-1/2 right-1/4 -translate-y-1/2 w-[380px] h-[380px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.14) 0%, transparent 72%)' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12 sm:space-y-14">
          {/* Centered Title Flanked by Animated Hairlines */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CFG}
            transition={{ duration: 1.05, ease: SMOOTH_EASE }}
            className="flex items-center justify-center gap-4 sm:gap-6 max-w-2xl mx-auto"
          >
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT_CFG}
              transition={{ duration: 1.15, delay: 0.12, ease: SMOOTH_EASE }}
              className="hidden xs:block flex-1 max-w-[110px] sm:max-w-[140px] h-[1.5px] bg-gradient-to-l from-brandBlue/60 to-transparent origin-right rounded-full"
            />

            <h2
              style={{ lineHeight: 1.4 }}
              className="font-headline font-black text-2xl sm:text-3xl lg:text-[34px] text-slate-900 tracking-tight leading-[1.4] text-center whitespace-nowrap"
            >
              Our{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Core Values
              </span>
            </h2>

            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT_CFG}
              transition={{ duration: 1.15, delay: 0.12, ease: SMOOTH_EASE }}
              className="hidden xs:block flex-1 max-w-[110px] sm:max-w-[140px] h-[1.5px] bg-gradient-to-r from-brandBlue/60 to-transparent origin-left rounded-full"
            />
          </motion.div>

          {/* 4 Staggered Animated Core Value Medallions */}
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            {CORE_VALUE_PILLARS.map((val, idx) => (
              <motion.div
                key={val.id}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={VIEWPORT_CFG}
                transition={{ duration: 1.05, delay: 0.18 + idx * 0.22, ease: SMOOTH_EASE }}
                whileHover={{ y: -6, transition: { duration: 0.26, ease: 'easeOut' } }}
                className="flex flex-col items-center text-center group cursor-default"
              >
                {/* Floating Luminous Circular Medallion */}
                <div className="relative mb-5">
                  {/* Soft Expanding Halo Ring on Hover */}
                  <div className="absolute -inset-2.5 rounded-full bg-gradient-to-tr from-sky-300/25 via-white/50 to-brandSky/20 opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-105 transition-all duration-400 pointer-events-none" />

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/95 backdrop-blur-md border-2 border-white ring-4 ring-white/50 shadow-[0_14px_36px_rgba(30,151,212,0.14)] group-hover:shadow-[0_20px_48px_rgba(30,151,212,0.25)] flex items-center justify-center text-brandBlue group-hover:text-brandSky transition-all duration-300"
                  >
                    <span className="transition-transform duration-300 group-hover:scale-110">
                      {val.icon}
                    </span>
                  </motion.div>
                </div>

                {/* Title & Concise 2-Line Description */}
                <h3 className="font-headline font-black text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors mb-1.5">
                  {val.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-[230px]">
                  {val.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Wave Contour Flowing Smoothly Toward Footer */}
        <div className="hidden sm:block absolute inset-x-0 bottom-0 pointer-events-none leading-none z-0">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7" aria-hidden="true">
            <path
              d="M0,36 C360,8 740,42 1120,16 C1270,6 1380,14 1440,26 L1440,48 L0,48 Z"
              fill="#ffffff"
              fillOpacity="0.45"
            />
          </svg>
        </div>
      </section>
    </div>
  );
}
