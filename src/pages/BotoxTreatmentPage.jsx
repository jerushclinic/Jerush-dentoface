import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, AlertTriangle, Activity, Target, Eye
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/anti-ageing-aesthetics/botox';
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
  { value: '4 Key Zones', label: 'Forehead, Frown, Eyes & Lower Face' },
  { value: '~2 Weeks', label: 'Full Softening Assessment' },
  { value: '3–4 Months', label: 'Typical Effect Duration' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'target-areas', label: 'Treatment Areas' },
  { id: 'session-results', label: 'Session & Results' },
  { id: 'suitability-safety', label: 'Suitability & Safety' },
  { id: 'faqs', label: 'FAQs' }
];

// 3 Mechanism Stages from PDF Page 1
const MECHANISM_STAGES = [
  {
    step: '01',
    title: 'Targeted Signal Modulation',
    desc: 'Botox temporarily blocks nerve signals that activate specific facial muscles responsible for repetitive frowning, squinting and eyebrow raising.'
  },
  {
    step: '02',
    title: 'Reduced Dynamic Skin Folding',
    desc: 'When targeted muscles relax, the overlying skin experiences less repetitive creasing—softening expression lines without adding facial volume.'
  },
  {
    step: '03',
    title: 'Gradual, Natural Onset',
    desc: 'Changes develop gradually over several days, with the full effect commonly noticeable within around two weeks while keeping natural balance.'
  }
];

// 4 Treated Facial Areas (All 768x768 Square)
const BOTOX_AREAS = [
  {
    id: 'forehead-lines',
    number: '01',
    tag: 'Upper Face',
    title: 'Forehead Lines',
    desc: 'Helps soften horizontal lines caused by raising the eyebrows.',
    clinicalNote: 'Dosage is carefully balanced so forehead creases soften while preserving natural brow movement.',
    image: `${IMG_BASE}/forehead-line.webp`,
    alt: 'Targeted Botox assessment for horizontal forehead expression lines'
  },
  {
    id: 'frown-lines',
    number: '02',
    tag: 'Glabellar Zone',
    title: 'Frown Lines',
    desc: 'Targets vertical lines between the eyebrows that appear during frowning.',
    clinicalNote: 'Softens tension between the brows to create a calmer, rested upper-face appearance.',
    image: `${IMG_BASE}/frown-line.webp`,
    alt: 'Botox treatment targeting vertical frown lines between the eyebrows'
  },
  {
    id: 'crows-feet',
    number: '03',
    tag: 'Periorbital Zone',
    title: 'Crow’s Feet',
    desc: 'Helps reduce expression lines around the outer corners of the eyes.',
    clinicalNote: 'Conservative placement keeps your natural smile warmth intact while reducing creasing.',
    image: `${IMG_BASE}/crow-feet.webp`,
    alt: 'Botox cosmetic procedure softening crow’s feet expression lines around the eyes'
  },
  {
    id: 'lower-face',
    number: '04',
    tag: 'Individual Evaluation',
    title: 'Selected Lower-Face Areas',
    desc: 'May be considered for certain muscle-related concerns following individual evaluation.',
    clinicalNote: 'Planned selectively after assessing facial anatomy, muscle movement and balanced proportions.',
    image: `${IMG_BASE}/selected-lower-face-area.webp`,
    alt: 'Specialist evaluating selected lower-face muscle areas for tailored Botox planning'
  }
];

// 4-Milestone Timeline from PDF Page 2
const RESULTS_TIMELINE = [
  {
    milestone: 'Day 0',
    title: 'Brief Outpatient Session',
    desc: 'Consultation, facial movement mapping, skin cleansing and fine-needle placement. Mild redness or tiny marks settle quickly.'
  },
  {
    milestone: 'Days 3–7',
    title: 'Initial Softening Begins',
    desc: 'Botox does not produce its full effect immediately; subtle relaxation starts appearing gradually over the first several days.'
  },
  {
    milestone: '~2 Weeks',
    title: 'Full Balanced Effect',
    desc: 'Results develop further over approximately two weeks, softening expression lines while avoiding an unnecessarily frozen look.'
  },
  {
    milestone: '3–4 Months',
    title: 'Gradual Natural Return',
    desc: 'Effects commonly last around three to four months depending on area, dosage and muscle activity. Repeat visits may be planned as activity returns.'
  }
];

// Safety & Screening Checklist from PDF Page 3
const SAFETY_POINTS = [
  {
    title: 'Qualified Prescription Assessment',
    desc: 'Botox is a prescription medical treatment requiring evaluation by an appropriately qualified medical professional.'
  },
  {
    title: 'Medical Contraindications',
    desc: 'May not be suitable for individuals with certain neuromuscular conditions, infection at the proposed injection site or known allergy to ingredients.'
  },
  {
    title: 'Pregnancy & Breastfeeding',
    desc: 'Generally avoided during pregnancy and breastfeeding unless specifically advised otherwise by a qualified clinician.'
  },
  {
    title: 'Potential Side Effects & Rare Risks',
    desc: 'Possible side effects include headache, bruising, temporary muscle weakness and eyelid or eyebrow drooping. Rarely, toxin spread can cause serious symptoms such as difficulty swallowing, speaking or breathing.'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. Is Botox painful?',
    a: 'Most people experience only a brief pinching or stinging sensation during the injections. Discomfort is generally mild and temporary.'
  },
  {
    q: '2. How long does Botox take to show results?',
    a: 'Initial changes may appear within a few days. The full effect is generally assessed at around two weeks.'
  },
  {
    q: '3. How long does Botox last?',
    a: 'Results commonly last around three to four months, although this varies between individuals and treatment areas.'
  },
  {
    q: '4. Will Botox make my face look expressionless?',
    a: 'The goal of appropriately planned treatment is to soften selected wrinkles while preserving natural facial expressions. Excessive dosing can create an unnatural appearance.'
  },
  {
    q: '5. Can Botox prevent wrinkles?',
    a: 'Botox can reduce repeated muscle movements that contribute to dynamic wrinkles. Its use for prevention should be discussed individually with a qualified professional.'
  },
  {
    q: '6. Can I return to work after Botox?',
    a: 'Most people can resume normal daily activities shortly after treatment. Follow the treating professional’s advice regarding exercise, rubbing the treated area and other aftercare.'
  },
  {
    q: '7. Is Botox the same as dermal fillers?',
    a: 'No. Botox temporarily reduces targeted muscle activity, whereas dermal fillers are used to restore or add volume to selected facial areas.'
  }
];

const RELATED_AESTHETICS = [
  {
    title: 'Dermal Fillers',
    desc: 'Hyaluronic acid injectables restoring volume and contour balance to cheeks, lips, smile lines and jawline.',
    link: '/skin-care/anti-ageing-and-aesthetics/dermal-fillers',
    image: `${ANTI_AGEING_BASE}/dermal-fillers/dermal-filters.webp`,
    alt: 'Professional dermal filler consultation at Jerush Dentofacial & Cosmetic Laser Centre',
    badge: 'Volume & Contour',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'HIFU Skin Tightening',
    desc: 'High-Intensity Focused Ultrasound stimulating deeper collagen remodelling for mild facial and neck laxity.',
    link: '/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening',
    image: `${ANTI_AGEING_BASE}/hifu-skin-tightening/hifu.webp`,
    alt: 'HIFU ultrasound skin tightening treatment at Jerush Dentofacial & Cosmetic Laser Centre',
    badge: 'Ultrasound Lift',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Wrinkle Correction',
    desc: 'Comprehensive diagnostic planning matching dynamic lines, static wrinkles and folds to suitable options.',
    link: '/skin-care/anti-ageing-and-aesthetics/wrinkle-correction',
    image: `${ANTI_AGEING_BASE}/wrinkle-correction/wrinkle-correction.webp`,
    alt: 'Professional wrinkle correction and anti-ageing consultation at Jerush Centre',
    badge: 'Full Pathway',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Uneven Skin Tone Care',
    desc: 'Dermatological resurfacing and pigment-balancing plans complementing anti-ageing rejuvenation.',
    link: '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone/uneven-skin-tone.webp',
    alt: 'Uneven skin tone treatment balancing patchy complexion',
    badge: 'Skin Radiance',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function BotoxTreatmentPage() {
  const navigate = useNavigate();
  const [activeAreaIdx, setActiveAreaIdx] = useState(0);
  const [sessionTab, setSessionTab] = useState('session');
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Botox Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore Botox treatment at Jerush for forehead lines, frown lines and crow’s feet. Enquire about professional wrinkle correction and aesthetic consultation.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Botox treatment, Botulinum toxin treatment, Botox for forehead lines, frown line treatment, crow’s feet treatment, wrinkle reduction injections, Botox treatment in Nagercoil, Botox in Kanyakumari, aesthetic clinic in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-botox-treatment';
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
      const existingScript = document.getElementById('faq-schema-botox-treatment');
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

  const currentArea = BOTOX_AREAS[activeAreaIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Botox Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Anti-Ageing & Aesthetics',
            path: '/treatments?category=cosmetic&sub=Anti-Ageing%20%26%20Aesthetics'
          },
          { label: 'Botox Treatment', active: true }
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
                  Botox{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Treatment
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Botox is a widely recognised injectable treatment used to soften the appearance of expression-related wrinkles. It contains botulinum toxin type A, which temporarily reduces the activity of selected facial muscles responsible for repeated movements such as frowning, squinting and raising the eyebrows.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Over time, these repeated movements can create visible lines on the forehead, between the eyebrows and around the eyes. Botox treatment aims to soften these lines while maintaining a natural-looking facial appearance.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , Botox may be considered for individuals looking to address selected facial wrinkles through a professionally planned aesthetic procedure.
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
                  <span>Natural-Looking Facial Balance</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Prescription Medical Assessment</span>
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
                    src={`${IMG_BASE}/botox.webp`}
                    alt="Professional Botox treatment consultation at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Botox Treatment"
        title="Book an Aesthetic"
        highlightWord="Consultation"
        subtitle="Discuss expression lines, facial muscle movement and tailored wrinkle management across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Eye,
            title: 'Dynamic Expression Mapping',
            desc: 'Evaluates brow elevation, frowning and squinting patterns before selecting points.'
          },
          {
            icon: Target,
            title: 'Balanced Precision Dosing',
            desc: 'Planned to soften targeted lines without creating a rigid or frozen expression.'
          },
          {
            icon: Clock,
            title: 'Minimal Daily Disruption',
            desc: 'Brief outpatient sessions allowing most patients to resume routine activities promptly.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Professional aesthetic guidance in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: HOW DOES BOTOX WORK? ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Aspect-Square Mechanism Visual */}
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
                    alt="How botulinum toxin temporarily relaxes targeted facial muscles to soften expression lines"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: Clinical Mechanism & Staggered Stages */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Neuromodulator Science
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  How Does{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Botox Work?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Botox works by temporarily blocking the nerve signals that activate specific muscles. When the targeted muscles relax, the skin above them experiences less repetitive folding, which can reduce the appearance of dynamic wrinkles.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-3.5"
              >
                {MECHANISM_STAGES.map(stage => (
                  <motion.div
                    key={stage.step}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all duration-300 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {stage.step}
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900">
                        {stage.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {stage.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <div className="p-4 rounded-2xl bg-sky-50/80 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 font-semibold">Muscle Relaxation, Not Volume:</strong> The treatment does not add volume to the face or physically fill wrinkles. Results are temporary, and muscle activity gradually returns.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: AREAS COMMONLY TREATED WITH BOTOX (Interactive layoutId Zone Explorer) ─── */}
      <section
        id="target-areas"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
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
              Facial Anatomy Focus
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Areas Commonly{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treated With Botox
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Botox can be used in selected facial areas depending on individual anatomy, muscle movement and treatment goals.
            </p>
          </motion.div>

          {/* Animated Sliding Pill Selector (Zero Vertical Stretching) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-7">
            {BOTOX_AREAS.map((area, idx) => {
              const isActive = activeAreaIdx === idx;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setActiveAreaIdx(idx)}
                  className={`relative p-3.5 sm:p-4 rounded-2xl text-left transition-colors cursor-pointer border overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-sky-50/30'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="botox-active-zone-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-brandBlue z-0"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-headline font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-brandSky/25 text-brandSky' : 'bg-sky-50 text-brandBlue'
                      }`}
                    >
                      Zone {area.number}
                    </span>
                    <span className={`text-[10px] font-semibold ${isActive ? 'text-sky-200' : 'text-slate-400'}`}>
                      {area.tag}
                    </span>
                  </div>
                  <div className={`relative z-10 font-headline font-bold text-sm sm:text-base ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {area.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Showcase Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentArea.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                {/* Clean Square Image */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-200/80 shadow-md">
                    <img
                      src={currentArea.image}
                      alt={currentArea.alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                {/* Area Description & Navigation */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brandSky" />
                      <span>{currentArea.tag}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentArea.title}
                    </h3>

                    <p className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed">
                      {currentArea.desc}
                    </p>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-brandSky shrink-0 mt-0.5" />
                      <p className="text-slate-600 text-sm leading-relaxed">
                        {currentArea.clinicalNote}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveAreaIdx(prev => (prev === 0 ? BOTOX_AREAS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-slate-50 hover:bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous Zone</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeAreaIdx + 1} / {BOTOX_AREAS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveAreaIdx(prev => (prev === BOTOX_AREAS.length - 1 ? 0 : prev + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
                    >
                      <span>Next Zone</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT HAPPENS DURING A SESSION & RESULTS TIMELINE ─── */}
      <section
        id="session-results"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Patient Experience &amp; Longevity
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                What Happens During a Session &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  How Long Results Last
                </span>
              </h2>
            </div>

            {/* Interactive Tab Switcher with layoutId */}
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/90 w-fit">
              {[
                { id: 'session', label: 'During a Session' },
                { id: 'results', label: 'Results & Longevity' }
              ].map(tab => {
                const isSelected = sessionTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSessionTab(tab.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="botox-session-tab"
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
            {sessionTab === 'session' ? (
              <motion.div
                key="session-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-slate-50/75 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200/90"
              >
                <div className="lg:col-span-5">
                  <div className="rounded-3xl bg-white p-3 border border-slate-200/80 shadow-lg">
                    <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                      <img
                        src={`${IMG_BASE}/happens-during-botox.webp`}
                        alt="Clinician administering fine-needle Botox placement following consultation and skin cleansing"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Activity className="w-3.5 h-3.5 text-brandSky" />
                    <span>What Happens During a Botox Session?</span>
                  </span>

                  <div className="space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      The procedure begins with a consultation to understand your concerns, medical history and facial muscle movement. The treatment areas are identified, and the appropriate injection points and dosage are determined.
                    </p>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      The skin is cleansed before small amounts of the product are injected into selected muscles using a fine needle. The procedure generally takes a short time, depending on the number of areas being treated.
                    </p>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                      <p className="text-slate-700 text-sm leading-relaxed">
                        <strong className="text-slate-900 font-semibold">Immediate Recovery:</strong> Small injection marks, mild redness, tenderness or temporary bruising may occur. Most people return to their normal activities soon afterwards, although specific aftercare instructions should be followed.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-slate-50/75 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200/90"
              >
                <div className="lg:col-span-5">
                  <div className="rounded-3xl bg-white p-3 border border-slate-200/80 shadow-lg">
                    <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                      <img
                        src={`${IMG_BASE}/results.webp`}
                        alt="Refreshed natural facial balance following professionally planned Botox treatment"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5 text-brandSky" />
                    <span>Results and How Long They Last</span>
                  </span>

                  <div className="space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Botox does not produce its full effect immediately. Changes generally begin to appear over the following days, with results developing further over approximately two weeks.
                    </p>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      The effect commonly lasts around three to four months, although duration varies according to the treatment area, dosage, muscle activity and individual response. Repeat treatment may be considered when muscle activity returns.
                    </p>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                      <p className="text-slate-700 text-sm leading-relaxed">
                        <strong className="text-slate-900 font-semibold">Balanced Expression Philosophy:</strong> The aim is not to eliminate every facial expression. Appropriate treatment planning helps maintain facial balance and avoid an unnecessarily frozen appearance.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 4-Stage Visual Progression Strip */}
          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {RESULTS_TIMELINE.map((item, idx) => (
              <motion.div
                key={idx}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -4 }}
                className="p-5 rounded-3xl bg-white border border-slate-200/90 hover:border-brandSky/60 hover:shadow-lg transition-all duration-300 space-y-2.5"
              >
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-headline font-black uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandSky/25">
                  {item.milestone}
                </span>
                <h3 className="font-headline font-bold text-base text-slate-900">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 4: IS BOTOX SUITABLE FOR EVERYONE? (Safety & Medical Screening) ─── */}
      <section
        id="suitability-safety"
        className="w-full py-16 lg:py-20 bg-slate-50/75 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Heading + 4 Safety Screening Cards */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Prescription Safety &amp; Suitability
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Is Botox Suitable{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    for Everyone?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  A consultation should always include a thorough discussion of medical history, expected results, risks and available alternatives before proceeding.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {SAFETY_POINTS.map((point, idx) => (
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
                      <span>{point.title}</span>
                    </div>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {point.desc}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Clean 16:9 Clinical Consultation Visual */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5 space-y-5"
            >
              <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100">
                  <img
                    src={`${IMG_BASE}/botox-suitable.webp`}
                    alt="Qualified clinician discussing Botox medical history, suitability and alternatives during consultation"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0F172A] text-white border border-slate-800 shadow-md space-y-2">
                <div className="flex items-center gap-2 text-brandSky text-xs font-headline font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Informed Clinical Care</span>
                </div>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                  Every injectable plan at Jerush Dentofacial &amp; Cosmetic Laser Centre begins with a detailed medical review so you understand both expected outcomes and safety precautions clearly.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── RELATED ANTI-AGEING TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-white">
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
              Discover complementary non-surgical rejuvenation pathways available across our Tamil Nadu and UAE centres.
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

      {/* ─── SECTION 5: FREQUENTLY ASKED QUESTIONS ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-slate-50/60 border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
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
                About Botox
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering comfort, onset timelines, natural expressions, daily return and how Botox differs from dermal fillers.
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
                      : 'bg-white border border-slate-200/80 hover:border-brandSky/40 hover:shadow-md'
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. A. BLADBIN) ─── */}
      <TreatmentCtaBanner
        badgeText="ANTI-AGEING & EXPRESSION CARE"
        titlePrefix="Looking to Soften"
        highlightWord="Expression Lines?"
        titleSuffix=""
        subtitle="If forehead lines, frown lines or crow’s feet are becoming more noticeable, explore whether Botox treatment is appropriate for your facial features. Speak with the team at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book an Aesthetic Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chairman & Maxillofacial Surgeon"
        doctorAlt="DR. A. BLADBIN - Chairman & Maxillofacial Surgeon at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
