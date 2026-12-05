import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, Sun, Zap, Droplets
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/skin-glow-rejuvenation/carbon-peel-laser';
const REJUV_BASE = '/images/medical-services/skin-care/skin-glow-rejuvenation';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 }
  }
};

const FADE_UP_ITEM = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE_SMOOTH }
  }
};

const STATS = [
  { value: '3 Core Stages', label: 'Carbon Lotion, Laser & Refresh' },
  { value: '6 Skin Concerns', label: 'Oil, Pores, Dullness & Texture' },
  { value: 'Limited Downtime', label: 'Non-Invasive Hollywood Peel' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'skin-concerns', label: 'Skin Concerns' },
  { id: 'aftercare', label: 'Expectations & Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 3 Stages from PDF Pages 1–2 (All 768x768 Square)
const LASER_STAGES = [
  {
    step: '01',
    shortLabel: 'Carbon Application',
    tag: 'Stage 01 · Surface Prep',
    title: 'Carbon Application',
    desc: 'A thin layer of carbon-based lotion is applied to the cleansed facial skin. It settles over the skin surface and within visible pores.',
    detail: 'The fine medical carbon layer binds to surface excess sebum, dead skin cells and pore impurities in preparation for light interaction.',
    image: `${IMG_BASE}/carbon-application.webp`,
    alt: 'Applying a thin carbon-based lotion over cleansed facial skin and visible pores'
  },
  {
    step: '02',
    shortLabel: 'Laser Treatment',
    tag: 'Stage 02 · Light Activation',
    title: 'Laser Treatment',
    desc: 'A suitable laser is passed over the treated area. The carbon particles absorb the laser energy and are removed during the procedure.',
    detail: 'Controlled laser pulses gently target the carbon layer, helping clear surface congestion and oil build-up cleanly.',
    image: `${IMG_BASE}/laser-treatment.webp`,
    alt: 'Controlled laser pass interacting with facial carbon lotion to clear surface impurities'
  },
  {
    step: '03',
    shortLabel: 'Skin Refreshing',
    tag: 'Stage 03 · Calm & Finish',
    title: 'Skin Refreshing',
    desc: 'The treatment is completed with appropriate soothing skincare. The skin may feel cleaner and smoother, with a refreshed appearance.',
    detail: 'Calming hydration and sun protection help leave the complexion comfortable and bright with limited downtime.',
    image: `${IMG_BASE}/skin-refreshing.webp`,
    alt: 'Applying soothing post-procedure skincare to complete a Carbon Peel Laser facial'
  }
];

// 6 Target Skin Concerns from PDF Page 2 (All 768x768 Square)
const SKIN_CONCERNS = [
  {
    id: 'oily-skin',
    group: 'oil-pores',
    tag: 'Oil Control',
    title: 'Excessively Oily Skin',
    desc: 'Helps address surface oiliness and oil-related congestion.',
    image: `${IMG_BASE}/excessively-oily-skin.webp`,
    alt: 'Carbon Peel Laser care addressing excessively oily skin and surface sebum'
  },
  {
    id: 'enlarged-pores',
    group: 'oil-pores',
    tag: 'Pore Refining',
    title: 'Visible Enlarged Pores',
    desc: 'May improve the appearance of pores associated with excess oil and buildup.',
    image: `${IMG_BASE}/visible-enlarged-pores.webp`,
    alt: 'Refining the appearance of visible enlarged pores congested with oil and debris'
  },
  {
    id: 'blackheads',
    group: 'oil-pores',
    tag: 'Deep Clearing',
    title: 'Blackheads and Congestion',
    desc: 'Helps target accumulated surface impurities.',
    image: `${IMG_BASE}/black-heads.webp`,
    alt: 'Targeting blackheads and pore congestion during a Carbon Laser Peel'
  },
  {
    id: 'dull-skin',
    group: 'glow-texture',
    tag: 'Radiance Boost',
    title: 'Dull-Looking Skin',
    desc: 'Exfoliation can contribute to a fresher-looking complexion.',
    image: `${IMG_BASE}/dull-looking-skin.webp`,
    alt: 'Refreshing dull-looking skin with controlled carbon laser exfoliation'
  },
  {
    id: 'uneven-texture',
    group: 'glow-texture',
    tag: 'Smooth Finish',
    title: 'Uneven Skin Texture',
    desc: 'May help improve the appearance of mild surface irregularities.',
    image: `${IMG_BASE}/uneven-skin-texture.webp`,
    alt: 'Smoothing uneven facial skin texture and mild surface roughness'
  },
  {
    id: 'mild-acne',
    group: 'oil-pores',
    tag: 'Selected Cases',
    title: 'Mild Acne-Related Concerns',
    desc: 'May be considered for selected patients with oily and congested skin, but it is not a replacement for medical acne treatment.',
    image: `${IMG_BASE}/mild-acne.webp`,
    alt: 'Evaluating mild acne-related congestion for Carbon Peel Laser suitability'
  }
];

// 5 Post-Treatment Care Habits from PDF Page 3
const AFTERCARE_PRACTICES = [
  { id: 'spf', label: 'Apply broad-spectrum sunscreen daily.' },
  { id: 'cleanser', label: 'Use a gentle cleanser and suitable moisturiser.' },
  { id: 'avoid-scrubs', label: 'Avoid harsh scrubs and exfoliating products for the period advised.' },
  { id: 'avoid-sun', label: 'Avoid unnecessary direct sun exposure.' },
  { id: 'follow-plan', label: 'Follow the aftercare instructions provided by your skin professional.' }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. What is Carbon Peel Laser treatment?',
    a: 'It is a facial treatment that combines a carbon-based lotion with laser energy to address surface oiliness, congestion and selected skin texture concerns.'
  },
  {
    q: '2. Is Carbon Peel Laser suitable for oily skin?',
    a: 'It may be considered for oily skin, particularly when excess oil and pore congestion are concerns. A skin assessment helps determine suitability.'
  },
  {
    q: '3. Does Carbon Peel Laser help with enlarged pores?',
    a: 'It may help improve the appearance of pores associated with oil and congestion. However, pores cannot be permanently closed or eliminated.'
  },
  {
    q: '4. Can Carbon Peel Laser help with acne?',
    a: 'It may be considered for selected oily and congested skin concerns. Active or persistent acne may require a separate dermatologist-guided treatment plan.'
  },
  {
    q: '5. Is there any downtime after the procedure?',
    a: 'Downtime is generally limited, but temporary redness, warmth or sensitivity may occur. Recovery varies according to skin type and treatment settings.'
  },
  {
    q: '6. How many sessions are required?',
    a: 'The number of sessions depends on your skin condition and response to treatment. Your skin professional can recommend an appropriate schedule.'
  },
  {
    q: '7. Is Carbon Peel Laser the same as a chemical peel?',
    a: 'No. A chemical peel uses selected chemical exfoliating agents, whereas Carbon Peel Laser uses a carbon-based lotion combined with laser energy.'
  }
];

const RELATED_REJUVENATION = [
  {
    title: 'Chemical Peel',
    desc: 'Targeted superficial and medium-depth exfoliating solutions for pigmentation, acne marks and roughness.',
    link: '/skin-care/skin-glow-and-rejuvenation/chemical-peel',
    image: `${REJUV_BASE}/chemical-peel/chemical-peel.webp`,
    alt: 'Professional chemical peel skin renewal treatment at Jerush Centre',
    badge: 'Controlled Exfoliation',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'HydraFacial Treatment',
    desc: 'Non-invasive four-step cleansing, exfoliation, gentle suction extraction and serum hydration.',
    link: '/skin-care/skin-glow-and-rejuvenation/hydrafacial',
    image: `${REJUV_BASE}/hydrafacial/hydrafacial.webp`,
    alt: 'HydraFacial deep cleansing and hydration treatment',
    badge: 'Deep Hydration',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'CO2 Fractional Laser',
    desc: 'Advanced resurfacing creating microscopic renewal zones for deeper acne scars and uneven texture.',
    link: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
    image: `${REJUV_BASE}/co2-fractional-laser-therapy/co2-fractional-laser.webp`,
    alt: 'CO2 fractional laser skin resurfacing treatment',
    badge: 'Collagen Resurfacing',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Acne Treatment',
    desc: 'Medical dermatologist-guided care addressing active breakouts, oil control and post-acne marks.',
    link: '/skin-care/acne-and-pigmentation/acne-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment/acne-treatments.webp',
    alt: 'Clinical acne treatment consultation at Jerush Centre',
    badge: 'Breakout Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function CarbonPeelLaserPage() {
  const navigate = useNavigate();
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [concernFilter, setConcernFilter] = useState('all');
  const [checkedCare, setCheckedCare] = useState(['spf', 'cleanser']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Carbon Peel Laser Treatment in Nagercoil & Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for Carbon Peel Laser treatment in Nagercoil or Kanyakumari? Explore professional skincare for oily skin, visible pores and dull complexion at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Carbon Peel Laser Treatment, Carbon Laser Peel, Hollywood Peel, Carbon Facial, Laser Facial Treatment, Oily Skin Treatment, Pore Refining Treatment, Carbon Peel Laser in Nagercoil, Carbon Laser Facial in Kanyakumari, Skin Treatment in Thuckalay, Marthandam, Tirunelveli, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-carbon-peel-laser';
    faqSchemaScript.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map(faq => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a
        }
      }))
    });
    document.head.appendChild(faqSchemaScript);

    window.scrollTo(0, 0);

    return () => {
      const existingScript = document.getElementById('faq-schema-carbon-peel-laser');
      if (existingScript) existingScript.remove();
    };
  }, []);

  const handleBookClick = () => {
    const el = document.getElementById('treatment-appointment-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const nameInput = document.getElementById('treatment-form-name');
      if (nameInput) nameInput.focus();
    } else {
      navigate('/contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleCare = id => {
    setCheckedCare(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const visibleConcerns =
    concernFilter === 'all'
      ? SKIN_CONCERNS
      : SKIN_CONCERNS.filter(item => item.group === concernFilter);

  const currentStage = LASER_STAGES[activeStageIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Carbon Peel Laser Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Skin Glow & Rejuvenation',
            path: '/treatments?category=cosmetic&sub=Skin%20Glow%20%26%20Rejuvenation'
          },
          { label: 'Carbon Peel Laser', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/35 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.09) 0%, transparent 70%)' }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2.5">
                  Jerush Dentofacial &amp; Cosmetic Laser Centre
                </span>
                <h1
                  style={{ lineHeight: 1.4 }}
                  className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Refresh Your Skin. Refine Its Texture.{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Restore Its Glow.
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Excess oil, clogged pores and accumulated dead skin cells can leave the face looking dull and congested. Some people also experience enlarged-looking pores and uneven skin texture that make the complexion appear less smooth.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    <strong className="text-slate-900 font-semibold">Carbon Peel Laser</strong>, also known as a Carbon Laser Peel or Hollywood Peel, is a non-invasive skin treatment that combines a carbon-based lotion with laser energy. The treatment is designed to address surface oiliness, pore congestion and selected textural concerns while refreshing the overall appearance of the skin.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , patients exploring Carbon Peel Laser treatment in Nagercoil, Kanyakumari, Thuckalay and nearby areas can receive guidance based on their skin type and individual concerns.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 transition-shadow group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Book Your Carbon Peel Consultation</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </motion.button>

                <a
                  href="tel:+919489160000"
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-full border border-slate-300 hover:border-brandSky bg-white hover:bg-slate-50 text-slate-800 font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-all group"
                >
                  <Phone className="w-4 h-4 text-brandBlue group-hover:rotate-12 transition-transform" />
                  <span>Call +91 94891 60000</span>
                </a>
              </div>

              {/* Key Trust Points */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Carbon Lotion &amp; Controlled Laser Energy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Targets Excess Oil &amp; Pore Congestion</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Nagercoil, Kanyakumari, Thuckalay &amp; UAE</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Signature Aspect-Square Hero Image Card (100% Clean, Unobstructed) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: EASE_SMOOTH }}
              className="lg:col-span-5 relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-tr from-brandSky/20 via-brandBlue/15 to-transparent rounded-3xl blur-2xl -z-10" />
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-2xl p-2.5 sm:p-3 group">
                <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square">
                  <img
                    src={`${IMG_BASE}/carbon-peel-laser.webp`}
                    alt="Carbon Peel Laser facial treatment refreshing oily, congested skin at Jerush Dentofacial & Cosmetic Laser Centre"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP SKIN CONSULTATION FORM ─── */}
      <TreatmentAppointmentForm
        treatmentName="Carbon Peel Laser Treatment"
        title="Book Your Carbon Peel"
        highlightWord="Consultation"
        subtitle="Explore non-invasive oil control, pore refreshing and complexion smoothing across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Zap,
            title: 'Carbon-Laser Synergy',
            desc: 'Carbon particles absorb controlled laser energy to lift surface impurities.'
          },
          {
            icon: Droplets,
            title: 'Oily & Congested Skin Fit',
            desc: 'Evaluates sebum build-up, visible pores and sensitivity before setting parameters.'
          },
          {
            icon: Clock,
            title: 'Limited Downtime',
            desc: 'Gentle facial refreshing with soothing finish and simple daily sun protection.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Skin assessments available in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
          }
        ]}
      />

      {/* ─── SIGNATURE KEY STATS BAR ─── */}
      <section className="w-full bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#38BDF8 1px, transparent 1px)',
            backgroundSize: '28px 28px'
          }}
        />
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10"
        >
          {STATS.map((stat, idx) => (
            <motion.div key={idx} variants={FADE_UP_ITEM} className="px-2">
              <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </div>
              <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── STICKY SECTION NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: HOW DOES CARBON PEEL LASER WORK? (Interactive 3-Stage Stepper) ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="max-w-3xl mb-8 text-left"
          >
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Three-Stage Protocol
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              How Does{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Carbon Peel Laser Work?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The treatment combines a thin layer of carbon lotion with controlled laser energy. The carbon particles interact with the laser, helping target surface impurities and excess oil across three structured stages.
            </p>
          </motion.div>

          {/* Horizontal 3-Stage Sliding Selector (Zero Stretched Vertical Gaps) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
            {LASER_STAGES.map((stage, idx) => {
              const isActive = activeStageIdx === idx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`relative p-4 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="carbon-stage-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-brandBlue z-0"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-headline font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-brandSky/25 text-brandSky' : 'bg-white text-brandBlue border border-slate-200'
                      }`}
                    >
                      Stage {stage.step}
                    </span>
                    {isActive && <span className="w-2 h-2 rounded-full bg-brandSky" />}
                  </div>
                  <div className={`relative z-10 font-headline font-bold text-sm sm:text-base ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {stage.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Showcase Card */}
          <div className="bg-slate-50/60 rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage.step}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                {/* Clean Square Visual */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl bg-white p-2.5 border border-slate-200/80 shadow-md">
                    <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50">
                      <img
                        src={currentStage.image}
                        alt={currentStage.alt}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                {/* Stage Explanation */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brandSky" />
                      <span>{currentStage.tag}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentStage.title}
                    </h3>

                    <p className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed">
                      {currentStage.desc}
                    </p>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {currentStage.detail}
                    </p>

                    {/* Progress Bar */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs font-headline font-bold text-slate-500 mb-1.5">
                        <span>Procedure Sequence</span>
                        <span className="text-brandBlue">{Math.round(((activeStageIdx + 1) / LASER_STAGES.length) * 100)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${((activeStageIdx + 1) / LASER_STAGES.length) * 100}%` }}
                          transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                          className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveStageIdx(prev => (prev === 0 ? LASER_STAGES.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeStageIdx + 1} / {LASER_STAGES.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveStageIdx(prev => (prev === LASER_STAGES.length - 1 ? 0 : prev + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
                    >
                      <span>Next Stage</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: SKIN CONCERNS THAT MAY BENEFIT (Filterable 6-Card Grid) ─── */}
      <section
        id="skin-concerns"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Targeted Complexion Concerns
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Skin Concerns That May{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Benefit from Carbon Peel Laser
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Carbon Peel Laser may be considered for individuals experiencing surface oiliness, visible congestion or dull texture:
              </p>
            </div>

            {/* Interactive Concern Filter with layoutId */}
            <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs w-fit">
              {[
                { key: 'all', label: 'All 6 Concerns' },
                { key: 'oil-pores', label: 'Oil & Pores' },
                { key: 'glow-texture', label: 'Glow & Texture' }
              ].map(tab => {
                const isSelected = concernFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setConcernFilter(tab.key)}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="carbon-concern-filter"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky z-0"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {visibleConcerns.map(concern => (
                <motion.div
                  layout
                  key={concern.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                  className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
                >
                  {/* Clean Square Visual */}
                  <div className="p-3 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                      <img
                        src={concern.image}
                        alt={concern.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  {/* Text Below Image */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 space-y-2">
                    <span className="inline-block w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandBlue/20">
                      {concern.tag}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {concern.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {concern.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT CAN YOU EXPECT AFTER TREATMENT? (Interactive Aftercare Checklist) ─── */}
      <section
        id="aftercare"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-sky-50/30 to-white border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Clean Square Aftercare Visual */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-5 space-y-4"
              >
                <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-lg group">
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                    <img
                      src={`${IMG_BASE}/after-care.webp`}
                      alt="Applying gentle skincare and broad-spectrum sunscreen after Carbon Peel Laser"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#0F172A] text-white border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-brandSky text-xs font-headline font-bold uppercase tracking-wider">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>Realistic Maintenance</span>
                  </div>
                  <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                    Carbon Peel Laser is not a permanent solution for enlarged pores, acne or pigmentation, and periodic maintenance may be needed.
                  </p>
                </div>
              </motion.div>

              {/* Right: Expectations & Interactive 5-Practice Checklist */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-7 space-y-5"
              >
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Recovery &amp; Skin Protection
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    What Can You Expect{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      After Treatment?
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                    Many patients experience temporary redness or mild sensitivity following the procedure. The skin may feel smoother and look fresher after treatment, although individual results vary and session counts depend on skin response.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {AFTERCARE_PRACTICES.map(item => {
                    const isChecked = checkedCare.includes(item.id);
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleCare(item.id)}
                        className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-white border-brandSky/60 shadow-xs'
                            : 'bg-white/60 border-slate-200/80 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white'
                              : 'border-2 border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className={`text-xs sm:text-sm font-medium ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                          {item.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs font-headline font-bold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-brandSky" />
                    <span>Tap practices to review your post-peel care checklist</span>
                  </span>
                  <span className="text-brandBlue">
                    {checkedCare.length} / {AFTERCARE_PRACTICES.length} checked
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED SKIN GLOW TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Skin Rejuvenation
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Skin Glow Services
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Explore clinical exfoliation, deep hydration and laser resurfacing options across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {RELATED_REJUVENATION.map((item, idx) => (
              <motion.div key={idx} variants={FADE_UP_ITEM} whileHover={{ y: -5 }}>
                <Link
                  to={item.link}
                  className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="p-3 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-[4/3] border border-slate-100 shadow-inner">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                    <div>
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 border ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                      <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                        {item.desc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-headline font-bold text-brandBlue group-hover:text-brandSky transition-colors">
                      <span>Explore treatment</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 4: FREQUENTLY ASKED QUESTIONS ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Guidance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Frequently Asked Questions{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                About Carbon Peel Laser
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering oily skin suitability, pores, mild acne, downtime, sessions and how it differs from chemical peels.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isExpanded = expandedFaq === index;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className={`rounded-2xl overflow-hidden transition-all duration-300 ${
                    isExpanded
                      ? 'bg-gradient-to-r from-white via-blue-50/50 to-sky-50/40 border border-brandSky/40 shadow-md ring-1 ring-brandSky/20'
                      : 'bg-slate-50/60 border border-slate-200/80 hover:border-brandSky/40 hover:shadow-md hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isExpanded ? null : index)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left font-headline font-bold text-sm sm:text-base text-slate-900 hover:text-brandBlue transition-colors group cursor-pointer"
                  >
                    <span className="pr-4">{faq.q}</span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isExpanded
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white rotate-180 shadow-sm'
                          : 'bg-gradient-to-br from-brandBlue/10 to-brandSky/10 text-brandBlue group-hover:bg-brandBlue group-hover:text-white'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 bg-gradient-to-br from-white/40 via-blue-50/20 to-slate-50/50 font-body">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. A. VIJAYALAKSHMI) ─── */}
      <TreatmentCtaBanner
        badgeText="CARBON LASER REJUVENATION"
        titlePrefix="Ready for a Fresher,"
        highlightWord="Smoother-Looking Complexion?"
        titleSuffix=""
        subtitle="If your skin feels oily, looks dull or has visible pore congestion, Carbon Peel Laser may be an option worth exploring. At Jerush Dentofacial & Cosmetic Laser Centre, a skin consultation can help identify whether this treatment suits your skin concerns."
        primaryBtnText="Book Your Carbon Peel Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/viji2.webp"
        doctorName="DR. A. VIJAYALAKSHMI"
        doctorRole="Cosmetologist"
        doctorAlt="DR. A. VIJAYALAKSHMI - Cosmetologist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
