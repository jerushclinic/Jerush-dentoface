import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Eye, CheckCircle2, HeartPulse, RefreshCw, Activity
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/mole-skin-growth-removal/xanthelasma-removal';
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
  { value: 'Delicate Eyelid Care', label: 'Upper & Lower Periorbital Focus' },
  { value: '3 Removal Options', label: 'CO₂ Laser, Surgical & Electrosurgery' },
  { value: 'Lipid Evaluation', label: 'Cholesterol & Metabolic Check' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'why-develop', label: 'Causes & Lipids' },
  { id: 'recognising', label: 'Recognising Patches' },
  { id: 'removal-options', label: 'Removal Options' },
  { id: 'recurrence', label: 'Recurrence & Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Associated Factors from PDF Page 1
const CAUSAL_FACTORS = [
  {
    number: '01',
    title: 'Elevated Cholesterol',
    desc: 'Increased blood lipid levels may contribute to the development of yellowish xanthelasma deposits.'
  },
  {
    number: '02',
    title: 'Genetic Tendency',
    desc: 'Some individuals develop lipid eyelid deposits even without significantly elevated cholesterol levels.'
  },
  {
    number: '03',
    title: 'Metabolic Conditions',
    desc: 'Diabetes and certain lipid metabolism disorders may be associated with xanthelasma.'
  },
  {
    number: '04',
    title: 'Age-Related Changes',
    desc: 'Xanthelasma is more commonly noticed in adults, although it can occur across different ages.'
  }
];

// 2 Eyelid Locations from PDF Page 2 (Both 1024x512 -> aspect-[2/1])
const EYELID_PATTERNS = [
  {
    id: 'upper-eyelid',
    tag: 'Inner Upper Lid',
    title: 'Upper Eyelid Deposits',
    desc: 'Yellowish patches may develop near the inner portion of the upper eyelids, often symmetrically.',
    image: `${IMG_BASE}/upper-eyelid.webp`,
    alt: 'Soft yellowish xanthelasma patch located near the inner portion of the upper eyelid'
  },
  {
    id: 'lower-eyelid',
    tag: 'Inner Lower Lid',
    title: 'Lower Eyelid Deposits',
    desc: 'Flat or slightly raised yellow patches may appear beneath the eyes along the lower eyelid skin.',
    image: `${IMG_BASE}/lower-eyelid.webp`,
    alt: 'Flat or slightly raised yellowish xanthelasma deposit appearing on the lower eyelid'
  }
];

// 3 Removal Options from PDF Pages 2–3 (All 768x768 Square)
const REMOVAL_OPTIONS = [
  {
    id: 'co2-laser',
    step: '01',
    shortLabel: 'CO2 Laser',
    tag: 'Superficial Precision',
    title: 'CO2 Laser Removal',
    desc: 'Controlled laser energy can be used to remove selected superficial xanthelasma deposits. Treatment depth must be carefully managed to reduce the risk of scarring and eyelid damage.',
    note: 'Selected when patches are superficial and suited to calibrated laser vapourisation.',
    image: `${IMG_BASE}/co2-laser-removal.webp`,
    alt: 'Controlled CO2 laser removal of selected superficial eyelid xanthelasma'
  },
  {
    id: 'surgical',
    step: '02',
    shortLabel: 'Surgical Excision',
    tag: 'Larger or Deeper Patches',
    title: 'Surgical Excision',
    desc: 'Selected deposits may be removed surgically, particularly when they are larger or deeper. The amount of removable tissue depends on the available eyelid skin and the risk of affecting eyelid position.',
    note: 'Performed under local anaesthesia with careful preservation of natural eyelid closure.',
    image: `${IMG_BASE}/surgical-excisions.webp`,
    alt: 'Surgical excision planned carefully for larger or deeper eyelid xanthelasma'
  },
  {
    id: 'electrosurgical',
    step: '03',
    shortLabel: 'Electrosurgical',
    tag: 'Selected Lesions',
    title: 'Electrosurgical Techniques',
    desc: 'Certain carefully selected lesions may be treated using controlled electrical energy. Suitability depends on the lesion and the professional’s assessment.',
    note: 'Evaluated according to patch depth, proximity to lid margin and skin laxity.',
    image: `${IMG_BASE}/electrosurgical.webp`,
    alt: 'Controlled electrosurgical care evaluated for selected xanthelasma patches'
  }
];

// 3 Recurrence & Follow-Up Pillars from PDF Page 3
const RECURRENCE_PILLARS = [
  {
    icon: RefreshCw,
    title: 'Why Recurrence Can Happen',
    desc: 'Removing visible eyelid deposits clears existing patches but does not necessarily eliminate the underlying tendency to form lipid deposits.'
  },
  {
    icon: HeartPulse,
    title: 'Cholesterol & Metabolic Management',
    desc: 'Checking a lipid profile and managing cholesterol or metabolic conditions supports overall health, even though it cannot guarantee zero recurrence.'
  },
  {
    icon: Eye,
    title: 'Follow-Up Monitoring',
    desc: 'Scheduled follow-up evaluations help monitor eyelid healing and identify any early recurring changes promptly.'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. Is xanthelasma harmful?',
    a: 'Xanthelasma is generally benign and does not usually affect vision. However, it can sometimes be associated with elevated cholesterol or other metabolic conditions.'
  },
  {
    q: '2. Can xanthelasma disappear naturally?',
    a: 'It usually does not disappear on its own. Treatment may be considered when the deposits cause cosmetic concerns or other problems.'
  },
  {
    q: '3. Is xanthelasma removal painful?',
    a: 'Local anaesthesia is generally used for removal procedures. Some temporary tenderness or swelling may occur afterwards.'
  },
  {
    q: '4. Can laser treatment remove xanthelasma?',
    a: 'Selected superficial deposits may be treated using CO2 laser or other suitable techniques. The method depends on the depth, size and location of the deposits.'
  },
  {
    q: '5. Will xanthelasma come back after removal?',
    a: 'Yes. Recurrence is possible because removal treats the visible deposits but may not eliminate the underlying tendency to develop them.'
  },
  {
    q: '6. Should I check my cholesterol if I have xanthelasma?',
    a: 'A lipid profile may be recommended, even if you have no other symptoms. Your healthcare professional can advise whether additional metabolic evaluation is needed.'
  },
  {
    q: '7. Can xanthelasma affect eyesight?',
    a: 'Most cases do not affect vision. However, larger deposits or treatment-related complications near the eyelid may require specialist evaluation.'
  }
];

const RELATED_GROWTH_CARE = [
  {
    title: 'Mole Removal',
    desc: 'ABCDE clinical evaluation paired with shave, surgical excision and selected laser options.',
    link: '/skin-care/mole-and-skin-growth-removal/mole-removal',
    image: `${GROWTH_BASE}/mole-removal/mole-removal.webp`,
    alt: 'Clinical examination of a skin mole before removal',
    badge: 'ABCDE Screened',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Skin Tag Removal',
    desc: 'Sterile snip excision, electrocautery and cryotherapy including delicate eyelid skin tags.',
    link: '/skin-care/mole-and-skin-growth-removal/skin-tag-removal',
    image: `${GROWTH_BASE}/skin-tag-removal/skin-tag-removal.webp`,
    alt: 'Professional skin tag examination and removal consultation',
    badge: 'Benign Growths',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Wart Removal',
    desc: 'Targeted clinical management for common, plantar, flat and periungual HPV warts.',
    link: '/skin-care/mole-and-skin-growth-removal/wart-removal',
    image: `${GROWTH_BASE}/wart-removal/wart-removal.webp`,
    alt: 'Professional wart evaluation and removal consultation',
    badge: 'Viral Growth Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'CO2 Fractional Laser',
    desc: 'Controlled CO2 laser skin resurfacing improving scar texture and skin renewal.',
    link: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
    image: '/images/medical-services/skin-care/skin-glow-rejuvenation/co2-fractional-laser-therapy/co2-fractional-laser.webp',
    alt: 'CO2 fractional laser skin resurfacing treatment',
    badge: 'Laser Resurfacing',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function XanthelasmaRemovalPage() {
  const navigate = useNavigate();
  const [activeOptionIdx, setActiveOptionIdx] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Xanthelasma Removal Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore xanthelasma removal options at Jerush for yellowish deposits around the eyelids. Learn about suitable procedures and professional evaluation.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Xanthelasma removal, Xanthelasma treatment, eyelid cholesterol deposits, CO2 laser xanthelasma removal, yellow eyelid patches, Xanthelasma removal in Nagercoil, eyelid skin treatment in Kanyakumari, xanthelasma treatment in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-xanthelasma-removal';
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
      const existingScript = document.getElementById('faq-schema-xanthelasma-removal');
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

  const currentOption = REMOVAL_OPTIONS[activeOptionIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Xanthelasma Removal"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Mole & Skin Growth Removal',
            path: '/treatments?category=cosmetic&sub=Mole%20%26%20Skin%20Growth%20Removal'
          },
          { label: 'Xanthelasma Removal', active: true }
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
                  Xanthelasma{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Removal
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Xanthelasma is a condition in which soft, yellowish deposits develop beneath the skin, most commonly around the inner corners of the upper or lower eyelids. These deposits contain cholesterol and other lipids and may appear as small patches that gradually become larger or more noticeable.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Although xanthelasma is generally painless and does not usually affect vision, many people seek treatment because of its appearance.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , suitable removal options can be explored after evaluating the affected eyelid area and understanding your medical history.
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
                  <span>Delicate Eyelid-Focused Assessment</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>CO₂ Laser, Surgical &amp; Electrosurgical Options</span>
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
                    src={`${IMG_BASE}/xanthelasma.webp`}
                    alt="Clinical examination of xanthelasma deposits around the eyelids at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Xanthelasma Removal"
        title="Book a Skin"
        highlightWord="Consultation"
        subtitle="Have yellowish eyelid patches evaluated carefully alongside medical history and lipid review across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Eye,
            title: 'Periorbital Safety Focus',
            desc: 'Tailors removal depth carefully to protect delicate eyelid skin and function.'
          },
          {
            icon: HeartPulse,
            title: 'Lipid Profile Awareness',
            desc: 'Advises cholesterol and metabolic screening even when you feel symptom-free.'
          },
          {
            icon: Activity,
            title: 'Depth-Matched Technique',
            desc: 'Selects CO₂ laser, surgical excision or electrosurgery per patch size.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Professional evaluations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: WHY DOES XANTHELASMA DEVELOP? ─── */}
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
                    src={`${IMG_BASE}/why-does-develop.webp`}
                    alt="Understanding lipid deposits, cholesterol and genetic factors behind eyelid xanthelasma"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 4 Associated Factors Grid */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Lipid &amp; Metabolic Background
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Why Does{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Xanthelasma Develop?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Xanthelasma develops when lipid-containing deposits accumulate within the skin around the eyelids. The exact cause can vary between individuals.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {CAUSAL_FACTORS.map(factor => (
                  <motion.div
                    key={factor.number}
                    variants={FADE_UP_ITEM}
                    whileHover={{ y: -3 }}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all space-y-1.5"
                  >
                    <span className="text-[10px] font-headline font-black uppercase tracking-wider text-brandBlue">
                      Factor {factor.number}
                    </span>
                    <h3 className="font-headline font-bold text-base text-slate-900">
                      {factor.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {factor.desc}
                    </p>
                  </motion.div>
                ))}
              </motion.div>

              <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/80 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <HeartPulse className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 font-semibold">Lipid Profile Guidance:</strong> An important point is that xanthelasma can also occur in people whose cholesterol levels are within the normal range. A medical evaluation and lipid profile may therefore be recommended.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: RECOGNISING XANTHELASMA AROUND THE EYES (2 Wide 2:1 Eyelid Cards) ─── */}
      <section
        id="recognising"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Periorbital Assessment
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Recognising Xanthelasma{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Around the Eyes
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Xanthelasma usually appears as soft, yellow or yellow-white patches beneath the skin, commonly developing symmetrically near the inner corners of the eyelids.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8"
          >
            {EYELID_PATTERNS.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -5 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Exact 2:1 Native Aspect Ratio Matching 1024x512 Eyelid Images */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-[2/1] border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="p-6 space-y-2">
                  <span className="inline-block w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandBlue/20">
                    {item.tag}
                  </span>
                  <h3 className="font-headline font-bold text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
            <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-900 font-semibold">Accurate Diagnosis First:</strong> Not every yellowish eyelid growth is xanthelasma. A professional examination is important to distinguish it from other eyelid lesions before treatment.
            </span>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: XANTHELASMA REMOVAL OPTIONS (Interactive 3-Option Explorer) ─── */}
      <section
        id="removal-options"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Delicate Eyelid Techniques
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Xanthelasma{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Removal Options
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The appropriate removal technique depends on the size, thickness, location and depth of the deposits. Since the eyelid is a delicate area, treatment requires particular care.
            </p>
          </div>

          {/* Horizontal 3-Option Sliding Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
            {REMOVAL_OPTIONS.map((opt, idx) => {
              const isActive = activeOptionIdx === idx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveOptionIdx(idx)}
                  className={`relative p-4 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="xanthelasma-option-pill"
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
                    <span className={`text-[10px] font-semibold ${isActive ? 'text-sky-200' : 'text-slate-400'}`}>
                      {opt.tag}
                    </span>
                  </div>
                  <div className={`relative z-10 font-headline font-bold text-sm sm:text-base ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {opt.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Showcase Panel (Square Native Ratio) */}
          <div className="bg-slate-50/65 rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentOption.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                <div className="lg:col-span-5">
                  <div className="rounded-3xl bg-white p-2.5 border border-slate-200/80 shadow-md">
                    <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50">
                      <img
                        src={currentOption.image}
                        alt={currentOption.alt}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brandSky" />
                      <span>{currentOption.tag}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentOption.title}
                    </h3>

                    <p className="text-slate-700 text-base leading-relaxed">
                      {currentOption.desc}
                    </p>

                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{currentOption.note}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveOptionIdx(prev => (prev === 0 ? REMOVAL_OPTIONS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeOptionIdx + 1} / {REMOVAL_OPTIONS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveOptionIdx(prev => (prev === REMOVAL_OPTIONS.length - 1 ? 0 : prev + 1))}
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

      {/* ─── SECTION 4: CAN XANTHELASMA RETURN AFTER REMOVAL? ─── */}
      <section
        id="recurrence"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Recurrence Explanation & 3 Pillars */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-7 space-y-5"
              >
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Long-Term Follow-Up
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Can Xanthelasma{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Return After Removal?
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                    Yes. Removing visible deposits does not necessarily eliminate the underlying tendency to develop xanthelasma, and recurrence can occur even after successful treatment.
                  </p>
                </div>

                <motion.div
                  variants={STAGGER_CONTAINER}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="space-y-3.5"
                >
                  {RECURRENCE_PILLARS.map((pillar, idx) => {
                    const IconComp = pillar.icon;
                    return (
                      <motion.div
                        key={idx}
                        variants={FADE_UP_ITEM}
                        whileHover={{ x: 4 }}
                        className="p-4 sm:p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white transition-all flex items-start gap-4"
                      >
                        <div className="w-10 h-10 rounded-xl bg-sky-50 border border-brandSky/25 flex items-center justify-center shrink-0">
                          <IconComp className="w-5 h-5 text-brandBlue" />
                        </div>
                        <div>
                          <h3 className="font-headline font-bold text-base text-slate-900">
                            {pillar.title}
                          </h3>
                          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                            {pillar.desc}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>

              {/* Right: Clean Square Visual */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="lg:col-span-5"
              >
                <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/90 shadow-lg group">
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                    <img
                      src={`${IMG_BASE}/return-after-removal.webp`}
                      alt="Follow-up monitoring and lipid health discussion after xanthelasma removal"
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
              Discover safe clinical options for moles, skin tags and warts across our Tamil Nadu and UAE centres.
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

      {/* ─── SECTION 5: FREQUENTLY ASKED QUESTIONS ─── */}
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
                About Xanthelasma Removal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering safety, natural clearing, local anaesthesia, CO2 laser options, cholesterol screening and eyesight.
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
        badgeText="DELICATE EYELID SKIN CARE"
        titlePrefix="Concerned About Yellowish Deposits"
        highlightWord="Around Your Eyelids?"
        titleSuffix=""
        subtitle="If you have noticed yellow patches near your upper or lower eyelids, seek a professional evaluation before considering removal. Explore suitable options with Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book a Skin Consultation"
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
