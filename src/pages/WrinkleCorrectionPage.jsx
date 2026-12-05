import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Sun, CheckCircle2, ScanFace, ClipboardList, Heart
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/anti-ageing-aesthetics/wrinkle-correction';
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
  { value: '3 Line Types', label: 'Dynamic, Static & Facial Folds' },
  { value: 'Tailored Options', label: 'Injectables, Lasers & Skincare' },
  { value: 'Natural Balance', label: 'Preserves Facial Expressions' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'wrinkle-types', label: 'Wrinkle Types' },
  { id: 'treatment-options', label: 'Treatment Options' },
  { id: 'consultation-journey', label: 'Consultation' },
  { id: 'maintaining-appearance', label: 'Maintaining Skin' },
  { id: 'faqs', label: 'FAQs' }
];

// 3 Wrinkle Types from PDF Pages 1–2 (All 768x768 Square)
const WRINKLE_TYPES = [
  {
    id: 'dynamic',
    number: '01',
    tag: 'Expression Movement',
    title: 'Dynamic Wrinkles',
    desc: 'These appear during facial expressions such as smiling, frowning or raising the eyebrows. Common areas include the forehead, between the eyebrows and around the eyes.',
    matchedIdx: 0,
    matchedLabel: 'Often Matched: Botulinum Toxin',
    image: `${IMG_BASE}/dynamic-wrinkles.webp`,
    alt: 'Dynamic facial expression wrinkles appearing across forehead, frown area and outer eyes'
  },
  {
    id: 'static',
    number: '02',
    tag: 'Elasticity & Support',
    title: 'Static Wrinkles',
    desc: 'These remain visible even when the face is relaxed. They can develop as skin gradually loses elasticity and structural support.',
    matchedIdx: 2,
    matchedLabel: 'Often Matched: Skin Rejuvenation',
    image: `${IMG_BASE}/static-wrinkles.webp`,
    alt: 'Static facial lines remaining visible at rest as skin elasticity gradually shifts'
  },
  {
    id: 'folds',
    number: '03',
    tag: 'Volume & Contour',
    title: 'Facial Folds and Creases',
    desc: 'Lines around the nose, mouth and lower face may become more prominent with ageing and changes in facial volume.',
    matchedIdx: 1,
    matchedLabel: 'Often Matched: Dermal Fillers',
    image: `${IMG_BASE}/facial-folds.webp`,
    alt: 'Facial folds and creases developing around the nose, mouth and lower face'
  }
];

// 3 Clinical Treatment Options from PDF Page 2 (All 768x768 Square)
const TREATMENT_OPTIONS = [
  {
    id: 'botulinum-toxin',
    step: '01',
    shortLabel: 'Botulinum Toxin',
    badge: 'Targets Dynamic Lines',
    title: 'Botulinum Toxin Treatment',
    desc: 'For selected dynamic wrinkles, botulinum toxin injections temporarily relax targeted facial muscles. This can soften expression-related lines, particularly around the forehead, between the eyebrows and around the eyes.',
    link: '/skin-care/anti-ageing-and-aesthetics/botox-treatment',
    linkText: 'Explore Botox Treatment',
    image: `${IMG_BASE}/botulinum-toxin.webp`,
    alt: 'Botulinum toxin treatment softening dynamic forehead, frown and eye expression wrinkles'
  },
  {
    id: 'dermal-fillers',
    step: '02',
    shortLabel: 'Dermal Fillers',
    badge: 'Targets Volume Folds',
    title: 'Dermal Fillers',
    desc: 'For certain deeper folds and wrinkles associated with volume loss, hyaluronic acid-based dermal fillers may help restore support and soften the appearance of lines. The product and injection placement depend on the facial area being treated.',
    link: '/skin-care/anti-ageing-and-aesthetics/dermal-fillers',
    linkText: 'Explore Dermal Fillers',
    image: `${IMG_BASE}/dermal-filters.webp`,
    alt: 'Hyaluronic acid dermal fillers restoring structural support to deeper facial folds'
  },
  {
    id: 'skin-rejuvenation',
    step: '03',
    shortLabel: 'Skin Rejuvenation',
    badge: 'Collagen & Texture',
    title: 'Skin Rejuvenation Procedures',
    desc: 'Selected laser and skin-rejuvenation treatments may help improve fine lines, skin texture and signs of sun damage by supporting skin renewal and collagen remodelling.',
    link: '/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening',
    linkText: 'Explore HIFU Skin Tightening',
    image: `${IMG_BASE}/skin-rejuvenation.webp`,
    alt: 'Laser and collagen-supporting skin rejuvenation procedures improving fine lines and texture'
  }
];

// 4 Consultation Dimensions from PDF Pages 2–3
const CONSULTATION_PILLARS = [
  {
    number: '01',
    title: 'Facial Movement Analysis',
    desc: 'Observes dynamic expression lines at rest and during natural smiling, frowning and eyebrow raising.'
  },
  {
    number: '02',
    title: 'Skin Quality & Texture',
    desc: 'Evaluates elasticity, collagen density, sun exposure history and superficial fine-line patterns.'
  },
  {
    number: '03',
    title: 'Existing Facial Volume',
    desc: 'Assesses mid-face and lower-face support so folds and creases are addressed proportionately.'
  },
  {
    number: '04',
    title: 'Medical History & Clear Expectations',
    desc: 'Reviews health history and explains expected outcomes, possible side effects, recovery and maintenance before proceeding.'
  }
];

// 5 Skin-Longevity Daily Habits from PDF Page 3
const MAINTENANCE_HABITS = [
  {
    id: 'sunscreen',
    label: 'Regular broad-spectrum sunscreen use to reduce UV collagen breakdown.'
  },
  {
    id: 'moisturising',
    label: 'Consistent daily moisturising to keep the skin barrier supple.'
  },
  {
    id: 'avoid-smoking',
    label: 'Avoiding smoking to support healthy skin circulation and elasticity.'
  },
  {
    id: 'skincare-routine',
    label: 'Following an appropriate dermatologist-guided skincare routine.'
  },
  {
    id: 'maintenance-reviews',
    label: 'Scheduling sensible maintenance reviews as natural ageing continues.'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. At what age can I consider wrinkle correction?',
    a: 'There is no single suitable age. Treatment decisions depend on the type of wrinkles, skin condition, medical history and individual goals.'
  },
  {
    q: '2. Can wrinkles be completely removed?',
    a: 'Treatments may soften or reduce the appearance of wrinkles, but complete removal cannot be guaranteed. Results depend on the type and depth of the lines.'
  },
  {
    q: '3. What is the difference between Botox and dermal fillers?',
    a: 'Botulinum toxin temporarily relaxes selected muscles responsible for dynamic wrinkles. Dermal fillers are used to restore volume or support certain facial areas.'
  },
  {
    q: '4. How long do wrinkle correction results last?',
    a: 'The duration varies by procedure, product, treatment area and individual response. Some treatments require periodic maintenance.'
  },
  {
    q: '5. Is wrinkle correction painful?',
    a: 'Some procedures may involve mild discomfort, temporary stinging or injection-related sensations. Comfort measures depend on the treatment selected.'
  },
  {
    q: '6. Are wrinkle correction treatments safe?',
    a: 'When performed by appropriately qualified professionals using suitable products and techniques, risks can be reduced but not eliminated. Injectable treatments can have complications, including bruising, infection and, rarely, serious vascular problems.'
  },
  {
    q: '7. Can I combine wrinkle correction with other skin treatments?',
    a: 'Certain treatments may be combined or scheduled separately. The appropriate sequence depends on the procedures, skin condition and recovery requirements.'
  }
];

const RELATED_AESTHETICS = [
  {
    title: 'Botox Treatment',
    desc: 'Softens dynamic forehead lines, frown lines and crow’s feet while preserving natural expression.',
    link: '/skin-care/anti-ageing-and-aesthetics/botox-treatment',
    image: `${ANTI_AGEING_BASE}/botox/botox.webp`,
    alt: 'Professional Botox treatment consultation at Jerush Dentofacial & Cosmetic Laser Centre',
    badge: 'Dynamic Lines',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Dermal Fillers',
    desc: 'Hyaluronic acid support restoring natural contours across cheeks, lips, smile lines and jawline.',
    link: '/skin-care/anti-ageing-and-aesthetics/dermal-fillers',
    image: `${ANTI_AGEING_BASE}/dermal-fillers/dermal-filters.webp`,
    alt: 'Dermal filler volume restoration consultation at Jerush Centre',
    badge: 'Volume & Folds',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'HIFU Skin Tightening',
    desc: 'Focused ultrasound collagen remodelling supporting mild facial, jawline and neck skin laxity.',
    link: '/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening',
    image: `${ANTI_AGEING_BASE}/hifu-skin-tightening/hifu.webp`,
    alt: 'HIFU ultrasound skin tightening treatment for firmer facial contours',
    badge: 'Ultrasound Firming',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Uneven Skin Tone Care',
    desc: 'Clinical resurfacing and pigment-control care supporting smoother, clearer-looking skin.',
    link: '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone/uneven-skin-tone.webp',
    alt: 'Uneven skin tone treatment balancing patchy complexion',
    badge: 'Complexion Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function WrinkleCorrectionPage() {
  const navigate = useNavigate();
  const [activeOptionIdx, setActiveOptionIdx] = useState(0);
  const [checkedHabits, setCheckedHabits] = useState(['sunscreen', 'moisturising']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Wrinkle Correction Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore wrinkle correction and anti-ageing treatment options at Jerush for forehead lines, fine wrinkles and facial folds. Enquire about suitable treatments.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Wrinkle correction treatment, Anti-ageing treatment, wrinkle reduction, forehead wrinkle treatment, facial rejuvenation, fine line treatment, Wrinkle treatment in Nagercoil, anti-ageing treatment in Kanyakumari, aesthetic clinic in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-wrinkle-correction';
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
      const existingScript = document.getElementById('faq-schema-wrinkle-correction');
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

  const handleMatchOption = idx => {
    setActiveOptionIdx(idx);
    const el = document.getElementById('treatment-options');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleHabit = id => {
    setCheckedHabits(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentOption = TREATMENT_OPTIONS[activeOptionIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Wrinkle Correction"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Anti-Ageing & Aesthetics',
            path: '/treatments?category=cosmetic&sub=Anti-Ageing%20%26%20Aesthetics'
          },
          { label: 'Wrinkle Correction', active: true }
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
                  Wrinkle{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Correction
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Wrinkles are a natural part of the ageing process. Over time, reduced collagen and elastin, repeated facial expressions, sun exposure and changes in skin structure can make lines and folds more noticeable.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Wrinkle correction treatments are designed to soften the appearance of selected lines and improve overall facial appearance. The right approach depends on whether the wrinkles are caused by repeated muscle movement, loss of skin firmness or changes in facial volume.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , suitable anti-ageing options can be explored according to individual facial features, skin condition and treatment goals.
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
                  <span>Dynamic, Static &amp; Volume Assessment</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Naturally Refreshed Facial Balance</span>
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
                    src={`${IMG_BASE}/wrinkle-correction.webp`}
                    alt="Professional wrinkle correction and anti-ageing consultation at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Wrinkle Correction"
        title="Book an Aesthetic"
        highlightWord="Consultation"
        subtitle="Identify whether your lines respond best to skincare, collagen renewal or targeted injectables across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: ScanFace,
            title: 'Root-Cause Line Diagnosis',
            desc: 'Distinguishes muscle-driven creases, elasticity loss and deeper volume folds.'
          },
          {
            icon: ClipboardList,
            title: 'Conservative First Approach',
            desc: 'Recognises when skincare and UV protection are the smartest initial step.'
          },
          {
            icon: ShieldCheck,
            title: 'Transparent Safety Planning',
            desc: 'Explains realistic softening, recovery, risks and periodic maintenance clearly.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Trusted anti-ageing consultations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: UNDERSTANDING DIFFERENT TYPES OF WRINKLES (3-Card Diagnostic Matrix) ─── */}
      <section
        id="wrinkle-types"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Diagnostic Clarity
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Understanding Different{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Types of Wrinkles
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Not all wrinkles develop in the same way. Identifying their type helps determine which treatment may be appropriate.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
          >
            {WRINKLE_TYPES.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean Unobstructed Square Image */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Diagnostic Text & Interactive Pathway Link */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandBlue/20">
                        Type {item.number} · {item.tag}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleMatchOption(item.matchedIdx)}
                    className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-headline font-bold text-brandBlue hover:text-brandSky transition-colors cursor-pointer bg-transparent border-x-0 border-b-0 w-full text-left"
                  >
                    <span>{item.matchedLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 2: TREATMENT OPTIONS FOR WRINKLE CORRECTION (Interactive layoutId Matcher) ─── */}
      <section
        id="treatment-options"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Personalised Modalities
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Treatment Options for{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Wrinkle Correction
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Different wrinkle patterns require different treatment approaches. Depending on the concern, a qualified professional may consider one of the following options.
            </p>
          </div>

          {/* Horizontal 3-Option Sliding Tab Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
            {TREATMENT_OPTIONS.map((opt, idx) => {
              const isActive = activeOptionIdx === idx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveOptionIdx(idx)}
                  className={`relative p-4 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-sky-50/30'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="wrinkle-option-tab"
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
                      Option {opt.step}
                    </span>
                    <span className={`text-[10px] font-semibold ${isActive ? 'text-sky-200' : 'text-slate-400'}`}>
                      {opt.badge}
                    </span>
                  </div>
                  <div className={`relative z-10 font-headline font-bold text-sm sm:text-base ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {opt.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Active Option Showcase */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentOption.id}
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
                      src={currentOption.image}
                      alt={currentOption.alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                {/* Details + Direct Sub-Page Link */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brandSky" />
                      <span>{currentOption.badge}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentOption.title}
                    </h3>

                    <p className="text-slate-700 text-base sm:text-lg leading-relaxed">
                      {currentOption.desc}
                    </p>

                    <div className="pt-1">
                      <Link
                        to={currentOption.link}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-50 hover:bg-brandBlue text-brandBlue hover:text-white border border-brandSky/30 font-headline font-bold text-xs uppercase tracking-wider transition-all group"
                      >
                        <span>{currentOption.linkText}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveOptionIdx(prev => (prev === 0 ? TREATMENT_OPTIONS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-slate-50 hover:bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeOptionIdx + 1} / {TREATMENT_OPTIONS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveOptionIdx(prev => (prev === TREATMENT_OPTIONS.length - 1 ? 0 : prev + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-sky-50/80 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
            <Sun className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-900 font-semibold">Conservative Care Note:</strong> Not every wrinkle requires injections or laser treatment. Sometimes a suitable skincare routine and sun protection may be a more appropriate starting point.
            </span>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT HAPPENS DURING A WRINKLE CORRECTION CONSULTATION? ─── */}
      <section
        id="consultation-journey"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Consultation Image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/what-happens-during.webp`}
                    alt="Clinician reviewing facial movement, skin quality and medical history during wrinkle consultation"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 4 Consultation Dimensions + Timeline Note */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Clinical Planning First
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  What Happens During a{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Wrinkle Correction Consultation?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  The process begins with understanding your concerns and examining the areas where wrinkles are visible before recommending a treatment.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {CONSULTATION_PILLARS.map(pillar => (
                  <motion.div
                    key={pillar.number}
                    variants={FADE_UP_ITEM}
                    whileHover={{ y: -3 }}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all space-y-1.5"
                  >
                    <span className="text-[10px] font-headline font-black uppercase tracking-wider text-brandBlue">
                      Assessment {pillar.number}
                    </span>
                    <h3 className="font-headline font-bold text-base text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {pillar.desc}
                    </p>
                  </motion.div>
                ))}
              </motion.div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/80 to-sky-50/60 border border-brandBlue/15 text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-3">
                <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  Results vary according to the selected procedure. Some treatments provide temporary improvement, while collagen-focused procedures may take several weeks or months to show their full effect.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: MAINTAINING A NATURALLY REFRESHED APPEARANCE (Interactive Daily Checklist) ─── */}
      <section
        id="maintaining-appearance"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Philosophy + Interactive 5-Habit Skin Care Checklist */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-7 space-y-5"
              >
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Balanced Longevity
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Maintaining a Naturally{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Refreshed Appearance
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-2.5">
                    Wrinkle correction is not about removing every expression line or changing your natural facial features. The goal is to improve the appearance of selected wrinkles while maintaining facial balance.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {MAINTENANCE_HABITS.map(habit => {
                    const isChecked = checkedHabits.includes(habit.id);
                    return (
                      <motion.button
                        key={habit.id}
                        type="button"
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleHabit(habit.id)}
                        className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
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
                          {habit.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs font-headline font-bold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-brandSky" />
                    <span>Tap habits to build your daily skin-protection routine</span>
                  </span>
                  <span className="text-brandBlue">
                    {checkedHabits.length} / {MAINTENANCE_HABITS.length} selected
                  </span>
                </div>
              </motion.div>

              {/* Right: Clean Square Visual */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-5 space-y-4"
              >
                <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/90 shadow-lg group">
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                    <img
                      src={`${IMG_BASE}/maintaining-skin.webp`}
                      alt="Maintaining naturally refreshed facial skin with daily sunscreen, moisturising and balanced care"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed px-1">
                  Injectable treatments may require periodic maintenance, while the natural ageing process continues gradually over time.
                </p>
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
              Discover targeted injectables, ultrasound skin tightening and tone care across our Tamil Nadu and UAE centres.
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
                About Wrinkle Correction
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering age suitability, realistic expectations, Botox vs dermal fillers, safety and combining procedures.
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. S. BRINDHA) ─── */}
      <TreatmentCtaBanner
        badgeText="ANTI-AGEING & WRINKLE CARE"
        titlePrefix="Looking to Soften"
        highlightWord="Fine Lines and Wrinkles?"
        titleSuffix=""
        subtitle="Explore suitable anti-ageing options with the team at Jerush Dentofacial & Cosmetic Laser Centre. A professional consultation can help identify the treatment approach that complements your natural facial features."
        primaryBtnText="Book an Aesthetic Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/brindha2.webp"
        doctorName="DR. S. BRINDHA"
        doctorRole="Prosthodontist, Implantologist & Aesthetic Specialist"
        doctorAlt="DR. S. BRINDHA - Prosthodontist, Implantologist & Aesthetic Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
