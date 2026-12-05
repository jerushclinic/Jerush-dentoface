import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, AlertTriangle, Waves, Layers, ScanFace
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/anti-ageing-aesthetics/hifu-skin-tightening';
const ANTI_AGEING_BASE = '/images/medical-services/skin-care/anti-ageing-aesthetics';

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
  { value: 'Non-Surgical', label: 'No Incisions or Surface Peeling' },
  { value: '4 Contour Zones', label: 'Jawline, Cheeks, Neck & Brow' },
  { value: '2–3 Months', label: 'Gradual Collagen Remodelling' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'how-it-works', label: 'How HIFU Works' },
  { id: 'treatment-areas', label: 'Treatment Areas' },
  { id: 'session-flow', label: 'During a Session' },
  { id: 'results-timeline', label: 'Results Timeline' },
  { id: 'suitability-safety', label: 'Suitability & Safety' },
  { id: 'faqs', label: 'FAQs' }
];

// 3 HIFU Ultrasound Mechanics from PDF Page 1
const ULTRASOUND_LAYERS = [
  {
    code: '01',
    title: 'Surface Layer Left Intact',
    desc: 'HIFU delivers focused ultrasound waves beneath the skin without intentionally removing or resurfacing the outer skin layer.'
  },
  {
    code: '02',
    title: 'Controlled Deep Thermal Points',
    desc: 'Focused energy creates calibrated thermal points at specific tissue depths tailored to device settings and skin condition.'
  },
  {
    code: '03',
    title: 'Natural Collagen Remodelling',
    desc: 'Controlled heating triggers a natural healing response that encourages gradual collagen remodelling and firmer support over time.'
  }
];

// 4 Facial & Neck Areas from PDF Pages 1–2 (All 768x768 Square)
const HIFU_AREAS = [
  {
    id: 'jawline',
    group: 'lower',
    tag: 'Lower Face',
    title: 'Jawline',
    desc: 'May help improve the appearance of mild looseness along the lower face.',
    note: 'Supports subtle definition along early jowl and mandibular transitions.',
    image: `${IMG_BASE}/jawline.webp`,
    alt: 'HIFU ultrasound skin tightening targeting mild looseness along the jawline'
  },
  {
    id: 'cheeks',
    group: 'upper',
    tag: 'Mid-Face Firmness',
    title: 'Cheeks',
    desc: 'Targets selected areas where skin firmness has gradually reduced.',
    note: 'Encourages progressive collagen support without adding filler volume.',
    image: `${IMG_BASE}/cheeks.webp`,
    alt: 'Focused ultrasound skin firming care for cheek contours with mild laxity'
  },
  {
    id: 'neck',
    group: 'lower',
    tag: 'Neck Support',
    title: 'Neck',
    desc: 'May be considered for selected concerns involving mild neck skin laxity.',
    note: 'Calibrated to delicate neck tissue depths after individual laxity assessment.',
    image: `${IMG_BASE}/neck.webp`,
    alt: 'Non-surgical HIFU treatment addressing mild neck skin laxity'
  },
  {
    id: 'brow-area',
    group: 'upper',
    tag: 'Upper Face Lift',
    title: 'Brow Area',
    desc: 'Certain HIFU devices may be used for selected brow-lifting applications.',
    note: 'Evaluated according to approved device applicators and upper-face anatomy.',
    image: `${IMG_BASE}/brow-area.webp`,
    alt: 'Targeted HIFU brow-area ultrasound application for subtle upper-face firmness'
  }
];

// 3 Session Steps from PDF Page 2
const SESSION_STEPS = [
  {
    step: '01',
    title: 'Laxity Consultation & Mapping',
    desc: 'The treatment begins with a consultation to examine skin laxity, understand treatment goals and verify suitability before selecting ultrasound depths.'
  },
  {
    step: '02',
    title: 'Cleansing & Ultrasound Contact Gel',
    desc: 'The target area is cleansed thoroughly and conductive ultrasound gel is applied so the handpiece maintains accurate contact with the skin.'
  },
  {
    step: '03',
    title: 'Focused Energy Delivery & After-Feel',
    desc: 'The practitioner moves the HIFU handpiece across planned depths, creating brief warmth or tingling. Temporary redness, tenderness, mild swelling or touch sensitivity may occur afterwards.'
  }
];

// 3 Collagen Progression Phases from PDF Page 2
const COLLAGEN_PHASES = [
  {
    id: 'initial',
    label: 'Initial Phase',
    timing: 'Early Weeks',
    headline: 'Subtle Early Tissue Response',
    desc: 'HIFU does not usually produce its full effect immediately. Some individuals notice an early subtle shift, while deeper collagen activity begins quietly beneath the surface.',
    progress: 30
  },
  {
    id: 'two-three-months',
    label: '2–3 Months',
    timing: 'Primary Evaluation Window',
    headline: 'Gradual Visible Firming',
    desc: 'Visible improvements in skin firmness and contour definition commonly become more noticeable over approximately two to three months as collagen remodelling progresses.',
    progress: 75
  },
  {
    id: 'subsequent',
    label: 'Beyond 3 Months',
    timing: 'Continued Remodelling',
    headline: 'Maturing Support & Maintenance Planning',
    desc: 'Further subtle changes may continue over subsequent months depending on age, skin condition, device and settings. Maintenance may be discussed based on your individual outcome.',
    progress: 100
  }
];

// 4 Safety & Suitability Criteria from PDF Page 3
const SAFETY_CRITERIA = [
  {
    title: 'Skin Integrity Check',
    desc: 'People with active skin infections or open wounds in the planned area are not suitable until skin has fully healed.'
  },
  {
    title: 'Implants & Electronic Devices',
    desc: 'Certain implanted electronic devices or metal implants in the treatment area may contraindicate HIFU depending on device instructions.'
  },
  {
    title: 'Pregnancy & Prior Procedures',
    desc: 'Pregnancy, underlying medical conditions and any previous facial procedures should always be discussed during consultation.'
  },
  {
    title: 'Expected & Less Common Risks',
    desc: 'Possible side effects include redness, swelling, tenderness, bruising and temporary numbness. Less commonly, nerve irritation, burns or unwanted changes in facial fat can occur.'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. What does HIFU stand for?',
    a: 'HIFU stands for High-Intensity Focused Ultrasound. It uses focused ultrasound energy to target selected tissue layers beneath the skin.'
  },
  {
    q: '2. Is HIFU a surgical procedure?',
    a: 'No. HIFU is a non-surgical treatment that does not require surgical incisions.'
  },
  {
    q: '3. How long does a HIFU treatment last?',
    a: 'The session duration depends on the treatment area, device and number of ultrasound lines delivered.'
  },
  {
    q: '4. Is HIFU painful?',
    a: 'Some people experience warmth, tingling or brief discomfort during treatment. Sensitivity varies between individuals and treatment areas.'
  },
  {
    q: '5. How long do HIFU results last?',
    a: 'Results vary according to individual ageing, skin condition and treatment response. Maintenance may be discussed depending on the outcome.'
  },
  {
    q: '6. Can HIFU remove loose skin completely?',
    a: 'HIFU may improve mild to moderate skin laxity, but it cannot guarantee complete skin tightening or replace surgical procedures.'
  },
  {
    q: '7. Can HIFU be combined with Botox or dermal fillers?',
    a: 'Certain treatments may be combined, but the timing and suitability depend on the procedures, treatment areas and individual needs. A qualified professional should plan the sequence.'
  }
];

const RELATED_AESTHETICS = [
  {
    title: 'Botox Treatment',
    desc: 'Relaxes targeted facial muscles to soften forehead lines, frown lines and crow’s feet.',
    link: '/skin-care/anti-ageing-and-aesthetics/botox-treatment',
    image: `${ANTI_AGEING_BASE}/botox/botox.webp`,
    alt: 'Professional Botox treatment consultation for dynamic wrinkles',
    badge: 'Expression Lines',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Dermal Fillers',
    desc: 'Hyaluronic acid injectables restoring contour balance across cheeks, lips and jawline.',
    link: '/skin-care/anti-ageing-and-aesthetics/dermal-fillers',
    image: `${ANTI_AGEING_BASE}/dermal-fillers/dermal-filters.webp`,
    alt: 'Dermal filler volume restoration consultation at Jerush Centre',
    badge: 'Volume Support',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Wrinkle Correction',
    desc: 'Tailored anti-ageing guidance addressing dynamic lines, static wrinkles and deeper folds.',
    link: '/skin-care/anti-ageing-and-aesthetics/wrinkle-correction',
    image: `${ANTI_AGEING_BASE}/wrinkle-correction/wrinkle-correction.webp`,
    alt: 'Comprehensive wrinkle correction and anti-ageing consultation',
    badge: 'Full Pathway',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Freckles Removal',
    desc: 'Targeted dermatological pigment clarity supporting brighter, more even-toned facial skin.',
    link: '/skin-care/acne-and-pigmentation/freckles-removal',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/freckles-removal/clearer-looking-skin.webp',
    alt: 'Freckles removal consultation for even facial skin tone',
    badge: 'Even Complexion',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function HifuSkinTighteningPage() {
  const navigate = useNavigate();
  const [zoneFilter, setZoneFilter] = useState('all');
  const [activePhaseIdx, setActivePhaseIdx] = useState(1);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'HIFU Skin Tightening Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore HIFU skin tightening at Jerush for mild facial laxity, jawline definition and non-surgical skin rejuvenation. Enquire about treatment suitability.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'HIFU skin tightening, High-intensity focused ultrasound, non-surgical face lift, HIFU facial treatment, jawline tightening, skin firming treatment, HIFU treatment in Nagercoil, skin tightening in Kanyakumari, HIFU facial in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-hifu-skin-tightening';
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
      const existingScript = document.getElementById('faq-schema-hifu-skin-tightening');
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

  const visibleAreas =
    zoneFilter === 'all'
      ? HIFU_AREAS
      : HIFU_AREAS.filter(area => area.group === zoneFilter);

  const activePhase = COLLAGEN_PHASES[activePhaseIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="HIFU Skin Tightening"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Anti-Ageing & Aesthetics',
            path: '/treatments?category=cosmetic&sub=Anti-Ageing%20%26%20Aesthetics'
          },
          { label: 'HIFU Skin Tightening', active: true }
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
                  HIFU{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Skin Tightening
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  HIFU (High-Intensity Focused Ultrasound) is a non-surgical skin tightening treatment that uses focused ultrasound energy to target selected deeper tissue layers beneath the skin. The controlled energy creates thermal points at specific depths, stimulating the body’s natural collagen response.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    As collagen production and remodelling take place, the treated areas may gradually appear firmer and more defined. HIFU is commonly considered by people concerned about mild skin laxity, a less defined jawline and early signs of facial ageing.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , HIFU skin tightening may be explored as an option for individuals seeking non-surgical facial rejuvenation.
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
                  <span>Book an Aesthetic Consultation</span>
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
                  <span>Focused Ultrasound Collagen Remodelling</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Non-Surgical Mild-to-Moderate Laxity Care</span>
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
                    src={`${IMG_BASE}/hifu.webp`}
                    alt="HIFU ultrasound skin tightening treatment at Jerush Dentofacial & Cosmetic Laser Centre"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP AESTHETIC CONSULTATION FORM ─── */}
      <TreatmentAppointmentForm
        treatmentName="HIFU Skin Tightening"
        title="Book an Aesthetic"
        highlightWord="Consultation"
        subtitle="Explore non-surgical ultrasound lifting for mild facial laxity, jawline definition and neck firmness across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Waves,
            title: 'Calibrated Tissue Depths',
            desc: 'Focuses ultrasound energy beneath the outer layer without surface resurfacing.'
          },
          {
            icon: ScanFace,
            title: 'Individual Laxity Review',
            desc: 'Confirms whether mild-to-moderate laxity suits HIFU or combination planning.'
          },
          {
            icon: Clock,
            title: '2–3 Month Collagen Build',
            desc: 'Supports progressive firming as natural collagen remodelling unfolds.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Non-surgical rejuvenation guidance in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: HOW DOES HIFU SKIN TIGHTENING WORK? ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Ultrasound Mechanism Visual */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/how-does-works.webp`}
                    alt="Focused ultrasound thermal points beneath skin stimulating natural collagen remodelling"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 3-Layer Ultrasound Science */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Deep Ultrasound Precision
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  How Does{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    HIFU Skin Tightening Work?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  The treatment depth and energy settings depend on the device, treatment area and individual skin condition.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-3.5"
              >
                {ULTRASOUND_LAYERS.map(layer => (
                  <motion.div
                    key={layer.code}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {layer.code}
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900">
                        {layer.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {layer.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <div className="p-4 rounded-2xl bg-sky-50/80 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Layers className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 font-semibold">Firmness, Not Volume:</strong> Unlike injectable fillers, HIFU does not add volume. Its purpose is to support the appearance of firmer skin and improve selected areas of mild laxity.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: AREAS THAT CAN BE TREATED (Animated layoutId Filter + 4 Square Cards) ─── */}
      <section
        id="treatment-areas"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Facial &amp; Neck Lifting Focus
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Areas That{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Can Be Treated
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                HIFU may be considered for selected facial and neck areas where mild skin laxity is noticeable.
              </p>
            </div>

            {/* Interactive Zone Filter with layoutId */}
            <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs w-fit">
              {[
                { key: 'all', label: 'All 4 Zones' },
                { key: 'lower', label: 'Jawline & Neck' },
                { key: 'upper', label: 'Cheeks & Brow' }
              ].map(tab => {
                const isSelected = zoneFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setZoneFilter(tab.key)}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="hifu-zone-filter"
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

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {visibleAreas.map(area => (
                <motion.div
                  layout
                  key={area.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                  className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="p-3 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                      <img
                        src={area.image}
                        alt={area.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 bg-sky-50 text-brandBlue border border-brandBlue/20">
                        {area.tag}
                      </span>
                      <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                        {area.title}
                      </h3>
                      <p className="text-slate-700 text-sm leading-relaxed mt-1.5">
                        {area.desc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{area.note}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT HAPPENS DURING A HIFU SESSION? ─── */}
      <section
        id="session-flow"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: 3 Clinical Session Steps */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-6 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Outpatient Experience
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  What Happens During a{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    HIFU Session?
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
                {SESSION_STEPS.map(item => (
                  <motion.div
                    key={item.step}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F172A] to-brandBlue text-brandSky font-headline font-black text-sm flex items-center justify-center shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Clean 3:2 Session Visual */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-blue-50/70 via-white to-sky-50/50 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/hifu-session.webp`}
                    alt="Practitioner delivering focused ultrasound energy with HIFU handpiece and contact gel"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/75 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Sparkles className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  Some people experience temporary tingling or tenderness when touching the treated area after treatment; this typically settles progressively.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: WHEN WILL YOU NOTICE THE RESULTS? (Interactive Collagen Curve) ─── */}
      <section
        id="results-timeline"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Results Image */}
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
                    src={`${IMG_BASE}/notice-the-results.webp`}
                    alt="Gradual collagen remodelling and firmer facial contours developing over 2 to 3 months"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: Interactive Collagen Progression Selector */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Gradual Collagen Remodelling
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  When Will You{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Notice the Results?
                  </span>
                </h2>
              </div>

              {/* Phase Tabs */}
              <div className="grid grid-cols-3 gap-2.5">
                {COLLAGEN_PHASES.map((phase, idx) => {
                  const isActive = activePhaseIdx === idx;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => setActivePhaseIdx(idx)}
                      className={`relative p-3.5 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                        isActive
                          ? 'text-white border-brandBlue shadow-md'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-brandSky/60'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="hifu-phase-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#1B3A75] to-brandBlue z-0"
                        />
                      )}
                      <span
                        className={`relative z-10 text-[10px] font-headline font-bold uppercase tracking-wider block ${
                          isActive ? 'text-brandSky' : 'text-brandBlue'
                        }`}
                      >
                        {phase.timing}
                      </span>
                      <span className={`relative z-10 font-headline font-bold text-xs sm:text-sm ${isActive ? 'text-white' : 'text-slate-900'}`}>
                        {phase.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Phase Detail Card */}
              <div className="rounded-3xl bg-white border border-slate-200/90 shadow-md p-6 sm:p-7 space-y-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePhase.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                    className="space-y-2.5"
                  >
                    <h3 className="font-headline font-bold text-xl text-slate-900">
                      {activePhase.headline}
                    </h3>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      {activePhase.desc}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div>
                  <div className="flex items-center justify-between text-xs font-headline font-bold text-slate-500 mb-1.5">
                    <span>Collagen Remodelling Arc</span>
                    <span className="text-brandBlue">{activePhase.label}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${activePhase.progress}%` }}
                      transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                      className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0F172A] text-white border border-slate-800 flex items-start gap-3 text-xs sm:text-sm">
                <Info className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                <span className="text-slate-200 leading-relaxed">
                  HIFU is generally more appropriate for mild to moderate skin laxity. It cannot replace surgical lifting for significant skin sagging, and results are not guaranteed.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: IS HIFU SUITABLE FOR EVERYONE? (Clinical Screening) ─── */}
      <section
        id="suitability-safety"
        className="w-full py-16 lg:py-20 bg-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-50/80 border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Screening Cards */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-7 space-y-6"
              >
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                    Safety &amp; Contraindications
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Is HIFU Suitable{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      for Everyone?
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                    HIFU may be suitable for individuals looking for non-surgical skin tightening without surgical recovery. However, proper device selection, treatment depth and professional technique are essential.
                  </p>
                </div>

                <motion.div
                  variants={STAGGER_CONTAINER}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {SAFETY_CRITERIA.map((item, idx) => (
                    <motion.div
                      key={idx}
                      variants={FADE_UP_ITEM}
                      whileHover={{ y: -3 }}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-brandSky/50 shadow-xs space-y-2 transition-all"
                    >
                      <div className="flex items-center gap-2 text-brandBlue font-headline font-bold text-sm">
                        {idx === 3 ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                        )}
                        <span>{item.title}</span>
                      </div>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                        {item.desc}
                      </p>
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
                <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-xl group">
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                    <img
                      src={`${IMG_BASE}/hifu-suitable-for-everyone.webp`}
                      alt="Clinician conducting medical and device suitability assessment before HIFU tightening"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED ANTI-AGEING TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-slate-50/70 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Anti-Ageing Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Aesthetic Treatments
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Learn how HIFU can be evaluated alongside injectables and targeted skin rejuvenation across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {RELATED_AESTHETICS.map((item, idx) => (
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

      {/* ─── SECTION 6: FREQUENTLY ASKED QUESTIONS ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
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
                About HIFU Skin Tightening
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Honest answers on focused ultrasound comfort, session length, realistic laxity limits and combining HIFU with injectables.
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
        badgeText="NON-SURGICAL ULTRASOUND LIFT"
        titlePrefix="Looking for Firmer, More Defined"
        highlightWord="Facial Contours?"
        titleSuffix=""
        subtitle="If you are noticing mild skin sagging, a less defined jawline or changes in facial firmness, explore whether HIFU skin tightening is suitable for you. Speak with the team at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book an Aesthetic Consultation"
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
