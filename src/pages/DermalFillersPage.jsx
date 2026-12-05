import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, AlertTriangle, Droplets, Layers, HeartHandshake
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/anti-ageing-aesthetics/dermal-fillers';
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
  { value: '4 Sculpt Zones', label: 'Cheeks, Lips, Folds & Jawline' },
  { value: 'Hyaluronic Acid', label: 'Moisture-Binding Tissue Support' },
  { value: 'Months to 1+ Yr', label: 'Temporary Tailored Longevity' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'how-it-works', label: 'How Fillers Work' },
  { id: 'facial-areas', label: 'Facial Areas' },
  { id: 'during-treatment', label: 'Treatment Process' },
  { id: 'results-longevity', label: 'Results & Duration' },
  { id: 'suitability-safety', label: 'Suitability & Safety' },
  { id: 'faqs', label: 'FAQs' }
];

// Interactive Contrast: Fillers vs Botox (from PDF Page 1 & FAQ #1)
const CONTRAST_MODES = {
  fillers: {
    badge: 'Structural Volume & Hydration',
    title: 'How Dermal Fillers Work',
    points: [
      'Placed beneath the skin or into specific facial tissue layers depending on product and area.',
      'Hyaluronic acid formulations attract and retain moisture while providing natural structural support.',
      'Different filler consistencies and rheological properties are selected to match each anatomical zone.'
    ]
  },
  botox: {
    badge: 'Expression Muscle Relaxation',
    title: 'How Botox Differs',
    points: [
      'Temporarily relaxes targeted facial muscles responsible for frowning, squinting or raising eyebrows.',
      'Does not add physical volume or structural projection to cheeks, lips or facial contours.',
      'Often evaluated alongside fillers when patients have both expression lines and volume changes.'
    ]
  }
};

// 4 Facial Areas from PDF Pages 1–2 (All 768x768 Square)
const FACIAL_AREAS = [
  {
    id: 'cheeks',
    tag: 'Mid-Face Support',
    title: 'Cheeks',
    desc: 'May restore selected areas of lost volume and enhance cheek definition.',
    note: 'Planned conservatively to support balanced mid-face contours without excessive projection.',
    image: `${IMG_BASE}/cheeks.webp`,
    alt: 'Hyaluronic acid dermal filler assessment for cheek definition and mid-face volume restoration'
  },
  {
    id: 'lips',
    tag: 'Perioral Harmony',
    title: 'Lips',
    desc: 'Used to enhance lip volume, shape and definition.',
    note: 'Soft, pliable filler consistencies help preserve natural lip movement and hydration.',
    image: `${IMG_BASE}/lips.webp`,
    alt: 'Natural-looking lip volume, shape and contour definition with dermal fillers'
  },
  {
    id: 'smile-lines',
    tag: 'Nasolabial Folds',
    title: 'Smile Lines',
    desc: 'May soften the appearance of selected folds around the nose and mouth.',
    note: 'Evaluated in harmony with surrounding cheek support so expressions remain natural.',
    image: `${IMG_BASE}/smile-lines.webp`,
    alt: 'Softening selected smile lines and folds around the nose and mouth using dermal fillers'
  },
  {
    id: 'chin-jawline',
    tag: 'Profile Contouring',
    title: 'Chin and Jawline',
    desc: 'May improve selected facial contours and profile proportions.',
    note: 'Structured hyaluronic acid formulations help refine lower-face balance and symmetry.',
    image: `${IMG_BASE}/chin-jawline.webp`,
    alt: 'Dermal filler contouring for chin balance and defined jawline profile proportions'
  }
];

// 3 Treatment Process Stages from PDF Page 2
const TREATMENT_STAGES = [
  {
    step: '01',
    shortLabel: 'Planning',
    title: 'Consultation & Anatomical Planning',
    desc: 'The procedure begins with a consultation to understand your expectations, facial structure and medical history. The treatment areas are examined, and the appropriate filler type, quantity and placement are planned.'
  },
  {
    step: '02',
    shortLabel: 'Placement',
    title: 'Cleansing, Comfort & Careful Placement',
    desc: 'The skin is cleansed before the filler is carefully injected using a fine needle or cannula, depending on the area and technique. Some products contain a local anaesthetic, and additional comfort measures may be used when appropriate.'
  },
  {
    step: '03',
    shortLabel: 'Settling',
    title: 'Post-Treatment Settling & Recovery',
    desc: 'Mild swelling, tenderness, redness and bruising can occur after treatment. These effects generally improve over time, although recovery varies depending on the product and injection area.'
  }
];

// 3 Longevity Milestones from PDF Pages 2–3
const LONGEVITY_MILESTONES = [
  {
    stage: 'Immediately',
    title: 'Visible Contour Change',
    desc: 'Some improvement in facial volume or contour may be visible immediately after treatment, though initial swelling can temporarily affect appearance.'
  },
  {
    stage: 'Post-Settling',
    title: 'Refined Final Evaluation',
    desc: 'The final result is best evaluated once mild swelling resolves and the treated area has settled comfortably into surrounding tissue.'
  },
  {
    stage: 'Months to 1+ Year',
    title: 'Temporary, Adjustable Duration',
    desc: 'Duration depends on filler formulation, location, quantity and metabolism. Dermal fillers are not permanent, and repeat care may be considered as effects gradually reduce.'
  }
];

// Safety & Vascular Awareness Points from PDF Page 3
const SAFETY_SCREENING = [
  {
    title: 'Qualified Medical Administration',
    desc: 'Dermal fillers require careful anatomical assessment and should only be administered by an appropriately qualified and trained medical professional.'
  },
  {
    title: 'When Treatment May Be Deferred',
    desc: 'People with active skin infections, inflammation around the intended injection area or certain allergies and medical conditions may not be suitable. Pregnancy and breastfeeding must be discussed carefully.'
  },
  {
    title: 'Common Temporary Risks',
    desc: 'Although commonly performed, filler injections carry risks including bruising, swelling, infection, lumps and asymmetry.'
  },
  {
    title: 'Rare Vascular Complications & Readiness',
    desc: 'Rare but serious complications can occur if filler enters or compresses a blood vessel, potentially causing tissue damage, vision loss or blindness. Understanding risks and having an appropriate complication-management plan are essential.'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. Are dermal fillers the same as Botox?',
    a: 'No. Botox temporarily reduces selected muscle activity, while dermal fillers add volume or support to specific facial areas.'
  },
  {
    q: '2. Are dermal fillers permanent?',
    a: 'Most commonly used hyaluronic acid fillers are temporary. Their duration varies according to the product and treatment area.'
  },
  {
    q: '3. Will my face look unnatural after fillers?',
    a: 'The aim of appropriate treatment planning is to maintain facial balance and enhance selected features without excessive volume. Results depend on product selection, placement and individual anatomy.'
  },
  {
    q: '4. Is the treatment painful?',
    a: 'Some discomfort may occur during injections. Many filler products contain local anaesthetic, and additional numbing options may be considered.'
  },
  {
    q: '5. How long does swelling last after fillers?',
    a: 'Mild swelling may occur for several days. The recovery period varies depending on the injection area and individual response.'
  },
  {
    q: '6. Can dermal fillers improve deep wrinkles?',
    a: 'They may soften certain folds and lines associated with volume loss. However, not every wrinkle is suitable for filler treatment.'
  },
  {
    q: '7. Can dermal fillers be dissolved?',
    a: 'Certain hyaluronic acid fillers can be treated with an enzyme called hyaluronidase. However, not all filler materials can be dissolved, and emergency complications require immediate medical attention.'
  }
];

const RELATED_AESTHETICS = [
  {
    title: 'Botox Treatment',
    desc: 'Targeted botulinum toxin placement softening expression lines on forehead, frown and crow’s feet.',
    link: '/skin-care/anti-ageing-and-aesthetics/botox-treatment',
    image: `${ANTI_AGEING_BASE}/botox/botox.webp`,
    alt: 'Professional Botox treatment consultation at Jerush Dentofacial & Cosmetic Laser Centre',
    badge: 'Expression Lines',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'HIFU Skin Tightening',
    desc: 'Non-surgical focused ultrasound supporting firmer jawline, cheeks, neck and brow contours.',
    link: '/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening',
    image: `${ANTI_AGEING_BASE}/hifu-skin-tightening/hifu.webp`,
    alt: 'HIFU ultrasound skin tightening treatment for mild facial laxity',
    badge: 'Collagen Lift',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Wrinkle Correction',
    desc: 'Structured anti-ageing guidance matching dynamic wrinkles, static lines and facial folds.',
    link: '/skin-care/anti-ageing-and-aesthetics/wrinkle-correction',
    image: `${ANTI_AGEING_BASE}/wrinkle-correction/wrinkle-correction.webp`,
    alt: 'Wrinkle correction assessment tailoring anti-ageing treatments',
    badge: 'Full Pathway',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Melasma Treatment',
    desc: 'Gentle dermatological management addressing patchy pigmentation alongside facial rejuvenation.',
    link: '/skin-care/acne-and-pigmentation/melasma-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/melasma/melasma.webp',
    alt: 'Clinical evaluation for facial melasma and pigment clarity',
    badge: 'Pigment Clarity',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function DermalFillersPage() {
  const navigate = useNavigate();
  const [contrastMode, setContrastMode] = useState('fillers');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Dermal Filler Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore dermal filler treatments at Jerush for facial volume, lip enhancement, cheek definition and selected facial folds. Enquire about suitability.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Dermal filler treatment, Hyaluronic acid fillers, lip fillers, cheek fillers, facial volume restoration, facial contouring, Dermal fillers in Nagercoil, lip fillers in Kanyakumari, facial fillers in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-dermal-fillers';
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
      const existingScript = document.getElementById('faq-schema-dermal-fillers');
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

  const activeContrast = CONTRAST_MODES[contrastMode];
  const currentStage = TREATMENT_STAGES[activeStageIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Dermal Fillers"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Anti-Ageing & Aesthetics',
            path: '/treatments?category=cosmetic&sub=Anti-Ageing%20%26%20Aesthetics'
          },
          { label: 'Dermal Fillers', active: true }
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
                  Dermal{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Fillers
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Dermal fillers are injectable treatments used to restore lost facial volume, enhance selected facial features and soften the appearance of certain folds and lines. Many commonly used fillers contain hyaluronic acid, a substance naturally present in the body that helps retain moisture and provide support to the skin.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    As the face ages, changes in collagen, fat distribution and bone structure can affect facial volume and contours. Dermal fillers are designed to address selected areas while maintaining facial balance and natural-looking proportions.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , dermal filler treatments may be considered for individuals looking to improve facial contours, restore volume or enhance specific features through a professionally planned aesthetic procedure.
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
                  <span>Hyaluronic Acid Moisture &amp; Support</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Proportion-Focused Facial Balance</span>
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
                    src={`${IMG_BASE}/dermal-filters.webp`}
                    alt="Professional dermal filler treatment consultation at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Dermal Fillers"
        title="Book an Aesthetic"
        highlightWord="Consultation"
        subtitle="Explore balanced facial contouring, lip enhancement and volume restoration across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Droplets,
            title: 'Tailored HA Formulations',
            desc: 'Matches filler consistency and lift properties specifically to each facial area.'
          },
          {
            icon: Layers,
            title: 'Needle & Cannula Precision',
            desc: 'Selected according to anatomical zone alongside local anaesthetic comfort measures.'
          },
          {
            icon: ShieldCheck,
            title: 'Safety-First Protocols',
            desc: 'Thorough medical history review and prepared clinical complication management.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Trusted aesthetic consultations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: HOW DO DERMAL FILLERS WORK? (Interactive Contrast Card) ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clinical Narrative + Interactive Fillers vs Botox Switcher */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Tissue Support &amp; Hydration
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  How Do{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Dermal Fillers Work?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Dermal fillers are placed beneath the skin or into specific facial tissue layers, depending on the product and treatment area. They provide volume and structural support, helping improve the appearance of selected facial features.
                </p>
              </div>

              {/* Interactive Fillers vs Botox Comparison Switch */}
              <div className="rounded-3xl bg-slate-50/90 border border-slate-200/90 p-5 sm:p-6 space-y-5">
                <div className="inline-flex p-1 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  {[
                    { id: 'fillers', label: 'Dermal Fillers (Volume)' },
                    { id: 'botox', label: 'vs Botox (Muscles)' }
                  ].map(item => {
                    const isSelected = contrastMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setContrastMode(item.id)}
                        className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                          isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                        }`}
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="filler-contrast-pill"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky z-0"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={contrastMode}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-headline font-bold uppercase tracking-wider bg-sky-100/80 text-brandBlue">
                        {activeContrast.badge}
                      </span>
                      <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                        {activeContrast.title}
                      </h3>
                    </div>

                    <ul className="space-y-2.5">
                      {activeContrast.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Right: Clean Square Mechanism Visual */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/how-do-works.webp`}
                    alt="Hyaluronic acid dermal filler attracting moisture and supporting facial tissue layers"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: FACIAL AREAS THAT CAN BE TREATED (Curated 2x2 Animated Gallery) ─── */}
      <section
        id="facial-areas"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Bespoke Facial Balance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Facial Areas That{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Can Be Treated
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Dermal fillers can be used in different areas depending on individual facial anatomy and treatment goals.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {FACIAL_AREAS.map(area => (
              <motion.div
                key={area.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean Unobstructed Square Image */}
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

                {/* Details Cleanly Below Image */}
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
                    <Sparkles className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                    <span>{area.note}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT HAPPENS DURING A DERMAL FILLER TREATMENT? ─── */}
      <section
        id="during-treatment"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Procedure Image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-blue-50/70 via-white to-sky-50/50 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/during-treatment.webp`}
                    alt="Clinician carefully performing dermal filler placement using fine needle or cannula"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: Interactive 3-Stage Stepper */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Clinical Appointment Flow
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  What Happens During a{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Dermal Filler Treatment?
                  </span>
                </h2>
              </div>

              {/* Horizontal 3-Tab Pill Strip */}
              <div className="grid grid-cols-3 gap-2.5">
                {TREATMENT_STAGES.map((stage, idx) => {
                  const isActive = activeStageIdx === idx;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      onClick={() => setActiveStageIdx(idx)}
                      className={`relative p-3.5 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                        isActive
                          ? 'text-white border-brandBlue shadow-md'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-brandSky/60 hover:bg-white'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="filler-stage-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-brandBlue z-0"
                        />
                      )}
                      <span
                        className={`relative z-10 text-[10px] font-headline font-black uppercase tracking-wider block ${
                          isActive ? 'text-brandSky' : 'text-brandBlue'
                        }`}
                      >
                        Step {stage.step}
                      </span>
                      <span className={`relative z-10 font-headline font-bold text-xs sm:text-sm ${isActive ? 'text-white' : 'text-slate-900'}`}>
                        {stage.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Active Stage Panel */}
              <div className="rounded-3xl bg-slate-50/90 border border-slate-200/90 p-6 sm:p-7 min-h-[170px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStage.step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                    className="space-y-3"
                  >
                    <h3 className="font-headline font-bold text-xl text-slate-900">
                      {currentStage.title}
                    </h3>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      {currentStage.desc}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-4 mt-4 border-t border-slate-200/70 flex items-center justify-between text-xs font-headline font-bold text-slate-500">
                  <span>Step {activeStageIdx + 1} of {TREATMENT_STAGES.length}</span>
                  <button
                    type="button"
                    onClick={() => setActiveStageIdx(prev => (prev + 1) % TREATMENT_STAGES.length)}
                    className="inline-flex items-center gap-1.5 text-brandBlue hover:text-brandSky transition-colors cursor-pointer bg-transparent border-none font-headline font-bold"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: RESULTS AND HOW LONG THEY LAST ─── */}
      <section
        id="results-longevity"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Longevity Narrative + 3 Milestones */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Expected Outcomes &amp; Longevity
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Results and{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    How Long They Last
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Some improvement in facial volume or contour may be visible immediately after treatment, although initial swelling can temporarily affect the appearance. The final result is better evaluated once the treated area has settled.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-3.5"
              >
                {LONGEVITY_MILESTONES.map((item, idx) => (
                  <motion.div
                    key={idx}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-brandSky/60 hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="px-3 py-1.5 rounded-xl bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-xs shrink-0">
                      {item.stage}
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

              <div className="p-4 rounded-2xl bg-sky-50/75 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Clock className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  The duration depends on the filler formulation, injection location, quantity used and individual metabolism. Some hyaluronic acid fillers may last several months to over a year, but results vary.
                </span>
              </div>
            </motion.div>

            {/* Right: Clean Square Longevity Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/how-long-they-stay.webp`}
                    alt="Natural settled dermal filler outcomes lasting several months to over a year"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: IS DERMAL FILLER TREATMENT SUITABLE FOR EVERYONE? (Clinical Safety) ─── */}
      <section
        id="suitability-safety"
        className="w-full py-16 lg:py-20 bg-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-50/80 border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Clean Square Consultation Image */}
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
                      src={`${IMG_BASE}/is-dermal-filter-treatment.webp`}
                      alt="Specialist clinician assessing suitability, allergies and safety protocols for dermal fillers"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-start gap-3">
                  <HeartHandshake className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    Certain hyaluronic acid fillers can be treated with hyaluronidase when clinically indicated, though not all filler materials can be dissolved and emergencies require immediate medical attention.
                  </p>
                </div>
              </motion.div>

              {/* Right: Safety & Risk Transparency Cards */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-7 space-y-6"
              >
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                    Safety &amp; Clinical Transparency
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Is Dermal Filler Treatment{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Suitable for Everyone?
                    </span>
                  </h2>
                </div>

                <motion.div
                  variants={STAGGER_CONTAINER}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {SAFETY_SCREENING.map((item, idx) => (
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
              Combine or explore clinically guided skin tightening, wrinkle softening and tone care across our Tamil Nadu and UAE centres.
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
                About Dermal Fillers
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering Botox comparison, longevity, natural proportions, comfort, swelling and dissolvability.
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
        badgeText="FACIAL VOLUME & CONTOUR CARE"
        titlePrefix="Looking to Restore Facial"
        highlightWord="Volume and Definition?"
        titleSuffix=""
        subtitle="If you are considering improving cheek definition, lip shape or selected facial folds, explore whether dermal fillers are appropriate for your facial features. Speak with the team at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book an Aesthetic Consultation"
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
