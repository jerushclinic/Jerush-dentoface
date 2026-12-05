import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  ShieldCheck, CheckCircle2, AlertTriangle, MapPin,
  Clock, Stethoscope, Wind, Sparkles, Compass
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/cosmetic-surgery/rhinoplasty';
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
  { value: 'Shape & Airflow', label: 'Aesthetic & Functional Evaluation' },
  { value: '4 Approaches', label: 'Bridge, Tip, Nostril & Septal' },
  { value: 'Open & Closed', label: 'Anatomy-Guided Surgical Plan' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'concerns', label: 'Nasal Concerns' },
  { id: 'approaches', label: 'Approaches' },
  { id: 'open-vs-closed', label: 'Open vs Closed' },
  { id: 'reshaping', label: 'How Nose Is Reshaped' },
  { id: 'journey', label: 'Before & After Journey' },
  { id: 'risks', label: 'Risks & Limitations' },
  { id: 'candidacy', label: 'Who Should Consider' },
  { id: 'faqs', label: 'FAQs' }
];

// 6 Common Concerns from PDF Page 1
const COMMON_CONCERNS = [
  'A prominent or uneven nasal bridge.',
  'A nasal tip that appears broad, drooping or asymmetrical.',
  'Nostrils that appear wide or uneven.',
  'A nose that looks disproportionate to other facial features.',
  'Changes in nasal shape following an injury.',
  'Structural problems that may contribute to restricted nasal breathing.'
];

// 4 Rhinoplasty Approaches from PDF Page 2 (All 768x768 Square)
const RHINOPLASTY_APPROACHES = [
  {
    id: 'dorsal-hump',
    step: '01',
    title: 'Dorsal Hump Correction',
    desc: 'Addresses a prominent bump or uneven contour along the nasal bridge.',
    image: `${IMG_BASE}/dorsal-hump.webp`,
    alt: 'Dorsal hump correction planning along the nasal bridge'
  },
  {
    id: 'nasal-tip',
    step: '02',
    title: 'Nasal Tip Refinement',
    desc: 'Focuses on the shape, projection or position of the nasal tip.',
    image: `${IMG_BASE}/nasal-tip.webp`,
    alt: 'Nasal tip refinement evaluating projection and contour'
  },
  {
    id: 'nostril',
    step: '03',
    title: 'Nostril and Alar Correction',
    desc: 'May reduce or reshape the width of the nostril base in selected cases.',
    image: `${IMG_BASE}/nostril.webp`,
    alt: 'Nostril and alar base proportion assessment'
  },
  {
    id: 'functional',
    step: '04',
    title: 'Functional Rhinoplasty',
    desc: 'Addresses selected structural problems that affect nasal airflow, sometimes alongside septal correction.',
    image: `${IMG_BASE}/functional-rhinoplasty.webp`,
    alt: 'Functional rhinoplasty evaluation for nasal airflow and septal support'
  }
];

// Open vs Closed Rhinoplasty from PDF Pages 2–3 (Both 768x768 Square)
const SURGICAL_TECHNIQUES = [
  {
    id: 'open',
    label: 'Open Rhinoplasty',
    tag: 'Direct Structural Visibility',
    desc: 'A small incision is made across the columella, the tissue between the nostrils, allowing the surgeon to lift the nasal skin and directly view the underlying structures. It may be useful for more complex reshaping.',
    image: `${IMG_BASE}/open.webp`,
    alt: 'Open rhinoplasty incision approach across the columella'
  },
  {
    id: 'closed',
    label: 'Closed Rhinoplasty',
    tag: 'Internal Nostril Incisions',
    desc: 'Incisions are made inside the nostrils. This approach avoids an external columellar incision and may be suitable for selected corrections.',
    image: `${IMG_BASE}/closed.webp`,
    alt: 'Closed rhinoplasty approach with internal nostril incisions'
  }
];

// 4 Journey Stages from PDF Pages 3–4 (All 768x768 Square)
const JOURNEY_STAGES = [
  {
    id: 'before',
    step: '01',
    shortLabel: 'Before Surgery',
    title: 'Before Surgery',
    desc: 'The specialist evaluates the external and internal nasal structures, breathing function, medical history and treatment expectations. Photographs and additional investigations may be recommended. Patients should discuss medications, allergies, smoking and previous nasal procedures.',
    image: `${IMG_BASE}/before-surgery.webp`,
    alt: 'Pre-operative rhinoplasty assessment of nasal structures and breathing'
  },
  {
    id: 'immediately',
    step: '02',
    shortLabel: 'Immediately After',
    title: 'Immediately After Surgery',
    desc: 'A nasal splint may be used to support the nose. Temporary swelling, bruising around the eyes, congestion and mild discomfort are common. Some patients may have internal dressings or splints depending on the procedure.',
    image: `${IMG_BASE}/immidiatly-after-surgery.webp`,
    alt: 'Immediate postoperative nasal splint support and early recovery'
  },
  {
    id: 'recovery',
    step: '03',
    shortLabel: 'During Recovery',
    title: 'During Recovery',
    desc: 'Patients are usually advised to avoid strenuous activity, contact sports and pressure on the nose during the initial healing period. Sleeping with the head elevated and following nasal-care instructions may help during recovery.',
    image: `${IMG_BASE}/during-recovery.webp`,
    alt: 'Post-rhinoplasty home recovery with head elevation and gentle nasal care'
  },
  {
    id: 'healing',
    step: '04',
    shortLabel: 'Healing Progress',
    title: 'As Healing Progresses',
    desc: 'Most visible swelling gradually improves over the following weeks, but subtle swelling, particularly around the nasal tip, can take many months to settle. The final result may take a year or longer to become apparent.',
    image: `${IMG_BASE}/healing-progress.webp`,
    alt: 'Progressive rhinoplasty healing and long-term nasal tip refinement'
  }
];

// Risks from PDF Page 4
const RISKS = [
  'Bleeding, infection and anaesthesia-related complications.',
  'Persistent swelling, bruising or discomfort.',
  'Scarring or changes in skin sensation.',
  'Nasal asymmetry or an unsatisfactory cosmetic result.',
  'Persistent or newly developed breathing difficulties.',
  'The need for revision surgery in selected cases.'
];

// Who Should Consider from PDF Page 5
const CANDIDATE_CRITERIA = [
  'Have concerns about nasal shape or facial proportions.',
  'Experience ongoing nasal obstruction.',
  'Have noticed changes in nasal structure after an injury.',
  'Have had previous nose surgery and are considering further correction.'
];

// 7 Verbatim FAQs from PDF Pages 5–6 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. Does rhinoplasty change the overall appearance of the face?',
    a: 'Rhinoplasty changes the shape or structure of the nose, which may influence overall facial balance. The goal is to create a proportionate result rather than make every nose look the same.'
  },
  {
    q: '2. Can rhinoplasty improve breathing difficulties?',
    a: 'It may improve breathing when the problem is caused by structural issues that can be corrected surgically. A proper nasal and functional assessment is necessary before treatment.'
  },
  {
    q: '3. Is rhinoplasty a permanent procedure?',
    a: 'Surgical changes are generally long-lasting, but the nose continues to age and its appearance can change over time. Healing and individual tissue characteristics also influence the result.'
  },
  {
    q: '4. How long does it take to recover from rhinoplasty?',
    a: 'Many patients resume routine activities within a few weeks, depending on the procedure and recovery. Swelling can continue to settle for several months, with final refinement taking a year or longer.'
  },
  {
    q: '5. Will there be visible scars after rhinoplasty?',
    a: 'Closed rhinoplasty uses internal incisions. Open rhinoplasty involves a small external incision across the columella, which usually becomes less noticeable as it heals. Scarring varies between individuals.'
  },
  {
    q: '6. Can rhinoplasty correct a crooked nose?',
    a: 'It may help correct selected structural and aesthetic concerns involving a crooked nose. The result depends on the underlying bone, cartilage and previous injuries.'
  },
  {
    q: '7. Can someone undergo rhinoplasty a second time?',
    a: 'Revision rhinoplasty may be considered for selected patients, but it is generally more complex than primary surgery. The nose must be fully assessed and sufficiently healed before further surgery is considered.'
  }
];

const RELATED_TREATMENTS = [
  {
    title: 'Facial Surgery',
    subtitle: 'Comprehensive surgical planning for facial balance, structure and reconstruction',
    image: `${SURGERY_BASE}/facial-surgery/facial-surgery.webp`,
    path: '/skin-care/cosmetic-surgery/facial-surgery'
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

export default function RhinoplastyPage() {
  const navigate = useNavigate();
  const [techniqueView, setTechniqueView] = useState('both');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = TABS.map(t => t.id);
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  useEffect(() => {
    document.title = 'Rhinoplasty Nose Surgery Consultation | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn about rhinoplasty for nasal shape, facial balance and selected breathing concerns. Explore surgical approaches, recovery and consultation at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Rhinoplasty, Nose surgery, cosmetic nose surgery, nose reshaping, functional rhinoplasty, nasal correction, Rhinoplasty consultation in Nagercoil, nose surgery in Kanyakumari, rhinoplasty near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-rhinoplasty';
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
      const existingScript = document.getElementById('faq-schema-rhinoplasty');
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

  const currentStage = JOURNEY_STAGES[activeStageIdx];
  const visibleTechniques =
    techniqueView === 'both'
      ? SURGICAL_TECHNIQUES
      : SURGICAL_TECHNIQUES.filter(t => t.id === techniqueView);

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Rhinoplasty"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Cosmetic Surgery',
            path: '/treatments?category=cosmetic&sub=Cosmetic%20Surgery'
          },
          { label: 'Rhinoplasty', active: true }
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
                  Rhinoplasty{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Nose Surgery
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  The nose plays an important role in facial appearance and breathing. Its shape, size and position can influence overall facial balance. Rhinoplasty, commonly known as nose surgery, is a surgical procedure that reshapes or modifies the nose to address selected aesthetic or functional concerns.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Some people consider rhinoplasty to change the appearance of the nasal bridge, tip or nostrils, while others may need surgery to correct structural problems that affect breathing. In certain cases, both aesthetic and functional concerns can be addressed during the same procedure.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , rhinoplasty enquiries should begin with an appropriate specialist consultation to understand the patient&apos;s expectations, nasal anatomy and functional needs.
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
                  <span>Enquire About Rhinoplasty</span>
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
                      src={`${IMG_BASE}/rhinoplasty.webp`}
                      alt="Rhinoplasty nose reshaping consultation and facial profile"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP RHINOPLASTY CONSULTATION FORM (2nd Section) ─── */}
      <TreatmentAppointmentForm
        treatmentName="Rhinoplasty"
        title="Enquire About"
        highlightWord="Rhinoplasty"
        subtitle="Schedule a specialist nasal consultation to evaluate external nasal shape, internal breathing structure and suitable open or closed surgical options across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and UAE."
        features={[
          {
            icon: Compass,
            title: 'Proportionate Planning',
            desc: 'Assesses bridge, tip, nostrils and facial harmony without a standardised template.'
          },
          {
            icon: Wind,
            title: 'Airflow & Function Focus',
            desc: 'Evaluates internal septal and structural issues affecting nasal breathing.'
          },
          {
            icon: ShieldCheck,
            title: 'Open & Closed Expertise',
            desc: 'Incision approach selected around your anatomy and clinical goals.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Consultations in Thuckalay HQ, Trichy, Chennai and Fujairah / Dubai (UAE).'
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

      {/* ─── SECTION 1: WHEN THE SHAPE OR STRUCTURE OF THE NOSE BECOMES A CONCERN ─── */}
      <section id="concerns" className="w-full bg-white py-14 sm:py-18 lg:py-20">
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
                  Aesthetic &amp; Functional Indications
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  When the Shape or Structure of the Nose{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Becomes a Concern
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  People consider rhinoplasty for different reasons. Some are concerned about the appearance of their nose, while others experience breathing difficulties related to its internal structure.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COMMON_CONCERNS.map((concern, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -3 }}
                    className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-brandSky/40 hover:bg-white hover:shadow-md transition-all flex items-start gap-3"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {concern}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/60 border border-brandSky/25 flex items-start gap-3">
                <Wind className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  The suitability of surgery depends on the underlying concern. A cosmetic concern and a breathing problem may require different assessments and surgical techniques.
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
                    src={`${IMG_BASE}/shape-and-structure.webp`}
                    alt="Evaluating external nasal profile and internal breathing structure"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: UNDERSTANDING THE DIFFERENT RHINOPLASTY APPROACHES ─── */}
      <section
        id="approaches"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Tailored Nasal Reshaping
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Understanding the Different{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Rhinoplasty Approaches
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Rhinoplasty is not a single standard procedure. The surgical approach is selected according to the patient&apos;s nasal anatomy, the changes required and whether functional correction is also needed.
            </p>
          </motion.div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
          >
            {RHINOPLASTY_APPROACHES.map(approach => (
              <motion.div
                key={approach.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={approach.image}
                    alt={approach.alt}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky mb-1">
                    Approach {approach.step}
                  </span>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 mb-2">
                    {approach.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    {approach.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: OPEN VS CLOSED RHINOPLASTY & HOW THE NOSE IS RESHAPED ─── */}
      <section id="open-vs-closed" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-8"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Incision Access Comparison
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Open or Closed Rhinoplasty:{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                What Is the Difference?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The surgeon may recommend an open or closed surgical approach depending on the complexity of the correction.
            </p>
          </motion.div>

          {/* Interactive Comparison Switch */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1.5 rounded-full bg-slate-100 border border-slate-200/90">
              {[
                { id: 'both', label: 'Compare Side-by-Side' },
                { id: 'open', label: 'Open Rhinoplasty' },
                { id: 'closed', label: 'Closed Rhinoplasty' }
              ].map(opt => {
                const isActive = techniqueView === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTechniqueView(opt.id)}
                    className={`relative px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-700 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="rhinoTechniqueTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={techniqueView}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_SMOOTH }}
              className={`grid grid-cols-1 ${
                visibleTechniques.length === 2 ? 'md:grid-cols-2' : 'max-w-2xl mx-auto'
              } gap-6 sm:gap-8`}
            >
              {visibleTechniques.map(tech => (
                <div
                  key={tech.id}
                  className="rounded-3xl bg-slate-50/70 border border-slate-200/90 overflow-hidden shadow-md hover:shadow-lg transition-shadow flex flex-col"
                >
                  <div className="p-4 sm:p-5 pb-0">
                    <div className="aspect-square w-full max-w-md mx-auto rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
                      <img
                        src={tech.image}
                        alt={tech.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <span className="text-xs font-headline font-extrabold uppercase tracking-wider text-brandSky mb-1.5">
                      {tech.tag}
                    </span>
                    <h3 className="font-headline font-extrabold text-xl text-slate-900 mb-2.5">
                      {tech.label}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1">{tech.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          <p className="text-center text-xs sm:text-sm text-slate-600 font-medium mt-6 max-w-2xl mx-auto">
            Neither approach is automatically better for everyone. The choice depends on the surgical goals, nasal structure and the surgeon&apos;s assessment.
          </p>

          {/* How the Nose Is Reshaped During Surgery */}
          <div id="reshaping" className="mt-14 rounded-3xl bg-gradient-to-br from-sky-50/60 via-white to-slate-50 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Intraoperative Principles
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  How the Nose Is Reshaped{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    During Surgery
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Rhinoplasty involves carefully modifying the underlying bone, cartilage and soft-tissue structures of the nose. Depending on the treatment plan, the surgeon may reshape or reposition cartilage, adjust nasal bones, refine the tip or use graft material to support specific areas.
                </p>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  The procedure is generally performed under general anaesthesia, although the anaesthesia plan depends on the operation and clinical circumstances.
                </p>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-brandSky/25 flex items-start gap-3">
                  <Compass className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    The surgical plan should aim to maintain or improve nasal function while achieving a shape that is proportionate to the patient&apos;s facial features. The final result cannot be guaranteed because healing and individual anatomy influence the outcome.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
                  <img
                    src={`${IMG_BASE}/reshaped-during-surgery.webp`}
                    alt="Structural bone, cartilage and soft-tissue reshaping in rhinoplasty"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: YOUR JOURNEY BEFORE AND AFTER RHINOPLASTY (4-STAGE INTERACTIVE STEPPER) ─── */}
      <section
        id="journey"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Step-by-Step Recovery Path
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Your Journey Before and{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                After Rhinoplasty
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Good preparation and postoperative care are important parts of the surgical process.
            </p>
          </motion.div>

          {/* 4-Stage Stepper Controls */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
            {JOURNEY_STAGES.map((stage, idx) => {
              const isActive = activeStageIdx === idx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="rhinoJourneyStep"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                    />
                  )}
                  <span className="relative z-10">
                    {stage.step}. {stage.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.id}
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
                      src={currentStage.image}
                      alt={currentStage.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Stage {currentStage.step} of 04</span>
                  </div>
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    {currentStage.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {currentStage.desc}
                  </p>

                  {/* Visual Step Progress */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-1.5">
                      <span>Recovery Milestone Progress</span>
                      <span>
                        {activeStageIdx + 1} / {JOURNEY_STAGES.length}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                        initial={false}
                        animate={{ width: `${((activeStageIdx + 1) / JOURNEY_STAGES.length) * 100}%` }}
                        transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStageIdx(
                          prev => (prev - 1 + JOURNEY_STAGES.length) % JOURNEY_STAGES.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 hover:border-brandBlue/40 text-xs font-headline font-bold text-slate-700 hover:text-brandBlue transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous Stage</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStageIdx(prev => (prev + 1) % JOURNEY_STAGES.length)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky text-xs font-headline font-bold transition-colors cursor-pointer"
                    >
                      <span>Next Stage</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 5: RISKS, LIMITATIONS & WHO SHOULD CONSIDER CONSULTATION ─── */}
      <section className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Block A: Risks & Limitations */}
          <div id="risks" className="rounded-3xl bg-slate-50/80 border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Informed Decision-Making
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Risks, Limitations and{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Important Considerations
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Rhinoplasty is a surgical procedure and carries risks that should be understood before making a decision.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {RISKS.map((risk, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{risk}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  A revision procedure may sometimes be considered if the initial result does not meet functional or aesthetic goals. However, revision surgery can be more complex and is not always appropriate. Choosing a suitably qualified surgeon with relevant experience in nasal surgery is essential. Patients should also understand where the procedure will be performed and what postoperative and emergency support will be available.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
                  <img
                    src={`${IMG_BASE}/risk-and-limitations.webp`}
                    alt="Discussing rhinoplasty surgical risks, limitations and safety planning"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Block B: Who Should Consider Consultation */}
          <div id="candidacy" className="rounded-3xl bg-gradient-to-br from-sky-50/55 via-white to-blue-50/35 border border-brandSky/25 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
                  <img
                    src={`${IMG_BASE}/who-should-consider.webp`}
                    alt="Adult patient rhinoplasty suitability consultation"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 order-1 lg:order-2 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Candidacy Assessment
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Who Should Consider a{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Rhinoplasty Consultation?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Rhinoplasty may be considered by adults who have completed most of their nasal growth and have realistic expectations about the possible outcome. In selected circumstances, younger patients may need assessment for functional or reconstructive reasons.
                </p>

                <div className="space-y-2.5">
                  {CANDIDATE_CRITERIA.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-white/90 border border-slate-200 flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                  <Stethoscope className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                  <span>
                    Certain medical conditions, healing concerns and unrealistic expectations may affect suitability. A specialist should assess these factors before recommending surgery.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED COSMETIC SURGERY TREATMENTS ─── */}
      <section className="w-full bg-slate-50/70 py-14 sm:py-16 border-y border-slate-200/70">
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. A. BLADBIN) ─── */}
      <TreatmentCtaBanner
        badgeText="RHINOPLASTY CONSULTATION"
        titlePrefix="Thinking About Changing the"
        highlightWord="Shape of Your Nose?"
        titleSuffix=""
        subtitle="Whether your concern involves nasal proportions, a prominent bridge or breathing difficulties, the first step is understanding the underlying structure at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Enquire About Rhinoplasty"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chairman & Chief Maxillofacial Surgeon"
        doctorAlt="DR. A. BLADBIN - Chairman & Chief Maxillofacial Surgeon at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
