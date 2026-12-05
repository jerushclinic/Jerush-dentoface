import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Sun, Palette, SlidersHorizontal, Ban
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone';

const STATS = [
  { value: '4 Core Causes', label: 'UV, Hormones, Irritation & Age' },
  { value: 'Tailored Actives', label: 'Calibrated by Pigment Depth' },
  { value: 'Gradual Clarity', label: 'Barrier-First Steady Renewal' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'causes', label: 'Root Causes' },
  { id: 'concerns', label: 'Common Concerns' },
  { id: 'approaches', label: 'Treatment Approaches' },
  { id: 'routine', label: 'Daily Routine' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Causes of Uneven Skin Tone from PDF Pages 1–2 (768x768 Square Images)
const TONE_CAUSES = [
  {
    id: 'sun-exposure',
    number: '01',
    title: 'Sun Exposure',
    tag: 'UV Melanin Stimulation',
    desc: 'UV radiation can increase melanin production and cause darker patches.',
    clinicalNote: 'Cheeks, forehead, and upper lip absorb chronic daily sunlight even during brief outdoor commutes, amplifying patch contrast.',
    image: `${IMG_BASE}/sun-exposure.webp`,
    alt: 'Ultraviolet sunlight triggering increased melanin production and dark patches on facial skin'
  },
  {
    id: 'hormonal-changes',
    number: '02',
    title: 'Hormonal Changes',
    tag: 'Endocrine & Melasma Link',
    desc: 'Hormonal influences can contribute to pigmentation conditions such as melasma.',
    clinicalNote: 'Hormonal fluctuations can sensitise pigment cells to sunlight, making evaluation essential before choosing active strengths.',
    image: `${IMG_BASE}/hormonal-changes.webp`,
    alt: 'Hormonal influences contributing to uneven facial pigmentation and melasma patterns'
  },
  {
    id: 'skin-irritation',
    number: '03',
    title: 'Skin Irritation',
    tag: 'Inflammatory Trigger',
    desc: 'Harsh skincare products, excessive exfoliation and inflammation can trigger pigmentation.',
    clinicalNote: 'Over-scrubbing, unprescribed whitening mixtures, and strong acids damage the skin barrier and provoke rebound darkening.',
    image: `${IMG_BASE}/skin-irritations.webp`,
    alt: 'Harsh skincare scrubbing and surface irritation causing dark uneven patches'
  },
  {
    id: 'age-related',
    number: '04',
    title: 'Age-Related Changes',
    tag: 'Cumulative Spot Visibility',
    desc: 'Sun-related pigmentation spots may become more noticeable over time.',
    clinicalNote: 'Years of cumulative sun exposure coupled with slower cellular turnover can leave uneven surface tone more prominent.',
    image: `${IMG_BASE}/age-related-changes.webp`,
    alt: 'Age-related changes increasing visibility of cumulative sun-induced dark spots'
  }
];

// 3 Common Skin Concerns from PDF Page 2 (768x768 Square Images)
const COMMON_CONCERNS = [
  {
    number: '01',
    title: 'Sun-Induced Pigmentation',
    tag: 'UV Exposure Zones',
    desc: 'Dark spots and patches that develop on areas frequently exposed to sunlight.',
    focus: 'Prioritises daily SPF defence alongside targeted surface brightening actives.',
    image: `${IMG_BASE}/sun-induced-pigmentation.webp`,
    alt: 'Close-up of facial sun-induced pigmentation patches across sun-exposed cheek zones',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    number: '02',
    title: 'Post-Acne Marks',
    tag: 'Post-Inflammatory Marks',
    desc: 'Brown or dark marks that remain after pimples and other inflammatory skin concerns have healed.',
    focus: 'Fades residual dark marks while keeping ongoing breakouts calm and settled.',
    image: `${IMG_BASE}/post-acne-marks.webp`,
    alt: 'Post-acne dark marks remaining on facial skin after inflammatory breakouts settle',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    number: '03',
    title: 'Patchy Skin Colour',
    tag: 'Inconsistent Complexion',
    desc: 'Areas of darker or lighter appearance that create an inconsistent complexion.',
    focus: 'Distinguishes hyperpigmentation from hypopigmentation before selecting treatment.',
    image: `${IMG_BASE}/patchy-skin-colour.webp`,
    alt: 'Patchy facial skin colour showing contrasted darker and lighter complexion areas',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  }
];

// 4 Treatment Approaches from PDF Pages 2–3 (768x768 Square Images)
const TREATMENT_APPROACHES = [
  {
    step: '01',
    name: 'Pigment-Control Skincare',
    badge: 'Dermatologist-Guided Actives',
    desc: 'Dermatologist-recommended ingredients such as azelaic acid, vitamin C, niacinamide and selected prescription treatments may help improve the appearance of pigmentation.',
    highlights: [
      'Azelaic acid, vitamin C & niacinamide options',
      'Prescription strength chosen to avoid irritation',
      'Targets uneven melanin synthesis gradually'
    ],
    image: `${IMG_BASE}/pigment-control-skincare.webp`,
    alt: 'Clinical consultation selecting pigment-control ingredients like azelaic acid, vitamin C, and niacinamide'
  },
  {
    step: '02',
    name: 'Chemical Peels',
    badge: 'Controlled Surface Renewal',
    desc: 'Selected superficial peels may help improve uneven pigmentation by encouraging the removal of pigmented surface skin cells. The peel type and strength should be chosen according to the patient’s skin condition.',
    highlights: [
      'Encourages gentle shedding of dull surface cells',
      'Strength matched to individual skin sensitivity',
      'Carefully calibrated for Indian & deeper skin tones'
    ],
    image: `${IMG_BASE}/chemical-peels.webp`,
    alt: 'Superficial clinical chemical peel applied gently to refine uneven facial pigmentation'
  },
  {
    step: '03',
    name: 'Laser-Based Treatments',
    badge: 'Selective Pigment Targeting',
    desc: 'Certain laser procedures may be considered for specific pigmentation concerns. The choice requires careful evaluation, particularly for darker skin tones, as unsuitable treatments can sometimes worsen pigmentation.',
    highlights: [
      'Considered selectively after clinical skin evaluation',
      'Parameters adapted carefully for darker complexions',
      'Focused on safety to avoid rebound hyperpigmentation'
    ],
    image: `${IMG_BASE}/laser-based-treatments.webp`,
    alt: 'Carefully evaluated clinical laser toning session targeting localised facial dark patches'
  },
  {
    step: '04',
    name: 'Professional Skin Care',
    badge: 'Barrier & Hydration Maintenance',
    desc: 'Suitable cleansing, hydration and skin maintenance treatments may support overall skin appearance and complement a personalised pigmentation-care plan.',
    highlights: [
      'Maintains hydration & healthy epidermal barrier',
      'Supports tolerance alongside pigment therapies',
      'Helps preserve clarity between clinic reviews'
    ],
    image: `${IMG_BASE}/professional-skincare.webp`,
    alt: 'Gentle in-clinic hydrating skincare therapy supporting skin barrier resilience and tone clarity'
  }
];

// 6 Daily Skincare Habits from PDF Page 3 with Filter Categories
const DAILY_HABITS = [
  {
    text: 'Use a gentle cleanser suited to your skin type.',
    type: 'support',
    label: 'Daily Support'
  },
  {
    text: 'Apply a suitable moisturiser to maintain the skin barrier.',
    type: 'support',
    label: 'Barrier Care'
  },
  {
    text: 'Use broad-spectrum SPF 30–50+ sunscreen daily.',
    type: 'support',
    label: 'UV Defence'
  },
  {
    text: 'Use pigmentation-control products as recommended by your dermatologist.',
    type: 'support',
    label: 'Guided Actives'
  },
  {
    text: 'Avoid aggressive scrubbing and unnecessary exfoliation.',
    type: 'avoid',
    label: 'Avoid Habit'
  },
  {
    text: 'Do not pick acne or irritated areas.',
    type: 'avoid',
    label: 'Avoid Habit'
  }
];

// All 6 FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. What causes uneven skin tone on the face?',
    a: 'Sun exposure, acne marks, hormonal changes, skin irritation and age-related pigmentation can all contribute to uneven skin tone.'
  },
  {
    q: '2. Can uneven skin tone be treated permanently?',
    a: 'Many pigmentation concerns can be improved, but some may return due to sun exposure, hormonal influences or recurring inflammation. Maintenance is important.'
  },
  {
    q: '3. Is uneven skin tone the same as melasma?',
    a: 'No. Melasma is one specific pigmentation condition that can cause uneven skin tone. Other causes include sunspots and post-inflammatory hyperpigmentation.'
  },
  {
    q: '4. How long does treatment take to show results?',
    a: 'It depends on the underlying cause and treatment method. Some patients notice gradual improvement over several weeks, while deeper pigmentation may require longer management.'
  },
  {
    q: '5. Can chemical peels help with uneven skin tone?',
    a: 'Selected superficial chemical peels may help improve certain types of pigmentation. The appropriate peel must be chosen according to skin type and sensitivity.'
  },
  {
    q: '6. Is sunscreen necessary during pigmentation treatment?',
    a: 'Yes. Daily sun protection helps prevent further darkening and supports the results of professional skincare treatments.'
  }
];

// Related Skin Care & Pigmentation Treatments
const RELATED_SKIN_TREATMENTS = [
  {
    title: 'Melasma Treatment',
    desc: 'Targeted management for centrofacial, malar and mandibular pigmentation with dual-light protection.',
    link: '/skin-care/acne-and-pigmentation/melasma-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/melasma/melasma.webp',
    alt: 'Dermatologist evaluating facial melasma patterns and pigmentation depth',
    badge: 'Melasma Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Freckles Removal Treatment',
    desc: 'Carefully assessed light and laser pigmentation options for distinct brown freckles and sun spots.',
    link: '/skin-care/acne-and-pigmentation/freckles-removal',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/freckles-removal/clearer-looking-skin.webp',
    alt: 'Freckles evaluation for clearer-looking and balanced complexion',
    badge: 'Freckle Clarity',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Acne Treatment',
    desc: 'Individualised clinical acne care to settle active breakouts and limit new dark marks.',
    link: '/skin-care/acne-and-pigmentation/acne-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment/acne-treatments.webp',
    alt: 'Clinical acne care consultation to calm breakouts and prevent post-acne pigmentation',
    badge: 'Breakout Control',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Medical Chemical Peels',
    desc: 'Controlled superficial facial peels curated safely for hyperpigmentation and sluggish skin tone.',
    link: '/treatments/chemical-peel',
    image: '/images/medical-services/chemical_peels.png',
    alt: 'Superficial clinical chemical peel treatment for uneven facial complexion',
    badge: 'Gentle Renewal',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function UnevenSkinTonePage() {
  const navigate = useNavigate();
  const [activeCauseIdx, setActiveCauseIdx] = useState(0);
  const [activeApproachIdx, setActiveApproachIdx] = useState(0);
  const [habitFilter, setHabitFilter] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Uneven Skin Tone Treatment in Nagercoil & Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for uneven skin tone treatment in Nagercoil or Kanyakumari? Explore professional skincare options for facial pigmentation, dark spots and patchy skin at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Uneven Skin Tone Treatment, Uneven Skin Tone Correction, Facial Pigmentation Treatment, Dark Spots Treatment, Skin Tone Improvement, Pigmentation Care, Uneven Skin Tone Treatment in Nagercoil, Facial Pigmentation Treatment in Kanyakumari, Skin Treatment in Thuckalay, facial treatment in chennai, facial skin tone treatment in trichy';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-uneven-skin-tone';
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
      const existingScript = document.getElementById('faq-schema-uneven-skin-tone');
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

  const filteredHabits =
    habitFilter === 'all' ? DAILY_HABITS : DAILY_HABITS.filter(item => item.type === habitFilter);

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Uneven Skin Tone Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Acne & Pigmentation',
            path: '/treatments?category=cosmetic&sub=Acne%20%26%20Pigmentation%20%2F%20Pimple%20Care'
          },
          { label: 'Uneven Skin Tone Treatment', active: true }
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
                  className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Improve Your Skin Tone.{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Bring Back a More Even-Looking Complexion.
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Uneven skin tone can make the face appear patchy, dull or less uniform. Some areas may look darker than others due to sun exposure, pigmentation, acne marks or changes in melanin production. These concerns can appear on the cheeks, forehead, around the mouth and other exposed areas.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Uneven skin tone is not caused by one condition alone. The right treatment depends on what is contributing to the colour differences and how deeply the pigmentation affects the skin. At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, patients exploring uneven skin tone treatment in Nagercoil, Kanyakumari, Thuckalay and nearby areas can receive guidance based on their individual skin concerns.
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
                  <span>Topicals, Gentle Peels &amp; Laser Options</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Safe for Darker Indian Complexions</span>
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
                    src={`${IMG_BASE}/uneven-skin-tone.webp`}
                    alt="Side-by-side facial skin tone progression showing reduced dark patches and more uniform complexion"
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
        treatmentName="Uneven Skin Tone Treatment"
        title="Book Your Skin"
        highlightWord="Consultation"
        subtitle="Explore personalised pigmentation and skin tone improvement across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Palette,
            title: 'Pigment Cause Mapping',
            desc: 'Determines whether UV spots, acne marks, hormones or irritation drive uneven colour.'
          },
          {
            icon: ShieldCheck,
            title: 'Skin-Tone Safe Protocols',
            desc: 'Calibrated carefully for sensitive or melanin-rich complexions without harsh injury.'
          },
          {
            icon: Sun,
            title: 'Daily Barrier Routine',
            desc: 'Pairs professional care with practical cleansing, moisture and SPF habits.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Convenient clinical appointments across Thuckalay HQ, Trichy, Chennai and UAE.'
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

      {/* ─── SECTION 1: What Causes Uneven Skin Tone? (Balanced Interactive Split Deck — Zero Gaps) ─── */}
      <section
        id="causes"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Melanin Balance Factors
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              What Causes{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Uneven Skin Tone?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Skin colour is influenced by melanin, the natural pigment responsible for the colour of our skin. When melanin production becomes uneven or inflammation leaves darker marks, certain areas may appear different from the surrounding skin.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: 4 Compact Interactive Cause Selectors */}
            <div className="lg:col-span-5 space-y-3">
              {TONE_CAUSES.map((cause, idx) => {
                const isActive = activeCauseIdx === idx;
                return (
                  <button
                    key={cause.id}
                    type="button"
                    onClick={() => setActiveCauseIdx(idx)}
                    className={`w-full p-4 rounded-2xl text-left border transition-all duration-300 flex items-center gap-3.5 cursor-pointer ${
                      isActive
                        ? 'bg-white border-brandSky/70 shadow-md ring-2 ring-brandSky/20'
                        : 'bg-white/75 border-slate-200/80 hover:bg-white hover:border-brandSky/40'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl font-headline font-bold text-xs flex items-center justify-center shrink-0 transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {cause.number}
                    </div>
                    <div className="min-w-0">
                      <span className={`text-[10px] font-headline font-extrabold uppercase tracking-wider block ${isActive ? 'text-brandSky' : 'text-slate-400'}`}>
                        {cause.tag}
                      </span>
                      <h3 className={`font-headline font-bold text-sm sm:text-base transition-colors ${isActive ? 'text-brandBlue' : 'text-slate-900'}`}>
                        {cause.title}
                      </h3>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Balanced 50/50 Active Cause Visual + Insight Card */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCauseIdx}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-7"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-6">
                      <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 aspect-square shadow-inner">
                        <img
                          src={TONE_CAUSES[activeCauseIdx].image}
                          alt={TONE_CAUSES[activeCauseIdx].alt}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-6 space-y-3.5 text-left">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-[11px] uppercase tracking-wider">
                        Factor {TONE_CAUSES[activeCauseIdx].number} of 04
                      </span>

                      <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                        {TONE_CAUSES[activeCauseIdx].title}
                      </h3>

                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-medium">
                        {TONE_CAUSES[activeCauseIdx].desc}
                      </p>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 leading-relaxed">
                        <strong className="text-slate-900 font-semibold block mb-1">Clinical Impact:</strong>
                        {TONE_CAUSES[activeCauseIdx].clinicalNote}
                      </div>

                      <div className="flex items-center justify-between pt-2 text-xs">
                        <button
                          type="button"
                          disabled={activeCauseIdx === 0}
                          onClick={() => setActiveCauseIdx(prev => Math.max(0, prev - 1))}
                          className="px-3.5 py-1.5 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                        >
                          &larr; Prev
                        </button>
                        <span className="text-slate-400 font-headline font-bold">
                          {activeCauseIdx + 1} / 4
                        </span>
                        <button
                          type="button"
                          disabled={activeCauseIdx === TONE_CAUSES.length - 1}
                          onClick={() => setActiveCauseIdx(prev => Math.min(TONE_CAUSES.length - 1, prev + 1))}
                          className="px-3.5 py-1.5 rounded-full bg-brandBlue text-white hover:bg-brandSky disabled:opacity-40 cursor-pointer border-none"
                        >
                          Next &rarr;
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: Common Skin Concerns Associated with Uneven Tone (3 Square Visual Cards) ─── */}
      <section
        id="concerns"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complexion Presentations
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Common Skin Concerns Associated with{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Uneven Tone
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Identifying whether tone changes stem from UV patches, residual acne marks, or broader patchy contrast guides safer treatment selection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {COMMON_CONCERNS.map((concern, idx) => (
              <motion.div
                key={concern.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="flex flex-col bg-slate-50/75 rounded-3xl overflow-hidden border border-slate-200/90 hover:bg-white hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean 1:1 Square Container matching 768x768 natively */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-white aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={concern.image}
                      alt={concern.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${concern.badgeColor}`}>
                        {concern.tag}
                      </span>
                      <span className="text-xs font-headline font-extrabold text-slate-400">
                        {concern.number}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {concern.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {concern.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-start gap-2 text-xs text-slate-700 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-brandBlue shrink-0 mt-0.5" />
                    <span>{concern.focus}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: Treatment Approaches for a More Even Complexion (4-Tab Showcase + Realistic Clarity Bar) ─── */}
      <section
        id="approaches"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Customised Pigmentation Strategy
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Treatment Approaches for a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                More Even Complexion
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Uneven skin tone does not have one standard treatment. The approach depends on the type of pigmentation, skin sensitivity and underlying cause.
            </p>
          </div>

          {/* Interactive 4-Tab Horizontal Modality Switcher */}
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
              {TREATMENT_APPROACHES.map((item, idx) => {
                const isActive = activeApproachIdx === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveApproachIdx(idx)}
                    className={`p-4 rounded-2xl text-left border transition-all duration-300 flex items-center gap-3 cursor-pointer ${
                      isActive
                        ? 'bg-white border-brandSky/70 shadow-md ring-2 ring-brandSky/20'
                        : 'bg-white/75 border-slate-200/80 hover:bg-white hover:border-brandSky/40'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl font-headline font-bold text-xs flex items-center justify-center shrink-0 transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.step}
                    </div>
                    <span className={`font-headline font-bold text-sm leading-snug ${isActive ? 'text-brandBlue' : 'text-slate-900'}`}>
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Approach 50/50 Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeApproachIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-9"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                  {/* Left Image (Square 768x768) */}
                  <div className="lg:col-span-5 flex justify-center">
                    <div className="w-full max-w-[360px] rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-sm aspect-square">
                      <img
                        src={TREATMENT_APPROACHES[activeApproachIdx].image}
                        alt={TREATMENT_APPROACHES[activeApproachIdx].alt}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  {/* Right Clinical Notes & Controls */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-xs uppercase tracking-wider">
                      <span>Option {TREATMENT_APPROACHES[activeApproachIdx].step}</span>
                      <span>•</span>
                      <span>{TREATMENT_APPROACHES[activeApproachIdx].badge}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl lg:text-[26px] text-slate-900">
                      {TREATMENT_APPROACHES[activeApproachIdx].name}
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {TREATMENT_APPROACHES[activeApproachIdx].desc}
                    </p>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {TREATMENT_APPROACHES[activeApproachIdx].highlights.map((pt, pIdx) => (
                        <div key={pIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                          <div className="w-5 h-5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </div>
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progressive Clarity & Expectations Strip featuring what-result-expect.webp (768x768) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
            <div className="w-full sm:w-36 shrink-0">
              <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 aspect-square">
                <img
                  src={`${IMG_BASE}/what-result-expect.webp`}
                  alt="Progressive improvement of patchy skin tone through guided topicals, peels or light therapy paired with daily SPF"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
            <div className="space-y-1.5 text-left">
              <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandBlue block">
                Expected Improvement Timeline
              </span>
              <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                Steady, Protective Complexion Refinement Over Time
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Pigment fading depends on the underlying cause and pigment depth. Some patients notice gradual improvement over several weeks with gentle consistent skincare and superficial peels, while deeper pigmentation benefits from structured maintenance and daily photoprotection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: Your Daily Skincare Routine Matters (Filterable Habits + 16:9 Photo) ─── */}
      <section
        id="routine"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Consistent Home Support
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Your Daily Skincare{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Routine Matters
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Professional treatments work best when supported by consistent home care that protects the skin barrier and prevents new pigmentation.
              </p>
            </div>

            {/* Interactive Routine Filter Controls */}
            <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-slate-100 border border-slate-200 shrink-0 self-start md:self-auto">
              {[
                { key: 'all', label: 'All (6)' },
                { key: 'support', label: 'Daily Do (4)' },
                { key: 'avoid', label: 'Avoid (2)' }
              ].map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setHabitFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-all cursor-pointer ${
                    habitFilter === tab.key
                      ? 'bg-brandBlue text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Clean 16:9 Daily Care 6-Step Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6"
            >
              <div className="rounded-3xl overflow-hidden bg-slate-50 border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-white aspect-video border border-slate-100">
                  <img
                    src={`${IMG_BASE}/daily-care.webp`}
                    alt="Six daily skincare habits for even skin tone including gentle cleansing, moisturising, broad-spectrum sunscreen, avoiding harsh scrubs and picking"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-brandBlue" />
                <span>Gentle barrier-safe care outperforms harsh exfoliation for uneven pigmentation.</span>
              </p>
            </motion.div>

            {/* Right Column: Filterable Animated Routine Cards */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredHabits.map(habit => {
                  const isAvoid = habit.type === 'avoid';
                  return (
                    <motion.div
                      layout
                      key={habit.text}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25 }}
                      className={`p-4 rounded-2xl border flex items-start gap-3 transition-shadow hover:shadow-md ${
                        isAvoid
                          ? 'bg-amber-50/60 border-amber-200/80'
                          : 'bg-sky-50/50 border-brandSky/25'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isAvoid
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-white border border-brandSky/25 text-brandBlue'
                        }`}
                      >
                        {isAvoid ? <Ban className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                      </div>
                      <div className="space-y-1">
                        <span
                          className={`text-[10px] font-headline font-extrabold uppercase tracking-wider block ${
                            isAvoid ? 'text-amber-700' : 'text-brandBlue'
                          }`}
                        >
                          {habit.label}
                        </span>
                        <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-medium">
                          {habit.text}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Daily SPF 30–50+ protection prevents UV rays from reactivating uneven spots and safeguards results achieved in clinic.
                </p>
              </div>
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

      {/* ─── SECTION 5: Frequently Asked Questions About Uneven Skin Tone ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Dermatological Guidance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Frequently Asked Questions{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                About Uneven Skin Tone
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers about causes, timelines, superficial peels, melasma differences and daily SPF habits.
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. L. V. SARU PADMA) ─── */}
      <TreatmentCtaBanner
        badgeText="COMPLEXION & PIGMENT CARE"
        titlePrefix="Concerned About Patchy Skin or"
        highlightWord="Dark Spots?"
        titleSuffix=""
        subtitle="Uneven pigmentation can have different underlying causes, so choosing the right approach matters. At Jerush Dentofacial & Cosmetic Laser Centre, a skin consultation can help identify your pigmentation concerns and guide you towards suitable care."
        primaryBtnText="Book Your Skin Consultation"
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
