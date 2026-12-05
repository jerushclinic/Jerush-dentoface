import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  ShieldCheck, Check, Info, MapPin,
  CheckCircle2, AlertTriangle, Scissors, Sparkles, Scale, HeartHandshake
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/cosmetic-surgery/lip-correction-surgery';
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
  { value: 'Facial Harmony', label: 'Lip Proportions & Smile Balance' },
  { value: '4 Approaches', label: 'Lift, Reduction, Symmetry & Reconstruct' },
  { value: 'Surgical vs Filler', label: 'Objective Clinical Comparison' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'concerns', label: 'Lip Concerns' },
  { id: 'approaches', label: 'Lip Approaches' },
  { id: 'comparison', label: 'Surgical vs Fillers' },
  { id: 'planning', label: 'How It Is Planned' },
  { id: 'healing', label: 'Procedure & Healing' },
  { id: 'safety', label: 'Before Choosing Surgery' },
  { id: 'faqs', label: 'FAQs' }
];

// 6 Common Concerns from PDF Page 1
const LIP_CONCERNS = [
  'Naturally thin upper or lower lips.',
  'Uneven lip volume or asymmetry.',
  'Excessively prominent or bulky lips.',
  'An elongated distance between the nose and upper lip.',
  'Changes in lip shape following an injury or previous procedure.',
  'Structural differences that affect lip movement or appearance.'
];

// 4 Lip Correction Approaches from PDF Page 2
const LIP_APPROACHES = [
  {
    id: 'lip-lift',
    step: '01',
    shortLabel: 'Lip Lift',
    title: 'Lip Lift Surgery',
    desc: 'Shortens the distance between the nose and upper lip in selected patients and may increase the visible height of the upper lip.',
    image: `${IMG_BASE}/lip-lift-surgery.webp`,
    aspectClass: 'aspect-[3/2]',
    alt: 'Lip lift surgery consultation assessing upper lip position and proportion'
  },
  {
    id: 'lip-reduction',
    step: '02',
    shortLabel: 'Lip Reduction',
    title: 'Lip Reduction Surgery',
    desc: 'Removes selected tissue to reduce excessive lip volume while aiming to maintain a natural lip contour.',
    image: `${IMG_BASE}/lip-reduction.webp`,
    aspectClass: 'aspect-square',
    alt: 'Lip reduction surgical planning to balance prominent lip volume naturally'
  },
  {
    id: 'lip-asymmetry',
    step: '03',
    shortLabel: 'Asymmetry',
    title: 'Lip Asymmetry Correction',
    desc: 'Addresses selected differences in lip shape, position or proportions.',
    image: `${IMG_BASE}/lip-asymmetry.webp`,
    aspectClass: 'aspect-square',
    alt: 'Lip asymmetry evaluation comparing upper and lower lip balance'
  },
  {
    id: 'lip-reconstruction',
    step: '04',
    shortLabel: 'Reconstruction',
    title: 'Lip Reconstruction',
    desc: 'May restore lip structure following trauma, tissue loss, congenital differences or previous surgery.',
    image: `${IMG_BASE}/lip-reconstuction.webp`,
    aspectClass: 'aspect-square',
    alt: 'Reconstructive lip surgery planning for trauma or congenital structure restoration'
  }
];

// Surgical vs Non-Surgical Comparison from PDF Pages 2–3
const COMPARISON_MODES = {
  surgical: {
    id: 'surgical',
    label: 'Surgical Correction',
    badge: 'Structural & Long-Lasting Modification',
    title: 'Surgical Lip Correction',
    desc: 'Surgical correction may involve removing, repositioning or reshaping tissue to achieve a structural change. Examples include lip lift and lip reduction procedures.',
    points: [
      'Addresses structural proportions such as nose-to-lip distance or excess volume.',
      'Involves planned incisions along the natural lip border or inside the mouth.',
      'Intended for selected structural, cosmetic or reconstructive concerns.'
    ],
    image: `${IMG_BASE}/surgical-correction.webp`,
    aspectClass: 'aspect-square max-w-md mx-auto',
    alt: 'Surgical lip correction clinical evaluation for structural reshaping'
  },
  nonsurgical: {
    id: 'nonsurgical',
    label: 'Non-Surgical Enhancement',
    badge: 'Temporary Volume & Contour Option',
    title: 'Non-Surgical Lip Enhancement',
    desc: 'Non-surgical enhancement may involve injectable dermal fillers to add volume or improve selected contours. Fillers are temporary and are not a substitute for surgical correction when there is a structural concern.',
    points: [
      'Uses injectable dermal fillers to temporarily add subtle volume or refine borders.',
      'Not a replacement for surgery when structural tissue repositioning is required.',
      'Injectable fillers carry risks, including rare but serious vascular complications.'
    ],
    image: `${IMG_BASE}/non-surgical-enhancement.webp`,
    aspectClass: 'aspect-video',
    alt: 'Non-surgical lip enhancement consultation evaluating dermal filler suitability'
  }
};

// 5 Clinical Planning Points from PDF Page 3
const ASSESSMENT_POINTS = [
  'Upper and lower lip proportions.',
  'The distance between the nose and upper lip.',
  'Lip movement during speaking and smiling.',
  'Skin quality, tissue thickness and natural lip shape.',
  'Previous procedures, injuries or medical conditions.'
];

// 5 Interactive Recovery Checklist Steps from PDF Pages 3–4
const RECOVERY_STEPS = [
  {
    id: 'wound-care',
    text: 'Follow the prescribed wound-care and medication instructions.'
  },
  {
    id: 'comfortable-foods',
    text: 'Choose foods that are comfortable to eat during the initial healing period.'
  },
  {
    id: 'avoid-pressure',
    text: 'Avoid stretching or putting unnecessary pressure on the treated area.'
  },
  {
    id: 'oral-hygiene',
    text: 'Maintain gentle oral hygiene as advised.'
  },
  {
    id: 'follow-up',
    text: 'Attend scheduled follow-up appointments.'
  }
];

// Possible Complications from PDF Page 4
const LIP_COMPLICATIONS = [
  'Infection',
  'Bleeding',
  'Visible scarring',
  'Asymmetry',
  'Changes in sensation',
  'Prolonged swelling',
  'Dissatisfaction with the cosmetic result',
  'Possible impact on lip movement or function if not appropriately planned'
];

// 7 Verbatim FAQs from PDF Pages 4–5 (Exact wording & punctuation)
const FAQS = [
  {
    q: '1. What is lip correction surgery?',
    a: 'Lip correction surgery includes procedures that modify the shape, size, position or structure of the lips to address selected cosmetic or reconstructive concerns.'
  },
  {
    q: '2. Can surgery make naturally thin lips look fuller?',
    a: 'Some surgical procedures may change lip position or the amount of visible lip tissue. However, adding volume is often approached differently, and injectable fillers may be discussed as a non-surgical alternative.'
  },
  {
    q: '3. What is the difference between lip lift and lip reduction?',
    a: 'A lip lift changes the position of the upper lip, often by shortening the distance between the nose and upper lip. Lip reduction removes selected tissue to decrease lip volume.'
  },
  {
    q: '4. Will lip correction surgery leave scars?',
    a: 'Scarring is possible with any surgical incision. The visibility depends on the procedure, incision location, surgical technique and individual healing.'
  },
  {
    q: '5. How long does recovery take?',
    a: 'Initial swelling and bruising may improve over the first few weeks. Complete healing and the final appearance can take longer depending on the surgical technique.'
  },
  {
    q: '6. Can uneven lips be corrected through surgery?',
    a: 'Selected forms of lip asymmetry may be improved surgically. The appropriate approach depends on whether the difference is caused by tissue volume, muscle structure, lip position or another anatomical factor.'
  },
  {
    q: '7. Is lip correction surgery permanent?',
    a: 'Surgical changes are generally long-lasting, but ageing, tissue changes and individual healing can influence the appearance of the lips over time.'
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
    title: 'Scar Revision Surgery',
    subtitle: 'Surgical scar excision, repositioning, Z-plasty and tissue reconstruction',
    image: `${SURGERY_BASE}/scar-revision-surgery/scare-revision-surgery.webp`,
    path: '/skin-care/cosmetic-surgery/scar-revision-surgery'
  }
];

export default function LipCorrectionSurgeryPage() {
  const navigate = useNavigate();
  const [activeApproachIdx, setActiveApproachIdx] = useState(0);
  const [compareTab, setCompareTab] = useState('surgical');
  const [checkedRecovery, setCheckedRecovery] = useState(['wound-care']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const sectionIds = TABS.map(t => t.id);
  const { activeSection, scrollToSection } = useTreatmentScrollSpy(sectionIds);

  useEffect(() => {
    document.title = 'Lip Correction Surgery & Lip Reshaping | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore lip correction surgery for lip shape, volume, asymmetry and facial balance. Understand surgical approaches, recovery and consultation at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Lip Correction Surgery, Lip reshaping surgery, lip lift surgery, lip reduction surgery, lip asymmetry correction, lip reconstruction, Lip correction surgery in Nagercoil, lip surgery in Kanyakumari, lip reshaping near Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-lip-correction-surgery';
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
      const existingScript = document.getElementById('faq-schema-lip-correction-surgery');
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

  const toggleRecoveryStep = id => {
    setCheckedRecovery(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentApproach = LIP_APPROACHES[activeApproachIdx];
  const currentCompare = COMPARISON_MODES[compareTab];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Lip Correction Surgery"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Cosmetic Surgery',
            path: '/treatments?category=cosmetic&sub=Cosmetic%20Surgery'
          },
          { label: 'Lip Correction Surgery', active: true }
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
                  Lip Correction{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Surgery
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  The lips play an important role in facial expression, smile appearance and overall facial harmony. Their shape, volume, proportions and position can influence how the face looks at rest and while speaking or smiling.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Lip Correction Surgery refers to surgical procedures that modify the shape, size, position or structure of the lips to address selected aesthetic or reconstructive concerns. Some individuals seek correction for naturally thin or uneven lips, while others may have concerns following an injury, previous surgery or congenital differences.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , lip correction enquiries should begin with a specialist consultation to understand the patient&apos;s concerns, facial proportions and treatment expectations.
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
                  <span>Enquire About Lip Correction</span>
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
                      src={`${IMG_BASE}/lip-correction.webp`}
                      alt="Lip correction surgery consultation for lip shape and facial balance"
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP LIP CORRECTION CONSULTATION FORM (2nd Section) ─── */}
      <TreatmentAppointmentForm
        treatmentName="Lip Correction Surgery"
        title="Enquire About"
        highlightWord="Lip Correction"
        subtitle="Book a specialist lip consultation to evaluate upper and lower lip proportions, symmetry and suitable surgical or non-surgical options across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and UAE."
        features={[
          {
            icon: Scissors,
            title: 'Tailored Lip Procedures',
            desc: 'Lip lift, lip reduction, asymmetry correction and reconstructive assessment.'
          },
          {
            icon: Scale,
            title: 'Surgical vs Non-Surgical Clarity',
            desc: 'Objective guidance on structural surgery versus temporary dermal fillers.'
          },
          {
            icon: HeartHandshake,
            title: 'Natural Movement & Balance',
            desc: 'Planned around speaking, smiling and maintaining healthy oral competence.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Specialist care in Thuckalay HQ, Trichy, Chennai and Fujairah / Dubai (UAE).'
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

      {/* ─── SECTION 1: WHEN LIP SHAPE AND PROPORTIONS BECOME A CONCERN ─── */}
      <section id="concerns" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden bg-white shadow-xl border border-slate-200/80 p-2">
                <div className="aspect-[3/2] w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={`${IMG_BASE}/have-concern.webp`}
                    alt="Evaluating lip shape, volume and facial symmetry during consultation"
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
                  Understanding Lip Anatomy
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  When Lip Shape and Proportions{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Become a Concern
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Every person&apos;s lips have a different natural shape and structure. Some people may feel that their lips are too thin, while others may notice uneven proportions, asymmetry or changes in lip position.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LIP_CONCERNS.map((item, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -3 }}
                    className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-brandSky/40 hover:bg-white hover:shadow-md transition-all flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {item}
                    </span>
                  </motion.div>
                ))}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed p-4 rounded-2xl bg-sky-50/60 border border-brandSky/25">
                The appropriate treatment depends on whether the concern involves lip volume, the surrounding skin, muscle structure or underlying anatomy.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: DIFFERENT APPROACHES TO LIP CORRECTION ─── */}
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
            className="text-center max-w-3xl mx-auto mb-9"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Individualised Surgical Options
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Different Approaches to{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Lip Correction
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Lip correction surgery is not one single procedure. The surgical technique depends on the specific concern and the amount of correction required.
            </p>
          </motion.div>

          {/* Interactive Tab Switcher */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
            {LIP_APPROACHES.map((approach, idx) => {
              const isActive = activeApproachIdx === idx;
              return (
                <button
                  key={approach.id}
                  type="button"
                  onClick={() => setActiveApproachIdx(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-brandBlue bg-white border border-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lipApproachTab"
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

          <AnimatePresence mode="wait">
            <motion.div
              key={currentApproach.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10 mb-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <div
                    className={`${currentApproach.aspectClass} w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm`}
                  >
                    <img
                      src={currentApproach.image}
                      alt={currentApproach.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    <Scissors className="w-3.5 h-3.5" />
                    <span>Surgical Option {currentApproach.step} of 04</span>
                  </div>
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    {currentApproach.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {currentApproach.desc}
                  </p>
                  <div className="flex items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveApproachIdx(
                          prev => (prev - 1 + LIP_APPROACHES.length) % LIP_APPROACHES.length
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
                        setActiveApproachIdx(prev => (prev + 1) % LIP_APPROACHES.length)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky text-xs font-headline font-bold transition-colors cursor-pointer"
                    >
                      <span>Next Option</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 4-Card Quick Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LIP_APPROACHES.map((item, idx) => {
              const isSelected = activeApproachIdx === idx;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -4 }}
                  onClick={() => setActiveApproachIdx(idx)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/75 border-brandSky shadow-md'
                      : 'bg-white border-slate-200/80 hover:border-brandSky/40 hover:shadow-sm'
                  }`}
                >
                  <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandSky block mb-1">
                    Option {item.step}
                  </span>
                  <div className="font-headline font-bold text-sm text-slate-900 mb-1">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-6 max-w-3xl mx-auto p-4 rounded-2xl bg-white border border-slate-200/90 flex items-start gap-3 shadow-xs">
            <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
              The procedures shown are general examples of lip surgery. The availability and suitability of each approach must be confirmed with the treating specialist.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: SURGICAL CORRECTION OR NON-SURGICAL LIP ENHANCEMENT? ─── */}
      <section id="comparison" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center max-w-3xl mx-auto mb-9"
          >
            <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
              Choosing the Appropriate Pathway
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
            >
              Surgical Correction or{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Non-Surgical Lip Enhancement?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Not every lip concern requires surgery. Some patients may benefit from non-surgical approaches, depending on their goals and anatomy.
            </p>
          </motion.div>

          {/* Toggle Pills */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1.5 rounded-full bg-slate-100 border border-slate-200/90">
              {[
                { id: 'surgical', label: 'Surgical Correction', icon: Scale },
                { id: 'nonsurgical', label: 'Non-Surgical Enhancement', icon: Sparkles }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = compareTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCompareTab(tab.id)}
                    className={`relative px-4 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-headline font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-700 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="lipComparePill"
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
            <motion.div
              key={currentCompare.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="rounded-3xl bg-gradient-to-br from-slate-50 via-white to-sky-50/40 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-6">
                  <div
                    className={`${currentCompare.aspectClass} w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm`}
                  >
                    <img
                      src={currentCompare.image}
                      alt={currentCompare.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                    {currentCompare.badge}
                  </span>
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    {currentCompare.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {currentCompare.desc}
                  </p>
                  <div className="space-y-2.5 pt-1">
                    {currentCompare.points.map((pt, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/75 border border-amber-200/90 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      The choice should be based on the patient&apos;s expectations, medical history, existing lip structure and the specialist&apos;s recommendation. Patients should also understand that injectable fillers carry risks, including rare but serious vascular complications.
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 4: SURGICAL PLANNING & INTERACTIVE HEALING CHECKLIST ─── */}
      <section className="w-full bg-slate-50/80 py-14 sm:py-18 lg:py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Planning Block */}
          <div id="planning" className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Pre-Operative Evaluation
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  How Is Lip Correction Surgery{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Planned?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Before recommending surgery, the specialist examines the lips and surrounding facial structures. The assessment may include:
                </p>

                <div className="space-y-2.5">
                  {ASSESSMENT_POINTS.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3 text-xs sm:text-sm text-slate-700 font-medium"
                    >
                      <span className="w-5 h-5 rounded-full bg-brandBlue/10 text-brandBlue font-headline font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Photographs may be taken to support treatment planning. The specialist explains the proposed technique, incision placement, expected changes, possible limitations and recovery requirements. The aim is to plan a correction that complements the patient&apos;s natural facial features rather than creating an artificial or exaggerated appearance.
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
                  <img
                    src={`${IMG_BASE}/lip-correction-planned.webp`}
                    alt="Lip proportion and facial structure planning consultation"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Procedure to Healing Stage + Interactive Checklist */}
          <div id="healing" className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
                  <img
                    src={`${IMG_BASE}/procedure-healing.webp`}
                    alt="Lip correction surgery postoperative healing and care guidance"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block">
                  Procedure &amp; Recovery Guide
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  From the Procedure to the{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Healing Stage
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  The surgical method, anaesthesia and treatment duration depend on the type of lip correction being performed. Some procedures involve incisions along the natural lip border or inside the mouth, while reconstructive procedures may require more complex tissue techniques.
                </p>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  After surgery, temporary swelling, bruising, tenderness and tightness are common. Patients may receive instructions about oral hygiene, eating, wound care and activities that should be avoided during early healing.
                </p>

                {/* Interactive Recovery Checklist */}
                <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline font-bold text-sm text-slate-900">
                      During Recovery, Patients Should:
                    </span>
                    <span className="text-xs font-headline font-bold text-brandBlue">
                      {checkedRecovery.length} / {RECOVERY_STEPS.length} Reviewed
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                      initial={false}
                      animate={{ width: `${(checkedRecovery.length / RECOVERY_STEPS.length) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <div className="space-y-2">
                    {RECOVERY_STEPS.map(step => {
                      const isDone = checkedRecovery.includes(step.id);
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => toggleRecoveryStep(step.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                            isDone
                              ? 'bg-sky-50/80 border-brandSky/50 text-slate-900'
                              : 'bg-white border-slate-200/80 hover:border-brandSky/40 text-slate-700'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              isDone ? 'bg-brandBlue text-white' : 'border border-slate-300 bg-white'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <span className="text-xs sm:text-sm leading-relaxed font-medium">
                            {step.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Swelling usually improves gradually, but the final appearance may take several weeks or longer to settle. Healing differs between individuals and according to the procedure performed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: WHAT SHOULD YOU KNOW BEFORE CHOOSING LIP SURGERY? ─── */}
      <section id="safety" className="w-full bg-white py-14 sm:py-18 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-white to-sky-50/40 border border-slate-200/90 shadow-lg p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="text-xs font-extrabold text-brandSky uppercase tracking-widest font-headline block mb-2">
                    Clinical Responsibility &amp; Safety
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                  >
                    What Should You Know Before{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Choosing Lip Surgery?
                    </span>
                  </h2>
                </div>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Lip correction surgery requires careful planning because the lips are involved in speaking, eating, facial expressions and maintaining oral competence.
                </p>

                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90">
                  <div className="font-headline font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-brandBlue" />
                    <span>Possible Complications to Discuss</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LIP_COMPLICATIONS.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-brandSky shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/60 border border-brandSky/25 flex items-start gap-3">
                  <HeartHandshake className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    A suitably qualified surgeon should explain the benefits and limitations of the proposed procedure, discuss alternatives and provide realistic expectations. Patients should also understand the surgical setting, anaesthesia arrangements and postoperative support.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="aspect-square w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md">
                  <img
                    src={`${IMG_BASE}/before-surgery-choosing.webp`}
                    alt="Discussing lip surgery safety, benefits, alternatives and postoperative support"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. A. BLADBIN per PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="LIP CORRECTION CONSULTATION"
        titlePrefix="Looking for Better Lip"
        highlightWord="Balance and Definition?"
        titleSuffix=""
        subtitle="Whether your concern involves lip shape, volume or asymmetry, understanding the underlying structure is the first step towards choosing an appropriate treatment at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Enquire About Lip Correction"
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
