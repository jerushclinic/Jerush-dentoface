import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, AlertTriangle, Zap, Activity
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/mole-skin-growth-removal/wart-removal';
const GROWTH_BASE = '/images/medical-services/skin-care/mole-skin-growth-removal';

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
  { value: '4 Wart Types', label: 'Common, Plantar, Flat & Periungual' },
  { value: '4 Care Options', label: 'Cryo, Electrosurgery, Topical & Laser' },
  { value: 'HPV-Aware Care', label: 'Reduces Spread & Recurrence Risk' },
  { value: '4 Regional Centres', label: 'Chennai, Thuckalay, Trichy & UAE' }
];

const TABS = [
  { id: 'why-develop', label: 'Why Warts Develop' },
  { id: 'wart-types', label: 'Types of Warts' },
  { id: 'treatment-options', label: 'Treatment Options' },
  { id: 'procedure-healing', label: 'Process & Healing' },
  { id: 'suitability', label: 'Safety Screening' },
  { id: 'faqs', label: 'FAQs' }
];

// 5 Contributing Factors from PDF Page 1
const HPV_FACTORS = [
  'Direct contact with an existing wart.',
  'Walking barefoot in shared damp areas.',
  'Small cuts or damaged skin allowing HPV entry.',
  'Nail biting or picking at the skin around the nails.',
  'A weakened immune response.'
];

// 4 Wart Types from PDF Pages 1–2 (All 1024x682 -> aspect-[3/2])
const WART_TYPES = [
  {
    id: 'common',
    tag: 'Hands & Fingers',
    title: 'Common Warts',
    desc: 'Usually appear as firm, rough-surfaced bumps, commonly on fingers and hands.',
    image: `${IMG_BASE}/common-warts.webp`,
    alt: 'Firm rough-surfaced common warts typically evaluated on fingers and hands'
  },
  {
    id: 'plantar',
    tag: 'Soles of Feet',
    title: 'Plantar Warts',
    desc: 'Develop on the soles of the feet and may cause discomfort while walking.',
    image: `${IMG_BASE}/planter-warts.webp`,
    alt: 'Plantar warts on the sole of the foot evaluated for comfortable targeted removal'
  },
  {
    id: 'flat',
    tag: 'Grouped Smooth Bumps',
    title: 'Flat Warts',
    desc: 'Appear as small, relatively smooth, flat-topped bumps and may occur in groups.',
    image: `${IMG_BASE}/flat-warts.webp`,
    alt: 'Small grouped flat-topped warts assessed carefully for gentle treatment'
  },
  {
    id: 'periungual',
    tag: 'Around Nails',
    title: 'Periungual Warts',
    desc: 'Develop around or beneath the nails and may affect nail growth.',
    image: `${IMG_BASE}/periungual-wart.webp`,
    alt: 'Periungual warts near nail margins requiring careful clinical evaluation'
  }
];

// 4 Treatment Modalities from PDF Pages 2–3 (All 1024x682 -> aspect-[3/2])
const TREATMENT_OPTIONS = [
  {
    id: 'cryotherapy',
    step: '01',
    shortLabel: 'Cryotherapy',
    tag: 'Liquid Nitrogen Freezing',
    title: 'Cryotherapy',
    desc: 'Liquid nitrogen is used to freeze the wart tissue. The treated area may blister or form a scab before healing. More than one session may be required.',
    note: 'Often scheduled in staged sessions depending on wart thickness and response.',
    image: `${IMG_BASE}/cryotherapy.webp`,
    alt: 'Clinical cryotherapy using liquid nitrogen to freeze targeted wart tissue'
  },
  {
    id: 'electrosurgery',
    step: '02',
    shortLabel: 'Electrosurgery',
    tag: 'Persistent / Raised Warts',
    title: 'Electrosurgery',
    desc: 'Controlled electrical energy is used to destroy selected wart tissue. This may be considered for certain persistent or raised warts.',
    note: 'Local anaesthesia may be used to keep treatment comfortable.',
    image: `${IMG_BASE}/electrosurgery.webp`,
    alt: 'Controlled electrosurgery procedure addressing persistent raised warts'
  },
  {
    id: 'topical',
    step: '03',
    shortLabel: 'Topical Care',
    tag: 'Gradual Tissue Removal',
    title: 'Topical Treatment',
    desc: 'Certain preparations, including salicylic acid, may gradually remove wart tissue. Treatment needs to be selected according to the wart’s location and the surrounding skin.',
    note: 'Guided professionally so surrounding healthy skin stays protected.',
    image: `${IMG_BASE}/topical.webp`,
    alt: 'Clinically guided salicylic acid topical wart care tailored to location'
  },
  {
    id: 'laser',
    step: '04',
    shortLabel: 'Laser Treatment',
    tag: 'Resistant Cases',
    title: 'Laser Treatment',
    desc: 'Selected laser procedures may be considered for certain resistant warts when other treatments have not been suitable or effective.',
    note: 'Planned cautiously for facial or resistant sites to minimise scarring risk.',
    image: `${IMG_BASE}/laser-treatment.webp`,
    alt: 'Targeted clinical laser option considered for resistant viral warts'
  }
];

// 4 Prevention & Recovery Habits from PDF Page 3
const PREVENTION_HABITS = [
  { id: 'keep-clean', label: 'Keep the treated area clean and follow recommended aftercare instructions.' },
  { id: 'no-picking', label: 'Avoid picking or scratching at the healing wound or existing warts.' },
  { id: 'no-sharing', label: 'Avoid sharing towels, nail clippers or personal grooming tools.' },
  { id: 'no-self-cut', label: 'Never scratch, cut, burn or apply harsh home chemicals to a wart yourself.' }
];

// 7 Exact FAQs from PDF Pages 4–5
const FAQS = [
  {
    q: '1. Are warts contagious?',
    a: 'Yes. Warts are caused by HPV and can spread through direct contact or contaminated surfaces. Avoid picking or scratching them.'
  },
  {
    q: '2. Can warts disappear without treatment?',
    a: 'Some warts disappear naturally as the immune system responds to the virus. However, this can take months or sometimes longer.'
  },
  {
    q: '3. Is wart removal painful?',
    a: 'The sensation depends on the treatment. Cryotherapy may cause brief stinging or burning, while some removal procedures may require local anaesthesia.'
  },
  {
    q: '4. How many sessions are required?',
    a: 'This depends on the wart’s size, location, type and response to treatment. Some warts need several sessions.'
  },
  {
    q: '5. Can warts return after removal?',
    a: 'Yes. The virus may remain in the surrounding skin, so recurrence is possible even after the visible wart has been removed.'
  },
  {
    q: '6. Can facial warts be removed?',
    a: 'Selected facial warts can be treated, but the method must be chosen carefully to minimise the risk of scarring and pigmentation changes.'
  },
  {
    q: '7. Should I remove a wart at home?',
    a: 'Avoid cutting, burning or using harsh chemicals on a skin growth without confirming what it is. Professional evaluation is particularly important for facial, genital or unusual growths.'
  }
];

const RELATED_GROWTH_CARE = [
  {
    title: 'Mole Removal',
    desc: 'ABCDE clinical evaluation paired with shave, surgical excision and selected laser care.',
    link: '/skin-care/mole-and-skin-growth-removal/mole-removal',
    image: `${GROWTH_BASE}/mole-removal/mole-removal.webp`,
    alt: 'Clinical mole examination before removal',
    badge: 'ABCDE Screened',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Skin Tag Removal',
    desc: 'Sterile snip excision, electrocautery and cryotherapy for soft neck and underarm tags.',
    link: '/skin-care/mole-and-skin-growth-removal/skin-tag-removal',
    image: `${GROWTH_BASE}/skin-tag-removal/skin-tag-removal.webp`,
    alt: 'Professional skin tag examination and removal',
    badge: 'Benign Tags',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Xanthelasma Removal',
    desc: 'Delicate eyelid-focused CO2 laser, surgical and electrosurgical options for cholesterol patches.',
    link: '/skin-care/mole-and-skin-growth-removal/xanthelasma-removal',
    image: `${GROWTH_BASE}/xanthelasma-removal/xanthelasma.webp`,
    alt: 'Clinical examination of xanthelasma deposits around the eyelids',
    badge: 'Eyelid Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Carbon Peel Laser',
    desc: 'Gentle carbon-laser refreshing for oily, congested and dull-looking facial skin.',
    link: '/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser',
    image: '/images/medical-services/skin-care/skin-glow-rejuvenation/carbon-peel-laser/carbon-peel-laser.webp',
    alt: 'Carbon Peel Laser skin rejuvenation treatment',
    badge: 'Skin Glow',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function WartRemovalPage() {
  const navigate = useNavigate();
  const [activeModalityIdx, setActiveModalityIdx] = useState(0);
  const [journeyTab, setJourneyTab] = useState('during');
  const [checkedHabits, setCheckedHabits] = useState(['keep-clean', 'no-sharing']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Wart Removal Treatment in Chennai | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore wart removal options at Jerush for common, plantar and facial warts. Learn about suitable treatment methods and professional skin evaluation.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Wart removal, Skin wart treatment, common wart removal, plantar wart treatment, facial wart removal, laser wart removal, Wart removal in Chennai, wart treatment in Kanyakumari, skin growth removal in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-wart-removal';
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
      const existingScript = document.getElementById('faq-schema-wart-removal');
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

  const toggleHabit = id => {
    setCheckedHabits(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentModality = TREATMENT_OPTIONS[activeModalityIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Wart Removal"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Mole & Skin Growth Removal',
            path: '/treatments?category=cosmetic&sub=Mole%20%26%20Skin%20Growth%20Removal'
          },
          { label: 'Wart Removal', active: true }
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
                  Wart{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Removal
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Warts are small, non-cancerous skin growths caused by certain types of human papillomavirus (HPV). They can appear on different parts of the body, including the hands, feet, face and fingers, ranging from small rough bumps to thicker raised growths.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Although warts are generally harmless, they can cause discomfort, spread to nearby skin areas and sometimes affect confidence—particularly on visible parts of the body.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , wart removal options can be explored after examining the growth and identifying the appropriate treatment approach.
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
                  <span>Book a Skin Consultation</span>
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
                  <span>Accurate Diagnosis Before Removal</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Cryotherapy, Electrosurgery, Topical &amp; Laser</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Chennai, Thuckalay, Trichy &amp; UAE</span>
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
                    src={`${IMG_BASE}/wart-removal.webp`}
                    alt="Professional wart examination and removal consultation at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Wart Removal"
        title="Book a Skin"
        highlightWord="Consultation"
        subtitle="Have common, plantar, flat or facial warts clinically examined across Chennai, Thuckalay (Nagercoil / Kanyakumari), Trichy and Fujairah."
        features={[
          {
            icon: Activity,
            title: 'HPV Growth Assessment',
            desc: 'Distinguishes true viral warts from look-alike skin conditions before treatment.'
          },
          {
            icon: Zap,
            title: '4 Targeted Methods',
            desc: 'Matches cryotherapy, electrosurgery, topical or laser care to wart depth.'
          },
          {
            icon: ShieldCheck,
            title: 'High-Risk Medical Care',
            desc: 'Special evaluation for foot warts, diabetes, poor circulation or facial sites.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Supervised dermatology care in Chennai, Thuckalay HQ, Trichy and Fujairah (UAE).'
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

      {/* ─── SECTION 1: WHY DO WARTS DEVELOP? ─── */}
      <section
        id="why-develop"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Visual */}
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
                    src={`${IMG_BASE}/why-do-wart-develop.webp`}
                    alt="Understanding how HPV enters tiny breaks in skin to create warts"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: HPV Mechanism + 5 Contributing Factors */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  HPV Skin Growth Biology
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Why Do{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Warts Develop?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Warts develop when HPV enters the skin through tiny cuts or breaks, causing affected skin cells to grow more rapidly. Warts can spread through direct skin contact, contaminated surfaces, or picking, scratching and shaving over an existing wart.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-2.5"
              >
                {HPV_FACTORS.map((factor, i) => (
                  <motion.div
                    key={i}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white transition-all flex items-center gap-3.5"
                  >
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-bold text-xs flex items-center justify-center shrink-0">
                      0{i + 1}
                    </span>
                    <span className="text-slate-800 text-sm font-medium">{factor}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: DIFFERENT TYPES OF WARTS (4 Staggered 3:2 Cards) ─── */}
      <section
        id="wart-types"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Presentation
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Different{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Types of Warts
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Warts can have different appearances depending on their location and type.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
          >
            {WART_TYPES.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-[3/2] border border-slate-100 shadow-inner">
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
                  <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: WART REMOVAL TREATMENT OPTIONS (Interactive 4-Modality Explorer) ─── */}
      <section
        id="treatment-options"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Tailored Removal Modalities
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Wart Removal{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treatment Options
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The appropriate treatment depends on the wart’s type, size, location and duration following clinical examination.
            </p>
          </div>

          {/* Horizontal 4-Modality Sliding Selector */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-7">
            {TREATMENT_OPTIONS.map((opt, idx) => {
              const isActive = activeModalityIdx === idx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveModalityIdx(idx)}
                  className={`relative p-3.5 sm:p-4 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="wart-modality-pill"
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
                      Option {opt.step}
                    </span>
                  </div>
                  <div className={`relative z-10 font-headline font-bold text-sm sm:text-base ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {opt.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Showcase Panel (3:2 Native Ratio) */}
          <div className="bg-slate-50/65 rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentModality.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                <div className="lg:col-span-6">
                  <div className="rounded-3xl bg-white p-2.5 border border-slate-200/80 shadow-md">
                    <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-50">
                      <img
                        src={currentModality.image}
                        alt={currentModality.alt}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brandSky" />
                      <span>{currentModality.tag}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentModality.title}
                    </h3>

                    <p className="text-slate-700 text-base leading-relaxed">
                      {currentModality.desc}
                    </p>

                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{currentModality.note}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveModalityIdx(prev => (prev === 0 ? TREATMENT_OPTIONS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeModalityIdx + 1} / {TREATMENT_OPTIONS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveModalityIdx(prev => (prev === TREATMENT_OPTIONS.length - 1 ? 0 : prev + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
                    >
                      <span>Next Option</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: DURING REMOVAL & PREVENTING RECURRENCE (Dual layoutId Switcher) ─── */}
      <section
        id="procedure-healing"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Treatment &amp; Recurrence Care
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                During Wart Removal &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Healing Guidance
                </span>
              </h2>
            </div>

            <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs w-fit">
              {[
                { id: 'during', label: 'During Removal' },
                { id: 'healing', label: 'Healing & Prevention' }
              ].map(tab => {
                const isSelected = journeyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setJourneyTab(tab.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="wart-journey-tab"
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
            {journeyTab === 'during' ? (
              <motion.div
                key="wart-during-panel"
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
                          src={`${IMG_BASE}/during-wart-removal.webp`}
                          alt="Clinician examining wart location and performing targeted clinical removal"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5 text-brandSky" />
                      <span>What Happens During Wart Removal?</span>
                    </span>

                    <div className="space-y-4">
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        The treatment begins with an examination of the growth to confirm whether it is likely to be a wart. The professional considers its location, size, appearance and any previous treatment.
                      </p>
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        Depending on the selected method, the wart may be frozen, treated with a topical preparation or removed using a procedure such as electrosurgery. Local anaesthesia may be used for certain removal techniques.
                      </p>
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90">
                        <p className="text-slate-700 text-sm leading-relaxed">
                          <strong className="text-slate-900 font-semibold">Post-Session Response:</strong> Temporary redness, swelling, tenderness, blistering or scabbing may occur. Healing time varies according to the treatment method and size of the affected area.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="wart-healing-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                        <img
                          src={`${IMG_BASE}/healing.webp`}
                          alt="Clean healing care and hygiene habits helping prevent wart spread"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Wart removal focuses on clearing the visible growth, but the virus may remain in surrounding skin. Some cases require multiple sessions or a combination of treatment approaches.
                    </p>

                    <div className="space-y-2.5">
                      {PREVENTION_HABITS.map(item => {
                        const isChecked = checkedHabits.includes(item.id);
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            whileTap={{ scale: 0.99 }}
                            onClick={() => toggleHabit(item.id)}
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
                              {item.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 5: IS WART REMOVAL SUITABLE FOR EVERYONE? ─── */}
      <section
        id="suitability"
        className="w-full py-16 lg:py-20 bg-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-50/80 border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-7 space-y-5"
              >
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                    Medical Safety Screening
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Is Wart Removal{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Suitable for Everyone?
                    </span>
                  </h2>
                </div>

                <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                  Most common warts can be treated, but not every skin growth that looks like a wart is actually a wart. Certain other skin conditions can have a similar appearance and may require a different diagnosis.
                </p>

                <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    <strong className="font-semibold">Priority Medical Review:</strong> Growths that bleed, change rapidly, become painful, develop unusual colours or fail to respond to treatment should be examined by a qualified medical professional. People with diabetes, poor circulation or reduced immunity need special care, particularly when warts occur on the feet.
                  </p>
                </div>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed flex items-start gap-2">
                  <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                  <span>
                    Treatment can cause temporary discomfort, blistering, pigmentation changes or scarring. The appropriate method is selected after considering location and skin condition.
                  </span>
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-5"
              >
                <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-xl group">
                  <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100">
                    <img
                      src={`${IMG_BASE}/suitable-for-everyone.webp`}
                      alt="Clinician reviewing medical history, circulation and growth appearance prior to wart removal"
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

      {/* ─── RELATED SKIN GROWTH TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Skin Growth Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Skin Removal Services
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Learn about safe clinical evaluation for moles, skin tags and eyelid xanthelasma across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {RELATED_GROWTH_CARE.map((item, idx) => (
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
                About Wart Removal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering HPV spread, spontaneous clearing, comfort, session numbers, facial warts and home-treatment risks.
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
        badgeText="DERMATOLOGICAL WART CARE"
        titlePrefix="Concerned About Persistent or"
        highlightWord="Unwanted Warts?"
        titleSuffix=""
        subtitle="If you have a rough skin growth, recurring wart or uncomfortable growth on your hands or feet, explore suitable removal options at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book a Skin Consultation"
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
