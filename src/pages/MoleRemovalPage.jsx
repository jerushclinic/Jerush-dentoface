import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  SearchCheck, CheckCircle2, AlertTriangle, Scissors, Sun
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/mole-skin-growth-removal/mole-removal';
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
  { value: 'ABCDE Check', label: 'Clinical Evaluation Before Removal' },
  { value: '3 Removal Methods', label: 'Shave, Surgical Excision & Laser' },
  { value: 'Local Anaesthesia', label: 'Comfortable Outpatient Care' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'why-consider', label: 'Reasons for Removal' },
  { id: 'abcde-guide', label: 'ABCDE Screening' },
  { id: 'removal-methods', label: 'Removal Methods' },
  { id: 'healing-suitability', label: 'Healing & Safety' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Common Reasons from PDF Pages 1–2 (All 768x768 Square)
const REASONS = [
  {
    id: 'cosmetic',
    tag: 'Appearance Focus',
    title: 'Cosmetic Concerns',
    desc: 'Raised or visible facial moles may affect how someone feels about their appearance.',
    image: `${IMG_BASE}/cosmetic-concerns.webp`,
    alt: 'Evaluating raised or visible facial moles for cosmetic suitability'
  },
  {
    id: 'irritation',
    tag: 'Daily Friction',
    title: 'Repeated Irritation',
    desc: 'Moles in areas exposed to clothing, shaving or jewellery may become irritated.',
    image: `${IMG_BASE}/repeated-irritation.webp`,
    alt: 'Mole irritation caused by repeated shaving, jewellery or collar contact'
  },
  {
    id: 'changes',
    tag: 'Medical Priority',
    title: 'Changes in Appearance',
    desc: 'A mole that changes in size, shape or colour should be medically evaluated rather than treated as a routine cosmetic concern.',
    image: `${IMG_BASE}/changes-in-appearance.webp`,
    alt: 'Medical skin examination of a mole changing in size, shape or colour'
  },
  {
    id: 'location',
    tag: 'Comfort Care',
    title: 'Location-Related Discomfort',
    desc: 'Moles in areas such as the neck, underarms or waistline may experience repeated friction.',
    image: `${IMG_BASE}/location-related-discomfort.webp`,
    alt: 'Assessing moles along neck, underarm or waistline experiencing friction'
  }
];

// Interactive ABCDE Guide from PDF Page 2
const ABCDE_GUIDE = [
  {
    letter: 'A',
    feature: 'Asymmetry',
    detail: 'One half looks different from the other.',
    guidance: 'Benign moles are more often symmetrical; uneven halves warrant prompt professional inspection.'
  },
  {
    letter: 'B',
    feature: 'Border',
    detail: 'Irregular, uneven or poorly defined edges.',
    guidance: 'Scalloped, notched or blurred margins should always be examined medically before considering removal.'
  },
  {
    letter: 'C',
    feature: 'Colour',
    detail: 'Multiple or changing colours.',
    guidance: 'Varied shades of brown, black, red, white or uneven pigment shifts require clinical evaluation.'
  },
  {
    letter: 'D',
    feature: 'Diameter',
    detail: 'Larger than approximately 6 mm, although melanomas can be smaller.',
    guidance: 'Size alone does not rule out risk—smaller unusual or newly appearing spots still merit assessment.'
  },
  {
    letter: 'E',
    feature: 'Evolving',
    detail: 'Changes in size, shape, colour or symptoms.',
    guidance: 'Any bleeding, itching, crusting or noticeable evolution must be medically evaluated before cosmetic care.'
  }
];

// 3 Removal Methods from PDF Page 3 (All 1024x682 -> aspect-[3/2])
const REMOVAL_METHODS = [
  {
    id: 'shave',
    step: '01',
    shortLabel: 'Shave Removal',
    tag: 'Raised Benign Moles',
    title: 'Shave Removal',
    desc: 'A raised, clinically suitable mole may sometimes be removed by carefully shaving it at skin level. The removed tissue can be sent for laboratory examination when indicated.',
    note: 'Preserves tissue for pathology review whenever clinically required.',
    image: `${IMG_BASE}/shave-removal.webp`,
    alt: 'Clinically supervised shave removal technique for a raised benign mole'
  },
  {
    id: 'excision',
    step: '02',
    shortLabel: 'Surgical Excision',
    tag: 'Full-Depth Margin',
    title: 'Surgical Excision',
    desc: 'The mole is removed along with an appropriate margin of surrounding tissue when clinically required. The wound may be closed with stitches, and the specimen can be examined under a microscope.',
    note: 'Preferred when complete margin removal and histopathological evaluation are necessary.',
    image: `${IMG_BASE}/surgical-excisions.webp`,
    alt: 'Surgical excision of a mole with margin and microscopic laboratory assessment'
  },
  {
    id: 'laser',
    step: '03',
    shortLabel: 'Laser Removal',
    tag: 'Selected Benign Lesions',
    title: 'Laser Removal for Selected Lesions',
    desc: 'Certain clinically assessed benign pigmented or raised lesions may be considered for laser treatment. Laser removal is not suitable for every mole, particularly when tissue examination is needed.',
    note: 'Never used on suspicious lesions before medical confirmation.',
    image: `${IMG_BASE}/laser-removal.webp`,
    alt: 'Targeted laser treatment reserved strictly for clinically assessed benign lesions'
  }
];

// 4 Wound-Care Steps from PDF Page 3
const AFTERCARE_STEPS = [
  { id: 'keep-clean', label: 'Keep the treated area clean and follow the wound-care instructions provided.' },
  { id: 'no-scabs', label: 'Avoid picking at scabs as the treated site heals naturally.' },
  { id: 'protect-sun', label: 'Protect healing skin from sunlight to reduce pigmentation changes.' },
  { id: 'follow-up', label: 'Attend any recommended follow-up or stitch-removal appointment.' }
];

// 7 Exact FAQs from PDF Page 4
const FAQS = [
  {
    q: '1. Can all moles be removed?',
    a: 'Many moles can be removed when clinically appropriate. However, suspicious lesions require medical evaluation and may need biopsy or surgical removal.'
  },
  {
    q: '2. Is mole removal painful?',
    a: 'Local anaesthesia is commonly used for surgical procedures. Some mild discomfort, tenderness or sensitivity may occur afterwards.'
  },
  {
    q: '3. Will mole removal leave a scar?',
    a: 'Scarring is possible with any removal method. The final appearance depends on the mole’s size, depth, location, technique and healing response.'
  },
  {
    q: '4. Can facial moles be removed?',
    a: 'Selected facial moles may be removed after examination. The method should consider both medical suitability and cosmetic outcome.'
  },
  {
    q: '5. How long does it take to heal?',
    a: 'Healing varies depending on the procedure and the size of the treated area. Surgical removal may require stitches and a follow-up visit.'
  },
  {
    q: '6. Can a mole grow back after removal?',
    a: 'Some moles may recur, particularly after superficial removal. Any returning or changing pigmentation should be medically reviewed.'
  },
  {
    q: '7. Should I remove a mole that has recently changed?',
    a: 'A changing mole should be examined by a qualified medical professional promptly. Do not attempt cosmetic removal before its nature has been established.'
  }
];

const RELATED_GROWTH_CARE = [
  {
    title: 'Skin Tag Removal',
    desc: 'Sterile snip excision, electrocautery and cryotherapy for soft growths on neck, underarms and folds.',
    link: '/skin-care/mole-and-skin-growth-removal/skin-tag-removal',
    image: `${GROWTH_BASE}/skin-tag-removal/skin-tag-removal.webp`,
    alt: 'Professional skin tag examination and removal consultation',
    badge: 'Benign Growths',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Wart Removal',
    desc: 'Targeted evaluation and removal for common, plantar, flat and periungual HPV skin growths.',
    link: '/skin-care/mole-and-skin-growth-removal/wart-removal',
    image: `${GROWTH_BASE}/wart-removal/wart-removal.webp`,
    alt: 'Professional wart evaluation and removal consultation',
    badge: 'Viral Growth Care',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Xanthelasma Removal',
    desc: 'Delicate periorbital CO2 laser, surgical and electrosurgical options for yellowish eyelid deposits.',
    link: '/skin-care/mole-and-skin-growth-removal/xanthelasma-removal',
    image: `${GROWTH_BASE}/xanthelasma-removal/xanthelasma.webp`,
    alt: 'Clinical examination of xanthelasma deposits around the eyelids',
    badge: 'Eyelid Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'CO2 Fractional Laser',
    desc: 'Skin resurfacing supporting scar refinement and smoother texture following medical assessment.',
    link: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
    image: '/images/medical-services/skin-care/skin-glow-rejuvenation/co2-fractional-laser-therapy/co2-fractional-laser.webp',
    alt: 'CO2 fractional laser resurfacing treatment',
    badge: 'Texture Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function MoleRemovalPage() {
  const navigate = useNavigate();
  const [activeAbcdeIdx, setActiveAbcdeIdx] = useState(0);
  const [activeMethodIdx, setActiveMethodIdx] = useState(0);
  const [safetyTab, setSafetyTab] = useState('healing');
  const [checkedCare, setCheckedCare] = useState(['keep-clean', 'no-scabs']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Mole Removal Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore mole removal options at Jerush. Learn about clinical examination, suitable removal methods and aftercare for facial and body moles.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Mole removal, Facial mole removal, raised mole removal, skin mole treatment, surgical mole removal, benign mole removal, Mole removal in Nagercoil, mole treatment in Kanyakumari, skin growth removal in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-mole-removal';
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
      const existingScript = document.getElementById('faq-schema-mole-removal');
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

  const toggleCare = id => {
    setCheckedCare(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentAbcde = ABCDE_GUIDE[activeAbcdeIdx];
  const currentMethod = REMOVAL_METHODS[activeMethodIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Mole Removal"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Mole & Skin Growth Removal',
            path: '/treatments?category=cosmetic&sub=Mole%20%26%20Skin%20Growth%20Removal'
          },
          { label: 'Mole Removal', active: true }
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
                  Mole{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Removal
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Moles are small, coloured spots or growths that develop when pigment-producing cells (melanocytes) cluster together in the skin. They can be flat or raised, brown, black or skin-coloured, and may appear on the face or other parts of the body.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    While many moles are harmless, some people prefer to have them removed because of their appearance, repeated irritation or discomfort caused by friction.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , mole removal options can be explored after examining the mole carefully and determining the appropriate removal method.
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
                  <span>Clinical ABCDE Lesion Assessment First</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Shave, Excision &amp; Selected Laser Options</span>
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
                    src={`${IMG_BASE}/mole-removal.webp`}
                    alt="Clinical examination of a skin mole before mole removal at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Mole Removal"
        title="Book a Skin"
        highlightWord="Consultation"
        subtitle="Have facial or body moles clinically examined before choosing the safest removal approach across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: SearchCheck,
            title: 'Diagnosis Before Removal',
            desc: 'Establishes whether a mole is benign or requires biopsy and laboratory review.'
          },
          {
            icon: Scissors,
            title: 'Method Matched to Depth',
            desc: 'Selects shave removal, surgical excision or laser according to clinical findings.'
          },
          {
            icon: ShieldCheck,
            title: 'Guided Wound Aftercare',
            desc: 'Clear wound-healing, stitch-care and sun-protection instructions.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Clinical evaluations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: WHY DO PEOPLE CONSIDER MOLE REMOVAL? (4 Staggered Square Cards) ─── */}
      <section
        id="why-consider"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical &amp; Cosmetic Considerations
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Why Do People Consider{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Mole Removal?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Moles can develop naturally and may change in appearance over time. Their size, colour, shape and location can influence whether removal is considered.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {REASONS.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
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

                <div className="p-5 sm:p-6 flex flex-col flex-1 space-y-2">
                  <span className="inline-block w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandBlue/20">
                    {item.tag}
                  </span>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 2: UNDERSTANDING THE MOLE BEFORE REMOVAL (Interactive ABCDE Guide) ─── */}
      <section
        id="abcde-guide"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Interactive ABCDE Selector */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Essential Medical Screening
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Understanding the Mole{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Before Removal
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Not every mole should be removed using the same technique. A mole that is new or changing, asymmetrical, has an irregular border, contains multiple colours, is growing or bleeding needs medical evaluation. Explore the <strong className="text-slate-900">ABCDE guide</strong>:
                </p>
              </div>

              {/* 5 Interactive Letter Pills with layoutId */}
              <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
                {ABCDE_GUIDE.map((item, idx) => {
                  const isActive = activeAbcdeIdx === idx;
                  return (
                    <button
                      key={item.letter}
                      type="button"
                      onClick={() => setActiveAbcdeIdx(idx)}
                      className={`relative py-3 px-2 rounded-2xl text-center border transition-colors cursor-pointer overflow-hidden ${
                        isActive
                          ? 'text-white border-brandBlue shadow-lg'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-brandSky/60'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="mole-abcde-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-brandBlue z-0"
                        />
                      )}
                      <span className={`relative z-10 block font-headline font-black text-xl sm:text-2xl ${isActive ? 'text-brandSky' : 'text-brandBlue'}`}>
                        {item.letter}
                      </span>
                      <span className={`relative z-10 block font-headline font-bold text-[10px] sm:text-xs truncate ${isActive ? 'text-white' : 'text-slate-700'}`}>
                        {item.feature}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active ABCDE Detail Card */}
              <div className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentAbcde.letter}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-lg flex items-center justify-center shrink-0">
                        {currentAbcde.letter}
                      </span>
                      <div>
                        <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-brandBlue block">
                          Warning Feature
                        </span>
                        <h3 className="font-headline font-bold text-xl text-slate-900">
                          {currentAbcde.letter} – {currentAbcde.feature}
                        </h3>
                      </div>
                    </div>
                    <p className="text-slate-800 text-base font-medium leading-relaxed">
                      {currentAbcde.detail}
                    </p>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {currentAbcde.guidance}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                  Suspicious lesions may require biopsy or surgical removal with histopathological examination. Cosmetic laser destruction should not be performed on a lesion until a medical professional has established that it is appropriate.
                </p>
              </div>
            </motion.div>

            {/* Right: Clean Square Visual */}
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
                    src={`${IMG_BASE}/understanding.webp`}
                    alt="Dermoscopic and clinical evaluation using the ABCDE mole screening guide"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: MOLE REMOVAL METHODS (Interactive 3-Method Comparator) ─── */}
      <section
        id="removal-methods"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Tailored Clinical Techniques
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Mole Removal{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Methods
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The removal technique depends on the type of mole, its depth, location and clinical findings.
            </p>
          </div>

          {/* Horizontal 3-Method Sliding Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
            {REMOVAL_METHODS.map((method, idx) => {
              const isActive = activeMethodIdx === idx;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setActiveMethodIdx(idx)}
                  className={`relative p-4 rounded-2xl text-left border transition-colors cursor-pointer overflow-hidden ${
                    isActive
                      ? 'text-white border-brandBlue shadow-lg'
                      : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="mole-method-pill"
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
                      Method {method.step}
                    </span>
                    <span className={`text-[10px] font-semibold ${isActive ? 'text-sky-200' : 'text-slate-400'}`}>
                      {method.tag}
                    </span>
                  </div>
                  <div className={`relative z-10 font-headline font-bold text-sm sm:text-base ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {method.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Showcase Panel (3:2 Native Ratio) */}
          <div className="bg-slate-50/65 rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentMethod.id}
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
                        src={currentMethod.image}
                        alt={currentMethod.alt}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Scissors className="w-3.5 h-3.5 text-brandSky" />
                      <span>{currentMethod.tag}</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentMethod.title}
                    </h3>

                    <p className="text-slate-700 text-base leading-relaxed">
                      {currentMethod.desc}
                    </p>

                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{currentMethod.note}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveMethodIdx(prev => (prev === 0 ? REMOVAL_METHODS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeMethodIdx + 1} / {REMOVAL_METHODS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveMethodIdx(prev => (prev === REMOVAL_METHODS.length - 1 ? 0 : prev + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
                    >
                      <span>Next Method</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: HEALING, SCARRING & SUITABILITY (Dual layoutId Switcher) ─── */}
      <section
        id="healing-suitability"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Aftercare &amp; Clinical Safety
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Healing, Scarring &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Suitability Considerations
                </span>
              </h2>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs w-fit">
              {[
                { id: 'healing', label: 'Healing & Aftercare' },
                { id: 'suitability', label: 'Suitability & Risks' }
              ].map(tab => {
                const isSelected = safetyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSafetyTab(tab.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="mole-safety-tab"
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
            {safetyTab === 'healing' ? (
              <motion.div
                key="mole-healing-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-100">
                        <img
                          src={`${IMG_BASE}/healing.webp`}
                          alt="Gentle wound care, clean dressing and sun protection following mole removal"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed px-1">
                      A small scar or change in skin colour may remain after removal. Some moles can also recur, particularly if removal was superficial—any returning pigmentation should be medically checked rather than repeatedly treated cosmetically.
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Healing time depends on the removal method, size of the treated area and individual skin response. A small wound may heal within a shorter period, while surgical excision can require additional care and stitch removal.
                    </p>

                    <div className="space-y-2.5">
                      {AFTERCARE_STEPS.map(step => {
                        const isChecked = checkedCare.includes(step.id);
                        return (
                          <motion.button
                            key={step.id}
                            type="button"
                            whileTap={{ scale: 0.99 }}
                            onClick={() => toggleCare(step.id)}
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
                              {step.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs font-headline font-bold text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-brandSky" />
                        <span>Tap wound-care steps to review post-removal recovery</span>
                      </span>
                      <span className="text-brandBlue">
                        {checkedCare.length} / {AFTERCARE_STEPS.length} checked
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="mole-suitability-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-100">
                        <img
                          src={`${IMG_BASE}/suitable-for-everyone.webp`}
                          alt="Clinical medical consultation evaluating mole suitability and potential risks"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5 text-brandSky" />
                      <span>Is Mole Removal Suitable for Everyone?</span>
                    </span>

                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Mole removal may be appropriate for selected benign lesions, but the decision should follow proper clinical examination. A changing, bleeding, itching or suspicious mole needs medical assessment before cosmetic treatment.
                    </p>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Possible complications include bleeding, infection, scarring, changes in pigmentation and recurrence. The risks vary according to the lesion and removal technique.
                    </p>
                    <div className="p-4 rounded-2xl bg-[#0F172A] text-white border border-slate-800 flex items-start gap-3 text-xs sm:text-sm">
                      <Info className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span className="text-slate-200">
                        <strong className="text-white font-semibold">Clinical Priority:</strong> The priority is always to establish what the growth is before deciding how to remove it.
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
              Learn about professional removal for skin tags, viral warts and eyelid deposits across our Tamil Nadu and UAE centres.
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
                About Mole Removal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Honest answers on biopsy screening, local anaesthesia comfort, scarring, facial moles, healing and recently changing moles.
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
        badgeText="CLINICAL MOLE EVALUATION"
        titlePrefix="Concerned About a Mole or"
        highlightWord="Raised Skin Growth?"
        titleSuffix=""
        subtitle="Whether a mole is causing irritation or affecting your appearance, the first step is understanding what it is and whether removal is appropriate. Arrange a consultation with Jerush Dentofacial & Cosmetic Laser Centre to discuss suitable options."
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
