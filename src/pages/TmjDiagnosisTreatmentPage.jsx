import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Shield, Info,
  Stethoscope, ScanLine, HeartPulse
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: 'Non-Surgical First', label: 'Conservative-First Jaw Care' },
  { value: '3D CBCT & Imaging', label: 'Targeted Joint Assessment' },
  { value: 'Custom Splints', label: 'Bite & Bruxism Relief' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'signs-symptoms', label: 'Jaw Signs' },
  { id: 'causes', label: 'Joint Causes' },
  { id: 'evaluation-plan', label: 'Evaluation Plan' },
  { id: 'treatment-options', label: 'Treatments' },
  { id: 'home-care', label: 'Home Care' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: Signs Your Jaw May Need Attention (Exact 6 Points from PDF Pages 1 & 2 - 768x768 Square Images)
const JAW_SIGNS = [
  {
    title: 'Jaw Pain or Tenderness',
    subtitle: 'Discomfort While Chewing or Talking',
    desc: 'Jaw pain or soreness near the ear or cheek area, especially noticeable when chewing food or speaking for extended periods.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-pain.webp',
    alt: 'Patient experiencing jaw pain and tenderness around the temporomandibular joint',
    badge: 'Joint & Muscle Pain',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'Clicking or Popping Sounds',
    subtitle: 'Joint Sounds During Movement',
    desc: 'Audible clicking, popping, or grating sensations inside the jaw joint when opening or closing your mouth.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/clicking-or-popping-sounds.webp',
    alt: 'Clicking or popping sound in the temporomandibular joint during mouth opening',
    badge: 'Joint Sound',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    title: 'Restricted Movement',
    subtitle: 'Difficulty Opening Fully',
    desc: 'Reduced jaw range of motion, including difficulty opening the mouth comfortably wide to eat, yawn, or receive dental care.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/restricted-movement.webp',
    alt: 'Restricted jaw movement and limited mouth opening due to TMJ disorder',
    badge: 'Limited Opening',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200'
  },
  {
    title: 'Jaw Stiffness',
    subtitle: 'Morning or Resting Tightness',
    desc: 'Tightness and stiffness across the jaw muscles or joint, particularly after waking up in the morning or holding the jaw still.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-stiffness.webp',
    alt: 'Jaw stiffness and tightness noticed after waking or remaining still',
    badge: 'Muscle Stiffness',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Muscle Discomfort & Headaches',
    subtitle: 'Facial & Temple Tension',
    desc: 'Aching muscle fatigue around the cheeks, face, and temples, sometimes accompanied by tension-style headaches.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/muscle-discomfort.webp',
    alt: 'Facial muscle discomfort and temple headaches related to TMJ strain',
    badge: 'Temple Tension',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Changes in Jaw Movement',
    subtitle: 'Jaw Shifting to One Side',
    desc: 'Noticeable deviation or asymmetry in jaw tracking, such as the lower jaw shifting subtly to one side when opening.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/changes-in-jaw-movement.webp',
    alt: 'Jaw deviating or shifting to one side while opening the mouth',
    badge: 'Jaw Tracking',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

// Section: Finding the Cause of Your Jaw Discomfort (Exact 3 Factors from PDF Page 2 - 768x768 Square Images)
const JAW_CAUSES = [
  {
    title: 'Teeth Clenching & Grinding',
    tag: 'Parafunctional Strain',
    desc: 'Repeated clenching or grinding (bruxism)—during sleep or stressful daytime focus—places excessive overload on the chewing muscles and jaw joints.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/teeth-clenching-and-grinding.webp',
    alt: 'Teeth clenching and grinding straining the masseter muscles and TMJ'
  },
  {
    title: 'Joint or Disc Problems',
    tag: 'Internal Joint Cushioning',
    desc: 'Changes affecting the articular disc—the joint’s natural cushioning cartilage—or surrounding joint structures may contribute to clicking, catching, or restricted motion.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/joint-or-disc-problems.webp',
    alt: 'Temporomandibular joint articular disc alignment and cushioning diagram'
  },
  {
    title: 'Muscle Strain or Injury',
    tag: 'Myofascial & Trauma Factors',
    desc: 'Overuse of the jaw muscles, previous facial trauma, or prolonged dental and chewing strain can cause localized muscle soreness and uncomfortable jaw movement.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/muscle-strain-or-injury.webp',
    alt: 'Muscle strain in the masseter and temporalis muscles around the jaw joint'
  }
];

// Section: From Examination to a Personalised Treatment Plan (Exact 4 Steps from PDF Page 3 - 768x768 Square Images)
const EVALUATION_STEPS = [
  {
    step: '01',
    title: 'Your Symptom History',
    subtitle: 'Understanding Triggers & Timeline',
    desc: 'The clinician listens carefully to your symptom pattern—asking about pain, clicking, jaw locking, previous injuries, headaches, clenching habits, and symptom duration.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/your-symptom-history.webp',
    alt: 'Recording symptom history for jaw pain, headaches, clicking, and clenching'
  },
  {
    step: '02',
    title: 'Jaw Function Examination',
    subtitle: 'Range of Motion & Muscle Check',
    desc: 'Jaw opening range, side-to-side movement, joint tenderness, and the surrounding chewing muscles are carefully assessed, alongside bite and tooth checks where relevant.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
    alt: 'Clinician examining jaw movement and joint function during TMJ assessment'
  },
  {
    step: '03',
    title: 'Further Investigations, if Needed',
    subtitle: 'Targeted Diagnostic Imaging',
    desc: 'Diagnostic imaging such as dental X-rays, 3D CT/CBCT, or MRI is considered only when clinical findings indicate additional structural information about the joint is needed.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/further-investigations.webp',
    alt: 'Targeted TMJ diagnostic imaging including X-ray, CT scan, and MRI evaluation'
  },
  {
    step: '04',
    title: 'Treatment Matched to Findings',
    subtitle: 'Tailored Step-by-Step Care',
    desc: 'Care typically begins with gentle conservative measures, with targeted appliances or specialist therapy considered only if symptoms persist or a specific joint issue is found.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/treatment-matched-to-the-findings.webp',
    alt: 'Personalised TMJ treatment planning matched to clinical examination findings'
  }
];

// Section: Treatment Options for TMJ Problems (Exact 4 Options from PDF Pages 3 & 4 - 768x768 Square Images)
const TREATMENT_OPTIONS = [
  {
    title: 'Everyday Habit Adjustments',
    subtitle: 'Reducing Daily Joint Load',
    desc: 'Choose softer foods temporarily, avoid chewing gum, minimize excessive wide jaw movements while symptoms settle, and keep the jaw relaxed rather than clenching.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/habit-adjustments.webp',
    alt: 'Daily jaw habit adjustments including soft diet and avoiding gum chewing',
    tag: 'First-Line Relief'
  },
  {
    title: 'Jaw Exercises & Physiotherapy',
    subtitle: 'Guided Mobility & Tension Release',
    desc: 'Selected patients benefit from structured jaw stretching, controlled mobility exercises, or targeted physiotherapy to restore comfortable movement and ease muscle tension.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/exercises-and-physiotherapy.webp',
    alt: 'Guided jaw exercises and physiotherapy to improve comfortable TMJ mobility',
    tag: 'Functional Rehab'
  },
  {
    title: 'Medication or an Oral Appliance',
    subtitle: 'Pain Control & Custom Bite Guards',
    desc: 'A clinician may recommend suitable short-term pain relief or, in selected bruxism cases, a professionally fitted oral appliance. Appliances are prescribed strictly after evaluation.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/medication.webp',
    alt: 'Medication support and professionally fitted oral splint appliance for TMJ relief',
    tag: 'Targeted Support'
  },
  {
    title: 'Specialist Treatment',
    subtitle: 'Advanced Maxillofacial Evaluation',
    desc: 'Persistent, locking, or complex joint symptoms may require specialist oral and maxillofacial evaluation. Procedural or surgical steps are reserved strictly for clinically justified cases.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/specialist-treatment.webp',
    alt: 'Oral and maxillofacial specialist discussing complex TMJ treatment options',
    tag: 'Specialist Care'
  }
];

// Section: Looking After Your Jaw at Home (Exact 6 Tips from PDF Pages 4 & 5)
const HOME_CARE_MEASURES = [
  {
    title: 'Choose Softer Foods',
    subtitle: 'Reduce Chewing Load',
    desc: 'Choose softer foods that require less heavy chewing until acute jaw pain and tenderness settle down.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/choose-healthy-foods.webp',
    alt: 'Soft nourishing foods that minimize TMJ chewing strain',
    tip: 'Slice firm fruits or foods into small bite-sized pieces',
    fitContain: true
  },
  {
    title: 'Avoid Opening Wide When Yawning',
    subtitle: 'Protect Joint Ligaments',
    desc: 'Support your chin gently if needed and avoid opening your mouth excessively wide during large yawns.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/avoid-opening-your-mouth.webp',
    alt: 'Avoiding excessive wide mouth opening when yawning to protect the jaw joint',
    tip: 'Keep mouth opening within a comfortable, pain-free range'
  },
  {
    title: 'Warm or Cold Compress',
    subtitle: 'Soothing Thermal Comfort',
    desc: 'Apply a warm or cold compress—whichever feels more comfortable—with a protective cloth barrier between the pack and your skin.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/hot-or-cold-compress.webp',
    alt: 'Applying a warm or cold compress wrapped in cloth along the jaw joint',
    tip: 'Warm packs relax tight muscles; cold packs calm acute flare-ups'
  },
  {
    title: 'Notice & Reduce Daytime Clenching',
    subtitle: 'Lips Together, Teeth Apart',
    desc: 'Check your jaw posture through the day and consciously release daytime teeth clenching whenever you catch yourself tensing.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/teeth-clenching.webp',
    alt: 'Awareness to reduce daytime teeth clenching and relax jaw muscles',
    tip: 'Your upper and lower teeth should rest slightly apart at rest'
  },
  {
    title: 'Follow Prescribed Exercises',
    subtitle: 'Stay Consistent With Care',
    desc: 'Follow your prescribed medications, appliance wearing schedule, and any clinician-recommended jaw exercises safely.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/follow-prescription.webp',
    alt: 'Following prescribed TMJ exercises and clinical instructions consistently',
    tip: 'Gentle daily consistency outperforms rushed forceful stretching'
  },
  {
    title: 'Avoid Forcing the Jaw',
    subtitle: 'Never Self-Reposition',
    desc: 'Avoid intentionally forcing your jaw to click or trying to snap or reposition a catching joint yourself.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/avoid-forcing.webp',
    alt: 'Avoiding forcing jaw clicks or attempting to self-reposition the TMJ',
    tip: 'Repeated clicking aggravates the disc and surrounding ligaments'
  }
];

// Related Dental & Maxillofacial Treatments
const RELATED_TREATMENTS = [
  {
    title: 'Wisdom Tooth Removal',
    desc: 'Clinical and 3D imaging evaluation of impacted back molars that can mimic or worsen jaw pain and restricted opening.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/initial-examination.webp',
    alt: 'Clinical and radiographic assessment for wisdom tooth removal at Jerush',
    link: '/dental-care/oral-maxillofacial-care/wisdom-tooth-removal',
    badge: 'Maxillofacial Surgery',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Cyst & Tumour Surgery',
    desc: 'Comprehensive maxillofacial diagnostics and surgical management for structural lesions within the jawbones.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
    alt: 'Maxillofacial jawbone cyst and tumour assessment with radiograph review',
    link: '/dental-care/oral-maxillofacial-care/cyst-tumour-surgery',
    badge: 'Jawbone Diagnostics',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Crowns & Bridges',
    desc: 'Precision bite rehabilitation restoring worn teeth or missing molar support to balance everyday chewing forces.',
    image: '/images/medical-services/dental-care/crowns-bridges/restored-chewing-function.webp',
    alt: 'Restored chewing balance and bite support with crowns and bridges',
    link: '/dental-care/prosthodontic-care/crowns-and-bridges',
    badge: 'Bite Rehabilitation',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    fitContain: true
  }
];

// Section: 4 Regional Centres (Canonical Footer Data - British English Spelling)
const REGIONAL_CENTRES = [
  {
    city: 'Thuckalay (HQ)',
    name: 'Jerush Dentofacial & Cosmetic Laser Centre',
    phones: ['+91 94891 60055', '+91 94891 60000', '+91 94891 50011'],
    timing: 'Mon - Sat: 9:00 AM - 8:30 PM',
    address: 'Near Bus Stand, Brammapuram South, Thuckalay, Tamil Nadu - 629175',
    badge: 'Flagship Hospital & Apex Centre'
  },
  {
    city: 'Chennai (Adyar)',
    name: 'Jerush Dentofacial & Cosmetic Laser Centre',
    phones: ['+91 97510 10107'],
    timing: 'Mon - Sat: 9:30 AM - 8:00 PM',
    address: 'Chandhini Apartment, 29, Mahatma Gandhi Rd, Near SBI, Shastri Nagar, Adyar, Chennai - 600020',
    badge: 'Cosmetic & Aesthetic Care'
  },
  {
    city: 'Trichy (Thenur)',
    name: 'Jerush Dentofacial & Cosmetic Laser Centre',
    phones: ['+91 94891 60033', '+91 94891 60011'],
    timing: 'Mon - Sat: 9:30 AM - 7:30 PM',
    address: 'No. 72, Second Floor, Pattabiraman Pillai Road, Thenur, Trichy - 620017',
    badge: 'Advanced Restorative Wing'
  },
  {
    city: 'Fujairah (UAE)',
    name: 'Jerush Dental and Aesthetic Laser Clinic LLC',
    phones: ['+971 50 725 3105'],
    timing: 'Mon - Sat: 10:00 AM - 8:00 PM',
    address: 'Flat 101 & 102, First Floor, Fahad Building, Near Talal Market, Fujairah - UAE',
    badge: 'International Aesthetic Centre'
  }
];

// FAQs (Exact 7 Questions and Answers from PDF Pages 5 & 6)
const FAQS = [
  {
    q: '1. Is clicking in the jaw always a sign of TMJ disorder?',
    a: 'No. Clicking without pain or limited movement is common and may not need treatment. Painful clicking, locking or reduced movement deserves clinical evaluation.'
  },
  {
    q: '2. Can TMJ problems cause headaches?',
    a: 'TMJ-related muscle or joint pain can be associated with headaches, particularly around the temples. However, headaches have many possible causes, so they should not automatically be attributed to the jaw.'
  },
  {
    q: '3. Will I need an MRI or CT scan?',
    a: 'Not necessarily. Many patients can be initially evaluated through their symptoms and a clinical examination. Imaging is recommended when it is likely to change diagnosis or treatment decisions.'
  },
  {
    q: '4. Can TMJ problems improve without surgery?',
    a: 'Many cases improve with conservative care, such as habit changes, temporary dietary adjustments and guided exercises. The outcome depends on the underlying condition.'
  },
  {
    q: '5. Should I use a night guard for jaw pain?',
    a: 'A professionally recommended appliance may help selected patients who grind or clench their teeth. It is best to have the cause of your symptoms evaluated before choosing an appliance.'
  },
  {
    q: '6. How long does TMJ treatment take?',
    a: 'It varies. Some symptoms settle over a short period, while persistent or complex conditions may require longer-term management and follow-up.'
  },
  {
    q: '7. Which specialist should I consult for TMJ symptoms?',
    a: 'A dentist experienced in TMJ disorders or an oral and maxillofacial specialist can evaluate jaw pain and restricted movement. Depending on the findings, referral to another specialist or a physiotherapist may be appropriate.'
  }
];

export default function TmjDiagnosisTreatmentPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'signs-symptoms',
    'causes',
    'evaluation-plan',
    'treatment-options',
    'home-care',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'TMJ Diagnosis & Treatment | Jaw Pain Care | Jerush';
  }, []);

  const handleBookClick = () => {
    const el = document.getElementById('appointment');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/contact');
    }
  };

  const handleRelatedClick = (link) => {
    if (link.startsWith('#')) {
      scrollToSection(link.slice(1));
    } else {
      navigate(link);
    }
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800">
      {/* ─── Breadcrumb Hero Strip ─── */}
      <PageBreadcrumbHero
        breadcrumbs={[
          { label: 'Dental Care', path: '/dental-care' },
          { label: 'TMJ Care', path: '/dental-care/tmj-care' },
          { label: 'TMJ Diagnosis & Treatment', active: true }
        ]}
        title="TMJ Diagnosis & Treatment"
      />

      {/* ─── HERO SECTION (1st Section) ─── */}
      <section className="relative pt-6 pb-12 sm:pb-16 bg-gradient-to-b from-sky-50/50 via-white to-slate-50 overflow-hidden border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-5"
            >
              <div className="space-y-2">
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                  JERUSH DENTOFACIAL &amp; COSMETIC LASER CENTRE
                </span>
                <h1
                  className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                  style={{ lineHeight: 1.4 }}
                >
                  TMJ Diagnosis &amp; Treatment:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Healthy Jaw Movement Starts With Proper TMJ Care
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  The temporomandibular joints (TMJs) connect the lower jaw to the skull and help you
                  speak, chew and yawn. When these joints or the surrounding muscles are affected,
                  everyday activities can become uncomfortable.
                </p>
                <p>
                  TMJ problems may cause jaw pain, clicking sounds, stiffness, headaches around the
                  temples or difficulty opening the mouth. The symptoms can have different causes,
                  so identifying the source of discomfort is an important first step towards
                  appropriate treatment.
                </p>
                <p>
                  At Jerush Dentofacial &amp; Cosmetic Laser Centre, TMJ care focuses on understanding
                  your symptoms, evaluating jaw function and planning treatment according to your
                  individual needs.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-3 sm:gap-4 items-center">
                <button
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-sm sm:text-base shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>BOOK CONSULTATION</span>
                </button>
                <a
                  href="tel:+919489160000"
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-white border border-slate-200 text-slate-700 font-headline font-bold text-sm sm:text-base hover:bg-slate-50 hover:border-slate-300 hover:text-brandBlue shadow-sm transition-all"
                >
                  <Phone className="w-4 h-4 text-brandBlue" />
                  <span>CALL +91 94891 60000</span>
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-slate-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Symptom &amp; Bite Evaluation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Personalised Non-Surgical Focus</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Specialist Maxillofacial Care</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Aspect-Square Clean Hero Image Card (768x768 Square) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="w-full max-w-md aspect-square rounded-3xl bg-white p-3 shadow-2xl shadow-sky-950/10 border border-slate-100 relative group overflow-hidden">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-white">
                  <img
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp"
                    alt="Clinician examining jaw movement during a temporomandibular joint evaluation"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="eager"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 2ND SECTION: BOOK A CONSULTATION (Clean 2x2 Feature Cards + Dark Form) ─── */}
      <TreatmentAppointmentForm
        id="appointment"
        treatmentName="TMJ Diagnosis & Treatment"
        title="Book a TMJ Evaluation"
        highlightWord="For Comfortable Jaw Movement"
        subtitle="Arrange a clinical temporomandibular joint assessment to identify jaw pain triggers, clicking, stiffness, or muscle tension with our specialists across Tamil Nadu & UAE."
        features={[
          {
            icon: Stethoscope,
            title: 'Targeted Symptom Assessment',
            desc: 'Comprehensive history and physical evaluation of jaw range, joint noises, and chewing muscles.'
          },
          {
            icon: Activity,
            title: 'Conservative-First Care',
            desc: 'Evidence-based habit guidance, physiotherapy, and non-surgical jaw relief tailored to findings.'
          },
          {
            icon: ShieldCheck,
            title: 'Custom Oral Appliances',
            desc: 'Precision splints and night guards prescribed when clenching or grinding drives joint strain.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Specialist maxillofacial consultations across Thuckalay, Chennai, Trichy, and Fujairah UAE.'
          }
        ]}
      />

      {/* ─── 3RD SECTION: SIGNATURE COUNTER & KEY STATS BAR ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-400/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {KEY_STATS.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className={`flex flex-col items-center justify-center ${idx > 0 && idx % 2 === 0 ? 'pt-6 lg:pt-0' : ''}`}
              >
                <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                  {stat.value}
                </div>
                <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1.5">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STICKY SUB-NAVIGATION TABS (PILL BAR) ─── */}
      <TreatmentSectionNav
        tabs={NAVIGATION_TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION: Signs Your Jaw May Need Attention (PDF Pages 1 & 2) ─── */}
      <section id="signs-symptoms" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              SYMPTOMS &amp; JOINT ANATOMY
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Signs Your Jaw May{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Need Attention
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              TMJ-related conditions can affect the joints, chewing muscles or the structures that
              support jaw movement. Common symptoms include:
            </p>
          </div>

          {/* Featured TMJ Anatomy Visual Card (16:9 native ratio so labels remain 100% uncropped) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-slate-50/70 rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
          >
            <div className="lg:col-span-7 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner aspect-[16/9]">
              <img
                src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/tmj.webp"
                alt="Anatomical diagram showing the temporal bone, articular disc, and mandible of the TMJ"
                className="w-full h-full object-contain bg-white"
                loading="lazy"
              />
            </div>
            <div className="lg:col-span-5 space-y-3.5 text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-sky-50 text-brandBlue border-sky-200 inline-block">
                TMJ Anatomy Overview
              </span>
              <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                How the Joint Works
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Each temporomandibular joint acts as a precision hinge and sliding mechanism where
                the mandible meets the temporal bone of your skull. Between them sits a smooth
                articular disc that cushions load and allows seamless speaking, chewing, and yawning.
              </p>
              <div className="pt-1 space-y-2 text-xs text-slate-700 font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Temporal Bone socket guides smooth jaw rotation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Articular Disc absorbs everyday biting &amp; chewing forces</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Mandible &amp; jaw muscles coordinate symmetrical opening</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 6 Symptom Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {JAW_SIGNS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="p-4 sm:p-5 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${item.badgeColor} inline-block`}>
                      {item.badge}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-xs font-bold text-brandBlue/90 font-headline">
                      {item.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Clinical Note Callout (Exact PDF Page 2 Guidance) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto rounded-2xl bg-sky-50/80 border border-sky-200/90 p-5 sm:p-6 flex items-start gap-4 shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-brandBlue text-white flex items-center justify-center shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-left">
              <p className="font-headline font-bold text-sm sm:text-base text-slate-900">
                When Should Jaw Symptoms Be Evaluated?
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                A clicking sound without pain or restricted movement does not always require
                treatment. Persistent pain, locking or difficulty eating should be evaluated by a
                qualified clinician.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: Finding the Cause of Your Jaw Discomfort (PDF Page 2) ─── */}
      <section id="causes" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              IDENTIFYING UNDERLYING FACTORS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Finding the Cause of Your{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Jaw Discomfort
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              TMJ symptoms can arise from several factors, and more than one may be involved. Your
              clinician may consider:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {JAW_CAUSES.map((cause, idx) => (
              <motion.div
                key={cause.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="p-4 sm:p-5 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={cause.image}
                      alt={cause.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-2.5 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-brandBlue border border-sky-200 inline-block">
                    {cause.tag}
                  </span>
                  <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900">
                    {cause.title}
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {cause.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: From Examination to a Personalised Treatment Plan (PDF Page 3) ─── */}
      <section id="evaluation-plan" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              DIAGNOSTIC WORKFLOW
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              From Examination to a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Personalised Treatment Plan
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              TMJ care begins with understanding how the jaw moves and what triggers your symptoms.
              Not everyone needs scans or complex treatment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {EVALUATION_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.09 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="p-4 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 space-y-2.5 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-[11px] font-bold font-headline">
                    <ScanLine className="w-3 h-3" />
                    <span>STEP {item.step}</span>
                  </div>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs font-semibold text-brandBlue/90 font-headline">
                    {item.subtitle}
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Treatment Options for TMJ Problems (PDF Pages 3 & 4) ─── */}
      <section id="treatment-options" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              EVIDENCE-BASED RELIEF
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Treatment Options for{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                TMJ Problems
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              The most appropriate approach depends on the underlying cause, severity and duration of
              symptoms. Many TMJ conditions can initially be managed without surgery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TREATMENT_OPTIONS.map((opt, idx) => (
              <motion.div
                key={opt.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.09 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="p-4 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={opt.image}
                      alt={opt.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 space-y-2.5 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block">
                    {opt.tag}
                  </span>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                    {opt.title}
                  </h3>
                  <p className="text-xs font-semibold text-brandBlue/90 font-headline">
                    {opt.subtitle}
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Looking After Your Jaw at Home (PDF Pages 4 & 5) ─── */}
      <section id="home-care" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              DAILY SELF-CARE GUIDANCE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Looking After Your{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Jaw at Home
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              During a period of jaw discomfort, these simple daily measures may help soothe the
              joint and ease muscle tension:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {HOME_CARE_MEASURES.map((care, idx) => (
              <motion.div
                key={care.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between"
              >
                <div className="p-4 sm:p-5 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={care.image}
                      alt={care.alt}
                      className={`w-full h-full ${care.fitContain ? 'object-contain p-3' : 'object-cover object-center'} hover:scale-105 transition-transform duration-500`}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {care.title}
                    </h3>
                    <p className="text-xs font-bold text-brandBlue/90 font-headline">
                      {care.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {care.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <HeartPulse className="w-4 h-4 text-brandSky shrink-0" />
                    <span>{care.tip}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Red Flag Alert Box from PDF Page 5 */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto rounded-2xl bg-amber-50/90 border border-amber-200 p-5 sm:p-6 flex items-start gap-4 shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-left">
              <p className="font-headline font-bold text-sm sm:text-base text-slate-900">
                When to Seek Prompt Clinical Care
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                If your jaw suddenly locks open or shut, you cannot eat or drink adequately, or
                symptoms follow a significant facial injury, seek prompt medical care.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: 4 Regional Centres ─── */}
      <section id="regional-centres" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              CENTRES OF EXCELLENCE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Accessible TMJ Care Across{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                4 Regional Centres
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Visit any of our dedicated Jerush Dentofacial &amp; Cosmetic Laser Centres across Tamil
              Nadu and the UAE for specialist TMJ evaluation, bite guards, and jaw pain management.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {REGIONAL_CENTRES.map((centre, idx) => (
              <motion.div
                key={centre.city}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm hover:shadow-lg hover:border-brandSky/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brandBlue font-headline">
                      <MapPin className="w-3.5 h-3.5 text-brandSky" />
                      {centre.city}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-base text-slate-900 leading-snug">
                    {centre.name}
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    {centre.address}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-brandSky shrink-0" />
                    <span>{centre.timing}</span>
                  </div>
                  {centre.phones.map((ph) => (
                    <a
                      key={ph}
                      href={`tel:${ph.replace(/\s+/g, '')}`}
                      className="flex items-center gap-2 font-bold text-brandBlue hover:text-brandSky transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-brandSky shrink-0" />
                      <span>{ph}</span>
                    </a>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Related Dental & Maxillofacial Treatments ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                COORDINATED ORAL &amp; MAXILLOFACIAL CARE
              </span>
              <h2
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Related Jaw &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Bite Treatments
                </span>
              </h2>
            </div>
            <button
              onClick={() => navigate('/treatments?category=dental')}
              className="inline-flex items-center gap-2 text-sm font-bold text-brandBlue hover:text-brandSky transition-colors font-headline"
            >
              <span>Explore All Dental Procedures</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {RELATED_TREATMENTS.map((rel, idx) => (
              <motion.div
                key={rel.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={rel.image}
                      alt={rel.alt}
                      className={`w-full h-full ${rel.fitContain ? 'object-contain p-2' : 'object-cover object-center'} hover:scale-105 transition-transform duration-500`}
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${rel.badgeColor} inline-block mb-2`}>
                      {rel.badge}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {rel.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1.5 leading-relaxed">
                      {rel.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60">
                  <button
                    onClick={() => handleRelatedClick(rel.link)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brandBlue hover:text-brandSky transition-colors font-headline"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Frequently Asked Questions (PDF Pages 5 & 6) ─── */}
      <section id="faqs" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              PATIENT GUIDANCE &amp; QUESTIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Clear answers to common patient questions about jaw clicking, TMJ headaches, diagnostic
              imaging, night guards, and conservative treatment recovery.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full py-4 sm:py-5 px-5 sm:px-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                >
                  <span className="font-headline font-bold text-sm sm:text-base text-slate-900">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-brandSky transition-transform duration-300 shrink-0 ${openFaqIndex === idx ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence>
                  {openFaqIndex === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Page 6) ─── */}
      <TreatmentCtaBanner
        badgeText="ORAL & MAXILLOFACIAL TMJ SPECIALIST"
        titlePrefix="Take the First Step Towards "
        highlightWord="Comfortable Jaw Movement"
        titleSuffix=""
        subtitle="Persistent jaw pain, stiffness or difficulty opening your mouth can interfere with eating, speaking and everyday comfort. At Jerush Dentofacial & Cosmetic Laser Centre, TMJ evaluation can help identify possible causes and guide you towards appropriate care. Book a TMJ consultation to discuss your symptoms and understand your treatment options."
        primaryBtnText="Book a TMJ Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chief Maxillofacial Surgeon & Chairman"
        doctorAlt="Dr. A. Bladbin - Chief Maxillofacial Surgeon at Jerush Dentofacial"
      />
    </div>
  );
}

