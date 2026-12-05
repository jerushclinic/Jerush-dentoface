import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Droplets, CheckCircle2, Sun, Heart, Layers, Clock
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/skin-glow-rejuvenation/hydrafacial';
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
  { value: '4 Core Stages', label: 'Cleanse, Exfoliate, Extract & Hydrate' },
  { value: 'Non-Invasive', label: 'Controlled Suction & Serum Delivery' },
  { value: 'Minimal Downtime', label: 'Resume Daily Routine Promptly' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'four-stages', label: '4-Stage Process' },
  { id: 'skin-concerns', label: 'Skin Concerns' },
  { id: 'suitability', label: 'Suitability' },
  { id: 'aftercare', label: 'Aftercare Routine' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 HydraFacial Stages from PDF Pages 1–2 (All 768x768 Square)
const HYDRA_STAGES = [
  {
    step: '01',
    shortLabel: 'Cleansing',
    tag: 'Stage 01 · Surface Purity',
    title: 'Cleansing',
    desc: 'The skin is gently cleansed to remove surface dirt, oil and everyday impurities.',
    detail: 'Prepares the skin comfortably by lifting daily pollution residue and sebum buildup before controlled exfoliation.',
    image: `${IMG_BASE}/cleansing.webp`,
    alt: 'Gentle clinical cleansing stage removing surface dirt and oil during HydraFacial'
  },
  {
    step: '02',
    shortLabel: 'Exfoliation',
    tag: 'Stage 02 · Texture Renewal',
    title: 'Exfoliation',
    desc: 'A controlled exfoliation step helps remove accumulated dead skin cells and improve the appearance of skin texture.',
    detail: 'Gently loosens surface dullness without harsh manual scrubbing, revealing smoother skin underneath.',
    image: `${IMG_BASE}/exfoliation.webp`,
    alt: 'Controlled HydraFacial exfoliation lifting accumulated dead skin cells gently'
  },
  {
    step: '03',
    shortLabel: 'Extraction',
    tag: 'Stage 03 · Controlled Suction',
    title: 'Gentle Extraction',
    desc: 'The device helps remove debris and excess oil from congested pores using a controlled suction technique.',
    detail: 'Clears blackheads and pore buildup comfortably using device-guided suction rather than aggressive manual squeezing.',
    image: `${IMG_BASE}/gentle-extraction.webp`,
    alt: 'Controlled suction gentle pore extraction clearing debris and excess oil'
  },
  {
    step: '04',
    shortLabel: 'Hydration',
    tag: 'Stage 04 · Serum Infusion',
    title: 'Hydration and Nourishment',
    desc: 'Selected hydrating serums are applied to support skin moisture and leave the skin feeling refreshed.',
    detail: 'Delivers targeted hydrating ingredients matched to your skin needs so the complexion feels softer and visibly nourished.',
    image: `${IMG_BASE}/hydration-and-nourishment.webp`,
    alt: 'Hydrating serum nourishment phase supporting skin moisture during HydraFacial'
  }
];

// 6 Skin Concerns from PDF Page 2
const SKIN_CONCERNS = [
  {
    title: 'Dull-Looking Skin',
    desc: 'Helps remove surface buildup and refresh the complexion.'
  },
  {
    title: 'Congested Pores',
    desc: 'Supports the removal of accumulated oil and debris.'
  },
  {
    title: 'Uneven Skin Texture',
    desc: 'Gentle exfoliation can help improve surface smoothness.'
  },
  {
    title: 'Dehydrated Skin',
    desc: 'Hydrating ingredients help support skin moisture.'
  },
  {
    title: 'Excess Surface Oil',
    desc: 'Cleansing and extraction may help manage oil-related congestion.'
  },
  {
    title: 'Lack of Radiance',
    desc: 'A combination of cleansing, exfoliation and hydration can leave the skin looking fresher.'
  }
];

// 3 Suitability Guidelines from PDF Page 2
const SUITABILITY_NOTES = [
  {
    title: 'Tailored Settings Across Skin Types',
    desc: 'HydraFacial can be considered for several skin types, with suction levels and hydrating serums selected according to individual skin needs and sensitivity.'
  },
  {
    title: 'Sensitive & Reactive Skin Screening',
    desc: 'People with sensitive skin, active irritation, certain inflammatory skin conditions or open wounds may need to postpone treatment or consider another approach. Active acne, rosacea or past skin reactions should be discussed during consultation.'
  },
  {
    title: 'Clear Clinical Scope',
    desc: 'HydraFacial is primarily a cleansing and hydration treatment. It should not be presented as a replacement for medical treatment of persistent acne, melasma, deep pigmentation or significant acne scars.'
  }
];

// 5 Visual Aftercare Habits from PDF Page 3 (All 768x768 Square)
const AFTERCARE_CARDS = [
  {
    id: 'gentle-cleanser',
    step: '01',
    title: 'Gentle Cleanser & Moisturiser',
    desc: 'Use a gentle cleanser and suitable moisturiser.',
    image: `${IMG_BASE}/use-gentle-cleanser.webp`,
    alt: 'Using a gentle cleanser and moisturiser after a HydraFacial session'
  },
  {
    id: 'daily-spf',
    step: '02',
    title: 'Daily Broad-Spectrum SPF',
    desc: 'Apply broad-spectrum sunscreen daily.',
    image: `${IMG_BASE}/apply-broad-spectrum-sunscreen.webp`,
    alt: 'Applying daily broad-spectrum sunscreen to protect freshly cleansed skin'
  },
  {
    id: 'avoid-harsh',
    step: '03',
    title: 'Avoid Harsh Exfoliation',
    desc: 'Avoid harsh exfoliation immediately after treatment.',
    image: `${IMG_BASE}/avoid-harsh.webp`,
    alt: 'Avoiding harsh physical scrubs and strong exfoliants right after HydraFacial'
  },
  {
    id: 'follow-plan',
    step: '04',
    title: 'Follow Clinical Aftercare',
    desc: 'Follow the aftercare instructions provided by your skin professional.',
    image: `${IMG_BASE}/follow-instruction.webp`,
    alt: 'Following personalised post-HydraFacial guidance provided by your skin clinician'
  },
  {
    id: 'consistent-routine',
    step: '05',
    title: 'Skin-Type Matched Routine',
    desc: 'Maintain a skincare routine suited to your skin type.',
    image: `${IMG_BASE}/maintain-skincare.webp`,
    alt: 'Maintaining a steady skincare routine suited to your skin type for lasting glow'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. What is a HydraFacial treatment?',
    a: 'HydraFacial is a non-invasive facial treatment that combines cleansing, exfoliation, gentle extraction and hydration using a specialised device.'
  },
  {
    q: '2. Is HydraFacial suitable for all skin types?',
    a: 'It may be suitable for many skin types, but treatment settings and products need to be selected according to individual skin conditions and sensitivity.'
  },
  {
    q: '3. How long does a HydraFacial session take?',
    a: 'The duration depends on the treatment protocol and any additional steps included. Your clinic can confirm the expected session time during consultation.'
  },
  {
    q: '4. Will I see a difference after one session?',
    a: 'Many people notice a fresher and more hydrated appearance after one session. The extent and duration of improvement vary.'
  },
  {
    q: '5. Does HydraFacial help with blackheads?',
    a: 'Its extraction step may help remove surface debris and some congestion from pores. Persistent or severe blackheads may need additional treatment.'
  },
  {
    q: '6. Is there any downtime after HydraFacial?',
    a: 'Most people can return to their regular activities shortly afterwards. Temporary redness or sensitivity may occur in some cases.'
  },
  {
    q: '7. How often should I get a HydraFacial?',
    a: 'The frequency depends on your skin condition, treatment goals and professional recommendation. A suitable schedule can be discussed during your consultation.'
  }
];

const RELATED_REJUVENATION = [
  {
    title: 'Carbon Peel Laser',
    desc: 'Carbon-lotion and laser facial addressing excess oil, visible pores and surface dullness.',
    link: '/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser',
    image: `${REJUV_BASE}/carbon-peel-laser/carbon-peel-laser.webp`,
    alt: 'Carbon Peel Laser facial treatment at Jerush Centre',
    badge: 'Oil & Pore Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Chemical Peel',
    desc: 'Medical acid exfoliation tailored for uneven tone, dullness and superficial post-acne marks.',
    link: '/skin-care/skin-glow-and-rejuvenation/chemical-peel',
    image: `${REJUV_BASE}/chemical-peel/chemical-peel.webp`,
    alt: 'Clinical chemical peel exfoliation treatment',
    badge: 'Tone Renewal',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'CO2 Fractional Laser',
    desc: 'Targeted resurfacing activating collagen remodelling for deeper acne scars and rough texture.',
    link: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
    image: `${REJUV_BASE}/co2-fractional-laser-therapy/co2-fractional-laser.webp`,
    alt: 'CO2 fractional laser therapy for deeper texture renewal',
    badge: 'Scar Resurfacing',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Uneven Skin Tone Care',
    desc: 'Dermatological brightening and pigment-control plans for patchy, sun-stressed skin.',
    link: '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone/uneven-skin-tone.webp',
    alt: 'Uneven skin tone treatment balancing patchy complexion',
    badge: 'Complexion Clarity',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function HydraFacialPage() {
  const navigate = useNavigate();
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [checkedCare, setCheckedCare] = useState(['gentle-cleanser', 'daily-spf']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'HydraFacial Treatment in Nagercoil & Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for HydraFacial treatment in Nagercoil or Kanyakumari? Explore professional facial cleansing, pore extraction and hydration care at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'HydraFacial Treatment, HydraFacial Facial, Deep Cleansing Facial, Hydrating Facial Treatment, Facial Rejuvenation, Pore Cleansing Treatment, HydraFacial in Nagercoil, HydraFacial Treatment in Kanyakumari, Facial Treatment in Thuckalay, Marthandam, Tirunelveli, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-hydrafacial';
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
      const existingScript = document.getElementById('faq-schema-hydrafacial');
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

  const toggleCareCard = id => {
    setCheckedCare(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentStage = HYDRA_STAGES[activeStageIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="HydraFacial Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Skin Glow & Rejuvenation',
            path: '/treatments?category=cosmetic&sub=Skin%20Glow%20%26%20Rejuvenation'
          },
          { label: 'HydraFacial', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/40 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.10) 0%, transparent 70%)' }}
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
                  Deeply Cleanse Your Skin.{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Refresh Your Natural Glow.
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Daily exposure to dust, pollution, excess oil and environmental stress can leave the skin looking dull, congested and tired. Even with a regular skincare routine, the skin may need additional care to remove surface impurities and maintain a fresh appearance.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    <strong className="text-slate-900 font-semibold">HydraFacial</strong> is a non-invasive facial treatment that combines cleansing, exfoliation, gentle extraction and hydration. It uses a specialised device to cleanse the skin, remove accumulated impurities and deliver selected hydrating skincare ingredients.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , patients exploring HydraFacial treatment in Nagercoil, Kanyakumari, Thuckalay and nearby areas can receive a skin evaluation to determine the most suitable treatment approach.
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
                  <span>Book Your HydraFacial Session</span>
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
                  <span>Controlled Suction &amp; Hydrating Serums</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Customised to Skin Sensitivity</span>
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
                    src={`${IMG_BASE}/hydrafacial.webp`}
                    alt="HydraFacial cleansing, pore extraction and hydrating serum care at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="HydraFacial Treatment"
        title="Book Your HydraFacial"
        highlightWord="Session"
        subtitle="Refresh congested, dehydrated or dull skin with tailored four-stage care across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Droplets,
            title: '4-Step Hydrating System',
            desc: 'Combines gentle cleansing, exfoliation, controlled pore suction and serum infusion.'
          },
          {
            icon: Layers,
            title: 'Skin-Type Calibration',
            desc: 'Adjusts device intensity and ingredients to individual sensitivity and goals.'
          },
          {
            icon: Clock,
            title: 'Fresh, Immediate Comfort',
            desc: 'Allows most patients to resume daily activities shortly after their session.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Clinical skin evaluations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: WHAT HAPPENS DURING A HYDRAFACIAL? (Interactive 4-Stage Sequence) ─── */}
      <section
        id="four-stages"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Device-Guided Sequence
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              What Happens During a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                HydraFacial?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Unlike a traditional facial that mainly focuses on cleansing and massage, HydraFacial uses a specialised device with a controlled suction and serum-delivery system across four sequential stages.
            </p>
          </div>

          {/* Horizontal 4-Stage Sliding Selector (Zero Vertical Gaps) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-7">
            {HYDRA_STAGES.map((stage, idx) => {
              const isActive = activeStageIdx === idx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`relative p-3.5 sm:p-4 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="hydra-stage-pill"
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
                {/* Clean Square Image */}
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

                {/* Details + Navigation */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Droplets className="w-3.5 h-3.5 text-brandSky" />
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

                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs font-headline font-bold text-slate-500 mb-1.5">
                        <span>HydraFacial Cycle</span>
                        <span className="text-brandBlue">{Math.round(((activeStageIdx + 1) / HYDRA_STAGES.length) * 100)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${((activeStageIdx + 1) / HYDRA_STAGES.length) * 100}%` }}
                          transition={{ duration: 0.4, ease: EASE_SMOOTH }}
                          className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveStageIdx(prev => (prev === 0 ? HYDRA_STAGES.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeStageIdx + 1} / {HYDRA_STAGES.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveStageIdx(prev => (prev === HYDRA_STAGES.length - 1 ? 0 : prev + 1))}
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

      {/* ─── SECTION 2: SKIN CONCERNS THAT MAY BENEFIT FROM HYDRAFACIAL ─── */}
      <section
        id="skin-concerns"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Feature Image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/skin-concerns.webp`}
                    alt="Addressing dull skin, congested pores, uneven texture and dehydration with HydraFacial"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 6 Concerns Staggered Grid */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Complexion Refreshing Focus
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Skin Concerns That May{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Benefit from HydraFacial
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  HydraFacial can be considered for people looking for a refreshing facial treatment and improved skin appearance:
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {SKIN_CONCERNS.map((concern, idx) => (
                  <motion.div
                    key={idx}
                    variants={FADE_UP_ITEM}
                    whileHover={{ y: -3 }}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-brandSky/60 hover:shadow-md transition-all flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-brandSky shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-headline font-bold text-sm sm:text-base text-slate-900">
                        {concern.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {concern.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: IS HYDRAFACIAL SUITABLE FOR YOUR SKIN? ─── */}
      <section
        id="suitability"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: 3 Clinical Suitability Pillars */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Candid Skin Evaluation
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Is HydraFacial Suitable{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    for Your Skin?
                  </span>
                </h2>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-4"
              >
                {SUITABILITY_NOTES.map((note, idx) => (
                  <motion.div
                    key={idx}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-9 h-9 rounded-xl bg-sky-50 border border-brandSky/25 flex items-center justify-center shrink-0">
                      {idx === 2 ? (
                        <Info className="w-4 h-4 text-brandBlue" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-brandBlue" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900">
                        {note.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {note.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Clean Square Consultation Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/is-hydrafacial-suitable-for-your-skin.webp`}
                    alt="Clinician assessing skin sensitivity, rosacea or active acne before HydraFacial"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: WHAT CAN YOU EXPECT AFTER TREATMENT? (5 Interactive Visual Aftercare Cards) ─── */}
      <section
        id="aftercare"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Sustaining Your Fresh Glow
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
                Many people notice that their skin feels cleaner, softer and more hydrated immediately after a session. Mild temporary redness or sensitivity can occur depending on skin and settings. Tap each care habit to build your post-HydraFacial routine:
              </p>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-white border border-brandSky/30 shadow-xs text-xs font-headline font-bold text-brandBlue w-fit flex items-center gap-2">
              <Heart className="w-3.5 h-3.5 text-brandSky" />
              <span>Routine: {checkedCare.length} / {AFTERCARE_CARDS.length} Selected</span>
            </div>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
          >
            {AFTERCARE_CARDS.map(card => {
              const isSelected = checkedCare.includes(card.id);
              return (
                <motion.div
                  key={card.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -5 }}
                  onClick={() => toggleCareCard(card.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleCareCard(card.id);
                    }
                  }}
                  className={`flex flex-col rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer group ${
                    isSelected
                      ? 'bg-white border-brandSky shadow-lg ring-1 ring-brandSky/25'
                      : 'bg-white/90 border-slate-200/90 hover:border-brandSky/50 hover:shadow-md'
                  }`}
                >
                  {/* Clean Unobstructed Square Image */}
                  <div className="p-2.5 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square border border-slate-100">
                      <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  {/* Text & Check Indicator Below Image */}
                  <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-headline font-black uppercase tracking-wider text-brandBlue">
                          Care {card.step}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white'
                              : 'border-2 border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </div>
                      </div>
                      <h3 className="font-headline font-bold text-sm sm:text-base text-slate-900">
                        {card.title}
                      </h3>
                      <p className="text-slate-600 text-xs leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <p className="mt-6 text-xs sm:text-sm text-slate-600 flex items-center gap-2">
            <Sun className="w-4 h-4 text-brandSky shrink-0" />
            <span>
              Results are not identical for everyone. Skin condition, lifestyle, home skincare and environmental exposure can influence how long the refreshed appearance lasts.
            </span>
          </p>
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
              Discover clinical peels, carbon laser refreshing and scar resurfacing across our Tamil Nadu and UAE centres.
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
                About HydraFacial
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering skin types, session timing, blackheads, downtime and recommended maintenance frequency.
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. T. AMEEGA JOLLY) ─── */}
      <TreatmentCtaBanner
        badgeText="DEEP CLEANSING & HYDRATION"
        titlePrefix="Ready to Give Your Skin a"
        highlightWord="Fresh Start?"
        titleSuffix=""
        subtitle="If your skin looks dull, feels congested or needs a hydration boost, HydraFacial may be a suitable addition to your skincare routine. At Jerush Dentofacial & Cosmetic Laser Centre, a skin consultation can help determine the right approach for your complexion."
        primaryBtnText="Book Your HydraFacial Session"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/ameega2.webp"
        doctorName="DR. T. AMEEGA JOLLY"
        doctorRole="Cosmetologist"
        doctorAlt="DR. T. AMEEGA JOLLY - Cosmetologist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
