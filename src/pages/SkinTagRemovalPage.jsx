import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, AlertTriangle, Scissors, Sun
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/mole-skin-growth-removal/skin-tag-removal';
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
  { value: 'Non-Contagious', label: 'Benign Soft Skin Growths' },
  { value: '3 Sterile Methods', label: 'Snip, Electrocautery & Cryo' },
  { value: 'Quick Outpatient', label: 'Local Anaesthesia When Needed' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'why-develop', label: 'Why They Develop' },
  { id: 'common-areas', label: 'Common Areas' },
  { id: 'removal-methods', label: 'Removal Methods' },
  { id: 'procedure-aftercare', label: 'Procedure & Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Causal Factors from PDF Page 1
const CAUSAL_FACTORS = [
  {
    number: '01',
    title: 'Skin Friction',
    desc: 'Repeated rubbing between skin surfaces or against clothing and jewellery.'
  },
  {
    number: '02',
    title: 'Ageing',
    desc: 'Skin tags naturally become more common as people get older.'
  },
  {
    number: '03',
    title: 'Genetics',
    desc: 'Some individuals may have an inherited family tendency to develop skin tags.'
  },
  {
    number: '04',
    title: 'Metabolic Factors',
    desc: 'Skin tags are associated with insulin resistance and certain metabolic conditions.'
  }
];

// 4 Common Areas from PDF Pages 1–2 (All 768x768 Square)
const COMMON_AREAS = [
  {
    id: 'neck',
    tag: 'Collar & Jewellery Friction',
    title: 'Neck',
    desc: 'Small growths may appear along the sides and front of the neck.',
    note: 'Often snagged by shirt collars, chains or daily shaving.',
    image: `${IMG_BASE}/neck.webp`,
    alt: 'Small soft skin tags evaluated along the sides and front of the neck'
  },
  {
    id: 'underarms',
    tag: 'Skin-on-Skin Contact',
    title: 'Underarms',
    desc: 'Friction and skin contact can contribute to irritation in this area.',
    note: 'Sterile assessment avoids irritation from shaving or deodorants.',
    image: `${IMG_BASE}/underarm.webp`,
    alt: 'Assessing underarm skin tags experiencing friction and daily irritation'
  },
  {
    id: 'eyelid-area',
    tag: 'Delicate Periorbital Zone',
    title: 'Eyelid Area',
    desc: 'Small growths near the eyes may cause cosmetic concerns or irritation.',
    note: 'Requires extra care and handling by an appropriately qualified clinician.',
    image: `${IMG_BASE}/eyelid-area.webp`,
    alt: 'Delicate eyelid-area skin tag examination by a qualified skin clinician'
  },
  {
    id: 'skin-folds',
    tag: 'Body Creases',
    title: 'Skin Folds',
    desc: 'They may develop beneath the breasts or around other body folds.',
    note: 'Evaluated gently for size, stalk attachment and comfortable healing.',
    image: `${IMG_BASE}/skin-folds.webp`,
    alt: 'Evaluating benign skin tags located along body creases and skin folds'
  }
];

// 3 Removal Methods from PDF Page 2 (All 1024x682 -> aspect-[3/2])
const REMOVAL_METHODS = [
  {
    id: 'snip',
    step: '01',
    shortLabel: 'Snip Excision',
    tag: 'Sterile Precision',
    title: 'Snip Excision',
    desc: 'A small skin tag may be carefully removed using sterile surgical scissors or a blade. Local anaesthesia may be used depending on its size and location.',
    note: 'Provides immediate removal of pedunculated tags using sterile clinical tools.',
    image: `${IMG_BASE}/snip.webp`,
    alt: 'Sterile snip excision procedure for removing a benign stalked skin tag'
  },
  {
    id: 'electrocautery',
    step: '02',
    shortLabel: 'Electrocautery',
    tag: 'Controlled Energy',
    title: 'Electrocautery',
    desc: 'Controlled electrical energy is used to remove selected skin tags and control bleeding during the procedure.',
    note: 'Seals tiny surface vessels cleanly while removing the unwanted growth.',
    image: `${IMG_BASE}/electrocautery.webp`,
    alt: 'Controlled electrocautery removing selected skin tags cleanly'
  },
  {
    id: 'cryotherapy',
    step: '03',
    shortLabel: 'Cryotherapy',
    tag: 'Liquid Nitrogen',
    title: 'Cryotherapy',
    desc: 'Freezing with liquid nitrogen may be considered for certain suitable skin tags. The treated growth may dry out and fall away as the area heals.',
    note: 'Selected according to skin tag size, attachment and surrounding skin sensitivity.',
    image: `${IMG_BASE}/cryotherapy.webp`,
    alt: 'Targeted cryotherapy freezing suitable skin tags so they dry and shed naturally'
  }
];

// 4 Aftercare Habits from PDF Page 3
const AFTERCARE_STEPS = [
  { id: 'keep-clean', label: 'Keep the treated area clean and follow the wound-care instructions provided.' },
  { id: 'no-picking', label: 'Avoid scratching or picking at healing skin—allow any scab to fall away naturally.' },
  { id: 'sun-shield', label: 'Protect exposed healing areas from excessive sunlight to reduce pigmentation changes.' },
  { id: 'avoid-diy', label: 'Never attempt to cut, tie off or burn new skin tags at home.' }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. Are skin tags harmful?',
    a: 'Most skin tags are harmless and non-cancerous. However, an unusual or changing growth should be examined before removal.'
  },
  {
    q: '2. Are skin tags contagious?',
    a: 'No. Skin tags are not caused by a contagious virus and do not spread through physical contact.'
  },
  {
    q: '3. Can skin tags be removed permanently?',
    a: 'An individual skin tag can usually be removed, but new skin tags may develop elsewhere over time.'
  },
  {
    q: '4. Is skin tag removal painful?',
    a: 'Discomfort is generally mild. Local anaesthesia may be used depending on the removal method and location.'
  },
  {
    q: '5. Will skin tag removal leave a scar?',
    a: 'A small mark or scar is possible. The final appearance depends on the size, location, removal technique and individual healing response.'
  },
  {
    q: '6. Can skin tags be removed from the face or eyelids?',
    a: 'Selected skin tags in these areas can be removed, but extra care is required because of the delicate surrounding skin. Eyelid procedures should be handled by an appropriately qualified professional.'
  },
  {
    q: '7. Can I remove a skin tag at home?',
    a: 'It is not advisable to cut, tie off or burn skin tags yourself. Incorrect removal can cause bleeding, infection, scarring or injury, especially if the growth has not been correctly identified.'
  }
];

const RELATED_GROWTH_CARE = [
  {
    title: 'Mole Removal',
    desc: 'ABCDE clinical evaluation paired with shave, surgical excision and selected laser mole removal.',
    link: '/skin-care/mole-and-skin-growth-removal/mole-removal',
    image: `${GROWTH_BASE}/mole-removal/mole-removal.webp`,
    alt: 'Clinical mole examination and removal consultation',
    badge: 'ABCDE Screened',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Wart Removal',
    desc: 'Clinical cryotherapy, electrosurgery, topical and laser care for HPV-related viral warts.',
    link: '/skin-care/mole-and-skin-growth-removal/wart-removal',
    image: `${GROWTH_BASE}/wart-removal/wart-removal.webp`,
    alt: 'Professional wart removal evaluation at Jerush Centre',
    badge: 'Viral Growth Care',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Xanthelasma Removal',
    desc: 'Carefully supervised removal options for yellowish cholesterol deposits around upper and lower eyelids.',
    link: '/skin-care/mole-and-skin-growth-removal/xanthelasma-removal',
    image: `${GROWTH_BASE}/xanthelasma-removal/xanthelasma.webp`,
    alt: 'Clinical examination of xanthelasma deposits around the eyelids',
    badge: 'Eyelid Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'HydraFacial Treatment',
    desc: 'Gentle four-stage cleansing and hydration refreshing facial complexion safely.',
    link: '/skin-care/skin-glow-and-rejuvenation/hydrafacial',
    image: '/images/medical-services/skin-care/skin-glow-rejuvenation/hydrafacial/hydrafacial.webp',
    alt: 'HydraFacial cleansing and hydration care',
    badge: 'Skin Rejuvenation',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function SkinTagRemovalPage() {
  const navigate = useNavigate();
  const [activeMethodIdx, setActiveMethodIdx] = useState(0);
  const [journeyTab, setJourneyTab] = useState('procedure');
  const [checkedCare, setCheckedCare] = useState(['keep-clean', 'no-picking']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Skin Tag Removal Treatment in Trichy | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore skin tag removal at Jerush for unwanted growths around the neck, underarms and other areas. Learn about suitable removal methods and aftercare.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Skin tag removal, Skin tag treatment, skin growth removal, neck skin tag removal, underarm skin tag removal, facial skin tag removal, Skin tag removal in Trichy, skin tag treatment in Kanyakumari, skin growth removal in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-skin-tag-removal';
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
      const existingScript = document.getElementById('faq-schema-skin-tag-removal');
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

  const currentMethod = REMOVAL_METHODS[activeMethodIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Skin Tag Removal"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Mole & Skin Growth Removal',
            path: '/treatments?category=cosmetic&sub=Mole%20%26%20Skin%20Growth%20Removal'
          },
          { label: 'Skin Tag Removal', active: true }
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
                  Skin Tag{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Removal
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Skin tags are small, soft, non-cancerous growths that commonly develop on areas where the skin folds or rubs against itself. They may appear around the neck, underarms, eyelids, beneath the breasts and along the groin area.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Skin tags are usually harmless, but they can become uncomfortable when repeatedly rubbed by clothing, jewellery or shaving.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , skin tag removal options can be explored for individuals who wish to address unwanted growths for cosmetic reasons or repeated irritation—selected according to size, location and appearance.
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
                  <span>Sterile Snip, Electrocautery &amp; Cryotherapy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Confirmed Non-Cancerous Diagnosis First</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Trichy, Thuckalay, Chennai &amp; UAE</span>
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
                    src={`${IMG_BASE}/skin-tag-removal.webp`}
                    alt="Professional skin tag examination and removal consultation at Jerush Dentofacial & Cosmetic Laser Centre"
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
        treatmentName="Skin Tag Removal"
        title="Book a Skin"
        highlightWord="Consultation"
        subtitle="Explore safe, sterile skin tag removal around the neck, underarms, eyelids and folds across Thuckalay, Trichy, Chennai and Fujairah."
        features={[
          {
            icon: ShieldCheck,
            title: 'Proper Lesion Identification',
            desc: 'Confirms the growth is truly a benign skin tag before planning removal.'
          },
          {
            icon: Scissors,
            title: '3 Clinical Techniques',
            desc: 'Selects snip excision, electrocautery or cryotherapy per stalk & location.'
          },
          {
            icon: Clock,
            title: 'Quick Outpatient Visits',
            desc: 'Brief sterile sessions with local anaesthesia whenever appropriate.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Trusted dermatological care in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: WHY DO SKIN TAGS DEVELOP? ─── */}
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
                    src={`${IMG_BASE}/skin-tag-develop.webp`}
                    alt="Understanding skin friction, ageing and metabolic factors behind skin tag development"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 4 Causal Factors Grid */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Understanding the Growth
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Why Do{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Skin Tags Develop?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Skin tags are made up of loose collagen fibres and blood vessels covered by skin. They often develop in areas exposed to repeated friction, although their exact cause is not always clear.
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

              <div className="p-4 rounded-2xl bg-sky-50/80 border border-brandSky/25 flex items-center gap-3 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0" />
                <span>
                  <strong className="text-slate-900 font-semibold">Not Contagious:</strong> Skin tags are not contagious and do not spread from one person to another.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: COMMON AREAS WHERE SKIN TAGS APPEAR (4 Staggered Square Cards) ─── */}
      <section
        id="common-areas"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              High-Friction Body Zones
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Common Areas Where{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Skin Tags Appear
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Skin tags can develop on different parts of the body, particularly around skin folds and delicate creases.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {COMMON_AREAS.map(area => (
              <motion.div
                key={area.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={area.image}
                      alt={area.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 bg-sky-50 text-brandBlue border border-brandBlue/20">
                      {area.tag}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {area.title}
                    </h3>
                    <p className="text-slate-700 text-sm leading-relaxed mt-1.5">
                      {area.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
                    <Sparkles className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                    <span>{area.note}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: SKIN TAG REMOVAL METHODS (Interactive 3-Method Explorer) ─── */}
      <section
        id="removal-methods"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Sterile In-Clinic Techniques
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Skin Tag{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Removal Methods
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The removal technique is selected according to the size, attachment and location of the skin tag after confirming it is benign.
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
                      layoutId="skintag-method-pill"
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
                      Option {method.step}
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

      {/* ─── SECTION 4: PROCEDURE & HEALING AFTERCARE (Dual layoutId Switcher) ─── */}
      <section
        id="procedure-aftercare"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Safe Clinical Journey
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                During Removal &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Healing Aftercare
                </span>
              </h2>
            </div>

            <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs w-fit">
              {[
                { id: 'procedure', label: 'During Removal' },
                { id: 'aftercare', label: 'Healing & Aftercare' }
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
                        layoutId="skintag-journey-tab"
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
            {journeyTab === 'procedure' ? (
              <motion.div
                key="skintag-procedure-panel"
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
                          src={`${IMG_BASE}/happens-during-surgery.webp`}
                          alt="Quick sterile outpatient skin tag removal using clinical equipment"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5 text-brandSky" />
                      <span>What Happens During Skin Tag Removal?</span>
                    </span>

                    <div className="space-y-4">
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        The process begins with an examination to confirm that the growth is a skin tag rather than another type of skin lesion. Its size, position and attachment to the skin are considered before choosing a removal technique.
                      </p>
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        The area is cleaned, and local anaesthesia may be used when necessary. The selected procedure is then performed using appropriate sterile equipment.
                      </p>
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90">
                        <p className="text-slate-700 text-sm leading-relaxed">
                          <strong className="text-slate-900 font-semibold">Brief Procedure &amp; Healing:</strong> Most small skin tag removal procedures are relatively quick. Temporary redness, mild tenderness, a small wound or scab may occur afterwards, with healing depending on the method and size treated.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="skintag-aftercare-panel"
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
                          src={`${IMG_BASE}/skin-tag-removal-aftercare.webp`}
                          alt="Gentle skin care and sun protection following skin tag removal"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed px-1">
                      A small mark or scar may remain after removal. New skin tags can also develop in other areas over time, even after successful treatment.
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Proper aftercare helps the treated area heal comfortably and reduces the risk of infection:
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

                    <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                        Avoid home cutting, tying off or burning skin tags—improper removal can lead to bleeding, infection, scarring or injury if the lesion was misidentified.
                      </p>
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
              Discover clinical evaluation and removal options for moles, warts and eyelid deposits across our Tamil Nadu and UAE centres.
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
                About Skin Tag Removal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering harmlessness, non-contagious nature, comfort, eyelid care and why home removal should be avoided.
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
        badgeText="STERILE SKIN GROWTH CARE"
        titlePrefix="Concerned About"
        highlightWord="Unwanted Skin Tags?"
        titleSuffix=""
        subtitle="Whether a skin tag is causing irritation around your neck, underarms or other areas, explore suitable removal options with the team at Jerush Dentofacial & Cosmetic Laser Centre."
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
