import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Layers, CheckCircle2, Sun, AlertTriangle, Droplets, ClipboardCheck
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/skin-glow-rejuvenation/chemical-peel';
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
  { value: '2 Depth Levels', label: 'Superficial & Medium-Depth Peels' },
  { value: 'Custom Acids', label: 'Glycolic, Lactic & Salicylic Care' },
  { value: 'Skin-Tone Safe', label: 'Assessed Against PIH Risk' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'peel-depths', label: 'How Peels Work' },
  { id: 'skin-concerns', label: 'Skin Concerns' },
  { id: 'during-treatment', label: 'During Treatment' },
  { id: 'before-after-care', label: 'Care & Results' },
  { id: 'faqs', label: 'FAQs' }
];

// 2 Peel Depth Profiles from PDF Pages 1–2 (Both 768x768 Square)
const PEEL_DEPTHS = [
  {
    id: 'superficial',
    tag: 'Outermost Layer Renewal',
    title: 'Superficial Peels',
    desc: 'These work mainly on the outermost skin layer. They may be considered for dullness, mild uneven pigmentation, rough texture and selected acne-related concerns. Ingredients can include glycolic acid, lactic acid and salicylic acid.',
    bullets: [
      'Targets dullness, rough texture & mild surface pigmentation',
      'Commonly uses glycolic, lactic or salicylic acid formulations',
      'Typically gentle recovery—may be planned as a series'
    ],
    image: `${IMG_BASE}/superfacial-peel.webp`,
    alt: 'Superficial clinical chemical peel exfoliating the outermost skin layer gently'
  },
  {
    id: 'medium',
    tag: 'Supervised Deeper Exfoliation',
    title: 'Medium-Depth Peels',
    desc: 'These penetrate deeper than superficial peels and may be considered for selected pigmentation concerns, sun damage and more noticeable skin texture changes. They generally involve more recovery time and require careful professional supervision.',
    bullets: [
      'Evaluated for selected sun damage & deeper texture changes',
      'Requires structured downtime and careful clinical supervision',
      'Chosen strictly after assessing pigmentation risk & skin type'
    ],
    image: `${IMG_BASE}/medium-depth-peels.webp`,
    alt: 'Professionally supervised medium-depth chemical peel assessment for texture and sun damage'
  }
];

// 4 Skin Concerns from PDF Page 2 (All 768x768 Square)
const SKIN_CONCERNS = [
  {
    id: 'acne-marks',
    tag: 'Post-Breakout Care',
    title: 'Acne Marks and Pigmentation',
    desc: 'Selected peels may help improve the appearance of superficial dark marks left behind after acne.',
    image: `${IMG_BASE}/acne-marks-pigmentation.webp`,
    alt: 'Chemical peel targeting superficial post-acne dark marks and pigmentation'
  },
  {
    id: 'uneven-tone',
    tag: 'Tone Clarity',
    title: 'Uneven Skin Tone',
    desc: 'Suitable exfoliating solutions may help reduce the appearance of certain superficial pigmentation concerns.',
    image: `${IMG_BASE}/uneven-skin-tone.webp`,
    alt: 'Controlled exfoliation improving superficial uneven facial skin tone'
  },
  {
    id: 'dull-rough',
    tag: 'Surface Smoothness',
    title: 'Dull and Rough Skin',
    desc: 'Removal of accumulated dead skin cells can help improve surface smoothness and skin radiance.',
    image: `${IMG_BASE}/dull-and-rough-skin.webp`,
    alt: 'Renewing dull and rough facial skin texture through medical exfoliation'
  },
  {
    id: 'oily-congested',
    tag: 'Salicylic Balance',
    title: 'Oily and Congested Skin',
    desc: 'Certain peels, particularly salicylic acid-based formulations, may help manage oil and pore congestion.',
    image: `${IMG_BASE}/oily.webp`,
    alt: 'Salicylic acid chemical peel helping balance oily and congested skin pores'
  }
];

// 3 Clinical Visit Stages from PDF Pages 2–3
const VISIT_STEPS = [
  {
    step: '01',
    title: 'Skin Examination & Cleansing',
    desc: 'The skin is first examined to understand its condition, sensitivity and treatment requirements, then thoroughly cleansed.'
  },
  {
    step: '02',
    title: 'Controlled Timed Application',
    desc: 'The selected peel solution is carefully applied for a controlled period while the treating professional closely monitors skin response.'
  },
  {
    step: '03',
    title: 'Neutralisation, Soothing & SPF',
    desc: 'The solution is removed or neutralised as required, followed by soothing skincare and sunscreen. Temporary redness, dryness, tightness or peeling may occur.'
  }
];

// 6 Pre & Post Peel Care Rules from PDF Page 3
const CARE_INSTRUCTIONS = [
  { id: 'daily-spf', label: 'Avoid excessive sun exposure and use broad-spectrum sunscreen daily.' },
  { id: 'pause-actives', label: 'Follow professional instructions about temporarily stopping retinoids, exfoliating acids or other active skincare products.' },
  { id: 'no-picking', label: 'Do not scrub, scratch or pull peeling skin.' },
  { id: 'gentle-routine', label: 'Use a gentle cleanser and suitable moisturiser.' },
  { id: 'delay-strong', label: 'Avoid introducing strong skincare ingredients until your skin professional advises you to do so.' },
  { id: 'follow-up', label: 'Attend follow-up appointments when recommended.' }
];

// 6 Exact FAQs from PDF Page 4
const FAQS = [
  {
    q: '1. Is a chemical peel suitable for all skin types?',
    a: 'Different peel formulations can be selected for different skin types, but not every peel is suitable for everyone. Skin sensitivity, pigmentation risk and medical history need to be considered.'
  },
  {
    q: '2. Does a chemical peel hurt?',
    a: 'Some people experience temporary tingling, warmth or mild stinging during treatment. The sensation depends on the peel type and individual skin sensitivity.'
  },
  {
    q: '3. How many sessions are required?',
    a: 'The number of sessions depends on the skin concern and peel strength. Superficial peels may be performed as a planned series, while deeper peels require different treatment considerations.'
  },
  {
    q: '4. Will my skin peel visibly after treatment?',
    a: 'Not always. Some superficial peels cause very little visible peeling, while others may cause dryness or noticeable flaking. Medium-depth peels generally involve more recovery.'
  },
  {
    q: '5. Can chemical peels help with acne marks?',
    a: 'Selected peels may improve superficial post-acne pigmentation. Deeper acne scars usually require other treatment approaches.'
  },
  {
    q: '6. Can I go out in the sun after a chemical peel?',
    a: 'Sun exposure should be limited during recovery. Daily sunscreen and physical sun protection are important because freshly treated skin can be more sensitive.'
  }
];

const RELATED_REJUVENATION = [
  {
    title: 'Carbon Peel Laser',
    desc: 'Non-invasive carbon lotion and laser facial refreshing oily skin, pores and dull texture.',
    link: '/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser',
    image: `${REJUV_BASE}/carbon-peel-laser/carbon-peel-laser.webp`,
    alt: 'Carbon Peel Laser treatment for oily and congested skin',
    badge: 'Laser Facial',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'HydraFacial Treatment',
    desc: 'Four-stage cleansing, controlled exfoliation, gentle extraction and hydrating serum care.',
    link: '/skin-care/skin-glow-and-rejuvenation/hydrafacial',
    image: `${REJUV_BASE}/hydrafacial/hydrafacial.webp`,
    alt: 'HydraFacial deep cleansing and hydration treatment',
    badge: 'Glow & Hydration',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'CO2 Fractional Laser',
    desc: 'Advanced fractional resurfacing supporting collagen remodelling for deeper acne scars.',
    link: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
    image: `${REJUV_BASE}/co2-fractional-laser-therapy/co2-fractional-laser.webp`,
    alt: 'CO2 fractional laser therapy for deeper acne scars and skin texture',
    badge: 'Scar Resurfacing',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Uneven Skin Tone Care',
    desc: 'Comprehensive pigment and barrier guidance addressing patchy complexion and sun spots.',
    link: '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone/uneven-skin-tone.webp',
    alt: 'Clinical uneven skin tone management',
    badge: 'Tone Clarity',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function ChemicalPeelPage() {
  const navigate = useNavigate();
  const [activeDepthId, setActiveDepthId] = useState('superficial');
  const [careTab, setCareTab] = useState('care');
  const [checkedRules, setCheckedRules] = useState(['daily-spf', 'no-picking']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Chemical Peel Treatment in Nagercoil & Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for chemical peel treatment in Nagercoil or Kanyakumari? Explore professional skin exfoliation options for pigmentation, acne marks and dull skin at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Chemical Peel Treatment, Facial Chemical Peel, Chemical Peel for Pigmentation, Acne Marks Treatment, Skin Exfoliation Treatment, Skin Rejuvenation, Chemical Peel in Nagercoil, Chemical Peel Treatment in Kanyakumari, Facial Peel in Thuckalay, Marthandam, Tirunelveli, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-chemical-peel';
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
      const existingScript = document.getElementById('faq-schema-chemical-peel');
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

  const toggleRule = id => {
    setCheckedRules(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const activePeel = PEEL_DEPTHS.find(p => p.id === activeDepthId) || PEEL_DEPTHS[0];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Chemical Peel Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Skin Glow & Rejuvenation',
            path: '/treatments?category=cosmetic&sub=Skin%20Glow%20%26%20Rejuvenation'
          },
          { label: 'Chemical Peel', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-blue-50/30 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(30,151,212,0.09) 0%, transparent 70%)' }}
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
                  Renew Your Skin. Improve Texture.{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Reveal a Fresher Complexion.
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Sun exposure, acne marks, pigmentation and accumulated dead skin cells can make the skin look dull and uneven. Sometimes, regular cleansing and skincare products may not be enough to improve these concerns.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    A <strong className="text-slate-900 font-semibold">Chemical Peel</strong> is a professional skin treatment that uses carefully selected chemical solutions to exfoliate the outer layers of the skin. Depending on the formulation and depth, it can help improve uneven skin tone, mild pigmentation, acne-related marks and rough skin texture.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , chemical peel treatments are selected according to skin type, sensitivity and individual concerns for patients in Nagercoil, Kanyakumari, Thuckalay and nearby areas.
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
                  <span>Book Your Chemical Peel Consultation</span>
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
                  <span>Tailored Acid Strength &amp; Depth</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Evaluated for Pigmentation-Prone Skin</span>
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
                    src={`${IMG_BASE}/chemical-peel.webp`}
                    alt="Professional chemical peel treatment consultation at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Chemical Peel Treatment"
        title="Book Your Chemical Peel"
        highlightWord="Consultation"
        subtitle="Discuss safe superficial and medium-depth peel formulations matched to your skin tone and concerns across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Layers,
            title: 'Depth-Matched Formulations',
            desc: 'Selects glycolic, lactic, salicylic or supervised solutions per sensitivity.'
          },
          {
            icon: ShieldCheck,
            title: 'Pigment-Safe Evaluation',
            desc: 'Screens darker and sensitive skin tones carefully to minimise PIH risk.'
          },
          {
            icon: ClipboardCheck,
            title: 'Structured Pre & Post Care',
            desc: 'Clear instructions on pausing actives and daily UV protection during recovery.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Clinical skin guidance in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: HOW DOES A CHEMICAL PEEL WORK? (Interactive Peel Depth Comparator) ─── */}
      <section
        id="peel-depths"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Controlled Cellular Exfoliation
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                How Does a{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Chemical Peel Work?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Chemical peels use specific exfoliating ingredients to loosen the bonds between dead skin cells, allowing the outer skin layers to shed gradually and encouraging fresher-looking skin.
              </p>
            </div>

            {/* Interactive Depth Switcher with layoutId */}
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/90 w-fit">
              {PEEL_DEPTHS.map(depth => {
                const isSelected = activeDepthId === depth.id;
                return (
                  <button
                    key={depth.id}
                    type="button"
                    onClick={() => setActiveDepthId(depth.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="peel-depth-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky z-0"
                      />
                    )}
                    <span className="relative z-10">{depth.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Showcase Panel */}
          <div className="bg-slate-50/75 rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePeel.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                {/* Clean Square Image */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl bg-white p-2.5 border border-slate-200/80 shadow-md">
                    <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50">
                      <img
                        src={activePeel.image}
                        alt={activePeel.alt}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Droplets className="w-3.5 h-3.5 text-brandSky" />
                    <span>{activePeel.tag}</span>
                  </div>

                  <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                    {activePeel.title}
                  </h3>

                  <p className="text-slate-700 text-base leading-relaxed">
                    {activePeel.desc}
                  </p>

                  <ul className="space-y-2.5 pt-1">
                    {activePeel.bullets.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-[#0F172A] text-white border border-slate-800 flex items-start gap-3 text-xs sm:text-sm">
            <ShieldCheck className="w-5 h-5 text-brandSky shrink-0 mt-0.5" />
            <span className="text-slate-200 leading-relaxed">
              <strong className="text-white font-semibold">Right Strength Over Stronger Peels:</strong> The appropriate peel depends on the individual’s skin condition. Stronger peels are not automatically better, particularly for skin that is prone to pigmentation after inflammation.
            </span>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: SKIN CONCERNS THAT MAY BENEFIT (4 Staggered Square Cards) ─── */}
      <section
        id="skin-concerns"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Indications &amp; Clinical Scope
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Skin Concerns That May{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Benefit from Chemical Peels
              </span>
            </h2>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {SKIN_CONCERNS.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1 space-y-2">
                  <span className="inline-block w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandBlue/20">
                    {item.tag}
                  </span>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
            <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-900 font-semibold">Clinical Scope Note:</strong> Chemical peels are not suitable for every pigmentation or acne condition. Melasma, deeper acne scars and active inflammatory skin conditions may need a different or combined treatment approach.
            </span>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT HAPPENS DURING THE TREATMENT? ─── */}
      <section
        id="during-treatment"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Visual */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/what-happens-during-treatment.webp`}
                    alt="Clinician monitoring skin response during controlled chemical peel application"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 3 Staggered Procedure Milestones */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  In-Clinic Experience
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  What Happens{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    During the Treatment?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Recovery varies according to the type and depth of the peel—temporary redness, dryness, tightness or peeling may occur as skin renews.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-4"
              >
                {VISIT_STEPS.map(step => (
                  <motion.div
                    key={step.step}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-sm flex items-center justify-center shrink-0">
                      {step.step}
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900">
                        {step.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {step.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: SKIN CARE BEFORE & AFTER + EXPECTED RESULTS (Interactive Dual Switcher) ─── */}
      <section
        id="before-after-care"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Preparation, Recovery &amp; Outcomes
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Skin Care Before &amp; After and{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  What Results to Expect
                </span>
              </h2>
            </div>

            {/* Interactive Tab Switcher with layoutId */}
            <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs w-fit">
              {[
                { id: 'care', label: 'Before & After Care' },
                { id: 'results', label: 'Expected Results' }
              ].map(tab => {
                const isSelected = careTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCareTab(tab.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="peel-care-tab"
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

          <AnimatePresence mode="wait">
            {careTab === 'care' ? (
              <motion.div
                key="peel-care-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Left: 6 Interactive Pre & Post Rules */}
                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Preparing the skin and following aftercare instructions are important for a comfortable recovery and to reduce the risk of irritation or unwanted pigmentation:
                    </p>

                    <div className="space-y-2.5">
                      {CARE_INSTRUCTIONS.map(rule => {
                        const isChecked = checkedRules.includes(rule.id);
                        return (
                          <motion.button
                            key={rule.id}
                            type="button"
                            whileTap={{ scale: 0.99 }}
                            onClick={() => toggleRule(rule.id)}
                            className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                              isChecked
                                ? 'bg-sky-50/40 border-brandSky/60 shadow-xs'
                                : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300'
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
                              {rule.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs font-headline font-bold text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-brandSky" />
                        <span>Tap items to review your pre &amp; post-peel readiness</span>
                      </span>
                      <span className="text-brandBlue">
                        {checkedRules.length} / {CARE_INSTRUCTIONS.length} reviewed
                      </span>
                    </div>
                  </div>

                  {/* Right: Clean 16:9 Image + Darker Skin Tone PIH Caution */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100">
                        <img
                          src={`${IMG_BASE}/skincare-before-and-after.webp`}
                          alt="Gentle skincare, sunscreen and preparation before and after a chemical peel"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                        People with active skin infections, irritated skin or certain skin conditions may need to postpone treatment. A professional assessment is especially important for darker skin tones, which may be more prone to post-inflammatory pigmentation after unsuitable peels.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="peel-results-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                        <img
                          src={`${IMG_BASE}/result-expect.webp`}
                          alt="Fresher, smoother complexion outcomes achieved gradually with supervised chemical peels"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brandSky" />
                      <span>What Results Can You Expect?</span>
                    </span>

                    <p className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed">
                      Chemical peels aim to improve the appearance of skin texture, dullness and selected pigmentation. Some people notice a fresher appearance after a superficial peel, while more persistent concerns may require multiple sessions.
                    </p>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      Results depend on the peel formulation, treatment depth, skin type and underlying concern. Chemical peels cannot guarantee permanent removal of pigmentation or acne scars. Consistent skincare and sun protection help maintain improvements.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
              Discover laser facials, deep hydration and targeted scar resurfacing available across our Tamil Nadu and UAE centres.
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

      {/* ─── SECTION 5: FREQUENTLY ASKED QUESTIONS ─── */}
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
                About Chemical Peels
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering skin-type suitability, comfort, visible flaking, acne marks and sun protection during recovery.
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. L. V. SARU PADMA) ─── */}
      <TreatmentCtaBanner
        badgeText="CLINICAL EXFOLIATION & RADIANCE"
        titlePrefix="Ready to"
        highlightWord="Refresh Your Skin?"
        titleSuffix=""
        subtitle="Whether you are concerned about acne marks, uneven pigmentation or dull skin, the right chemical peel begins with understanding your skin. At Jerush Dentofacial & Cosmetic Laser Centre, a skin consultation can help identify a suitable treatment approach."
        primaryBtnText="Book Your Chemical Peel Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/saaru2.webp"
        doctorName="DR. L. V. SARU PADMA"
        doctorRole="Dental Surgeon & Aesthetic Specialist"
        doctorAlt="DR. L. V. SARU PADMA - Dental Surgeon & Aesthetic Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
