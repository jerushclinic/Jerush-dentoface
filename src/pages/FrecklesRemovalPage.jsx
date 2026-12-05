import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Sun, ScanSearch, CheckCircle2
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/acne-pigmentation-pimple-care/freckles-removal';

const STATS = [
  { value: '4 Care Modalities', label: 'Laser, IPL, Peels & Topicals' },
  { value: 'Spot Evaluation', label: 'Distinguishes Lesion Types' },
  { value: 'UV Prevention', label: 'SPF 30–50+ Aftercare Plan' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'why-appear', label: 'Why They Appear' },
  { id: 'approaches', label: 'Treatment Approaches' },
  { id: 'post-care', label: 'Aftercare Guide' },
  { id: 'results', label: 'Expected Results' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Contributors from PDF Page 1
const FRECKLE_CAUSES = [
  {
    id: 'sun-exposure',
    number: '01',
    title: 'Sun Exposure',
    tag: 'Primary UV Darkener',
    desc: 'UV radiation can make existing freckles darker and more noticeable.',
    insight: 'Cheeks and nasal bridge absorb concentrated ultraviolet light during daily sun exposure, making brown spots stand out.'
  },
  {
    id: 'genetic-tendency',
    number: '02',
    title: 'Genetic Tendency',
    tag: 'Inherited Factor',
    desc: 'Some individuals naturally have a greater tendency to develop freckles.',
    insight: 'Because genetic predisposition encourages pigment clustering, new spots may appear unless ongoing photoprotection is maintained.'
  },
  {
    id: 'sun-sensitive',
    number: '03',
    title: 'Fair or Sun-Sensitive Skin',
    tag: 'Lower UV Threshold',
    desc: 'Freckles are commonly seen in people whose skin is more sensitive to sunlight.',
    insight: 'Gentle wavelengths and conservative test parameters keep surrounding sensitive skin calm and well protected.'
  },
  {
    id: 'repeated-uv',
    number: '04',
    title: 'Repeated UV Exposure',
    tag: 'Cumulative Sunlight',
    desc: 'Spending extended periods outdoors without adequate sun protection can contribute to the development of additional freckles.',
    insight: 'Reapplying SPF and wearing physical shade (hats or umbrellas) helps prevent fresh freckles after clearing sessions.'
  }
];

// 4 Clinical Approaches from PDF Page 2 (768x768 Square Images)
const TREATMENT_APPROACHES = [
  {
    number: '01',
    group: 'energy',
    title: 'Laser Pigmentation Treatment',
    badge: 'Selective Melanin Targeting',
    desc: 'Selected laser treatments can target pigment within freckles and may help reduce their appearance. The type of laser and settings need to be chosen carefully to minimise the risk of burns, irritation or post-inflammatory pigmentation.',
    safetyNote: 'Parameters tuned conservatively per skin phototype.',
    image: `${IMG_BASE}/laser-pigmentation-treatment.webp`,
    alt: 'Targeted clinical laser pigmentation session focused on facial freckles with patient eye protection',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    number: '02',
    group: 'energy',
    title: 'Intense Pulsed Light (IPL)',
    badge: 'Superficial Light Pulses',
    desc: 'IPL uses controlled pulses of light to target certain forms of superficial pigmentation. It may be considered for suitable freckles and sun-related spots after assessing the skin.',
    safetyNote: 'Suitability verified first according to skin tone & lesion contrast.',
    image: `${IMG_BASE}/ipl.webp`,
    alt: 'Clinician performing Intense Pulsed Light (IPL) procedure for superficial freckles and sun spots',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    number: '03',
    group: 'topical',
    title: 'Chemical Peels',
    badge: 'Surface Cell Renewal',
    desc: 'Selected superficial chemical peels may help improve surface pigmentation and overall skin appearance. The peel strength and ingredients must be appropriate for the patient’s skin sensitivity.',
    safetyNote: 'Superficial gentle formulations prevent barrier flare-ups.',
    image: `${IMG_BASE}/chemical-peel.webp`,
    alt: 'Controlled clinical superficial chemical peel applied gently for facial freckles and brightness',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    number: '04',
    group: 'topical',
    title: 'Pigment-Control Skincare',
    badge: 'Vitamin C & Azelaic Care',
    desc: 'Dermatologist-recommended ingredients such as vitamin C, azelaic acid and other pigment control products may support the management of uneven skin tone. These may be used alongside or independently of professional procedures.',
    safetyNote: 'Supports fade consistency alongside daily sunscreen.',
    image: `${IMG_BASE}/pigment-control-skincare.webp`,
    alt: 'Dermatologist selecting pigment-control skincare such as vitamin C and azelaic acid serums',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

// 6 Post-Treatment Protection Measures from PDF Page 3 (768x768 Square Images)
const AFTERCARE_MEASURES = [
  {
    id: 'broad-spf',
    step: '01',
    title: 'Daily SPF 30–50+',
    rule: 'Apply broad-spectrum SPF 30–50+ sunscreen daily.',
    type: 'Essential Protection',
    isAvoid: false,
    image: `${IMG_BASE}/apply-broad.webp`,
    alt: 'Woman with facial freckles applying broad-spectrum SPF 30 to 50+ sunscreen cream'
  },
  {
    id: 'reapply-spf',
    step: '02',
    title: 'Outdoor Reapplication',
    rule: 'Reapply sunscreen as directed, especially when outdoors.',
    type: 'Outdoor Routine',
    isAvoid: false,
    image: `${IMG_BASE}/reapply.webp`,
    alt: 'Patient wearing wide-brimmed hat outdoors reapplying protective facial sunscreen'
  },
  {
    id: 'physical-shade',
    step: '03',
    title: 'Hats & Physical Shade',
    rule: 'Use a hat, umbrella or other physical sun protection.',
    type: 'Barrier Shield',
    isAvoid: false,
    image: `${IMG_BASE}/use-hat.webp`,
    alt: 'Sun protection using wide-brimmed hat and reflective umbrella to shield facial skin'
  },
  {
    id: 'avoid-peak-uv',
    step: '04',
    title: 'Avoid Peak Daylight',
    rule: 'Avoid excessive sun exposure during peak daylight hours.',
    type: 'Timing Habit',
    isAvoid: false,
    image: `${IMG_BASE}/avoid-sun-exposure.webp`,
    alt: 'Shielding face from intense midday daylight exposure to protect healing skin'
  },
  {
    id: 'recommended-routine',
    step: '05',
    title: 'Clinician Routine',
    rule: 'Follow the recommended skincare routine after professional treatment.',
    type: 'Recovery Support',
    isAvoid: false,
    image: `${IMG_BASE}/recommended-skincare.webp`,
    alt: 'Following prescribed post-procedure soothing and hydrating facial serum care'
  },
  {
    id: 'avoid-scrubs',
    step: '06',
    title: 'No Harsh Scrubs or Bleach',
    rule: 'Avoid harsh scrubs and unprescribed bleaching products.',
    type: 'Avoid Habit',
    isAvoid: true,
    image: `${IMG_BASE}/avoid-harsh-scrubs.webp`,
    alt: 'Illustration cautioning against abrasive granular facial scrubs and unprescribed bleaching creams'
  }
];

// 3 Realistic Outcome Pillars from PDF Page 3
const RESULT_EXPECTATIONS = [
  {
    title: 'Spot Visibility Reduction',
    desc: 'Freckles removal treatment aims to reduce the visibility of selected pigmented spots and create a more even-looking complexion.'
  },
  {
    title: 'Variable Response & Sessions',
    desc: 'Results vary according to pigmentation depth, skin type, treatment method and individual response. Some freckles lighten faster, while others may need multiple sessions.'
  },
  {
    title: 'Photoprotection Maintenance',
    desc: 'New freckles can also develop with continued sun exposure, so maintenance skincare and daily sun protection remain essential.'
  }
];

// All 6 FAQs from PDF Page 4
const FAQS = [
  {
    q: '1. Can freckles be completely removed?',
    a: 'Selected freckles can often be lightened or reduced with suitable treatments. However, complete permanent removal cannot be guaranteed, and new freckles may develop with sun exposure.'
  },
  {
    q: '2. Is laser treatment effective for freckles?',
    a: 'Certain laser treatments can target superficial pigmentation and may improve the appearance of freckles. The appropriate laser depends on the skin type and pigmentation characteristics.'
  },
  {
    q: '3. How many sessions are required?',
    a: 'The number of sessions varies according to the number, depth and distribution of freckles and the treatment selected. Some spots may respond in fewer sessions than others.'
  },
  {
    q: '4. Can freckles return after treatment?',
    a: 'Yes. Sun exposure and genetic factors can contribute to the development of new freckles or darkening of existing pigmentation.'
  },
  {
    q: '5. Is freckles removal suitable for darker skin tones?',
    a: 'Treatment may be possible, but extra care is required because some laser and light-based procedures can cause unwanted pigmentation changes. A professional assessment is essential.'
  },
  {
    q: '6. Is there downtime after freckles removal?',
    a: 'It depends on the procedure. Some treatments may cause temporary redness, mild swelling, darkening or flaking of the treated spots. Follow the aftercare instructions provided by the treating professional.'
  }
];

// Related Skin Care & Pigmentation Links
const RELATED_SKIN_TREATMENTS = [
  {
    title: 'Uneven Skin Tone Treatment',
    desc: 'Tailored pigment-control actives and peels for sun-induced dark patches and post-acne marks.',
    link: '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone/uneven-skin-tone.webp',
    alt: 'Facial skin tone treatment balancing patchy skin colour',
    badge: 'Complexion Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Melasma Treatment',
    desc: 'Barrier-respectful dermatological plans for facial melasma and visible-light protection.',
    link: '/skin-care/acne-and-pigmentation/melasma-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/melasma/melasma.webp',
    alt: 'Clinical evaluation for facial melasma patterns and pigment triggers',
    badge: 'Melasma Care',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Acne Treatment',
    desc: 'Structured acne protocols calming active pimples and post-inflammatory skin marks.',
    link: '/skin-care/acne-and-pigmentation/acne-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment/acne-treatments.webp',
    alt: 'Clinical dermatological assessment for acne breakouts and pimples',
    badge: 'Breakout Control',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Medical Chemical Peels',
    desc: 'Superficial clinical resurfacing tailored to individual skin sensitivity and pigment depth.',
    link: '/treatments/chemical-peel',
    image: '/images/medical-services/chemical_peels.png',
    alt: 'Superficial medical chemical peel for dullness and surface pigmentation',
    badge: 'Gentle Renewal',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function FrecklesRemovalPage() {
  const navigate = useNavigate();
  const [activeCauseIdx, setActiveCauseIdx] = useState(0);
  const [modalityFilter, setModalityFilter] = useState('all');
  const [checkedAftercare, setCheckedAftercare] = useState(['broad-spf']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Freckles Removal Treatment in Nagercoil & Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for freckles removal in Nagercoil or Kanyakumari? Explore professional options for reducing facial freckles and sun-related pigmentation at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Freckles Removal Treatment, Freckle Removal, Facial Freckles Treatment, Laser Freckle Removal, Brown Spots Treatment, Pigmentation Removal, Freckles Removal in Nagercoil, Freckle Treatment in Kanyakumari, Pigmentation Treatment in Thuckalay';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-freckles-removal';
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
      const existingScript = document.getElementById('faq-schema-freckles-removal');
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

  const toggleAftercareStep = id => {
    setCheckedAftercare(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const visibleApproaches =
    modalityFilter === 'all'
      ? TREATMENT_APPROACHES
      : TREATMENT_APPROACHES.filter(item => item.group === modalityFilter);

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Freckles Removal Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Acne & Pigmentation',
            path: '/treatments?category=cosmetic&sub=Acne%20%26%20Pigmentation%20%2F%20Pimple%20Care'
          },
          { label: 'Freckles Removal', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/30 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.08) 0%, transparent 70%)' }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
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
                  Clearer-Looking Skin.{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    A More Even Complexion.
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Freckles are small, flat, light-brown to dark-brown spots that commonly appear on sun-exposed areas such as the cheeks, nose, forehead and shoulders. They develop due to increased melanin activity and can become more noticeable after exposure to sunlight.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Although freckles are generally harmless, some people prefer to reduce their appearance for a more even-looking complexion. Freckles removal treatment focuses on reducing visible pigmentation through suitable professional procedures and consistent skin protection.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, patients exploring freckles removal treatment in Nagercoil, Kanyakumari, Thuckalay and nearby areas can receive guidance based on their skin type, pigmentation pattern and individual concerns.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 hover:scale-[1.02] active:scale-[0.98] transition-all group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Book Your Skin Consultation</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </button>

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
                  <span>Laser, IPL, Peels &amp; Pigment Serums</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Spot Assessment Before Any Procedure</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Thuckalay, Trichy, Chennai &amp; UAE</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Signature Aspect-Square Hero Image Card (100% Clean, Unobstructed) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-5 relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-tr from-brandSky/20 via-brandBlue/15 to-transparent rounded-3xl blur-2xl -z-10" />
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-2xl p-2.5 sm:p-3 group">
                <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square">
                  <img
                    src={`${IMG_BASE}/clearer-looking-skin.webp`}
                    alt="Woman with facial freckles consulting for clearer-looking skin and even complexion"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP SKIN CONSULTATION BOOKING SECTION ─── */}
      <TreatmentAppointmentForm
        treatmentName="Freckles Removal Treatment"
        title="Book Your Skin"
        highlightWord="Consultation"
        subtitle="Explore careful spot evaluation and freckles management across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: ScanSearch,
            title: 'Pre-Procedure Spot Check',
            desc: 'Distinguishes ordinary freckles from sunspots and unusual pigmented lesions.'
          },
          {
            icon: ShieldCheck,
            title: 'Skin-Tone Safe Settings',
            desc: 'Selects appropriate light, laser or peel strengths calibrated for your skin phototype.'
          },
          {
            icon: Sun,
            title: 'SPF & Relapse Defence',
            desc: 'Guides structured sun protection to reduce darkening and new freckle formation.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Trusted clinical consultations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
          }
        ]}
      />

      {/* ─── SIGNATURE KEY STATS BAR ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white relative z-10">
          {STATS.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="space-y-1"
            >
              <p className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </p>
              <p className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── STICKY SECTION NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: Why Do Freckles Appear? (Interactive 4-Factor Diagram Split) ─── */}
      <section
        id="why-appear"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* Left Column: Clean 1:1 Freckles Causes Diagram Photo (768x768) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100">
                  <img
                    src={`${IMG_BASE}/freckles-appears.webp`}
                    alt="Visual breakdown of sun exposure, genetics, skin sensitivity, and outdoor UV causing facial freckles"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Column: Interactive Cause Cards + Lesion Screening Notice */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Melanin Response Triggers
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Why Do{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Freckles Appear?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Freckles develop when pigment-producing cells respond to sunlight by increasing melanin in certain areas of the skin. They are often influenced by genetics and may become darker during periods of greater sun exposure.
                </p>
              </div>

              {/* Interactive Accordion Cause Selector */}
              <div className="space-y-2.5">
                {FRECKLE_CAUSES.map((cause, idx) => {
                  const isOpen = activeCauseIdx === idx;
                  return (
                    <div
                      key={cause.id}
                      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                        isOpen
                          ? 'bg-white border-brandSky/70 shadow-md ring-2 ring-brandSky/15'
                          : 'bg-white/75 border-slate-200/80 hover:bg-white hover:border-brandSky/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveCauseIdx(idx)}
                        className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg font-headline font-bold text-xs flex items-center justify-center shrink-0 ${
                              isOpen
                                ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {cause.number}
                          </span>
                          <div className="min-w-0">
                            <span className={`font-headline font-bold text-sm sm:text-base ${isOpen ? 'text-brandBlue' : 'text-slate-900'}`}>
                              {cause.title}
                            </span>
                            <span className="ml-2 text-[10px] font-headline font-bold uppercase tracking-wider text-slate-400 hidden sm:inline">
                              • {cause.tag}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-brandBlue' : 'text-slate-400'}`} />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-1.5 text-xs sm:text-sm text-slate-600">
                              <p className="font-medium text-slate-800">{cause.desc}</p>
                              <p className="text-slate-500 text-xs">{cause.insight}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-sky-50/75 border border-brandSky/25 flex items-start gap-3">
                <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                  Freckles should be distinguished from other pigmented spots, including sunspots and certain skin lesions. A professional skin examination is important before starting any removal procedure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: Professional Approaches to Freckles Removal (Filterable Horizontal 2x2 Modalities) ─── */}
      <section
        id="approaches"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Dermatologist-Selected Modalities
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Professional Approaches to{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Freckles Removal
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                The appropriate treatment depends on the colour, depth, number and distribution of freckles, as well as your skin type.
              </p>
            </div>

            {/* Modality Filter Pills */}
            <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-slate-100 border border-slate-200 shrink-0 self-start md:self-auto">
              {[
                { key: 'all', label: 'All Options (4)' },
                { key: 'energy', label: 'Laser & IPL (2)' },
                { key: 'topical', label: 'Peels & Serums (2)' }
              ].map(btn => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setModalityFilter(btn.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-all cursor-pointer ${
                    modalityFilter === btn.key
                      ? 'bg-brandBlue text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleApproaches.map(item => (
              <motion.div
                layout
                key={item.number}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col sm:flex-row gap-5 p-4 sm:p-5 rounded-3xl bg-slate-50/70 border border-slate-200/90 hover:bg-white hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group items-center"
              >
                {/* Clean 1:1 Square Visual */}
                <div className="w-full sm:w-44 md:w-48 shrink-0">
                  <div className="rounded-2xl overflow-hidden bg-white aspect-square border border-slate-200/80 shadow-sm">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Modality Details */}
                <div className="flex-1 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                    <span className="text-xs font-headline font-extrabold text-slate-400">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {item.desc}
                  </p>

                  <div className="pt-2 border-t border-slate-200/70 flex items-start gap-2 text-xs text-slate-700 font-medium">
                    <ShieldCheck className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <span>{item.safetyNote}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Safety Spot-Screening Advisory Bar */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F172A] text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 text-brandSky flex items-center justify-center shrink-0">
              <ScanSearch className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-left">
              <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-brandSky block">
                Clinical Safety Priority
              </span>
              <p className="text-slate-100 text-xs sm:text-sm leading-relaxed">
                Not every brown spot is a freckle, and not every pigmentation treatment is suitable for all skin types. New, changing, irregular or unusual pigmented spots should be examined by a dermatologist before cosmetic treatment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: Protecting Your Skin After Treatment (Interactive 6-Photo Aftercare Checklist Grid) ─── */}
      <section
        id="post-care"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Post-Procedure Sun Defence
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Protecting Your Skin{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  After Treatment
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Sun protection plays an important role in preventing treated freckles from becoming darker or new pigmentation from developing.
              </p>
            </div>

            {/* Interactive Aftercare Readiness Progress Badge */}
            <div className="px-4 py-2.5 rounded-2xl bg-white border border-brandSky/40 shadow-sm shrink-0 self-start md:self-auto">
              <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-slate-400 block">
                Aftercare Checklist Reviewed
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brandBlue to-brandSky transition-all duration-300"
                    style={{ width: `${(checkedAftercare.length / AFTERCARE_MEASURES.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-headline font-bold text-brandBlue">
                  {checkedAftercare.length} / {AFTERCARE_MEASURES.length}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {AFTERCARE_MEASURES.map((item, idx) => {
              const isChecked = checkedAftercare.includes(item.id);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => toggleAftercareStep(item.id)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  whileHover={{ y: -4 }}
                  className={`flex flex-col text-left bg-white rounded-3xl overflow-hidden border transition-all duration-300 group cursor-pointer ${
                    isChecked
                      ? 'border-brandSky/70 shadow-lg ring-2 ring-brandSky/20'
                      : 'border-slate-200/90 shadow-sm hover:shadow-xl hover:border-brandSky/50'
                  }`}
                >
                  {/* Clean 1:1 Square Visual (768x768 exact match, zero overlays inside image) */}
                  <div className="p-3 pb-0 w-full">
                    <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-5 flex flex-col flex-1 justify-between w-full space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            item.isAvoid
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-sky-50 text-brandBlue border-brandBlue/20'
                          }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-xs font-headline font-extrabold text-slate-400">
                          {item.step}
                        </span>
                      </div>

                      <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1.5">
                        {item.rule}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                      <span className={isChecked ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                        {isChecked ? 'Habit Marked Done' : 'Tap to mark habit'}
                      </span>
                      <CheckCircle2
                        className={`w-4 h-4 transition-colors ${
                          isChecked ? 'text-emerald-500' : 'text-slate-300'
                        }`}
                      />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: What Results Can You Expect? (Clean 16:9 Outcome Split Showcase) ─── */}
      <section
        id="results"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-50 via-white to-sky-50/30 rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

              {/* Left Column: Title + 3 Outcome Pillars */}
              <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Realistic Treatment Outcomes
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    What Results{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Can You Expect?
                    </span>
                  </h2>
                </div>

                <div className="space-y-3">
                  {RESULT_EXPECTATIONS.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3"
                    >
                      <div className="w-7 h-7 rounded-lg bg-sky-50 border border-brandSky/25 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-headline font-bold text-sm text-slate-900">
                          {point.title}
                        </h3>
                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                          {point.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Clean 16:9 Outcome Photo (1024x576 Exact Match) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55 }}
                className="lg:col-span-6 order-1 lg:order-2"
              >
                <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-md p-2.5 sm:p-3 group">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100">
                    <img
                      src={`${IMG_BASE}/result-expect.webp`}
                      alt="Expected lightening of facial freckles across targeted light, peel, and pigment-control sessions"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
                <p className="mt-3 text-center text-xs text-slate-500 font-medium">
                  Individual spot clearance varies according to pigment depth, session schedule, and consistent SPF protection.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED SKIN CARE & PIGMENTATION TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/70 via-sky-50/15 to-white relative border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Skin Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Related Pigmentation &amp;{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Skin Treatments
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Explore complementary dermatological care available across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_SKIN_TREATMENTS.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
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
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: Frequently Asked Questions About Freckles Removal ─── */}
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
                About Freckles Removal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers regarding treatment effectiveness, session numbers, recurrence triggers, darker skin tones and recovery expectations.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isExpanded = expandedFaq === index;
              return (
                <motion.div
                  key={index}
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. C. BINILA BLADBIN) ─── */}
      <TreatmentCtaBanner
        badgeText="CLINICAL FRECKLE & PIGMENT CARE"
        titlePrefix="Concerned About Visible Freckles or"
        highlightWord="Brown Spots?"
        titleSuffix=""
        subtitle="If freckles make your skin tone look uneven, the right approach begins with understanding the type of pigmentation. At Jerush Dentofacial & Cosmetic Laser Centre, a skin consultation can help identify suitable options for managing visible freckles and maintaining healthier-looking skin."
        primaryBtnText="Book Your Skin Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-binila-portrait.webp"
        doctorName="DR. C. BINILA BLADBIN"
        doctorRole="Director & Cosmetic Laser Specialist"
        doctorAlt="DR. C. BINILA BLADBIN - Director & Cosmetic Laser Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
