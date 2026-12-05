import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  ShieldCheck, Check, Info, MapPin,
  CheckCircle2, Scissors, ClipboardCheck, Layers, Sun
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/cosmetic-surgery/scar-revision-surgery';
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
  { value: '6 Scar Types', label: 'Raised, Keloid, Depressed & More' },
  { value: '5 Techniques', label: 'Excision, Z-Plasty, W-Plasty & Grafts' },
  { value: 'Tension-Aligned', label: 'Natural Skin Line Planning' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'scar-types', label: 'Scar Types' },
  { id: 'techniques', label: 'Revision Techniques' },
  { id: 'assessment', label: 'Scar Assessment' },
  { id: 'procedure', label: 'During Surgery' },
  { id: 'healing-care', label: 'Healing & Scar Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 6 Common Scar Concerns from PDF Pages 1–2 (All 1024x576 -> aspect-video)
const SCAR_TYPES = [
  {
    id: 'raised',
    title: 'Raised Scars',
    desc: 'Thickened scars that extend above the surrounding skin.',
    image: `${IMG_BASE}/raised-scars.webp`,
    alt: 'Raised thickened scar evaluation on the skin surface'
  },
  {
    id: 'keloid',
    title: 'Keloid Scars',
    desc: 'Scars that grow beyond the boundaries of the original wound.',
    image: `${IMG_BASE}/keloid-scars.webp`,
    alt: 'Keloid scar growing beyond original wound boundaries'
  },
  {
    id: 'depressed',
    title: 'Depressed Scars',
    desc: 'Indented areas caused by loss of underlying tissue.',
    image: `${IMG_BASE}/depressed-scars.webp`,
    alt: 'Depressed indented scar resulting from underlying tissue loss'
  },
  {
    id: 'stretched',
    title: 'Stretched Scars',
    desc: 'Wide or elongated scars that may develop after surgery or injury.',
    image: `${IMG_BASE}/stretched-scars.webp`,
    alt: 'Wide stretched scar developed after previous surgery or injury'
  },
  {
    id: 'contracture',
    title: 'Contracture Scars',
    desc: 'Tight scars that may restrict movement, particularly around joints or facial structures.',
    image: `${IMG_BASE}/contracture-scars.webp`,
    alt: 'Tight contracture scar restricting skin flexibility around facial or joint areas'
  },
  {
    id: 'uneven',
    title: 'Uneven or Poorly Positioned Scars',
    desc: 'Scars that affect the appearance or natural contour of an area.',
    image: `${IMG_BASE}/uneven-scars.webp`,
    alt: 'Uneven or poorly aligned scar affecting natural skin contour'
  }
];

// 5 Surgical Revision Techniques from PDF Pages 2–3
const REVISION_TECHNIQUES = [
  {
    id: 'excision',
    step: '01',
    shortLabel: 'Scar Excision',
    title: 'Scar Excision',
    desc: 'Removing selected scar tissue and carefully closing the wound.',
    image: `${IMG_BASE}/scar-excision.webp`,
    aspectClass: 'aspect-[3/2]',
    alt: 'Scar excision removing selected scar tissue with careful layered closure'
  },
  {
    id: 'repositioning',
    step: '02',
    shortLabel: 'Repositioning',
    title: 'Scar Repositioning',
    desc: 'Changing the direction or placement of a scar to make it less noticeable.',
    image: `${IMG_BASE}/scar-repositioning.webp`,
    aspectClass: 'aspect-[3/2]',
    alt: 'Scar repositioning aligned with natural skin crease lines'
  },
  {
    id: 'z-plasty',
    step: '03',
    shortLabel: 'Z-Plasty',
    title: 'Z-Plasty',
    desc: 'A reconstructive technique that rearranges tissue using Z-shaped incisions. It may help release tight scars and improve the direction of a scar.',
    image: `${IMG_BASE}/z-plasty.webp`,
    aspectClass: 'aspect-[2/1]',
    alt: 'Z-plasty reconstructive incision technique releasing scar tension'
  },
  {
    id: 'w-plasty',
    step: '04',
    shortLabel: 'W-Plasty',
    title: 'W-Plasty',
    desc: 'A technique using small triangular tissue rearrangements to break up a straight scar line in selected cases.',
    image: `${IMG_BASE}/w-plasty.webp`,
    aspectClass: 'aspect-[2/1]',
    alt: 'W-plasty triangular tissue rearrangement breaking up a straight scar line'
  },
  {
    id: 'reconstruction',
    step: '05',
    shortLabel: 'Reconstruction',
    title: 'Tissue Reconstruction',
    desc: 'Using local tissue rearrangement or other reconstructive methods when a scar causes tissue loss or significant distortion.',
    image: `${IMG_BASE}/tissue-reconstruction.webp`,
    aspectClass: 'aspect-[2/1]',
    alt: 'Local tissue rearrangement and reconstructive scar correction'
  }
];

// 6 Assessment Criteria from PDF Page 3
const ASSESSMENT_CRITERIA = [
  'How the original injury or surgery occurred.',
  'How long the scar has been present.',
  'Whether the scar is raised, depressed, stretched or tight.',
  'Whether there is pain, itching or restricted movement.',
  'Previous scar treatments and the healing response.',
  'Personal or family history of abnormal scarring.'
];

// 6 Post-Op Scar Recovery Care Steps from PDF Page 4 (All 768x768 Square)
const SCAR_CARE_STEPS = [
  {
    id: 'clean',
    step: '01',
    title: 'Keep the Wound Clean',
    desc: 'Keep the wound clean and follow the prescribed dressing instructions.',
    image: `${IMG_BASE}/keep-the-wound-clean.webp`,
    alt: 'Keeping the surgical dressing clean according to clinical instructions'
  },
  {
    id: 'tension',
    step: '02',
    title: 'Avoid Stretching or Tension',
    desc: 'Avoid stretching or putting unnecessary tension on the healing area.',
    image: `${IMG_BASE}/avoid-stretching.webp`,
    alt: 'Avoiding mechanical stretching and tension across a healing scar'
  },
  {
    id: 'no-picking',
    step: '03',
    title: 'Do Not Pick Scabs or Sutures',
    desc: 'Do not pick scabs or disturb the sutures.',
    image: `${IMG_BASE}/do-not-pick.webp`,
    alt: 'Leaving healing scabs and surgical sutures undisturbed'
  },
  {
    id: 'silicone',
    step: '04',
    title: 'Use Silicone Gel or Sheets When Advised',
    desc: 'Use silicone gel or sheets only when advised and when the wound has closed.',
    image: `${IMG_BASE}/use-silicone.webp`,
    alt: 'Applying medical silicone gel or sheets after wound closure'
  },
  {
    id: 'sun',
    step: '05',
    title: 'Protect From Sunlight',
    desc: 'Protect the healing scar from sunlight to reduce the risk of persistent colour changes.',
    image: `${IMG_BASE}/protect-the-healing-scar.webp`,
    alt: 'Protecting a maturing scar from UV sunlight exposure'
  },
  {
    id: 'followup',
    step: '06',
    title: 'Attend Follow-Up Visits',
    desc: 'Attend follow-up appointments to monitor healing.',
    image: `${IMG_BASE}/attend-follow-up.webp`,
    alt: 'Attending clinical follow-up visits to review scar remodelling'
  }
];

// 7 Verbatim FAQs from PDF Page 5 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. Can scar revision surgery completely remove a scar?',
    a: 'No. Scar revision aims to improve the appearance, position or function of an existing scar. It replaces the old scar with a new surgical scar, which may be less noticeable but cannot be guaranteed to disappear.'
  },
  {
    q: '2. Is scar revision suitable for keloids?',
    a: 'Not always as a standalone procedure. Keloids have a high recurrence risk after surgical removal, so combination treatments and specialist planning are important.'
  },
  {
    q: '3. When is the right time to undergo scar revision?',
    a: 'Many scars are allowed to mature for several months before elective revision is considered. The appropriate timing depends on the scar, its location and whether it causes functional problems.'
  },
  {
    q: '4. Can old scars be improved through surgery?',
    a: "Yes. Selected older scars may be improved through surgical excision, repositioning or tissue rearrangement. Suitability depends on the scar's characteristics."
  },
  {
    q: '5. Will the revised scar look different from the original?',
    a: 'The aim is to create a scar that is less noticeable or better aligned with the surrounding skin. The result varies according to healing, skin characteristics and surgical technique.'
  },
  {
    q: '6. Does scar revision require general anaesthesia?',
    a: 'Not necessarily. Smaller procedures may be performed under local anaesthesia, while more extensive corrections may require sedation or general anaesthesia.'
  },
  {
    q: '7. Can scars return after revision surgery?',
    a: 'Yes. Some scars, especially keloids and hypertrophic scars, may become raised again. Follow-up care and additional treatments may help manage recurrence risk.'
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
  }
];

export default function ScarRevisionSurgeryPage() {
  const navigate = useNavigate();
  const [activeTechIdx, setActiveTechIdx] = useState(0);
  const [activePhase, setActivePhase] = useState('assessment');
  const [checkedCare, setCheckedCare] = useState(['clean']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = ['scar-types', 'techniques', 'assessment', 'healing-care', 'faqs'];
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  const handleNavTabClick = tabId => {
    if (tabId === 'assessment' || tabId === 'procedure') {
      setActivePhase(tabId);
      scrollToSection('assessment');
      return;
    }
    scrollToSection(tabId);
  };

  const resolvedNavSection =
    activeSection === 'assessment' ? activePhase : activeSection;

  useEffect(() => {
    document.title = 'Scar Revision Surgery & Scar Correction | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore scar revision surgery for raised, depressed, stretched and restrictive scars. Understand surgical techniques, healing and treatment planning at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Scar Revision Surgery, Scar correction surgery, scar removal surgery, keloid scar treatment, hypertrophic scar correction, surgical scar revision, Scar revision surgery in Nagercoil, scar correction in Kanyakumari, scar treatment near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-scar-revision-surgery';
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
      const existingScript = document.getElementById('faq-schema-scar-revision-surgery');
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

  const toggleCareStep = id => {
    setCheckedCare(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentTechnique = REVISION_TECHNIQUES[activeTechIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Scar Revision Surgery"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Cosmetic Surgery',
            path: '/treatments?category=cosmetic&sub=Cosmetic%20Surgery'
          },
          { label: 'Scar Revision Surgery', active: true }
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
                  Scar Revision{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Surgery
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  A scar is a natural part of the body&apos;s healing process after an injury, surgery, burn or skin condition. Although scars gradually mature over time, some may remain raised, depressed, stretched, uneven or more noticeable than the surrounding skin.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Scar Revision Surgery involves surgical techniques used to improve the appearance, position or functional impact of selected scars. Depending on the scar&apos;s characteristics, treatment may involve removing old scar tissue, repositioning the scar, releasing tight tissue or using reconstructive techniques.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , scar revision enquiries should begin with a specialist evaluation to understand the scar type, its location, healing history and the most appropriate treatment approach.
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
                  <span>Enquire About Scar Revision</span>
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
                      src={`${IMG_BASE}/scare-revision-surgery.webp`}
                      alt="Scar revision surgery consultation for improving the appearance of surgical and injury scars"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP SCAR REVISION CONSULTATION FORM (2nd Section) ─── */}
      <TreatmentAppointmentForm
        treatmentName="Scar Revision Surgery"
        title="Enquire About"
        highlightWord="Scar Revision"
        subtitle="Arrange a specialist scar evaluation to identify your scar type, assess natural skin tension lines and plan surgical or combination treatment across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and UAE."
        features={[
          {
            icon: ClipboardCheck,
            title: 'Scar-Type Diagnosis',
            desc: 'Assesses raised, keloid, depressed, stretched, contracture and uneven scars.'
          },
          {
            icon: Scissors,
            title: '5 Reconstructive Methods',
            desc: 'Scar excision, repositioning, Z-plasty, W-plasty and tissue reconstruction.'
          },
          {
            icon: ShieldCheck,
            title: 'Long-Term Scar Care',
            desc: 'Structured dressing, silicone, UV protection and recurrence-prevention follow-up.'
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

      {/* ─── SECTION 1: WHEN A SCAR NEEDS MORE THAN TIME TO HEAL (6 UNIFORM CARDS) ─── */}
      <section id="scar-types" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Scar Classification
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              When a Scar Needs{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                More Than Time to Heal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Not all scars heal in the same way. Some become flat and less noticeable, while others develop changes in texture, colour or shape.
            </p>
          </motion.div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {SCAR_TYPES.map((scar, idx) => (
              <motion.div
                key={scar.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="aspect-video w-full overflow-hidden bg-slate-100">
                  <img
                    src={scar.image}
                    alt={scar.alt}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky mb-1">
                    Type 0{idx + 1}
                  </span>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 mb-1.5">
                    {scar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    {scar.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-8 max-w-4xl mx-auto p-5 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3">
            <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Identifying the scar type is important because surgical revision is not suitable for every scar. Some raised scars, particularly keloids, may require a combination of treatments rather than surgery alone.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: HOW SCAR REVISION CAN IMPROVE THE APPEARANCE (5-METHOD INTERACTIVE EXPLORER) ─── */}
      <section
        id="techniques"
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
              Reconstructive &amp; Surgical Techniques
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              How Scar Revision Can{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Improve the Appearance
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Scar revision is planned according to the scar&apos;s shape, depth, location and effect on surrounding tissue. The objective is to make the scar less noticeable or improve its function, not to remove every trace of scarring.
            </p>
          </motion.div>

          {/* 5 Interactive Technique Pills */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-8">
            {REVISION_TECHNIQUES.map((tech, idx) => {
              const isActive = activeTechIdx === idx;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setActiveTechIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="scarTechTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-md"
                    />
                  )}
                  <span className="relative z-10">
                    {tech.step}. {tech.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentTechnique.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10 mb-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-6">
                  <div
                    className={`${currentTechnique.aspectClass} w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm`}
                  >
                    <img
                      src={currentTechnique.image}
                      alt={currentTechnique.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Scissors className="w-3.5 h-3.5" />
                    <span>Technique {currentTechnique.step} of 05</span>
                  </div>
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    {currentTechnique.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {currentTechnique.desc}
                  </p>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    The selected method depends on the individual scar. Some patients may benefit from non-surgical treatments such as silicone products, steroid injections, laser procedures or other specialist-directed therapies.
                  </div>
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTechIdx(
                          prev => (prev - 1 + REVISION_TECHNIQUES.length) % REVISION_TECHNIQUES.length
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
                        setActiveTechIdx(prev => (prev + 1) % REVISION_TECHNIQUES.length)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky text-xs font-headline font-bold transition-colors cursor-pointer"
                    >
                      <span>Next Technique</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 3: ASSESSMENT, PLANNING & WHAT HAPPENS DURING SURGERY ─── */}
      <section id="assessment" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-9"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Clinical Workflow
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              From Scar Assessment to{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Surgical Revision
              </span>
            </h2>
          </motion.div>

          {/* 2-Phase Switch */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1.5 rounded-full bg-slate-100 border border-slate-200/90">
              {[
                { id: 'assessment', label: '01. Scar Assessment & Planning', icon: ClipboardCheck },
                { id: 'procedure', label: '02. During Scar Revision Surgery', icon: Layers }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activePhase === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivePhase(tab.id)}
                    className={`relative px-4 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-700 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="scarPhaseTab"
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
            {activePhase === 'assessment' ? (
              <motion.div
                key="assessment"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-slate-50/80 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={`${IMG_BASE}/scare-assessment.webp`}
                        alt="Specialist clinical assessment of scar depth, tension lines and history"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      From Scar Assessment to Surgical Planning
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      Before recommending scar revision, the specialist examines the scar and surrounding skin. The assessment may consider:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ASSESSMENT_CRITERIA.map((point, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      The specialist may also examine the skin&apos;s natural tension lines and the direction in which the scar lies. This helps determine whether surgical correction is likely to improve its appearance or function.
                    </p>
                    <div className="p-4 rounded-xl bg-white border border-brandSky/30 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      An important part of planning is setting realistic expectations. Scar revision creates a new healing wound, and the resulting scar may improve in appearance but will not completely disappear.
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="procedure"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                className="rounded-3xl bg-slate-50/80 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm">
                      <img
                        src={`${IMG_BASE}/what-happen-during.webp`}
                        alt="Surgical scar revision procedure planning and layered closure"
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      What Happens During Scar Revision Surgery?
                    </h3>
                    <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                      <p>
                        The procedure depends on the size, depth and location of the scar.
                      </p>
                      <p>
                        For selected scars, the surgeon may remove the existing scar tissue and close the area using carefully planned sutures. More complex scars may require tissue rearrangement, release of tight areas or reconstructive techniques.
                      </p>
                      <p>
                        Local anaesthesia may be suitable for smaller procedures, while more extensive corrections may require sedation or general anaesthesia. The appropriate setting and anaesthesia plan depend on the procedure.
                      </p>
                      <p>
                        Following surgery, the treated area is covered with an appropriate dressing. Patients receive instructions regarding wound care, activity restrictions and follow-up visits. Suture removal timing depends on the location and type of closure.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 4: THE HEALING PROCESS AND LONG-TERM SCAR CARE (INTERACTIVE 6-CARD GRID) ─── */}
      <section
        id="healing-care"
        className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-8"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Long-Term Remodelling &amp; Aftercare
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              The Healing Process and{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Long-Term Scar Care
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Scar healing continues well beyond the initial closure of the wound. During the early stages, mild swelling, redness, tenderness and temporary changes in skin sensation may occur. As the wound heals, the scar gradually remodels. Its colour, thickness and texture can change over several months. The final appearance may take a year or longer to mature.
            </p>
          </motion.div>

          {/* Interactive Recovery Checklist Progress Bar */}
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between text-xs font-headline font-bold mb-2">
              <span className="text-slate-700">Interactive Scar Aftercare Checklist (Click Cards to Mark)</span>
              <span className="text-brandBlue">
                {checkedCare.length} / {SCAR_CARE_STEPS.length} Reviewed
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                initial={false}
                animate={{ width: `${(checkedCare.length / SCAR_CARE_STEPS.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {SCAR_CARE_STEPS.map(item => {
              const isChecked = checkedCare.includes(item.id);
              return (
                <motion.div
                  key={item.id}
                  variants={FADE_UP_ITEM}
                  whileHover={{ y: -5 }}
                  onClick={() => toggleCareStep(item.id)}
                  className={`rounded-2xl bg-white overflow-hidden transition-all cursor-pointer flex flex-col ${
                    isChecked
                      ? 'border-2 border-brandSky shadow-lg ring-1 ring-brandSky/20'
                      : 'border border-slate-200/80 shadow-sm hover:shadow-md hover:border-brandSky/40'
                  }`}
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
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky">
                        Care Step {item.step}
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
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <div className="mt-8 max-w-4xl mx-auto p-5 rounded-2xl bg-white border border-slate-200/90 flex items-start gap-3 shadow-xs">
            <Sun className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Some patients may need additional treatments after surgery, particularly when there is a tendency towards raised or recurrent scarring.
            </p>
          </div>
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. C. BINILA BLADBIN) ─── */}
      <TreatmentCtaBanner
        badgeText="SCAR REVISION CONSULTATION"
        titlePrefix="Want to Improve the Appearance of an"
        highlightWord="Existing Scar?"
        titleSuffix=""
        subtitle="Whether your concern is a raised, depressed, stretched or restrictive scar, the right treatment begins with understanding how the scar has formed and how it affects the surrounding tissue at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Enquire About Scar Revision"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-binila-portrait.webp"
        doctorName="DR. C. BINILA BLADBIN"
        doctorRole="Managing Director & Cosmetic Laser Specialist"
        doctorAlt="DR. C. BINILA BLADBIN - Managing Director & Cosmetic Laser Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
