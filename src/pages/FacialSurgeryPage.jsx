import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  ShieldCheck, Check, Info, MapPin,
  CheckCircle2, AlertTriangle, Stethoscope, Layers, HeartPulse, Sparkles
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/cosmetic-surgery/facial-surgery';
const SURGERY_BASE = '/images/medical-services/skin-care/cosmetic-surgery';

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
  { value: 'Anatomy-First', label: 'Individualised Surgical Planning' },
  { value: '4 Approaches', label: 'Reconstructive to Soft-Tissue' },
  { value: 'Function & Balance', label: 'Natural Facial Proportions' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'understanding', label: 'Understanding' },
  { id: 'concerns', label: 'Facial Concerns' },
  { id: 'planning', label: 'Surgical Planning' },
  { id: 'techniques', label: 'Techniques' },
  { id: 'recovery', label: 'Preparation & Recovery' },
  { id: 'safety', label: 'Safety & Expectations' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Facial Concerns from PDF Page 2 (All 768x768 Square)
const FACIAL_CONCERNS = [
  {
    id: 'nasal',
    label: 'Nasal Structure',
    title: 'Nasal Structure',
    desc: 'Concerns involving the shape, proportion or structure of the nose may require specialist evaluation.',
    image: `${IMG_BASE}/nasal-structure.webp`,
    alt: 'Specialist assessment of nasal shape, proportion and structural alignment'
  },
  {
    id: 'jawline',
    label: 'Jawline & Chin',
    title: 'Facial and Jawline Balance',
    desc: 'Structural differences in the jaw or chin can influence overall facial proportions and sometimes function.',
    image: `${IMG_BASE}/facial-and-jawline.webp`,
    alt: 'Evaluation of jaw and chin balance affecting facial proportions and function'
  },
  {
    id: 'eyelid',
    label: 'Eyelid & Eye Area',
    title: 'Eyelid and Eye-Area Concerns',
    desc: 'Changes around the eyelids may involve excess skin, tissue positioning or functional difficulties.',
    image: `${IMG_BASE}/eyelid.webp`,
    alt: 'Clinical assessment of eyelid skin, tissue positioning and eye-area concerns'
  },
  {
    id: 'contour',
    label: 'Contour & Volume',
    title: 'Facial Contour and Volume',
    desc: 'Certain structural or soft-tissue concerns may require surgical assessment to understand suitable options.',
    image: `${IMG_BASE}/surgical-planning.webp`,
    alt: 'Surgical planning assessment for facial contour and soft-tissue structure'
  }
];

// 3 Surgical Planning Pillars from PDF Page 2
const PLANNING_PILLARS = [
  {
    step: '01',
    title: 'Comprehensive Medical Review',
    desc: 'The consultation may involve reviewing medical history, previous procedures, medications, allergies and any existing health concerns.'
  },
  {
    step: '02',
    title: 'Anatomical & Functional Examination',
    desc: 'The specialist may examine facial proportions, skin and soft-tissue characteristics, underlying structures and functional concerns. Photographs or additional investigations may be recommended when clinically necessary.'
  },
  {
    step: '03',
    title: 'Informed Treatment Discussion',
    desc: 'The proposed procedure, expected changes, limitations, recovery period and potential risks should all be discussed before making a decision.'
  }
];

// 4 Surgical Approaches from PDF Page 3 (All 1024x682 -> aspect-[3/2])
const SURGICAL_APPROACHES = [
  {
    id: 'reconstructive',
    step: '01',
    shortLabel: 'Reconstructive',
    title: 'Reconstructive Procedures',
    desc: 'May help restore facial structures affected by injury, congenital conditions or previous surgery.',
    image: `${IMG_BASE}/reconstructive.webp`,
    alt: 'Reconstructive facial surgical evaluation for injury or congenital structure restoration'
  },
  {
    id: 'aesthetic',
    step: '02',
    shortLabel: 'Aesthetic',
    title: 'Aesthetic Procedures',
    desc: 'May address selected concerns involving facial proportions, contours or soft-tissue appearance.',
    image: `${IMG_BASE}/aesthetic.webp`,
    alt: 'Aesthetic facial consultation focusing on natural facial proportions and contours'
  },
  {
    id: 'corrective',
    step: '03',
    shortLabel: 'Corrective',
    title: 'Corrective Procedures',
    desc: 'May be considered when facial or jaw structures contribute to functional or structural difficulties.',
    image: `${IMG_BASE}/corrective-procedure.webp`,
    alt: 'Corrective surgical planning for functional and structural facial or jaw alignment'
  },
  {
    id: 'soft-tissue',
    step: '04',
    shortLabel: 'Soft-Tissue',
    title: 'Soft-Tissue Procedures',
    desc: 'May involve repositioning, removing or reshaping selected tissues according to the treatment objective.',
    image: `${IMG_BASE}/soft-tissue.webp`,
    alt: 'Soft-tissue facial surgical approach for tissue repositioning and contouring'
  }
];

// Urgent Post-Op Symptoms from PDF Page 4
const URGENT_SYMPTOMS = [
  'Increasing pain',
  'Fever',
  'Unusual discharge',
  'Sudden changes in vision',
  'Breathing difficulty',
  'Rapidly increasing swelling'
];

// Possible Complications from PDF Page 4
const POSSIBLE_COMPLICATIONS = [
  'Infection',
  'Bleeding',
  'Scarring',
  'Asymmetry',
  'Changes in sensation',
  'Anaesthesia-related risks',
  'Possibility of revision surgery'
];

// Questions to Ask Specialist from PDF Page 4
const SPECIALIST_QUESTIONS = [
  'What exact surgical or non-surgical procedure is recommended for my anatomy?',
  'Where will the procedure be performed and what are the anaesthesia arrangements?',
  'What emergency support and postoperative follow-up care are provided?',
  'What are the realistic expected outcomes, limitations and recovery timeline?'
];

// 7 Verbatim FAQs from PDF Pages 4–5 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. What conditions can facial surgery address?',
    a: 'Facial surgery may address selected concerns involving the nose, eyelids, cheeks, jawline, chin and other facial structures. It may also be used for reconstructive or corrective purposes.'
  },
  {
    q: '2. Is facial surgery only performed for cosmetic reasons?',
    a: 'No. Some procedures focus on appearance, while others address structural or functional concerns resulting from injury, congenital conditions or anatomical differences.'
  },
  {
    q: '3. How do I know which facial surgery is suitable for me?',
    a: 'A specialist consultation is necessary. The recommendation depends on your facial anatomy, medical history, concerns and treatment expectations.'
  },
  {
    q: '4. Does facial surgery require general anaesthesia?',
    a: "Not always. The type of anaesthesia depends on the procedure, its complexity and the patient's clinical needs. Some operations may use local anaesthesia with sedation, while others require general anaesthesia."
  },
  {
    q: '5. How long does recovery take?',
    a: 'Recovery varies widely. Minor procedures may have shorter recovery periods, while more extensive operations can require several weeks or longer for swelling and other changes to settle.'
  },
  {
    q: '6. Will facial surgery leave scars?',
    a: 'Any surgical incision can leave a scar. Surgeons consider incision placement and closure techniques to manage scar visibility, but complete scar elimination cannot be guaranteed.'
  },
  {
    q: '7. Can facial surgery improve facial symmetry?',
    a: 'Some procedures may improve selected structural differences, but perfect facial symmetry is not realistic. The achievable result depends on the underlying anatomy and treatment approach.'
  }
];

const RELATED_TREATMENTS = [
  {
    title: 'Rhinoplasty',
    subtitle: 'Nasal shape, facial balance and selected functional breathing correction',
    image: `${SURGERY_BASE}/rhinoplasty/rhinoplasty.webp`,
    path: '/skin-care/cosmetic-surgery/rhinoplasty'
  },
  {
    title: 'Lip Correction Surgery',
    subtitle: 'Surgical lip reshaping, lift, reduction, asymmetry and reconstruction',
    image: `${SURGERY_BASE}/lip-correction-surgery/lip-correction.webp`,
    path: '/skin-care/cosmetic-surgery/lip-correction-surgery'
  },
  {
    title: 'Scar Revision Surgery',
    subtitle: 'Surgical scar excision, repositioning, Z-plasty and tissue reconstruction',
    image: `${SURGERY_BASE}/scar-revision-surgery/scare-revision-surgery.webp`,
    path: '/skin-care/cosmetic-surgery/scar-revision-surgery'
  }
];

export default function FacialSurgeryPage() {
  const navigate = useNavigate();
  const [activeConcernIdx, setActiveConcernIdx] = useState(0);
  const [activeApproachIdx, setActiveApproachIdx] = useState(0);
  const [activeInfoTab, setActiveInfoTab] = useState('recovery');
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = ['understanding', 'concerns', 'planning', 'techniques', 'recovery-safety', 'faqs'];
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  const handleNavTabClick = tabId => {
    if (tabId === 'recovery' || tabId === 'safety') {
      setActiveInfoTab(tabId);
      scrollToSection('recovery-safety');
      return;
    }
    scrollToSection(tabId);
  };

  const resolvedNavSection =
    activeSection === 'recovery-safety' ? activeInfoTab : activeSection;

  useEffect(() => {
    document.title = 'Facial Surgery Consultation & Treatment | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn about facial surgery, treatment approaches, surgical planning and recovery. Explore facial surgery enquiries at Jerush Dentofacial & Cosmetic Laser Centre.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Facial Surgery, Facial cosmetic surgery, facial reconstructive surgery, facial correction, facial surgery consultation, Facial surgery consultation in Nagercoil, facial surgery in Kanyakumari, cosmetic surgery near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-facial-surgery';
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
      const existingScript = document.getElementById('faq-schema-facial-surgery');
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

  const currentApproach = SURGICAL_APPROACHES[activeApproachIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Facial Surgery"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Cosmetic Surgery',
            path: '/treatments?category=cosmetic&sub=Cosmetic%20Surgery'
          },
          { label: 'Facial Surgery', active: true }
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
                  Facial{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Surgery
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Facial appearance is influenced by the structure, proportions and balance of different facial features. Some people consider facial surgery to address a particular concern, improve facial harmony or correct changes caused by injury, ageing or congenital conditions.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Facial surgery is a broad field that includes surgical procedures involving the face, jawline, nose, eyelids, cheeks and other facial structures. The appropriate approach depends on the individual&apos;s anatomy, concerns, medical history and expected outcome.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , facial surgery enquiries should begin with a detailed consultation to understand the patient&apos;s concerns and determine whether a surgical or non-surgical approach may be appropriate.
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
                  <span>Enquire About Facial Surgery</span>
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
                      src={`${IMG_BASE}/facial-surgery.webp`}
                      alt="Facial surgery consultation at a modern cosmetic and surgical care clinic"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP COSMETIC SURGERY CONSULTATION FORM (2nd Section) ─── */}
      <TreatmentAppointmentForm
        treatmentName="Facial Surgery"
        title="Enquire About"
        highlightWord="Facial Surgery"
        subtitle="Begin with a detailed specialist consultation to assess your facial anatomy, discuss surgical or non-surgical options, and plan safe recovery across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Dubai / Fujairah (UAE)."
        features={[
          {
            icon: Stethoscope,
            title: 'Anatomy-First Evaluation',
            desc: 'Assesses facial proportions, skin, soft-tissue structure and functional concerns.'
          },
          {
            icon: Layers,
            title: '4 Surgical Pathways',
            desc: 'Reconstructive, aesthetic, corrective and soft-tissue approaches tailored to you.'
          },
          {
            icon: ShieldCheck,
            title: 'Transparent Safety Plan',
            desc: 'Clear discussion of anaesthesia, expected changes, limitations and postoperative care.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Specialist consultations across Thuckalay HQ, Trichy, Chennai and UAE.'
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

      {/* ─── SECTION 1: UNDERSTANDING FACIAL SURGERY ─── */}
      <section id="understanding" className="w-full bg-white py-14 sm:py-18 lg:py-20">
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
                  Individualised Care Philosophy
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Understanding{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Facial Surgery
                  </span>
                </h2>
              </div>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Facial surgery involves procedures intended to modify, restore or improve selected facial structures. Depending on the concern, treatment may focus on appearance, function or both.
              </p>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Some procedures address the proportions of facial features, while others may help correct structural concerns, congenital differences or changes following trauma. Every face has its own anatomy, so treatment planning should be based on individual needs rather than a standardised appearance.
              </p>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50/75 via-white to-blue-50/40 border border-brandSky/25 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed font-medium">
                    The goal of a responsible surgical plan is to consider facial balance, natural proportions, functional requirements and patient expectations together.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                {[
                  { label: 'Facial Balance', sub: 'Harmonious relationship between structures' },
                  { label: 'Natural Proportions', sub: 'Tailored to your individual anatomy' },
                  { label: 'Function & Clarity', sub: 'Aligned with realistic expectations' }
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-brandSky/40 hover:bg-white hover:shadow-md transition-all"
                  >
                    <div className="font-headline font-bold text-sm text-slate-900 mb-1">
                      {item.label}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.sub}</p>
                  </motion.div>
                ))}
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
                    src={`${IMG_BASE}/understanding.webp`}
                    alt="Understanding individual facial proportions and surgical balance"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: FACIAL CONCERNS & SURGICAL PLANNING ─── */}
      <section id="concerns" className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Anatomical Focus Areas
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Facial Concerns That May Require{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Surgical Attention
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Facial surgery can address different concerns depending on the procedure and the patient&apos;s suitability.
            </p>
          </motion.div>

          {/* Interactive Concern Filter Pills */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-8">
            {FACIAL_CONCERNS.map((item, idx) => {
              const isActive = activeConcernIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveConcernIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="facialConcernPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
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
            {FACIAL_CONCERNS.map((concern, idx) => {
              const isSelected = activeConcernIdx === idx;
              return (
                <motion.div
                  key={concern.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -6 }}
                  onClick={() => setActiveConcernIdx(idx)}
                  className={`rounded-2xl bg-white overflow-hidden transition-all duration-300 cursor-pointer flex flex-col ${
                    isSelected
                      ? 'border-2 border-brandSky shadow-xl ring-2 ring-brandSky/15'
                      : 'border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-brandSky/40'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden bg-slate-100">
                    <img
                      src={concern.image}
                      alt={concern.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 mb-2">
                      {concern.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                      {concern.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Required PDF Disclaimer */}
          <div className="mt-6 max-w-3xl mx-auto p-4 rounded-2xl bg-white border border-slate-200/90 flex items-start gap-3 shadow-xs">
            <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
              These are general areas of facial surgery, not a confirmation that every procedure is offered at the clinic.
            </p>
          </div>

          {/* Surgical Planning Begins With Your Facial Anatomy */}
          <div id="planning" className="mt-14 sm:mt-16 rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm aspect-square max-w-md mx-auto lg:max-w-none">
                  <img
                    src={`${IMG_BASE}/surgical-planning.webp`}
                    alt="Detailed consultation and facial anatomy surgical planning"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                    Consultation &amp; Assessment
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                  >
                    Surgical Planning Begins With{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Your Facial Anatomy
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-2">
                    A successful treatment plan starts with understanding the patient&apos;s facial structure and the reason for seeking surgery.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {PLANNING_PILLARS.map(pillar => (
                    <motion.div
                      key={pillar.step}
                      whileHover={{ x: 4 }}
                      transition={{ duration: 0.2 }}
                      className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-brandSky/40 hover:bg-sky-50/30 transition-colors flex items-start gap-4"
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-xs flex items-center justify-center shrink-0">
                        {pillar.step}
                      </div>
                      <div>
                        <h3 className="font-headline font-bold text-sm sm:text-base text-slate-900 mb-1">
                          {pillar.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {pillar.desc}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: SURGICAL TECHNIQUES AND TREATMENT APPROACHES ─── */}
      <section id="techniques" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Tailored Surgical Pathways
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Surgical Techniques and{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treatment Approaches
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              There is no single technique suitable for every facial concern. Depending on the condition, a specialist may consider different surgical approaches.
            </p>
          </motion.div>

          {/* Interactive Technique Switcher */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
            {SURGICAL_APPROACHES.map((approach, idx) => {
              const isActive = activeApproachIdx === idx;
              return (
                <button
                  key={approach.id}
                  type="button"
                  onClick={() => setActiveApproachIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-brandBlue bg-slate-50 border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="facialTechTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                    />
                  )}
                  <span className="relative z-10">
                    {approach.step}. {approach.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated Spotlight Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentApproach.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-gradient-to-br from-slate-50 via-white to-sky-50/40 border border-slate-200/90 shadow-lg p-6 sm:p-8 mb-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                <div className="lg:col-span-6">
                  <div className="aspect-[3/2] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                    <img
                      src={currentApproach.image}
                      alt={currentApproach.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Approach {currentApproach.step} of 04</span>
                  </div>
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    {currentApproach.title}
                  </h3>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    {currentApproach.desc}
                  </p>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    The exact procedure depends on the diagnosis, anatomy and the specialist&apos;s clinical recommendation. Some concerns may be managed with non-surgical treatments, while others require a surgical approach.
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveApproachIdx(
                          prev => (prev - 1 + SURGICAL_APPROACHES.length) % SURGICAL_APPROACHES.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-brandBlue/40 text-xs font-headline font-bold text-slate-700 hover:text-brandBlue transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveApproachIdx(prev => (prev + 1) % SURGICAL_APPROACHES.length)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky text-xs font-headline font-bold transition-colors cursor-pointer"
                    >
                      <span>Next Approach</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Compact 4-Card Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SURGICAL_APPROACHES.map((item, idx) => {
              const isSelected = activeApproachIdx === idx;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -4 }}
                  onClick={() => setActiveApproachIdx(idx)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/70 border-brandSky shadow-md'
                      : 'bg-white border-slate-200/80 hover:border-brandSky/40 hover:shadow-sm'
                  }`}
                >
                  <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky block mb-1">
                    Approach {item.step}
                  </span>
                  <div className="font-headline font-bold text-sm text-slate-900 mb-1">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: PREPARATION, RECOVERY & SAFETY ─── */}
      <section
        id="recovery-safety"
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
              Patient Safety &amp; Recovery Guidance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Recovery, Safety &amp;{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Choosing the Right Specialist
              </span>
            </h2>
          </motion.div>

          {/* Interactive 2-Tab Switcher */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1.5 rounded-full bg-white border border-slate-200 shadow-xs">
              {[
                { id: 'recovery', label: 'Preparing for Surgery & Recovery', icon: HeartPulse },
                { id: 'safety', label: 'Safety, Expectations & Specialist', icon: ShieldCheck }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeInfoTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveInfoTab(tab.id)}
                    className={`relative px-4 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-700 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="facialRecoveryTab"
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
            {activeInfoTab === 'recovery' ? (
              <motion.div
                key="recovery"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={`${IMG_BASE}/preparing-surgery.webp`}
                        alt="Preparing for facial surgery and postoperative recovery care"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      Preparing for Surgery and Understanding Recovery
                    </h3>
                    <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                      <p>
                        Preparation is an important part of facial surgery. Patients should receive clear instructions about medications, food and drink restrictions, smoking, alcohol and other precautions relevant to the planned procedure.
                      </p>
                      <p>
                        The type of anaesthesia, surgical setting and recovery arrangements depend on the operation. Some procedures may be performed as day surgery, while others may require hospital admission and closer observation.
                      </p>
                      <p>
                        After surgery, temporary swelling, bruising, tenderness and changes in sensation may occur. Recovery time varies considerably depending on the procedure and the individual&apos;s healing response. Patients should attend follow-up appointments and follow wound-care instructions carefully.
                      </p>
                    </div>

                    {/* Urgent Symptoms Alert */}
                    <div className="p-5 rounded-2xl bg-amber-50/75 border border-amber-200/90">
                      <div className="flex items-center gap-2 font-headline font-bold text-sm text-amber-950 mb-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Symptoms Requiring Prompt Medical Attention</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {URGENT_SYMPTOMS.map((symptom, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-amber-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                            <span>{symptom}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="safety"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={`${IMG_BASE}/safety.webp`}
                        alt="Facial surgery safety standards, realistic expectations and specialist consultation"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      Safety, Expectations and Choosing the Right Specialist
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      Facial surgery requires careful consideration because the face contains important nerves, blood vessels and structures involved in breathing, vision, expression and other functions.
                    </p>

                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="font-headline font-bold text-sm text-slate-900 mb-2.5 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-brandBlue" />
                        <span>Possible Complications to Discuss (Vary by Procedure)</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {POSSIBLE_COMPLICATIONS.map((risk, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                          >
                            {risk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      It is equally important to choose a suitably qualified specialist with relevant surgical training and experience. A realistic understanding of the expected outcome helps patients make an informed decision without relying on guaranteed results or unrealistic before-and-after expectations.
                    </p>

                    <div className="space-y-2">
                      <div className="font-headline font-bold text-xs uppercase tracking-wider text-brandBlue flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5" />
                        <span>Key Questions for Your Consultation</span>
                      </div>
                      {SPECIALIST_QUESTIONS.map((q, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                          <span>{q}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── RELATED COSMETIC SURGERY TREATMENTS ─── */}
      <section className="w-full bg-white py-14 sm:py-16 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Cosmetic Surgery Wing
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Cosmetic Surgery
              </span>{' '}
              Pages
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. L. V. SARU PADMA per PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="FACIAL SURGERY CONSULTATION"
        titlePrefix="Considering a Change in Your"
        highlightWord="Facial Appearance?"
        titleSuffix=""
        subtitle="Every facial structure is different. Begin with a professional consultation at Jerush Dentofacial & Cosmetic Laser Centre to understand your concerns, explore suitable options and make an informed treatment decision."
        primaryBtnText="Enquire About Facial Surgery"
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
