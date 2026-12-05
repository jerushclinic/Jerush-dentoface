import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  ShieldCheck, MapPin, Stethoscope, Sun, Sparkles, Crosshair
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/medical-skin-care/excimer-laser-therapy';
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
  { value: '308 nm UVB', label: 'Targeted Wavelength Precision' },
  { value: 'Patch-Focused', label: 'Limits Healthy Skin Exposure' },
  { value: 'Guided Course', label: 'Dose-Monitored Clinical Visits' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'science', label: 'The Science Behind 308 nm' },
  { id: 'conditions', label: 'Skin Conditions' },
  { id: 'how-performed', label: 'How It Is Performed' },
  { id: 'vitiligo-action', label: 'During Vitiligo Care' },
  { id: 'sessions-monitoring', label: 'Sessions & Monitoring' },
  { id: 'comparison', label: 'Excimer vs Phototherapy' },
  { id: 'before-after-care', label: 'Before & After Skin Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Skin Conditions That May Benefit from PDF Page 2 (All 768x768 Square)
const CONDITIONS = [
  {
    id: 'vitiligo',
    number: '01',
    title: 'Vitiligo',
    desc: 'Targeted UVB exposure may encourage repigmentation in selected white patches, particularly in localised disease.',
    image: `${IMG_BASE}/vitiligo.webp`,
    alt: 'Targeted 308 nm UVB excimer laser care for localised vitiligo patches'
  },
  {
    id: 'localised-psoriasis',
    number: '02',
    title: 'Localised Psoriasis',
    desc: 'May help reduce inflammation and scaling in selected small or difficult-to-treat patches.',
    image: `${IMG_BASE}/localised.webp`,
    alt: 'Localised psoriasis patch targeted with controlled 308 nm excimer UVB'
  },
  {
    id: 'selected-inflammatory',
    number: '03',
    title: 'Selected Inflammatory Skin Conditions',
    desc: 'Certain other conditions may be considered by a dermatologist, depending on the diagnosis and available evidence.',
    image: `${IMG_BASE}/selected-inflammatory.webp`,
    alt: 'Selected inflammatory dermatological patches evaluated for targeted UVB therapy'
  },
  {
    id: 'small-areas',
    number: '04',
    title: 'Small Treatment Areas',
    desc: 'Particularly useful when treatment needs to be concentrated on specific affected patches.',
    image: `${IMG_BASE}/small-treatment.webp`,
    alt: 'Concentrated excimer handpiece light delivery on small affected skin patches'
  }
];

// 5 Clinical Session Steps from PDF Page 2
const SESSION_STEPS = [
  { step: '01', text: 'The affected skin is identified and prepared.' },
  { step: '02', text: 'Protective eyewear is provided when required.' },
  { step: '03', text: 'The handpiece is positioned over the selected patch.' },
  { step: '04', text: 'Controlled 308 nm UVB energy is delivered for a calculated duration.' },
  { step: '05', text: 'The treated skin is monitored for its response.' }
];

// 5 Follow-Up Monitoring Points from PDF Page 3
const MONITORING_POINTS = [
  'Compare the treated patches with earlier photographs.',
  'Monitor changes in pigmentation or inflammation.',
  'Check for redness, sensitivity or other skin reactions.',
  'Adjust the UVB dose according to tolerance and response.',
  'Decide whether to continue, modify or stop treatment.'
];

// Comparison Table Rows from PDF Page 4
const COMPARISON_ROWS = [
  {
    feature: 'Light delivery',
    excimer: 'Targeted 308 nm UVB',
    conventional: 'Usually narrowband UVB at 311–313 nm'
  },
  {
    feature: 'Treatment area',
    excimer: 'Selected patches',
    conventional: 'Larger areas of skin'
  },
  {
    feature: 'Exposure',
    excimer: 'Focused on affected areas',
    conventional: 'May expose surrounding healthy skin'
  },
  {
    feature: 'Typical use',
    excimer: 'Localised conditions',
    conventional: 'More widespread skin conditions'
  },
  {
    feature: 'Session planning',
    excimer: 'Based on individual patches',
    conventional: 'Based on overall treatment area and response'
  }
];

// Before & After Skin Care Points from PDF Page 4
const BEFORE_CARE = [
  'Inform the dermatologist about medicines and topical products being used.',
  'Avoid applying irritating products to the treatment area unless advised.',
  'Report any history of unusual sun sensitivity or previous phototherapy reactions.'
];

const AFTER_CARE = [
  'Follow the prescribed moisturising and skin-care routine.',
  'Avoid additional UV exposure, including tanning beds.',
  'Protect treated areas from excessive sunlight.',
  'Do not scratch or irritate the treated skin.',
  'Report blistering, significant pain or persistent redness.'
];

// 7 Verbatim FAQs from PDF Page 5 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. What is Excimer Laser Therapy used for?',
    a: 'It is commonly used for selected cases of vitiligo and localised psoriasis. Other dermatological uses may be considered depending on the diagnosis and clinical suitability.'
  },
  {
    q: '2. Is Excimer Laser Therapy painful?',
    a: 'Most patients tolerate the treatment well. Some may experience warmth, mild redness or temporary sensitivity in the treated area.'
  },
  {
    q: '3. How many sessions are required?',
    a: 'Multiple sessions are generally needed. The number depends on the condition, treatment area and response to therapy.'
  },
  {
    q: '4. Can Excimer Laser restore skin colour in vitiligo?',
    a: 'It may encourage repigmentation in selected vitiligo patches. The response varies, and complete restoration of natural skin colour cannot be guaranteed.'
  },
  {
    q: '5. Is Excimer Laser better than regular phototherapy?',
    a: 'It is more targeted and may be useful for localised patches. Conventional narrowband UVB may be more appropriate when larger areas of skin are affected.'
  },
  {
    q: '6. Are there any side effects?',
    a: 'Temporary redness, warmth and irritation may occur. Excessive exposure can cause burns, blistering and pigmentation changes. Treatment doses must be carefully monitored.'
  },
  {
    q: '7. Can Excimer Laser permanently cure psoriasis or vitiligo?',
    a: 'No. It may help control selected symptoms or encourage repigmentation, but it does not provide a guaranteed permanent cure. Ongoing management may be necessary.'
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
    title: 'Vitiligo Treatment',
    subtitle: "Clinical dermatology, Wood's lamp evaluation, topical care and repigmentation guidance",
    image: `${MEDICAL_SKIN_BASE}/vitiligo-treatment/vitiligo.webp`,
    path: '/skin-care/medical-skin-care/vitiligo-treatment'
  },
  {
    title: 'Keloid Treatment',
    subtitle: 'Specialist-led evaluation and multimodal management for raised scars',
    image: `${MEDICAL_SKIN_BASE}/keloid-treatment/keloid-treatment.webp`,
    path: '/treatments/keloid-treatment'
  }
];

export default function ExcimerLaserTherapyPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = TABS.map(t => t.id);
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  useEffect(() => {
    document.title = 'Excimer Laser Therapy for Vitiligo & Psoriasis | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn about 308 nm Excimer Laser Therapy for selected vitiligo and psoriasis patches. Explore treatment sessions, benefits and skin care at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Excimer Laser Therapy, 308 nm excimer laser, excimer laser for vitiligo, excimer laser for psoriasis, targeted UVB treatment, dermatology laser therapy, Excimer laser treatment in Nagercoil, vitiligo laser treatment in Kanyakumari, excimer laser near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-excimer-laser-therapy';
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
      const existingScript = document.getElementById('faq-schema-excimer-laser-therapy');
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

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Excimer Laser Therapy"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Medical Skin Care',
            path: '/treatments?category=cosmetic&sub=Medical%20Skin%20Care'
          },
          { label: 'Excimer Laser Therapy', active: true }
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
                  Excimer Laser{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Therapy
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Excimer Laser Therapy is a targeted light-based treatment used in dermatology to manage selected skin conditions, particularly localised vitiligo and certain inflammatory skin disorders such as psoriasis.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    The treatment commonly uses a 308 nm wavelength of ultraviolet B (UVB) light to deliver controlled energy directly to affected areas. Unlike conventional phototherapy, which may expose larger areas of the body, targeted excimer treatment focuses on specific patches while limiting exposure to surrounding healthy skin.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , Excimer Laser Therapy can be considered for suitable patients following a dermatological evaluation. The treatment plan depends on the skin condition, affected area, skin response and medical history.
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
                      src={`${IMG_BASE}/excimer-laser-therapy.webp`}
                      alt="308 nm excimer laser therapy for targeted dermatological treatment"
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
        treatmentName="Excimer Laser Therapy"
        title="Book a Dermatology"
        highlightWord="Consultation"
        subtitle="Find out whether targeted 308 nm UVB Excimer Laser Therapy is suitable for your localised vitiligo or psoriasis patches across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Dubai / Fujairah (UAE)."
        features={[
          {
            icon: Crosshair,
            title: '308 nm Targeted Beam',
            desc: 'Focuses controlled UVB light directly on affected patches while sparing healthy skin.'
          },
          {
            icon: Stethoscope,
            title: 'Individual Dose Planning',
            desc: 'Starting dose and session cadence tailored to your diagnosis and skin response.'
          },
          {
            icon: ShieldCheck,
            title: 'Monitored Follow-Up',
            desc: 'Photographic tracking, tolerance checks and safe dose adjustments at each visit.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Dermatological light-therapy care in Thuckalay HQ, Trichy, Chennai and UAE.'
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

      {/* ─── STICKY IN-PAGE SECTION NAVIGATION (ALL 8 SECTIONS) ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: THE SCIENCE BEHIND TARGETED UVB TREATMENT ─── */}
      <section id="science" className="w-full bg-white py-14 sm:py-18 lg:py-20">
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
                  308 nm Photobiology
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  The Science Behind{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Targeted UVB Treatment
                  </span>
                </h2>
              </div>

              <div className="space-y-3.5 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  The excimer laser delivers a concentrated beam of ultraviolet B light at a wavelength of 308 nm. This light interacts with the affected skin and helps regulate certain immune and inflammatory responses.
                </p>
                <p>
                  The treatment is localised, allowing the dermatologist to focus on individual patches rather than treating the entire body.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/85 space-y-1.5">
                  <div className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky">
                    For Vitiligo
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Targeted UVB exposure may stimulate repigmentation by encouraging pigment-producing cells to become active and migrate into affected areas.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/85 space-y-1.5">
                  <div className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky">
                    For Selected Psoriasis
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    For selected psoriasis cases, it can help reduce inflammation and slow excessive skin-cell activity.
                  </p>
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
                    src={`${IMG_BASE}/the-science-behind.webp`}
                    alt="308 nm targeted ultraviolet B light interacting with localised skin patches"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: SKIN CONDITIONS THAT MAY BENEFIT ─── */}
      <section
        id="conditions"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Clinical Indications
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Skin Conditions That{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                May Benefit
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Excimer Laser Therapy is used for selected dermatological conditions. Its suitability depends on the diagnosis, location and extent of the affected skin.
            </p>
          </motion.div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {CONDITIONS.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -5 }}
                className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky mb-1">
                    Indication {item.number}
                  </span>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: HOW IS THE TREATMENT PERFORMED? ─── */}
      <section id="how-performed" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden bg-white shadow-xl border border-slate-200/80 p-2 max-w-md mx-auto lg:max-w-none">
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={`${IMG_BASE}/treatment-performed.webp`}
                    alt="In-clinic excimer laser therapy session performed with protective eyewear"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                  In-Clinic Procedure
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  How Is the Treatment{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Performed?
                  </span>
                </h2>
              </div>

              <div className="space-y-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  The procedure is generally performed in a dermatology clinic using a specialised excimer laser system.
                </p>
                <p>
                  Before treatment, the dermatologist examines the affected area and determines an appropriate starting dose based on the condition, skin characteristics and treatment history.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="font-headline font-bold text-xs uppercase tracking-wider text-brandBlue">
                  During the Session
                </div>
                {SESSION_STEPS.map(item => (
                  <div
                    key={item.step}
                    className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex items-start gap-3.5"
                  >
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-bold text-xs flex items-center justify-center shrink-0">
                      {item.step}
                    </span>
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-0.5">
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: WHAT HAPPENS DURING VITILIGO TREATMENT? ─── */}
      <section
        id="vitiligo-action"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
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
                  Repigmentation Response
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  What Happens During{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Vitiligo Treatment?
                  </span>
                </h2>
              </div>

              <div className="space-y-3.5 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  For patients with localised vitiligo, excimer laser treatment aims to stimulate repigmentation within the affected patches. The 308 nm UVB light may encourage melanocyte activity and the movement of pigment-producing cells into areas where pigmentation has been lost.
                </p>
                <p>
                  Early signs of improvement may include small areas of pigmentation appearing around hair follicles or at the edges of the treated patch. These changes generally develop gradually.
                </p>
                <p>
                  The face and trunk may respond differently from areas such as the fingertips, toes and other regions with limited hair follicles. Treatment response also varies according to the duration and activity of vitiligo.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs text-xs sm:text-sm text-slate-700 leading-relaxed">
                Complete repigmentation cannot be guaranteed, and maintenance or additional treatment may be needed.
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
                    src={`${IMG_BASE}/during-treatment.webp`}
                    alt="Gradual repigmentation response during localised vitiligo excimer laser treatment"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: TREATMENT SESSIONS AND PROGRESS MONITORING ─── */}
      <section id="sessions-monitoring" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden bg-white shadow-xl border border-slate-200/80 p-2 max-w-md mx-auto lg:max-w-none">
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={`${IMG_BASE}/monitor-changes.webp`}
                    alt="Dermatologist monitoring pigmentation progress and adjusting UVB dose across visits"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                  Clinical Follow-Up
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Treatment Sessions and{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Progress Monitoring
                  </span>
                </h2>
              </div>

              <div className="space-y-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Excimer Laser Therapy is generally performed as a course of treatments rather than a single session.
                </p>
                <p>
                  The number and frequency of sessions depend on the skin condition, treatment area and response to previous sessions. Many patients require repeated visits over several weeks or longer.
                </p>
              </div>

              <div>
                <div className="font-headline font-bold text-xs uppercase tracking-wider text-brandBlue mb-3">
                  During Follow-Up, the Dermatologist May
                </div>
                <ul className="space-y-2.5">
                  {MONITORING_POINTS.map((point, idx) => (
                    <li
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-start gap-3 text-xs sm:text-sm text-slate-700"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0 mt-2" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: EXCIMER LASER VS CONVENTIONAL PHOTOTHERAPY ─── */}
      <section
        id="comparison"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Light Delivery Comparison
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Excimer Laser vs{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Conventional Phototherapy
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Both treatments use ultraviolet light, but the way they deliver it differs.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white border border-slate-200/90 shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] text-white">
                        <th className="py-4 px-4 sm:px-5 font-headline font-bold text-xs uppercase tracking-wider">
                          Feature
                        </th>
                        <th className="py-4 px-4 sm:px-5 font-headline font-bold text-xs uppercase tracking-wider text-brandSky">
                          Excimer Laser
                        </th>
                        <th className="py-4 px-4 sm:px-5 font-headline font-bold text-xs uppercase tracking-wider">
                          Conventional UVB Phototherapy
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                      {COMPARISON_ROWS.map((row, idx) => (
                        <tr key={idx} className="hover:bg-sky-50/35 transition-colors">
                          <td className="py-3.5 px-4 sm:px-5 font-headline font-bold text-slate-900">
                            {row.feature}
                          </td>
                          <td className="py-3.5 px-4 sm:px-5 text-brandBlue font-semibold">
                            {row.excimer}
                          </td>
                          <td className="py-3.5 px-4 sm:px-5 text-slate-600">
                            {row.conventional}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-white shadow-xl border border-slate-200/80 p-2">
                <div className="aspect-[3/2] w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={`${IMG_BASE}/compare.webp`}
                    alt="Comparing targeted 308 nm excimer laser with conventional narrowband UVB phototherapy"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 7: SKIN CARE BEFORE AND AFTER EACH SESSION ─── */}
      <section id="before-after-care" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Treatment Tolerance &amp; Comfort
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Skin Care Before and{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                After Each Session
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Appropriate skin care helps minimise irritation and supports treatment tolerance.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Before Treatment */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-slate-50/75 border border-slate-200/90 shadow-md overflow-hidden flex flex-col"
            >
              <div className="p-5 sm:p-6 pb-0">
                <div className="aspect-square w-full max-w-sm mx-auto rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                  <img
                    src={`${IMG_BASE}/before-treatment.webp`}
                    alt="Pre-session skin preparation before excimer laser therapy"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col space-y-4">
                <div>
                  <span className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky block mb-1">
                    Preparation
                  </span>
                  <h3 className="font-headline font-extrabold text-xl text-slate-900">
                    Before Treatment
                  </h3>
                </div>
                <ul className="space-y-3">
                  {BEFORE_CARE.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandBlue shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* After Treatment */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-slate-50/75 border border-slate-200/90 shadow-md overflow-hidden flex flex-col"
            >
              <div className="p-5 sm:p-6 pb-0">
                <div className="aspect-square w-full max-w-sm mx-auto rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                  <img
                    src={`${IMG_BASE}/after%20treatment.webp`}
                    alt="Post-session soothing moisturiser and sun protection after excimer laser therapy"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col space-y-4">
                <div>
                  <span className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky block mb-1">
                    Post-Session Care
                  </span>
                  <h3 className="font-headline font-extrabold text-xl text-slate-900">
                    After Treatment
                  </h3>
                </div>
                <ul className="space-y-3">
                  {AFTER_CARE.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. T. AMEEGA JOLLY per PDF Page 6) ─── */}
      <TreatmentCtaBanner
        badgeText="TARGETED 308 NM UVB CARE"
        titlePrefix="Looking for Targeted Treatment"
        highlightWord="for Skin Patches?"
        titleSuffix=""
        subtitle="Whether you are managing localised vitiligo or selected psoriasis patches, a dermatological assessment at Jerush Dentofacial & Cosmetic Laser Centre can help determine whether targeted UVB treatment is appropriate."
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
