import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  ShieldCheck, MapPin, Stethoscope, Sun, Sparkles, HeartHandshake
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/medical-skin-care/vitiligo-treatment';
const MEDICAL_SKIN_BASE = '/images/medical-services/skin-care/medical-skin-care';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.04 }
  }
};

const FADE_UP_ITEM = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: EASE_SMOOTH }
  }
};

const STATS = [
  { value: 'Non-Contagious', label: 'Autoimmune Pigment Condition' },
  { value: '5 Diagnostic Steps', label: "Clinical Exam, Wood's Lamp & More" },
  { value: '4 Care Pathways', label: 'Topical, UVB, Targeted & Systemic' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'causes', label: 'Why Colour Is Lost' },
  { id: 'patterns', label: 'Patterns of Vitiligo' },
  { id: 'early-signs', label: 'Early Signs' },
  { id: 'diagnosis', label: 'How It Is Identified' },
  { id: 'treatments', label: 'Treatment Options' },
  { id: 'repigmentation', label: 'Can Colour Return?' },
  { id: 'daily-care', label: 'Daily Skin Care' },
  { id: 'wellbeing', label: 'Emotional Wellbeing' },
  { id: 'specialist-attention', label: 'When to See a Doctor' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Associated Factors from PDF Pages 1–2
const ASSOCIATED_FACTORS = [
  'Family history of vitiligo.',
  'Other autoimmune conditions, particularly thyroid disorders.',
  'Physical skin injury or repeated friction in susceptible individuals.',
  'Certain periods of stress or significant physical changes, although these are not established causes in every patient.'
];

// 4 Vitiligo Patterns from PDF Page 2 (All 768x768 Square)
const VITILIGO_PATTERNS = [
  {
    id: 'non-segmental',
    number: '01',
    title: 'Non-Segmental Vitiligo',
    desc: 'The most common form, often appearing on both sides of the body in a relatively symmetrical pattern.',
    image: `${IMG_BASE}/non-segmental.webp`,
    alt: 'Non-segmental vitiligo presenting in a symmetrical pattern on both sides of the body'
  },
  {
    id: 'segmental',
    number: '02',
    title: 'Segmental Vitiligo',
    desc: 'Usually affects one area or one side of the body and may progress more rapidly initially before becoming stable.',
    image: `${IMG_BASE}/segmental.webp`,
    alt: 'Segmental vitiligo affecting one area or side of the body'
  },
  {
    id: 'localized',
    number: '03',
    title: 'Localized Vitiligo',
    desc: 'Limited patches appear in one or a few specific areas of the body.',
    image: `${IMG_BASE}/localised.webp`,
    alt: 'Localized vitiligo presenting as limited patches in specific areas'
  },
  {
    id: 'extensive',
    number: '04',
    title: 'Extensive Vitiligo',
    desc: 'Larger areas of the body may lose pigmentation, sometimes affecting several body regions.',
    image: `${IMG_BASE}/extensive.webp`,
    alt: 'Extensive vitiligo affecting broader areas across multiple body regions'
  }
];

// 6 Commonly Affected Areas from PDF Page 3
const AFFECTED_AREAS = [
  'Face, particularly around the eyes and mouth.',
  'Hands, fingers, wrists and feet.',
  'Elbows, knees and other body joints.',
  'Underarms and skin folds.',
  'Areas around the lips and other body openings.',
  'Hair-bearing areas, where hair may also lose its natural colour.'
];

// 5 Diagnostic Evaluations from PDF Pages 3–4 (All 768x768 Square)
const DIAGNOSTIC_STEPS = [
  {
    id: 'clinical-exam',
    step: '01',
    shortLabel: 'Skin Exam',
    title: 'Clinical Skin Examination',
    desc: 'Assessing the colour, shape and distribution of affected patches.',
    image: `${IMG_BASE}/clinical-skin-examination.webp`,
    alt: 'Dermatologist performing a clinical skin examination for vitiligo patches'
  },
  {
    id: 'woods-lamp',
    step: '02',
    shortLabel: "Wood's Lamp",
    title: "Wood's Lamp Examination",
    desc: 'Using a special ultraviolet light to make areas of pigment loss more visible.',
    image: `${IMG_BASE}/woods-lamp.webp`,
    alt: "Wood's lamp ultraviolet examination highlighting areas of pigment loss"
  },
  {
    id: 'medical-history',
    step: '03',
    shortLabel: 'Medical History',
    title: 'Medical History',
    desc: 'Reviewing progression, family history and associated health conditions.',
    image: `${IMG_BASE}/medical-history.webp`,
    alt: 'Reviewing progression, family history and associated health conditions'
  },
  {
    id: 'blood-tests',
    step: '04',
    shortLabel: 'Blood Tests',
    title: 'Blood Tests',
    desc: 'Thyroid function or other tests may be recommended when clinically indicated.',
    image: `${IMG_BASE}/blood-test.webp`,
    alt: 'Thyroid function and clinically indicated blood testing for vitiligo assessment'
  },
  {
    id: 'skin-biopsy',
    step: '05',
    shortLabel: 'Skin Biopsy',
    title: 'Skin Biopsy',
    desc: 'Occasionally considered when the diagnosis remains uncertain.',
    image: `${IMG_BASE}/skin-biopsy.webp`,
    alt: 'Skin biopsy consideration when diagnostic confirmation is needed'
  }
];

// 4 Treatment Options from PDF Page 4 (All 768x768 Square)
const TREATMENT_OPTIONS = [
  {
    id: 'topical',
    number: '01',
    title: 'Topical Medical Treatments',
    desc: 'Prescription corticosteroid creams and topical calcineurin inhibitors may be considered for selected areas. These medicines help manage inflammation and may encourage repigmentation. The choice depends on the body area and treatment duration.',
    image: `${IMG_BASE}/topical-medical-treatment.webp`,
    alt: 'Prescription topical corticosteroid creams and calcineurin inhibitors for vitiligo'
  },
  {
    id: 'narrowband',
    number: '02',
    title: 'Narrowband UVB Phototherapy',
    desc: 'Medically supervised narrowband UVB light treatment may help stimulate repigmentation, particularly when vitiligo affects larger areas. Multiple sessions are usually required, and response varies between individuals.',
    image: `${IMG_BASE}/narrowband.webp`,
    alt: 'Medically supervised narrowband UVB phototherapy session for vitiligo'
  },
  {
    id: 'targeted-light',
    number: '03',
    title: 'Targeted Light Therapy',
    desc: 'Excimer laser or targeted light treatment may be considered for selected, limited patches. It delivers treatment to specific affected areas rather than exposing larger areas of skin.',
    image: `${IMG_BASE}/targeted-light-therapy.webp`,
    alt: 'Targeted excimer light therapy directed at limited depigmented patches'
  },
  {
    id: 'other-medical',
    number: '04',
    title: 'Other Medical Approaches',
    desc: 'Depending on the condition, specialists may consider additional prescription treatments to control rapidly progressing vitiligo. These require careful medical supervision and monitoring.',
    image: `${IMG_BASE}/other-medical.webp`,
    alt: 'Specialist-supervised medical approaches for rapidly progressing vitiligo'
  }
];

// Daily Skin Care & Sun Protection from PDF Page 5
const DAILY_CARE_POINTS = [
  'Use broad-spectrum sunscreen with SPF 30 or higher on exposed areas.',
  'Reapply sunscreen when outdoors, especially after sweating or swimming.',
  'Wear protective clothing and seek shade during strong sunlight.',
  'Avoid unnecessary skin injuries, repeated friction and harsh exfoliation.',
  'Use gentle cleansers and moisturisers to maintain skin comfort.',
  'Avoid unverified bleaching products or home remedies.'
];

// When to Seek Specialist Attention from PDF Page 6
const SPECIALIST_REASONS = [
  'White patches are increasing in number or size.',
  'Hair within affected areas is turning white.',
  'Pigment changes appear after a skin injury.',
  'There are symptoms suggesting an associated autoimmune condition.',
  'You are unsure whether the patches are vitiligo or another skin disorder.'
];

// 7 Verbatim FAQs from PDF Pages 6–7 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. Is vitiligo contagious?',
    a: 'No. Vitiligo is not contagious and cannot spread through touching, sharing food, clothing or physical contact.'
  },
  {
    q: '2. What is the main cause of vitiligo?',
    a: 'Vitiligo is generally considered an autoimmune condition in which the immune system targets pigment-producing cells. Genetic and other biological factors may contribute.'
  },
  {
    q: '3. Can vitiligo be permanently cured?',
    a: 'There is currently no guaranteed permanent cure. However, treatment may help stabilise the condition and restore some pigmentation in affected areas.'
  },
  {
    q: '4. Does vitiligo spread to other parts of the body?',
    a: 'It can. Some forms remain limited to specific areas, while others may develop new patches over time. The pattern varies between individuals.'
  },
  {
    q: '5. Which treatment works best for vitiligo?',
    a: 'There is no single best treatment for everyone. Topical medicines, phototherapy and targeted light treatments may be considered depending on the type, location and extent of vitiligo.'
  },
  {
    q: '6. Can vitiligo affect the hair?',
    a: 'Yes. Hair growing within affected skin may lose its natural colour, resulting in white or grey hair in that area.'
  },
  {
    q: '7. Does sunlight make vitiligo worse?',
    a: 'Sun exposure does not cause vitiligo, but depigmented areas can burn more easily. Consistent sun protection is important.'
  }
];

const RELATED_TREATMENTS = [
  {
    title: 'Psoriasis Treatment',
    subtitle: 'Dermatology-led diagnosis and severity-matched management for chronic scaling and flare-ups',
    image: `${MEDICAL_SKIN_BASE}/psoriasis-treatment/psoriasis-treatment.webp`,
    path: '/skin-care/medical-skin-care/psoriasis-treatment'
  },
  {
    title: 'Excimer Laser Therapy',
    subtitle: 'Targeted 308nm UVB light therapy for selected localised pigment and inflammatory patches',
    image: `${MEDICAL_SKIN_BASE}/excimer-laser-therapy/excimer-laser.webp`,
    path: '/skin-care/medical-skin-care/excimer-laser-therapy'
  },
  {
    title: 'Keloid Treatment',
    subtitle: 'Specialist-led evaluation and multimodal management for raised scars',
    image: `${MEDICAL_SKIN_BASE}/keloid-treatment/keloid-treatment.webp`,
    path: '/treatments/keloid-treatment'
  }
];

export default function VitiligoTreatmentPage() {
  const navigate = useNavigate();
  const [activeDiagIdx, setActiveDiagIdx] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = TABS.map(t => t.id);
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  useEffect(() => {
    document.title = 'Vitiligo Treatment & Skin Pigmentation Care | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn about vitiligo symptoms, causes and treatment options, including topical care and phototherapy. Explore vitiligo management at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Vitiligo Treatment, Vitiligo skin treatment, white patches on skin, vitiligo management, depigmentation treatment, vitiligo phototherapy, Vitiligo treatment in Nagercoil, vitiligo specialist in Kanyakumari, white patch treatment near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-vitiligo-treatment';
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
      const existingScript = document.getElementById('faq-schema-vitiligo-treatment');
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

  const currentDiag = DIAGNOSTIC_STEPS[activeDiagIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Vitiligo Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Medical Skin Care',
            path: '/treatments?category=cosmetic&sub=Medical%20Skin%20Care'
          },
          { label: 'Vitiligo Treatment', active: true }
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
                  Vitiligo{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Treatment
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Vitiligo is a skin condition in which patches of skin lose their natural colour because the cells responsible for producing melanin, known as melanocytes, are damaged or stop functioning. This results in lighter or completely white patches that can appear on different parts of the body.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Vitiligo can affect the face, hands, arms, legs, lips and other areas. It may develop gradually or appear more noticeably over a shorter period. Although it is not contagious or physically harmful in most cases, changes in skin appearance can affect confidence and emotional wellbeing.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , vitiligo-related concerns should be evaluated by an appropriately qualified dermatologist. Treatment focuses on controlling disease activity, encouraging repigmentation where possible and helping patients manage changes in skin colour over time.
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
                  <span>Book a Dermatology Consultation</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </motion.button>

                <motion.a
                  href="tel:+919489160000"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-full bg-white text-slate-800 border border-slate-200 hover:border-brandBlue/40 hover:bg-sky-50/40 font-headline font-bold text-xs sm:text-sm tracking-wide shadow-sm transition-colors"
                >
                  <Phone className="w-4 h-4 text-brandBlue" />
                  <span>+91 94891 60000</span>
                </motion.a>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 font-medium pt-1">
                <MapPin className="w-3.5 h-3.5 text-brandSky shrink-0" />
                <span>
                  Serving Nagercoil, Thuckalay, Kanyakumari, Marthandam, Kuzhithurai, Thiruvananthapuram, Trichy, Chennai &amp; Dubai, UAE
                </span>
              </div>
            </motion.div>

            {/* Right Column — Clean Aspect-Square Hero Card (Zero Overlays) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="relative group max-w-md mx-auto lg:max-w-none">
                <div className="absolute -inset-3 bg-gradient-to-tr from-brandBlue/18 via-brandSky/15 to-cyan-200/20 rounded-3xl blur-2xl opacity-75 group-hover:opacity-100 transition duration-700" />
                <div className="relative rounded-3xl overflow-hidden bg-white shadow-2xl border border-slate-200/80 p-2 sm:p-2.5">
                  <div className="aspect-square w-full overflow-hidden rounded-2xl bg-slate-100">
                    <img
                      src={`${IMG_BASE}/vitiligo.webp`}
                      alt="Vitiligo showing depigmented white patches on the skin"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP DERMATOLOGY CONSULTATION FORM (2nd Section) ─── */}
      <TreatmentAppointmentForm
        treatmentName="Vitiligo Treatment"
        title="Book a Dermatology"
        highlightWord="Consultation"
        subtitle="Have new or spreading white skin patches evaluated accurately through clinical dermatology, Wood's lamp assessment and tailored repigmentation care across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Dubai / Fujairah (UAE)."
        features={[
          {
            icon: Stethoscope,
            title: 'Confirmed Clinical Diagnosis',
            desc: "Skin examination, Wood's lamp evaluation and thyroid screening when indicated."
          },
          {
            icon: Sun,
            title: 'Phototherapy & Targeted Light',
            desc: 'Narrowband UVB, targeted excimer light and topical medical plans.'
          },
          {
            icon: HeartHandshake,
            title: 'Supportive Individual Care',
            desc: 'Respects your personal goals across repigmentation, protection or monitoring.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Dermatology consultations across Thuckalay HQ, Trichy, Chennai and UAE.'
          }
        ]}
      />

      {/* ─── SIGNATURE JERUSH STATS BAR ─── */}
      <section className="w-full bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '28px 28px'
          }}
        />
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10"
        >
          {STATS.map((stat, idx) => (
            <motion.div key={idx} variants={FADE_UP_ITEM} className="space-y-1">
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

      {/* ─── STICKY IN-PAGE SECTION NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: WHY SKIN LOSES COLOUR & PATTERNS OF VITILIGO ─── */}
      <section className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Part A: Why Does the Skin Lose Its Natural Colour? */}
          <div id="causes" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                  Melanocytes &amp; Autoimmune Mechanism
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Why Does the Skin Lose{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Its Natural Colour?
                  </span>
                </h2>
              </div>

              <div className="space-y-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Skin colour is determined partly by melanin, a pigment produced by specialised cells called melanocytes. In vitiligo, these pigment-producing cells are lost or stop functioning in affected areas.
                </p>
                <p>
                  Vitiligo is generally considered an autoimmune condition, meaning the immune system mistakenly targets the body&apos;s own pigment-producing cells. Genetic susceptibility and other biological factors may contribute to its development.
                </p>
                <p>
                  The exact reason why vitiligo begins in a particular person is not always clear. It is not caused by poor hygiene, infection or contact with another person.
                </p>
              </div>

              <div className="pt-1">
                <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-brandBlue mb-3">
                  Factors Associated With Onset or Progression
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ASSOCIATED_FACTORS.map((factor, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex items-start gap-3"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0 mt-2" />
                      <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {factor}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden bg-white shadow-xl border border-slate-200/80 p-2 max-w-md mx-auto lg:max-w-none">
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={`${IMG_BASE}/why-does-skin-loss.webp`}
                    alt="Understanding melanocytes and pigment loss in vitiligo skin"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Part B: Recognising the Different Patterns of Vitiligo */}
          <div id="patterns" className="pt-4 border-t border-slate-200/70">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: EASE_SMOOTH }}
              className="text-center max-w-3xl mx-auto mb-10"
            >
              <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                Clinical Classification
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
              >
                Recognising the Different{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Patterns of Vitiligo
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Vitiligo can appear in different patterns depending on the distribution of white patches and how much of the body is affected.
              </p>
            </motion.div>

            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {VITILIGO_PATTERNS.map(pattern => (
                <motion.div
                  key={pattern.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -5 }}
                  className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
                >
                  <div className="aspect-square w-full overflow-hidden bg-slate-100">
                    <img
                      src={pattern.image}
                      alt={pattern.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky mb-1">
                      Pattern {pattern.number}
                    </span>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 mb-2">
                      {pattern.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                      {pattern.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <p className="text-center text-xs sm:text-sm text-slate-600 mt-7 max-w-2xl mx-auto leading-relaxed">
              The pattern and progression of vitiligo help the dermatologist determine the most appropriate management approach.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: EARLY SIGNS & HOW VITILIGO IS IDENTIFIED ─── */}
      <section className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Early Signs & Commonly Affected Areas */}
          <div id="early-signs" className="rounded-3xl bg-white border border-slate-200/90 shadow-md p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                  <img
                    src={`${IMG_BASE}/early-signs.webp`}
                    alt="Early signs of lighter skin patches across commonly affected areas"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Early Presentation
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Early Signs and Areas{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Commonly Affected
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Vitiligo usually appears as lighter patches that gradually become more clearly defined. The patches may be milky white and generally do not cause pain or itching.
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {AFFECTED_AREAS.map((area, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandBlue shrink-0 mt-1.5" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                  Some people notice changes in hair colour within affected patches, including white eyelashes, eyebrows or scalp hair.
                </p>
              </div>
            </div>
          </div>

          {/* How Is Vitiligo Identified? (Interactive 5-Step Clinical Explorer) */}
          <div id="diagnosis">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: EASE_SMOOTH }}
              className="text-center max-w-3xl mx-auto mb-8"
            >
              <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                Accurate Dermatology Assessment
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
              >
                How Is Vitiligo{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Identified?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Accurate diagnosis is important because not every light-coloured skin patch is vitiligo. A dermatologist may examine the affected skin and review how the patches developed, whether they are spreading and whether there is a family history of similar conditions.
              </p>
            </motion.div>

            {/* 5-Tab Clinical Switcher */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-8">
              {DIAGNOSTIC_STEPS.map((item, idx) => {
                const isActive = activeDiagIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveDiagIdx(idx)}
                    className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="vitiligoDiagTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                      />
                    )}
                    <span className="relative z-10">
                      {item.step}. {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentDiag.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={currentDiag.image}
                        alt={currentDiag.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <span className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky block">
                      Evaluation Step {currentDiag.step} of 05
                    </span>
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      {currentDiag.title}
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {currentDiag.desc}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                      A clear diagnosis helps distinguish vitiligo from other pigmentation conditions and supports appropriate treatment planning.
                    </p>
                    <div className="flex items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDiagIdx(
                            prev => (prev - 1 + DIAGNOSTIC_STEPS.length) % DIAGNOSTIC_STEPS.length
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 hover:border-brandBlue/40 text-xs font-headline font-bold text-slate-700 hover:text-brandBlue transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDiagIdx(prev => (prev + 1) % DIAGNOSTIC_STEPS.length)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky text-xs font-headline font-bold transition-colors cursor-pointer"
                      >
                        <span>Next Step</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: TREATMENT OPTIONS & REPIGMENTATION EXPECTATIONS ─── */}
      <section id="treatments" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: EASE_SMOOTH }}
              className="text-center max-w-3xl mx-auto mb-10"
            >
              <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                Medical &amp; Phototherapy Options
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
              >
                Treatment Options to{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Manage Vitiligo
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Vitiligo treatment depends on disease activity, affected body areas, extent of pigmentation loss and individual expectations. The main goals are to control further pigment loss and encourage repigmentation where possible.
              </p>
            </motion.div>

            {/* Clean 2x2 Balanced Editorial Grid */}
            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
            >
              {TREATMENT_OPTIONS.map(opt => (
                <motion.div
                  key={opt.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -4 }}
                  className="rounded-3xl bg-slate-50/75 border border-slate-200/85 p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-brandSky/40 hover:bg-white transition-all grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
                >
                  <div className="sm:col-span-5">
                    <div className="aspect-square w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                      <img
                        src={opt.image}
                        alt={opt.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-7 space-y-2">
                    <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky block">
                      Option {opt.number}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {opt.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {opt.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Can Lost Skin Colour Return? */}
          <div id="repigmentation" className="rounded-3xl bg-gradient-to-br from-sky-50/60 via-white to-slate-50 border border-slate-200/90 shadow-md p-6 sm:p-8 lg:p-10">
            <div className="max-w-3xl mb-6">
              <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                Realistic Clinical Expectations
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
              >
                Can Lost Skin Colour{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Return?
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {[
                {
                  title: 'Individual Recovery Factors',
                  text: 'Repigmentation is possible in many patients, but the extent of recovery depends on several factors, including the location of the patches, duration of the condition and response to treatment.'
                },
                {
                  title: 'Follicular Pigment Reserve',
                  text: 'Hair-bearing areas may have a better chance of repigmentation because pigment-producing cells can be present within hair follicles. Areas such as fingertips, toes and other regions with less follicular pigment reserve may respond less predictably.'
                },
                {
                  title: 'Stabilising Disease Activity',
                  text: 'Treatment may also help stabilise the condition and prevent new patches from developing, even when complete repigmentation is not possible.'
                },
                {
                  title: 'Ongoing Follow-Up Care',
                  text: 'It is important to understand that vitiligo can recur, and ongoing monitoring may be necessary even after visible improvement.'
                }
              ].map((card, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white border border-slate-200/85 shadow-xs space-y-1.5"
                >
                  <div className="font-headline font-bold text-sm sm:text-base text-slate-900">
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: DAILY SKIN CARE, EMOTIONAL WELLBEING & SPECIALIST ATTENTION ─── */}
      <section className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Row A: Daily Skin Care + Confidence & Emotional Wellbeing */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Daily Skin Care & Sun Protection */}
            <motion.div
              id="daily-care"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-md overflow-hidden flex flex-col"
            >
              <div className="p-5 sm:p-6 pb-0">
                <div className="aspect-square w-full max-w-sm mx-auto rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                  <img
                    src={`${IMG_BASE}/daily-care.webp`}
                    alt="Daily broad-spectrum sun protection and gentle skin care for vitiligo"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col space-y-4">
                <div>
                  <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-1.5">
                    Skin Protection
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-xl sm:text-2xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                  >
                    Daily Skin Care and{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Sun Protection
                    </span>
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Areas affected by vitiligo have reduced natural pigmentation and may be more vulnerable to sunburn. A simple and consistent skin-care routine helps protect the skin and reduce irritation.
                </p>
                <ul className="space-y-2.5 pt-1">
                  {DAILY_CARE_POINTS.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0 mt-2" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Vitiligo, Confidence & Emotional Wellbeing */}
            <motion.div
              id="wellbeing"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-md overflow-hidden flex flex-col"
            >
              <div className="p-5 sm:p-6 pb-0">
                <div className="aspect-square w-full max-w-sm mx-auto rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                  <img
                    src={`${IMG_BASE}/confidence-and-emotional.webp`}
                    alt="Supportive dermatology care respecting confidence and emotional wellbeing"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col space-y-4">
                <div>
                  <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-1.5">
                    Whole-Person Care
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-xl sm:text-2xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                  >
                    Vitiligo, Confidence and{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Emotional Wellbeing
                    </span>
                  </h2>
                </div>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Vitiligo does not usually cause physical discomfort, but visible changes in skin colour can affect how people feel about their appearance.
                  </p>
                  <p>
                    Some individuals experience self-consciousness, anxiety or difficulty in social situations. These feelings deserve attention as part of overall care.
                  </p>
                  <p>
                    A supportive treatment approach should consider the patient&apos;s personal preferences. Some may wish to pursue repigmentation, while others may prefer camouflage or simply monitoring the condition.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Row B: When Should You Seek Specialist Attention? */}
          <div id="specialist-attention" className="rounded-3xl bg-white border border-slate-200/90 shadow-md p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Timely Consultation
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  When Should You Seek{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Specialist Attention?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  An early evaluation is useful when new white patches appear, existing patches spread or changes develop around the eyes, mouth, hands or other visible areas.
                </p>

                <ul className="space-y-2.5">
                  {SPECIALIST_REASONS.map((reason, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandBlue shrink-0 mt-1.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                  Prompt evaluation can help establish the diagnosis and identify whether treatment should begin.
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                  <img
                    src={`${IMG_BASE}/specialist-attention.webp`}
                    alt="Seeking early dermatologist evaluation for new or spreading white patches"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED MEDICAL SKIN CARE TREATMENTS ─── */}
      <section className="w-full bg-white py-14 sm:py-16 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Medical Skin Care Wing
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Medical Skin Care
              </span>{' '}
              Treatments
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RELATED_TREATMENTS.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25 }}
                className="group rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <Link to={item.path} className="flex flex-col flex-1">
                  <div className="aspect-video w-full overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-brandBlue mt-4">
                      <span>Explore Treatment</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FREQUENTLY ASKED QUESTIONS (7 VERBATIM FAQS FROM PDF) ─── */}
      <section id="faqs" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Patient Questions Answered
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
          </div>

          <div className="space-y-3.5">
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. L. V. SARU PADMA per PDF Page 7) ─── */}
      <TreatmentCtaBanner
        badgeText="VITILIGO & PIGMENTATION CARE"
        titlePrefix="Noticing White Patches or"
        highlightWord="Changes in Skin Colour?"
        titleSuffix=""
        subtitle="New or spreading white patches deserve a proper skin examination. Understanding the cause is the first step towards choosing an appropriate management plan at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book a Dermatology Consultation"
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
