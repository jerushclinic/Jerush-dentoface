import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  ShieldCheck, Check, Info, MapPin,
  CheckCircle2, AlertTriangle, Stethoscope, Sun, Sparkles, Activity, HeartHandshake
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/medical-skin-care/psoriasis-treatment';
const MEDICAL_SKIN_BASE = '/images/medical-services/skin-care/medical-skin-care';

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
  { value: 'Non-Contagious', label: 'Immune-Mediated Skin Condition' },
  { value: '4 Clinical Tiers', label: 'Topical, UVB, Systemic & Biologics' },
  { value: 'Skin & Joint Focus', label: 'Early Psoriatic Arthritis Screening' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'triggers', label: 'Why It Develops' },
  { id: 'types', label: 'Forms of Psoriasis' },
  { id: 'symptoms', label: 'Symptoms' },
  { id: 'diagnosis', label: 'How It Is Diagnosed' },
  { id: 'treatments', label: 'Treatment Options' },
  { id: 'daily-care', label: 'Living With Psoriasis' },
  { id: 'faqs', label: 'FAQs' }
];

// 6 Common Triggers from PDF Page 1
const TRIGGERS = [
  'Physical or emotional stress.',
  'Skin injuries, cuts, scratches or sunburn.',
  'Certain infections, including streptococcal throat infections.',
  'Some medications.',
  'Smoking and excessive alcohol consumption.',
  'Cold or dry weather.'
];

// 4 Recognised Forms from PDF Page 2 (All 768x768 Square)
const PSORIASIS_FORMS = [
  {
    id: 'guttate',
    label: 'Guttate',
    title: 'Guttate Psoriasis',
    desc: 'Appears as multiple small, drop-shaped spots, sometimes following a throat infection.',
    image: `${IMG_BASE}/guttate.webp`,
    alt: 'Guttate psoriasis appearing as multiple small drop-shaped spots'
  },
  {
    id: 'scalp',
    label: 'Scalp',
    title: 'Scalp Psoriasis',
    desc: 'Causes scaling, redness and itching across the scalp and sometimes beyond the hairline.',
    image: `${IMG_BASE}/scalp.webp`,
    alt: 'Scalp psoriasis with scaling and redness along the scalp and hairline'
  },
  {
    id: 'inverse',
    label: 'Inverse',
    title: 'Inverse Psoriasis',
    desc: 'Develops in skin folds, such as the underarms, groin and beneath the breasts, often appearing as smooth, inflamed patches.',
    image: `${IMG_BASE}/inverse.webp`,
    alt: 'Inverse psoriasis appearing as smooth inflamed patches in skin folds'
  },
  {
    id: 'nail',
    label: 'Nail',
    title: 'Nail Psoriasis',
    desc: 'May cause nail pitting, discolouration, thickening or separation of the nail from its bed.',
    image: `${IMG_BASE}/nail.webp`,
    alt: 'Nail psoriasis showing nail pitting, thickening or discolouration'
  }
];

// 6 Common Signs from PDF Pages 2–3
const COMMON_SIGNS = [
  'Raised, reddish or darker patches with scaling.',
  'Dry skin that may crack or bleed.',
  'Persistent itching, burning or soreness.',
  'Thickened or flaky scalp skin.',
  'Changes in fingernails or toenails.',
  'Joint pain, stiffness or swelling in people with psoriatic arthritis.'
];

// 6 Diagnostic Evaluation Checks from PDF Page 3
const DIAGNOSTIC_STEPS = [
  'The appearance, location and distribution of affected patches.',
  'The thickness and pattern of scaling.',
  'The condition of the scalp and nails.',
  'The duration and recurrence of symptoms.',
  'Family history and possible flare-up triggers.',
  'Any associated joint pain or stiffness.'
];

// 4 Treatment Options Based on Severity from PDF Pages 3–4 (All 768x768 Square)
const TREATMENT_OPTIONS = [
  {
    id: 'topical',
    step: '01',
    shortLabel: 'Topical Care',
    tier: 'Localised Psoriasis',
    title: 'Topical Treatments',
    desc: 'Creams, ointments, lotions and scalp preparations may be prescribed for localised psoriasis. Depending on the condition, these can include topical corticosteroids, vitamin D analogues and other prescription treatments. Moisturisers also help reduce dryness and discomfort.',
    image: `${IMG_BASE}/topical-treatment.webp`,
    alt: 'Prescription topical creams, ointments and scalp preparations for psoriasis'
  },
  {
    id: 'phototherapy',
    step: '02',
    shortLabel: 'Phototherapy',
    tier: 'Widespread or Resistant Patches',
    title: 'Phototherapy',
    desc: 'Medically supervised light treatment, particularly narrowband UVB, may be recommended for selected patients with more widespread psoriasis or when topical treatments are insufficient.',
    image: `${IMG_BASE}/phototherapy.webp`,
    alt: 'Medically supervised narrowband UVB phototherapy for selected psoriasis patients'
  },
  {
    id: 'oral-systemic',
    step: '03',
    shortLabel: 'Oral & Systemic',
    tier: 'Moderate to Severe Disease',
    title: 'Oral and Systemic Medication',
    desc: 'For moderate to severe psoriasis, a dermatologist may consider prescription medicines that work throughout the body. These require appropriate medical assessment and monitoring because of possible side effects.',
    image: `${IMG_BASE}/oral-systemic.webp`,
    alt: 'Dermatologist consultation for monitored oral and systemic psoriasis medication'
  },
  {
    id: 'biologics',
    step: '04',
    shortLabel: 'Biologic Therapies',
    tier: 'Targeted Immune Pathways',
    title: 'Biologic Therapies',
    desc: 'Selected patients with moderate to severe disease may be considered for biologic medicines that target specific parts of the immune response. These treatments require specialist supervision and screening.',
    image: `${IMG_BASE}/biological-therapies.webp`,
    alt: 'Specialist-supervised biologic therapy consultation targeting immune pathways'
  }
];

// 6 Grid Daily Skin Care Habits from PDF Pages 4–5 (Balanced 2x3 Grid)
const DAILY_CARE_GRID = [
  {
    id: 'moisturiser',
    step: '01',
    title: 'Apply a Suitable Moisturiser',
    desc: 'Apply a suitable moisturiser regularly, especially after bathing.',
    image: `${IMG_BASE}/apply-suitable-moisturizer.webp`,
    alt: 'Applying gentle moisturiser after bathing to protect skin barrier'
  },
  {
    id: 'cleanser',
    step: '02',
    title: 'Use Gentle Cleansers',
    desc: 'Use gentle, fragrance-free cleansers when possible.',
    image: `${IMG_BASE}/use-gentle-cleanser.webp`,
    alt: 'Choosing mild fragrance-free skin cleansers for sensitive skin'
  },
  {
    id: 'scratching',
    step: '03',
    title: 'Avoid Scratching Scales',
    desc: 'Avoid scratching or forcibly removing scales.',
    image: `${IMG_BASE}/avoid-scratching.webp`,
    alt: 'Protecting psoriasis plaques by avoiding scratching or picking scales'
  },
  {
    id: 'clothing',
    step: '04',
    title: 'Wear Comfortable Clothing',
    desc: 'Choose comfortable clothing that does not repeatedly irritate affected areas.',
    image: `${IMG_BASE}/clothing.webp`,
    alt: 'Selecting soft breathable fabrics that prevent friction on skin patches'
  },
  {
    id: 'showers',
    step: '05',
    title: 'Avoid Excessive Hot Showers',
    desc: 'Avoid excessive hot showers that can dry the skin.',
    image: `${IMG_BASE}/avoid-hot.webp`,
    alt: 'Using lukewarm showers instead of excessively hot water'
  },
  {
    id: 'prescribed',
    step: '06',
    title: 'Follow Prescribed Treatment',
    desc: 'Follow prescribed treatment consistently.',
    image: `${IMG_BASE}/follow-prescribed.webp`,
    alt: 'Consistently following dermatologist-prescribed psoriasis treatment'
  }
];

// 7 Verbatim FAQs from PDF Pages 5–6 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. Is psoriasis contagious?',
    a: 'No. Psoriasis is not an infectious disease and cannot spread from one person to another through touching, sharing clothing or physical contact.'
  },
  {
    q: '2. What is the main cause of psoriasis?',
    a: 'Psoriasis is an immune-mediated condition influenced by genetic factors. The immune system speeds up skin-cell production, leading to inflammation and the accumulation of skin cells.'
  },
  {
    q: '3. Can psoriasis affect the scalp?',
    a: 'Yes. Scalp psoriasis can cause thick scaling, itching and patches that may extend beyond the hairline. Specialised scalp treatments may be recommended.'
  },
  {
    q: '4. Does psoriasis go away completely?',
    a: 'Symptoms can improve significantly or enter remission with treatment, but the condition can return. Long-term management may be needed.'
  },
  {
    q: '5. Can stress make psoriasis worse?',
    a: 'Stress is a recognised trigger for some people. Managing stress may help reduce flare-ups, although it is not a substitute for medical treatment.'
  },
  {
    q: '6. Is psoriasis related to joint pain?',
    a: 'Yes. Some people develop psoriatic arthritis, which can cause joint pain, swelling and stiffness. Early assessment is important to protect joint health.'
  },
  {
    q: '7. Can psoriasis be treated with laser therapy?',
    a: 'Certain light-based treatments, such as targeted UVB phototherapy, may help selected patients. Cosmetic lasers are not standard treatments for psoriasis and may irritate affected skin. Treatment should be selected by a dermatologist.'
  }
];

const RELATED_TREATMENTS = [
  {
    title: 'Vitiligo Treatment',
    subtitle: 'Clinical skin evaluation, phototherapy and personalised pigment care',
    image: `${MEDICAL_SKIN_BASE}/vitiligo-treatment/vitiligo.webp`,
    path: '/skin-care/medical-skin-care/vitiligo-treatment'
  },
  {
    title: 'Excimer Laser Therapy',
    subtitle: 'Targeted 308nm UVB light therapy for selected localised skin conditions',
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

export default function PsoriasisTreatmentPage() {
  const navigate = useNavigate();
  const [activeFormIdx, setActiveFormIdx] = useState(0);
  const [activeDiagTab, setActiveDiagTab] = useState('symptoms');
  const [activeTreatIdx, setActiveTreatIdx] = useState(0);
  const [checkedHabits, setCheckedHabits] = useState(['moisturiser']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = ['triggers', 'types', 'symptoms-diagnosis', 'treatments', 'daily-care', 'faqs'];
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  const handleNavTabClick = tabId => {
    if (tabId === 'symptoms' || tabId === 'diagnosis') {
      setActiveDiagTab(tabId);
      scrollToSection('symptoms-diagnosis');
      return;
    }
    scrollToSection(tabId);
  };

  const resolvedNavSection =
    activeSection === 'symptoms-diagnosis' ? activeDiagTab : activeSection;

  useEffect(() => {
    document.title = 'Psoriasis Treatment & Skin Care Management | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Understand psoriasis symptoms, types and treatment options. Explore medical skin care and psoriasis management at Jerush Dentofacial & Cosmetic Laser Centre.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Psoriasis Treatment, Psoriasis skin treatment, plaque psoriasis, scalp psoriasis, psoriasis management, chronic skin condition, Psoriasis treatment in Nagercoil, psoriasis doctor in Kanyakumari, skin specialist near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-psoriasis-treatment';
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
      const existingScript = document.getElementById('faq-schema-psoriasis-treatment');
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

  const currentTreatment = TREATMENT_OPTIONS[activeTreatIdx];
  const totalHabits = DAILY_CARE_GRID.length + 1; // 6 grid cards + 7th lifestyle habit card

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Psoriasis Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Medical Skin Care',
            path: '/treatments?category=cosmetic&sub=Medical%20Skin%20Care'
          },
          { label: 'Psoriasis Treatment', active: true }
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
                  Psoriasis{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Treatment
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Psoriasis is a chronic inflammatory skin condition that causes skin cells to build up more quickly than usual. This can lead to thickened patches of skin covered with dry, silvery or whitish scales. These patches may feel itchy, irritated, sore or uncomfortable.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Psoriasis can affect different parts of the body, including the scalp, elbows, knees, hands, feet and nails. Its severity varies from person to person, and symptoms may improve for a period before returning.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , psoriasis-related concerns should be evaluated by an appropriately qualified dermatologist. Treatment focuses on controlling inflammation, reducing visible symptoms, protecting the skin and managing flare-ups over time.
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
                      src={`${IMG_BASE}/psoriasis-treatment.webp`}
                      alt="Psoriasis skin condition showing inflamed and scaly patches"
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
        treatmentName="Psoriasis Treatment"
        title="Book a Dermatology"
        highlightWord="Consultation"
        subtitle="Have persistent scaling, itching, scalp patches or nail changes evaluated by a qualified specialist across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Dubai / Fujairah (UAE)."
        features={[
          {
            icon: Stethoscope,
            title: 'Accurate Clinical Diagnosis',
            desc: 'Distinguishes psoriasis from eczema, dermatitis and fungal skin conditions.'
          },
          {
            icon: Activity,
            title: 'Severity-Matched Care',
            desc: 'Tailors topical care, narrowband UVB phototherapy, systemic or biologic options.'
          },
          {
            icon: ShieldCheck,
            title: 'Long-Term Flare Control',
            desc: 'Identifies personal triggers and protects skin barrier comfort over time.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Medical skin consultations across Thuckalay HQ, Trichy, Chennai and UAE.'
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
        activeSection={resolvedNavSection}
        onTabClick={handleNavTabClick}
      />

      {/* ─── SECTION 1: WHY DOES PSORIASIS DEVELOP? ─── */}
      <section id="triggers" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                  Immune Mechanism &amp; Flare Triggers
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Why Does Psoriasis{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Develop?
                  </span>
                </h2>
              </div>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Psoriasis is an immune-mediated condition. The immune system becomes overactive and speeds up the skin&apos;s renewal process. As a result, skin cells accumulate on the surface instead of shedding gradually.
              </p>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                The exact cause is not fully understood, but genetic factors and immune-system activity play important roles. Certain triggers may contribute to the development of symptoms or make existing psoriasis worse.
              </p>

              <div>
                <div className="font-headline font-bold text-xs uppercase tracking-wider text-brandBlue mb-3">
                  Common Triggers Include
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TRIGGERS.map((trigger, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ y: -3 }}
                      className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-brandSky/40 hover:bg-white hover:shadow-md transition-all flex items-start gap-3"
                    >
                      <span className="w-6 h-6 rounded-full bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                        {trigger}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sky-50/60 border border-brandSky/25 flex items-start gap-3">
                <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Not everyone has the same triggers. Identifying personal flare-up patterns can help with long-term management.
                </p>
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
                    src={`${IMG_BASE}/why-does-develop.webp`}
                    alt="Immune-mediated rapid skin cell renewal and psoriasis plaque formation"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: RECOGNISING THE DIFFERENT FORMS OF PSORIASIS ─── */}
      <section
        id="types"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-9"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Clinical Presentation
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Recognising the Different{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Forms of Psoriasis
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Psoriasis does not look identical in every patient. Its appearance depends on the type, affected body area and severity.
            </p>
          </motion.div>

          {/* Interactive Form Highlight Pills */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-8">
            {PSORIASIS_FORMS.map((form, idx) => {
              const isActive = activeFormIdx === idx;
              return (
                <button
                  key={form.id}
                  type="button"
                  onClick={() => setActiveFormIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="psoriasisFormPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                    />
                  )}
                  <span className="relative z-10">{form.label} Psoriasis</span>
                </button>
              );
            })}
          </div>

          {/* Uniform 4-Card Grid (All 768x768 Square) */}
          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
          >
            {PSORIASIS_FORMS.map((form, idx) => {
              const isSelected = activeFormIdx === idx;
              return (
                <motion.div
                  key={form.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -6 }}
                  onClick={() => setActiveFormIdx(idx)}
                  className={`rounded-2xl bg-white overflow-hidden transition-all duration-300 cursor-pointer flex flex-col ${
                    isSelected
                      ? 'border-2 border-brandSky shadow-xl ring-2 ring-brandSky/15'
                      : 'border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-brandSky/40'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden bg-slate-100">
                    <img
                      src={form.image}
                      alt={form.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 mb-2">
                      {form.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                      {form.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <div className="mt-8 max-w-4xl mx-auto p-5 rounded-2xl bg-white border border-slate-200/90 flex items-start gap-3 shadow-xs">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Some people experience more than one form of psoriasis. In certain cases, psoriasis can also be associated with joint inflammation known as <strong className="text-slate-900">psoriatic arthritis</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: SYMPTOMS & CLINICAL DIAGNOSIS (2-TAB INTERACTIVE PANEL) ─── */}
      <section id="symptoms-diagnosis" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-9"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Early Recognition &amp; Evaluation
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Symptoms &amp;{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                How Psoriasis Is Diagnosed
              </span>
            </h2>
          </motion.div>

          {/* Interactive 2-Tab Switcher */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1.5 rounded-full bg-slate-100 border border-slate-200/90">
              {[
                { id: 'symptoms', label: 'Symptoms That Should Not Be Ignored', icon: Activity },
                { id: 'diagnosis', label: 'How Is Psoriasis Diagnosed?', icon: Stethoscope }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeDiagTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveDiagTab(tab.id)}
                    className={`relative px-4 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-700 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="psoriasisDiagTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-sm"
                      />
                    )}
                    <Icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeDiagTab === 'symptoms' ? (
              <motion.div
                key="symptoms"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-slate-50/80 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-6">
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={`${IMG_BASE}/symptoms.webp`}
                        alt="Recognising common psoriasis symptoms on skin, scalp, nails and joints"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-6 space-y-4">
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      Symptoms That Should Not Be Ignored
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      The symptoms of psoriasis can range from mild scaling to extensive skin inflammation. They may appear gradually or develop during flare-ups.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {COMMON_SIGNS.map((sign, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                          <span>{sign}</span>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 rounded-xl bg-sky-50/75 border border-brandSky/25 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Skin colour can influence how psoriasis appears. On darker skin, affected areas may look violet, brown or darker than the surrounding skin rather than bright red. Discolouration may also remain after the inflammation settles.
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="diagnosis"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-slate-50/80 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={`${IMG_BASE}/how-is-diagnosed.webp`}
                        alt="Dermatologist clinical skin examination to diagnose psoriasis accurately"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      How Is Psoriasis Diagnosed?
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      Psoriasis can resemble other skin conditions, including eczema, fungal infections and certain forms of dermatitis. A proper examination is therefore important before starting treatment.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {DIAGNOSTIC_STEPS.map((step, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                        >
                          <span className="w-5 h-5 rounded-full bg-brandBlue/10 text-brandBlue font-headline font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      In many cases, diagnosis is made through a clinical examination. A small skin biopsy may occasionally be recommended when the diagnosis is uncertain. Early and accurate diagnosis helps prevent unsuitable treatments and supports better long-term symptom control.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 4: TREATMENT OPTIONS BASED ON SEVERITY (4-TIER INTERACTIVE STEPPER) ─── */}
      <section
        id="treatments"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-9"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Personalised Clinical Management
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Treatment Options{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Based on Severity
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Psoriasis treatment is selected according to the type of psoriasis, affected body area, severity and impact on daily life. There is no single treatment that works for everyone.
            </p>
          </motion.div>

          {/* 4-Tier Pills */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
            {TREATMENT_OPTIONS.map((opt, idx) => {
              const isActive = activeTreatIdx === idx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveTreatIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="psoriasisTreatTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                    />
                  )}
                  <span className="relative z-10">
                    {opt.step}. {opt.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentTreatment.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10 mb-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-5">
                  <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                    <img
                      src={currentTreatment.image}
                      alt={currentTreatment.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Tier {currentTreatment.step} — {currentTreatment.tier}
                    </span>
                  </div>
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    {currentTreatment.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {currentTreatment.desc}
                  </p>
                  <div className="p-4 rounded-xl bg-amber-50/75 border border-amber-200/90 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      The treatment plan may change over time depending on how the skin responds. Patients should not start, stop or change prescription medication without medical advice.
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTreatIdx(
                          prev => (prev - 1 + TREATMENT_OPTIONS.length) % TREATMENT_OPTIONS.length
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
                        setActiveTreatIdx(prev => (prev + 1) % TREATMENT_OPTIONS.length)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky text-xs font-headline font-bold transition-colors cursor-pointer"
                    >
                      <span>Next Option</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Compact 4-Card Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TREATMENT_OPTIONS.map((item, idx) => {
              const isSelected = activeTreatIdx === idx;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -4 }}
                  onClick={() => setActiveTreatIdx(idx)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/75 border-brandSky shadow-md'
                      : 'bg-white border-slate-200/80 hover:border-brandSky/40 hover:shadow-sm'
                  }`}
                >
                  <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky block mb-1">
                    Tier {item.step}
                  </span>
                  <div className="font-headline font-bold text-sm text-slate-900 mb-1">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.tier}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: LIVING COMFORTABLY WITH PSORIASIS (BALANCED 6-CARD GRID + FEATURED 7TH HABIT) ─── */}
      <section id="daily-care" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-8"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Everyday Skin Barrier Support
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Living Comfortably{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                With Psoriasis
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Psoriasis management does not end when visible patches improve. Consistent skin care and awareness of personal triggers can help reduce irritation and support longer periods of symptom control.
            </p>
          </motion.div>

          {/* Interactive Progress Bar */}
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between text-xs font-headline font-bold mb-2">
              <span className="text-slate-700">Interactive Daily Skin Care Habits (Click Cards to Check)</span>
              <span className="text-brandBlue">
                {checkedHabits.length} / {totalHabits} Reviewed
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                initial={false}
                animate={{ width: `${(checkedHabits.length / totalHabits) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Uniform 6-Card Grid (Zero Orphan Gaps) */}
          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {DAILY_CARE_GRID.map(habit => {
              const isChecked = checkedHabits.includes(habit.id);
              return (
                <motion.div
                  key={habit.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -5 }}
                  onClick={() => toggleHabit(habit.id)}
                  className={`rounded-2xl bg-white overflow-hidden transition-all cursor-pointer flex flex-col ${
                    isChecked
                      ? 'border-2 border-brandSky shadow-lg ring-1 ring-brandSky/20'
                      : 'border border-slate-200/80 shadow-sm hover:shadow-md hover:border-brandSky/40'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden bg-slate-100">
                    <img
                      src={habit.image}
                      alt={habit.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky">
                        Habit {habit.step}
                      </span>
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                          isChecked ? 'bg-brandBlue text-white' : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                    <h3 className="font-headline font-bold text-base text-slate-900 mb-1.5">
                      {habit.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                      {habit.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Featured 7th Habit + Medical Balance Card (Full Width, Zero Orphan Gap) */}
          <motion.div
            whileHover={{ y: -3 }}
            onClick={() => toggleHabit('lifestyle')}
            className={`mt-6 rounded-3xl p-6 sm:p-8 transition-all cursor-pointer ${
              checkedHabits.includes('lifestyle')
                ? 'bg-gradient-to-r from-sky-50/80 via-white to-blue-50/50 border-2 border-brandSky shadow-lg'
                : 'bg-slate-50/80 border border-slate-200/90 hover:border-brandSky/40 shadow-sm'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-4">
                <div className="aspect-square w-full max-w-xs mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                  <img
                    src={`${IMG_BASE}/balanced-lifestyle.webp`}
                    alt="Maintaining a balanced lifestyle and managing personal psoriasis flare triggers"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky">
                    Habit 07 — Whole-Person Wellbeing
                  </span>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                      checkedHabits.includes('lifestyle')
                        ? 'bg-brandBlue text-white'
                        : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {checkedHabits.includes('lifestyle') && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>
                <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                  Maintain a Balanced Lifestyle &amp; Identify Personal Flare-Up Triggers
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Maintain a balanced lifestyle and identify personal flare-up triggers. Stress management and adequate sleep may also support general wellbeing.
                </p>
                <div className="p-4 rounded-xl bg-white border border-slate-200/90 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                  <HeartHandshake className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                  <span>
                    However, lifestyle changes alone cannot replace medical treatment for active psoriasis.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── RELATED MEDICAL SKIN CARE TREATMENTS ─── */}
      <section className="w-full bg-slate-50/70 py-14 sm:py-16 border-y border-slate-200/70">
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
                whileHover={{ y: -6 }}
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. T. AMEEGA JOLLY per PDF Page 6) ─── */}
      <TreatmentCtaBanner
        badgeText="MEDICAL SKIN CARE CONSULTATION"
        titlePrefix="Dealing With Persistent Scaling,"
        highlightWord="Itching or Skin Patches?"
        titleSuffix=""
        subtitle="Recurring dry patches, redness and scaling deserve proper medical attention. A dermatology consultation at Jerush Dentofacial & Cosmetic Laser Centre can help identify whether the condition is psoriasis and guide an appropriate management plan."
        primaryBtnText="Book a Dermatology Consultation"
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
