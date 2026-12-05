import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Zap, ShieldCheck, Check, Info, MapPin,
  Activity, CheckCircle2, Sparkles, AlertTriangle, Dumbbell, ClipboardCheck
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/body-care/fat-reduction/emsculpt-body-contouring';

const STATS = [
  { value: 'HIFEM Energy', label: 'Electromagnetic Stimulation' },
  { value: '4 Muscle Zones', label: 'Abdomen, Glutes, Arms & Thighs' },
  { value: 'Non-Surgical', label: 'No Incisions or Anaesthesia' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'beyond-contouring', label: 'Overview' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'target-areas', label: 'Treatment Areas' },
  { id: 'session-process', label: 'Session Process' },
  { id: 'muscle-vs-fat', label: 'Muscle vs Fat' },
  { id: 'suitability-safety', label: 'Suitability & Safety' },
  { id: 'faqs', label: 'FAQs' }
];

// 5 How Does Emsculpt Work Steps from PDF Pages 1–2 (All 768x768 Square)
const HIFEM_STEPS = [
  {
    step: '01',
    shortLabel: 'Applicator',
    title: 'Targeted Applicator Positioning',
    desc: 'An applicator is positioned over the selected body area.',
    detail: 'Placement is aligned directly over the target muscle group according to anatomical landmarks and cleared applicator geometry.',
    image: `${IMG_BASE}/applicator-positioning.webp`,
    alt: 'Positioning the Emsculpt electromagnetic applicator accurately over the target body area'
  },
  {
    step: '02',
    shortLabel: 'Motor Nerves',
    title: 'Motor Neuron Stimulation',
    desc: 'Electromagnetic energy stimulates the underlying motor nerves.',
    detail: 'High-intensity focused electromagnetic (HIFEM) fields penetrate safely to activate motor neurons without breaking the skin surface.',
    image: `${IMG_BASE}/electromagnetic-energy.webp`,
    alt: 'Focused electromagnetic energy stimulating underlying motor nerves in targeted muscle tissue'
  },
  {
    step: '03',
    shortLabel: 'Contractions',
    title: 'Repeated Involuntary Contractions',
    desc: 'The muscles undergo repeated involuntary contractions.',
    detail: 'These intense, rhythmic contractions engage targeted muscle fibres beyond what is typically achieved through voluntary movement alone.',
    image: `${IMG_BASE}/repeated-involuntary-contractions.webp`,
    alt: 'Muscles undergoing repeated involuntary contractions during Emsculpt body contouring'
  },
  {
    step: '04',
    shortLabel: 'Adaptation',
    title: 'Natural Muscular Adaptation',
    desc: 'The muscles respond to this stimulation through their normal adaptation processes.',
    detail: 'Over structured sessions paired with healthy activity and nutrition, muscle conditioning and contour definition are supported naturally.',
    image: `${IMG_BASE}/adaptation-processes.webp`,
    alt: 'Natural muscular adaptation response supporting muscle conditioning and definition'
  },
  {
    step: '05',
    shortLabel: 'Monitoring',
    title: 'Protocol-Guided Monitoring',
    desc: 'The treatment area is monitored according to the device’s prescribed protocol.',
    detail: 'Clinicians supervise comfort and intensity levels throughout the session based on equipment parameters and patient tolerance.',
    image: `${IMG_BASE}/prescribed-protocol.webp`,
    alt: 'Clinician monitoring the Emsculpt treatment area according to the prescribed device protocol'
  }
];

// 4 Target Muscle Areas from PDF Pages 2–3 (All 1024x682 3:2)
const TREATMENT_AREAS = [
  {
    id: 'abdomen',
    tag: 'Core Definition',
    title: 'Abdomen',
    desc: 'Targeting abdominal muscles to support improved definition.',
    note: 'Supports core muscle conditioning alongside balanced lifestyle habits.',
    image: `${IMG_BASE}/Abdomen.webp`,
    alt: 'Emsculpt electromagnetic stimulation targeting abdominal muscles for improved core definition'
  },
  {
    id: 'buttocks',
    tag: 'Gluteal Shaping',
    title: 'Buttocks',
    desc: 'Stimulating selected gluteal muscles for body shaping.',
    note: 'Non-surgical gluteal muscle activation tailored to applicator clearance.',
    image: `${IMG_BASE}/buttocks.webp`,
    alt: 'Stimulating selected gluteal muscles with non-surgical Emsculpt body shaping'
  },
  {
    id: 'arms',
    tag: 'Upper Limb Tone',
    title: 'Arms',
    desc: 'Targeting selected upper-arm muscle groups.',
    note: 'Uses dedicated smaller applicators where approved for upper-arm conditioning.',
    image: `${IMG_BASE}/arms.webp`,
    alt: 'Targeting selected upper-arm muscle groups using Emsculpt electromagnetic applicators'
  },
  {
    id: 'thighs',
    tag: 'Lower Limb Support',
    title: 'Thighs',
    desc: 'Supporting muscle stimulation in selected thigh areas.',
    note: 'Evaluated according to approved device indications and applicator fit.',
    image: `${IMG_BASE}/thighs.webp`,
    alt: 'Supporting targeted thigh muscle stimulation during non-surgical body contouring'
  }
];

// 5 Outpatient Session Steps from PDF Page 3 (All 768x768 Square)
const SESSION_PROCESS = [
  {
    step: '01',
    title: 'Initial Assessment',
    desc: 'The clinician evaluates the target area, muscle condition and treatment goals.',
    image: `${IMG_BASE}/initial-assessment.webp`,
    alt: 'Clinician performing initial assessment of target area, muscle condition and contouring goals'
  },
  {
    step: '02',
    title: 'Applicator Positioning',
    desc: 'The device applicator is placed over the selected muscle group.',
    image: `${IMG_BASE}/applicator-positioning.webp`,
    alt: 'Placing the Emsculpt device applicator securely over the selected muscle group'
  },
  {
    step: '03',
    title: 'Treatment Activation',
    desc: 'The electromagnetic stimulation produces repeated muscle contractions.',
    image: `${IMG_BASE}/treatment-activation.webp`,
    alt: 'Electromagnetic stimulation activating repeated muscle contractions during session'
  },
  {
    step: '04',
    title: 'Intensity Adjustment',
    desc: 'Settings are adjusted according to the device protocol and patient tolerance.',
    image: `${IMG_BASE}/intensity-adjustment.webp`,
    alt: 'Clinician fine-tuning Emsculpt stimulation intensity according to protocol and comfort'
  },
  {
    step: '05',
    title: 'Completion and Review',
    desc: 'The applicator is removed and the patient receives appropriate aftercare guidance.',
    image: `${IMG_BASE}/completion-review.webp`,
    alt: 'Completing the Emsculpt session and reviewing personalised aftercare guidance'
  }
];

// 4-Row Muscle vs Fat Comparison Matrix from PDF Page 4
const COMPARISON_ROWS = [
  {
    topic: 'Primary Action',
    muscle: 'Activates targeted muscle groups',
    fat: 'Aims to affect selected localised fat deposits'
  },
  {
    topic: 'Contour Outcome',
    muscle: 'Supports muscle conditioning and definition',
    fat: 'May help improve the appearance of treated areas'
  },
  {
    topic: 'Technology Basis',
    muscle: 'Uses electromagnetic stimulation',
    fat: 'Depends on the device technology and treatment protocol'
  },
  {
    topic: 'Lifestyle Role',
    muscle: 'Does not replace exercise',
    fat: 'Does not replace weight-management programmes'
  }
];

// 5 Suitability Criteria from PDF Pages 4–5
const SUITABILITY_CRITERIA = [
  {
    number: '01',
    title: 'Improve Muscle Definition',
    desc: 'Want to improve muscle definition in selected areas.',
    image: `${IMG_BASE}/improve-muscle-definition.webp`,
    alt: 'Adult aiming to improve muscle definition in targeted body areas'
  },
  {
    number: '02',
    title: 'Specific Contouring Goals',
    desc: 'Have specific body-contouring goals.',
    image: `${IMG_BASE}/body-contouring-goals.webp`,
    alt: 'Reviewing specific non-surgical body-contouring goals with a specialist'
  },
  {
    number: '03',
    title: 'Non-Surgical Preference',
    desc: 'Prefer a non-surgical treatment approach.',
    image: `${IMG_BASE}/non-surgical-treatment.webp`,
    alt: 'Patient choosing a non-surgical outpatient body sculpting approach'
  },
  {
    number: '04',
    title: 'Realistic Individual Outlook',
    desc: 'Understand that results vary between individuals.',
    image: `${IMG_BASE}/results-vary.webp`,
    alt: 'Consultation highlighting individual variation in body contouring progress'
  },
  {
    number: '05',
    title: 'Cleared After Medical Screening',
    desc: 'Are suitable for the device after medical screening.',
    image: `${IMG_BASE}/medical-screening.webp`,
    alt: 'Comprehensive medical screening to confirm device suitability prior to Emsculpt'
  }
];

// 6 Long-Term Maintenance Goals from PDF Pages 5–6
const MAINTENANCE_GOALS = [
  {
    id: 'physical-activity',
    step: '01',
    title: 'Regular Physical Activity',
    desc: 'Maintain regular physical activity.',
    image: `${IMG_BASE}/physical-activities.webp`,
    alt: 'Maintaining regular physical activity to support long-term Emsculpt results'
  },
  {
    id: 'strength-training',
    step: '02',
    title: 'Strength Training',
    desc: 'Include appropriate strength-training exercises.',
    image: `${IMG_BASE}/strength-training-exercises.webp`,
    alt: 'Incorporating appropriate strength-training exercises to sustain muscle conditioning'
  },
  {
    id: 'balanced-nutrition',
    step: '03',
    title: 'Balanced Nutrition',
    desc: 'Follow a balanced nutritional routine.',
    image: `${IMG_BASE}/balanced-nutritional-routine.webp`,
    alt: 'Following a balanced nutritional routine for body composition support'
  },
  {
    id: 'stay-hydrated',
    step: '04',
    title: 'Adequate Hydration',
    desc: 'Stay adequately hydrated.',
    image: `${IMG_BASE}/stay-hydrated.webp`,
    alt: 'Staying adequately hydrated to support muscle recovery and daily wellness'
  },
  {
    id: 'stable-weight',
    step: '05',
    title: 'Stable Body Weight',
    desc: 'Maintain a stable body weight.',
    image: `${IMG_BASE}/stable-body-weight.webp`,
    alt: 'Maintaining a stable body weight to preserve muscle definition and body contour'
  },
  {
    id: 'review-schedule',
    step: '06',
    title: 'Recommended Reviews',
    desc: 'Follow the recommended review schedule.',
    image: `${IMG_BASE}/review-schedule.webp`,
    alt: 'Attending scheduled clinical reviews to track body-contouring progress'
  }
];

// 4 Clinical Screening Points from PDF Page 6
const SAFETY_SCREENING_POINTS = [
  {
    title: 'Medical History Review',
    desc: 'A qualified clinician reviews relevant medical conditions before planning any stimulation protocol.'
  },
  {
    title: 'Implanted Electronic Devices',
    desc: 'Pacemakers, defibrillators or other implanted electronic devices must be thoroughly screened.'
  },
  {
    title: 'Metal Implants Near Target Zone',
    desc: 'Any metallic implants or hardware are checked against strict electromagnetic device contraindications.'
  },
  {
    title: 'Pregnancy Status',
    desc: 'Pregnancy status and postpartum recovery timelines are always evaluated before proceeding.'
  }
];

// 7 Exact FAQs from PDF Pages 6–7
const FAQS = [
  {
    q: '1. What is Emsculpt Body Contouring?',
    a: 'Emsculpt is a non-surgical treatment that uses electromagnetic stimulation to produce intense muscle contractions in selected body areas.'
  },
  {
    q: '2. Does Emsculpt reduce belly fat?',
    a: 'The original Emsculpt primarily targets muscle stimulation. Emsculpt NEO combines electromagnetic stimulation with radiofrequency technology and is designed to address both muscle and fat. Actual results vary.'
  },
  {
    q: '3. Is Emsculpt the same as exercising?',
    a: 'No. It stimulates involuntary muscle contractions but does not provide all the cardiovascular, metabolic and functional benefits of regular physical activity.'
  },
  {
    q: '4. How many sessions are required?',
    a: 'The treatment schedule depends on the device, treatment area and individual goals. The clinician should provide a protocol based on the equipment used.'
  },
  {
    q: '5. Is the treatment painful?',
    a: 'Patients commonly experience strong muscle contractions and an intense workout-like sensation. The intensity can generally be adjusted according to the device protocol and tolerance.'
  },
  {
    q: '6. Can Emsculpt help with weight loss?',
    a: 'It is not a weight-loss treatment. It is intended for muscle stimulation and body contouring in selected areas.'
  },
  {
    q: '7. How long do the results last?',
    a: 'Results vary and may require maintenance through regular physical activity and appropriate lifestyle habits.'
  }
];

const RELATED_BODY_TREATMENTS = [
  {
    title: 'Cryolipolysis Fat Reduction',
    desc: 'Controlled non-surgical fat freezing targeting stubborn localised fat deposits across 6 zones.',
    link: '/body-care/fat-reduction/cryolipolysis-fat-reduction',
    image: '/images/medical-services/body-care/fat-reduction/cryolipolysis-fat-reduction/Cryolipolysis-body-contouring.webp',
    alt: 'Cryolipolysis non-surgical fat freezing treatment for localised body contouring',
    badge: 'Fat Freezing',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Muscle Toning',
    desc: 'Targeted electromagnetic muscle conditioning supporting athletic tone across core and limbs.',
    link: '/treatments/muscle-toning',
    image: `${IMG_BASE}/repeated-involuntary-contractions.webp`,
    alt: 'Non-surgical electromagnetic muscle toning care for body sculpting',
    badge: 'Body Sculpting',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'RF Body Tightening',
    desc: 'Radiofrequency thermal dermal firming designed to complement body contouring outcomes.',
    link: '/treatments/rf-body-tightening',
    image: '/images/medical-services/cryo_sculpting.png',
    alt: 'Multi-polar radiofrequency skin tightening for body shaping',
    badge: 'Skin Firming',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Emsella Chair Therapy',
    desc: 'Non-invasive electromagnetic pelvic floor rehabilitation supporting core strength comfortably.',
    link: '/treatments/emsella-chair-therapy',
    image: `${IMG_BASE}/review-schedule.webp`,
    alt: 'Pelvic floor strengthening and clinical body wellness consultation',
    badge: 'Pelvic Wellness',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function EmsculptBodyContouringPage() {
  const navigate = useNavigate();
  const [activeHifemIdx, setActiveHifemIdx] = useState(0);
  const [comparisonView, setComparisonView] = useState('both');
  const [checkedGoals, setCheckedGoals] = useState(['physical-activity', 'strength-training']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Emsculpt Body Contouring in Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore Emsculpt Body Contouring at Jerush. Learn about electromagnetic muscle stimulation, treatment areas, expected results and suitability.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Emsculpt Body Contouring, Emsculpt treatment, HIFEM body contouring, muscle toning treatment, non-surgical body sculpting, abdominal muscle stimulation, Emsculpt Treatment in Nagercoil, Kanyakumari, Thuckalay and Marthandam, Kuzhithurai, Thiruvananthapuram, Tirunelveli, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-emsculpt-body-contouring';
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
      const existingScript = document.getElementById('faq-schema-emsculpt-body-contouring');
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

  const toggleGoal = id => {
    setCheckedGoals(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const currentHifem = HIFEM_STEPS[activeHifemIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Emsculpt Body Contouring"
        breadcrumbs={[
          { label: 'Body Care', path: '/treatments?category=body' },
          { label: 'Fat Reduction', path: '/treatments?category=body&sub=Fat%20Reduction' },
          { label: 'Emsculpt Body Contouring', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-blue-50/30 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(40,82,163,0.09) 0%, transparent 70%)' }}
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
                  Emsculpt{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Body Contouring
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Emsculpt Body Contouring is a non-surgical body-contouring approach designed to improve muscle definition and support body shaping. It uses high-intensity focused electromagnetic (HIFEM) energy to stimulate powerful muscle contractions in selected treatment areas.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Unlike conventional exercise, the technology produces repeated muscle contractions during a treatment session. Depending on the device and treatment protocol, it may also have an effect on fat in the treated area.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Emsculpt at{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>{' '}
                    may be considered by individuals looking to improve muscle definition and body contour without undergoing surgery.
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
                  <span>Book a Body Contouring Consultation</span>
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
                  <span>HIFEM Electromagnetic Muscle Stimulation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Outpatient Non-Surgical Sessions</span>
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
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-5 relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-tr from-brandSky/20 via-brandBlue/15 to-transparent rounded-3xl blur-2xl -z-10" />
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-2xl p-2.5 sm:p-3 group">
                <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square">
                  <img
                    src={`${IMG_BASE}/emsculpt-body-contouring.webp`}
                    alt="Emsculpt electromagnetic muscle stimulation treatment for body contouring"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP BODY CONTOURING CONSULTATION FORM ─── */}
      <TreatmentAppointmentForm
        treatmentName="Emsculpt Body Contouring"
        title="Book Your Body Contouring"
        highlightWord="Consultation"
        subtitle="Discuss HIFEM muscle definition, device protocols and personalised body shaping across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Zap,
            title: 'HIFEM Muscle Activation',
            desc: 'Stimulates motor nerves for repeated involuntary contractions in selected muscle groups.'
          },
          {
            icon: ClipboardCheck,
            title: 'Thorough Medical Screening',
            desc: 'Reviews health history, implants and approved device indications before treatment.'
          },
          {
            icon: Activity,
            title: 'Tolerable Intensity Scaling',
            desc: 'Settings adjusted progressively according to protocol and personal comfort.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Trusted clinical guidance in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10">
          {STATS.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="px-2"
            >
              <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </div>
              <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </div>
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

      {/* ─── SECTION 1: BEYOND TRADITIONAL BODY CONTOURING ─── */}
      <section
        id="beyond-contouring"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Editorial Copy & 3 Key Principles */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 space-y-5"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Muscle Tone &amp; Silhouette
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Beyond Traditional{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Body Contouring
                  </span>
                </h2>
              </div>

              <p className="text-slate-700 text-base leading-relaxed">
                Body contouring is not only about reducing the appearance of localised fat. Muscle tone and definition also contribute to the overall shape of the body.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Emsculpt uses electromagnetic stimulation to trigger intense muscle contractions. These contractions are designed to engage the targeted muscles beyond what is typically achieved through voluntary movement during a normal session.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                {[
                  {
                    icon: Dumbbell,
                    title: 'Muscle Focus',
                    text: 'Enhances contour through tone & definition.'
                  },
                  {
                    icon: Zap,
                    title: 'Deep Engagement',
                    text: 'Triggers intense involuntary contractions.'
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Lifestyle Partner',
                    text: 'Complements exercise & balanced nutrition.'
                  }
                ].map((pillar, i) => {
                  const IconComp = pillar.icon;
                  return (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-brandSky/50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-sky-50 border border-brandSky/25 flex items-center justify-center mb-2.5">
                        <IconComp className="w-4 h-4 text-brandBlue" />
                      </div>
                      <h3 className="font-headline font-bold text-sm text-slate-900">
                        {pillar.title}
                      </h3>
                      <p className="text-slate-600 text-xs leading-relaxed mt-1">
                        {pillar.text}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  The treatment is intended to complement healthy lifestyle habits, not replace regular exercise, strength training or balanced nutrition.
                </span>
              </div>
            </motion.div>

            {/* Right: Clean 3:2 Visual */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6"
            >
              <div className="rounded-3xl bg-gradient-to-br from-blue-50 via-white to-sky-50/60 p-3 border border-slate-200/90 shadow-xl">
                <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/beyond-traditional-body.webp`}
                    alt="Beyond traditional body contouring focusing on muscle tone and electromagnetic definition"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: HOW DOES EMSCULPT WORK? (Interactive 5-Step HIFEM Science Explorer) ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              HIFEM Mechanism
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              How Does{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Emsculpt Work?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The technology uses electromagnetic energy to stimulate motor neurons, which activate the muscles in the selected area.
            </p>
          </div>

          {/* Horizontal 5-Step Selector Strip (Zero Stretched Vertical Gaps) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-7">
            {HIFEM_STEPS.map((item, idx) => {
              const isActive = activeHifemIdx === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveHifemIdx(idx)}
                  className={`p-3.5 rounded-2xl text-left transition-all duration-300 cursor-pointer border ${
                    isActive
                      ? 'bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-brandBlue text-white border-brandBlue shadow-lg'
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-sky-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-[11px] font-headline font-black px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-brandSky/25 text-brandSky' : 'bg-slate-100 text-brandBlue'
                      }`}
                    >
                      {item.step}
                    </span>
                    {isActive && <span className="w-2 h-2 rounded-full bg-brandSky" />}
                  </div>
                  <div className={`font-headline font-bold text-xs sm:text-sm ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {item.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Showcase Panel */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentHifem.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                {/* Left: Clean Aspect-Square Visual */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-200/80 shadow-md">
                    <img
                      src={currentHifem.image}
                      alt={currentHifem.alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                {/* Right: Mechanism Detail */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Zap className="w-3.5 h-3.5 text-brandSky" />
                      <span>Mechanism Step {currentHifem.step} of 05</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentHifem.title}
                    </h3>

                    <p className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed">
                      {currentHifem.desc}
                    </p>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {currentHifem.detail}
                    </p>

                    {/* Progress Indicator */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs font-headline font-bold text-slate-500 mb-1.5">
                        <span>Stimulation Sequence</span>
                        <span className="text-brandBlue">{Math.round(((activeHifemIdx + 1) / HIFEM_STEPS.length) * 100)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${((activeHifemIdx + 1) / HIFEM_STEPS.length) * 100}%` }}
                          transition={{ duration: 0.35 }}
                          className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveHifemIdx(prev => (prev === 0 ? HIFEM_STEPS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-slate-50 hover:bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeHifemIdx + 1} / {HIFEM_STEPS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveHifemIdx(prev => (prev === HIFEM_STEPS.length - 1 ? 0 : prev + 1))}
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

          <p className="mt-5 text-xs sm:text-sm text-slate-600 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brandSky shrink-0" />
            <span>
              The intensity and duration depend on the equipment, treatment area and individual suitability.
            </span>
          </p>
        </div>
      </section>

      {/* ─── SECTION 3: AREAS THAT MAY BE CONSIDERED FOR TREATMENT (4 Clean 3:2 Cards) ─── */}
      <section
        id="target-areas"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Selected Muscle Groups
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Areas That May Be{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Considered for Treatment
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Depending on the device’s approved indications and applicators, Emsculpt-type treatments may be used on selected muscle groups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {TREATMENT_AREAS.map((area, idx) => (
              <motion.div
                key={area.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean Unobstructed 3:2 Image */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-[3/2] border border-slate-100 shadow-inner">
                    <img
                      src={area.image}
                      alt={area.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Details Below Image */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 bg-sky-50 text-brandBlue border border-brandBlue/20">
                      {area.tag}
                    </span>
                    <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                      {area.title}
                    </h3>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-1.5">
                      {area.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                    <span>{area.note}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-white border border-brandSky/25 flex items-center justify-center shrink-0 shadow-xs">
              <Info className="w-4 h-4 text-brandBlue" />
            </div>
            <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
              <strong className="text-slate-900 font-semibold">Device Indication Check:</strong> Not every device supports every treatment area. The available applicators and approved indications must be checked before planning treatment.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: WHAT HAPPENS DURING AN EMSCULPT SESSION? (Uniform 5-Stage Outpatient Journey) ─── */}
      <section
        id="session-process"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Outpatient Visit Flow
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              What Happens During an{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Emsculpt Session?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Emsculpt is generally performed as a non-surgical outpatient procedure. Treatment sessions are usually straightforward and do not require incisions or general anaesthesia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {SESSION_PROCESS.map((stage, idx) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean Square Image */}
                <div className="p-2.5 pb-0">
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                    <img
                      src={stage.image}
                      alt={stage.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Stage Copy */}
                <div className="p-4 sm:p-5 flex flex-col flex-1 space-y-2">
                  <span className="inline-flex items-center justify-center w-fit px-2.5 py-0.5 rounded-full text-[10px] font-headline font-black uppercase tracking-wider bg-brandBlue/10 text-brandBlue">
                    Stage {stage.step}
                  </span>
                  <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                    {stage.title}
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Workout-Like Sensation Callout */}
          <div className="mt-8 p-5 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1B3A75] to-[#0F172A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brandSky/20 border border-brandSky/30 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-brandSky" />
              </div>
              <div>
                <p className="text-xs font-headline font-bold uppercase tracking-wider text-brandSky">
                  What It Feels Like
                </p>
                <p className="text-slate-100 text-sm sm:text-base mt-0.5 leading-relaxed">
                  The treatment sensation may feel like an intense workout, with repeated tightening and relaxing of the muscles.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: MUSCLE DEFINITION AND FAT REDUCTION: UNDERSTANDING THE DIFFERENCE ─── */}
      <section
        id="muscle-vs-fat"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Device &amp; Goal Clarity
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Muscle Definition and Fat Reduction:{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Understanding the Difference
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Emsculpt is primarily associated with muscle stimulation and body contouring. Some device versions have additional technology intended to address fat tissue.
              </p>
            </div>

            {/* Interactive View Filter */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200 w-fit">
              {[
                { id: 'both', label: 'Side-by-Side' },
                { id: 'muscle', label: 'Muscle Stimulation' },
                { id: 'fat', label: 'Fat Reduction' }
              ].map(view => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setComparisonView(view.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-headline font-bold transition-all cursor-pointer border-none ${
                    comparisonView === view.id
                      ? 'bg-[#0E2752] text-white shadow-sm'
                      : 'bg-transparent text-slate-600 hover:text-brandBlue'
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Comparison Table */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 bg-gradient-to-r from-[#0F172A] via-[#1C3D7A] to-[#0F172A] text-white">
                <div
                  className={`px-5 py-4 flex items-center gap-2.5 border-b sm:border-b-0 sm:border-r border-white/10 transition-opacity ${
                    comparisonView === 'fat' ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <Dumbbell className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-headline font-bold text-sm uppercase tracking-wider">
                    Muscle Stimulation
                  </span>
                </div>
                <div
                  className={`px-5 py-4 flex items-center gap-2.5 transition-opacity ${
                    comparisonView === 'muscle' ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-sky-300 shrink-0" />
                  <span className="font-headline font-bold text-sm uppercase tracking-wider">
                    Fat Reduction
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-2">
                    <div
                      className={`p-5 transition-all sm:border-r border-slate-100 ${
                        comparisonView === 'fat'
                          ? 'opacity-40 bg-slate-50/40'
                          : 'bg-sky-50/25'
                      }`}
                    >
                      <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-brandBlue block mb-1">
                        {row.topic}
                      </span>
                      <p className="text-slate-800 text-sm font-medium leading-relaxed">
                        {row.muscle}
                      </p>
                    </div>
                    <div
                      className={`p-5 transition-all ${
                        comparisonView === 'muscle'
                          ? 'opacity-40 bg-slate-50/40'
                          : 'bg-white'
                      }`}
                    >
                      <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        {row.topic}
                      </span>
                      <p className="text-slate-700 text-sm leading-relaxed">
                        {row.fat}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Clean 3:2 Image + Emsculpt vs Emsculpt NEO Distinction */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-lg">
                <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/muscle-stimulation-fat-reduction.webp`}
                    alt="Understanding the distinction between electromagnetic muscle stimulation and targeted fat reduction"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-sky-50/80 border border-brandSky/30 space-y-2.5">
                <div className="flex items-center gap-2 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Emsculpt vs Emsculpt NEO</span>
                </div>
                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                  It is important to distinguish between <strong className="text-slate-900">Emsculpt</strong> and <strong className="text-slate-900">Emsculpt NEO</strong>. Emsculpt NEO combines HIFEM+ technology with radiofrequency heating, whereas the original Emsculpt uses electromagnetic stimulation without the same integrated radiofrequency component.
                </p>
                <p className="text-slate-600 text-xs leading-relaxed pt-1 border-t border-brandSky/20">
                  During consultation at Jerush, our clinicians confirm the exact device configuration and approved indications suited to your goals.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: SUITABILITY, MAINTAINING GOALS & SAFETY ─── */}
      <section
        id="suitability-safety"
        className="w-full py-16 lg:py-20 bg-slate-50/75 border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Part A: Who May Be Suitable for Emsculpt? */}
          <div>
            <div className="max-w-3xl mb-10 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Candidate Selection
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Who May Be Suitable{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  for Emsculpt?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Emsculpt may be considered for adults who align with these clinical suitability considerations:
              </p>
            </div>

            {/* Balanced 6-Col Grid (Top 3 + Bottom 2, uniform aspect-[4/3] framing) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
              {SUITABILITY_CRITERIA.map((item, idx) => (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className={`flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group ${
                    idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
                  }`}
                >
                  <div className="p-3 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3] border border-slate-100">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                  <div className="p-5 sm:p-6 space-y-2 flex-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-headline font-bold uppercase tracking-wider bg-brandBlue/10 text-brandBlue">
                      Criteria {item.number}
                    </span>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 flex items-center gap-3 text-xs sm:text-sm text-slate-700">
              <Info className="w-4 h-4 text-brandBlue shrink-0" />
              <span>It is not intended as a treatment for obesity or a substitute for regular physical activity.</span>
            </div>
          </div>

          {/* Part B: Maintaining Your Body Contouring Goals (Interactive 6-Habit Visual Tracker) */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-3xl text-left">
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Sustaining Long-Term Progress
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Maintaining Your{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Body Contouring Goals
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  To support long-term results, tap the daily habits below to track your ongoing wellness routine:
                </p>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-white border border-brandSky/30 shadow-xs text-xs font-headline font-bold text-brandBlue w-fit">
                Active Routine: {checkedGoals.length} / {MAINTENANCE_GOALS.length} Habits
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {MAINTENANCE_GOALS.map(goal => {
                const isSelected = checkedGoals.includes(goal.id);
                return (
                  <div
                    key={goal.id}
                    onClick={() => toggleGoal(goal.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleGoal(goal.id);
                      }
                    }}
                    className={`flex flex-col rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer group ${
                      isSelected
                        ? 'bg-white border-brandSky shadow-lg ring-1 ring-brandSky/25'
                        : 'bg-white/90 border-slate-200/90 hover:border-brandSky/50 hover:shadow-md'
                    }`}
                  >
                    {/* Clean Unobstructed Image */}
                    <div className="p-3 pb-0">
                      <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3] border border-slate-100">
                        <img
                          src={goal.image}
                          alt={goal.alt}
                          loading="lazy"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    </div>

                    {/* Text & Interactive Check Toggle Below Image */}
                    <div className="p-5 flex items-start justify-between gap-3 flex-1">
                      <div className="space-y-1">
                        <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-brandBlue">
                          Habit {goal.step}
                        </span>
                        <h3 className="font-headline font-bold text-base text-slate-900">
                          {goal.title}
                        </h3>
                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                          {goal.desc}
                        </p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 transition-colors ${
                          isSelected
                            ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white'
                            : 'border-2 border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-5 text-xs sm:text-sm text-slate-600 flex items-center gap-2">
              <Info className="w-4 h-4 text-brandBlue shrink-0" />
              <span>The treatment does not prevent future changes in muscle condition or body fat.</span>
            </p>
          </div>

          {/* Part C: Safety and Important Considerations */}
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xl overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Clean 3:2 Safety Consultation Visual */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-3xl bg-slate-50 p-3 border border-slate-200/80 shadow-md">
                  <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-100">
                    <img
                      src={`${IMG_BASE}/safety-and-mportant-consideration.webp`}
                      alt="Clinician reviewing medical safety, contraindications and device screening prior to Emsculpt"
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    Temporary muscle soreness, fatigue, redness or discomfort may occur after treatment. More significant complications are possible, particularly when device contraindications are not properly considered.
                  </p>
                </div>
              </div>

              {/* Right: Screening Checklist */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Clinical Safety First
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Safety and{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Important Considerations
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-2.5">
                    A qualified clinician should review medical history, implanted devices, metal implants, pregnancy status and any relevant medical conditions before proceeding.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SAFETY_SCREENING_POINTS.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-brandBlue font-headline font-bold text-sm">
                        <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                        <span>{point.title}</span>
                      </div>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                        {point.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-xs sm:text-sm font-medium text-slate-700 pt-1">
                  Treatment should only be performed using an appropriate device and its prescribed safety protocol.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED BODY CARE TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Body Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Body Contouring Services
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Discover targeted fat freezing, skin tightening and pelvic wellness care across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_BODY_TREATMENTS.map((item, idx) => (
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

      {/* ─── SECTION 7: FREQUENTLY ASKED QUESTIONS ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-slate-50/60 border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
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
                About Emsculpt
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Honest answers on electromagnetic contractions, Emsculpt vs Emsculpt NEO, comfort, session planning and long-term maintenance.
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
                      : 'bg-white border border-slate-200/80 hover:border-brandSky/40 hover:shadow-md'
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
        badgeText="HIFEM BODY CONTOURING & TONING"
        titlePrefix="Looking to Improve Muscle Definition and"
        highlightWord="Body Shape?"
        titleSuffix=""
        subtitle="Explore non-surgical body-contouring options and understand whether Emsculpt is suitable for your goals at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book a Body Contouring Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/brindha2.webp"
        doctorName="DR. S. BRINDHA"
        doctorRole="Prosthodontist, Implantologist & Body Slimming Specialist"
        doctorAlt="DR. S. BRINDHA - Prosthodontist, Implantologist & Body Slimming Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
