import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Shield, Info,
  Stethoscope, ScanLine, HeartPulse, AlertTriangle, Check
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: 'Diagnostic First', label: 'Systematic Oral Mucosal Mapping' },
  { value: 'Targeted Relief', label: 'Evidence-Based Topical & Medical Care' },
  { value: 'Specialist Led', label: 'Oral Medicine & OMFS Clinical Team' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'recognising-conditions', label: 'Oral Signs' },
  { id: 'guided-treatment', label: 'Targeted Care' },
  { id: 'visit-steps', label: 'Your Visit' },
  { id: 'daily-habits', label: 'Daily Habits' },
  { id: 'prompt-attention', label: 'When to Seek Care' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: Recognising Oral Conditions That Need Attention (Exact 6 Signs from PDF Pages 1 & 2 - 768x768 Square Images)
const ORAL_CONDITIONS = [
  {
    title: 'Recurring Mouth Ulcers',
    subtitle: 'Painful Aphthous or Traumatic Sores',
    desc: 'Frequent or painful mouth ulcers (canker sores) on the cheeks, lips, or tongue that interfere with eating, drinking, or speaking.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/recurring-mouth-ulcers.webp',
    alt: 'Recurring painful mouth ulcers on the lower lip and oral mucosa',
    badge: 'Mouth Ulcers',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'White or Red Patches',
    subtitle: 'Mucosal Color & Texture Changes',
    desc: 'Persistent white (leukoplakia-like) or red (erythroplakia-like) patches on the tongue, cheeks, or floor of the mouth that do not rub off.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/white-or-red-patches-on-the-tongue.webp',
    alt: 'White or red mucosal patches on the tongue and oral tissues requiring evaluation',
    badge: 'Tissue Patches',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    title: 'Burning Sensations',
    subtitle: 'Discomfort & Tingling Sensation',
    desc: 'Persistent burning, scalding, or tingling sensations affecting the tongue, gums, palate, or general lining of the oral cavity.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/burning-sensations.webp',
    alt: 'Patient experiencing burning mouth sensation and persistent mucosal irritation',
    badge: 'Burning Sensation',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200'
  },
  {
    title: 'Unusual Tongue Changes',
    subtitle: 'Soreness & Surface Irregularities',
    desc: 'Noticeable changes in tongue appearance, including generalized soreness, texture changes, depapillation, or patchy surface irregularities.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/unusual-tongue-changes.webp',
    alt: 'Unusual tongue changes including soreness surface irregularities and color variations',
    badge: 'Tongue Changes',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Chronic Oral Inflammation',
    subtitle: 'Persistent Redness & Swelling',
    desc: 'Long-standing gum redness, mucosal sensitivity, or inflammatory episodes (such as oral lichen planus) requiring continued clinical monitoring.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/chronic-oral-inflammation.webp',
    alt: 'Chronic oral inflammation redness and mucosal sensitivity inside the mouth',
    badge: 'Chronic Inflammation',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Persistent Oral Lesions & Lumps',
    subtitle: 'Unexplained Tissue Growth',
    desc: 'Non-healing sores, nodular lumps, firm swellings, or areas that bleed easily and fail to resolve within two to three weeks.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/persistent-oral-lesions.webp',
    alt: 'Persistent oral lesion or unexplained tissue lump requiring diagnostic investigation',
    badge: 'Lesions & Lumps',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

// Section: Treatment is Guided by the Cause (Exact 3 Subsections from PDF Page 2)
const GUIDED_TREATMENTS = [
  {
    title: 'Ulcers & Painful Inflammation',
    tag: 'Targeted Topical Therapy',
    desc: 'Treatment may include prescribed topical medication, antiseptic rinses, measures to ease eating discomfort, and correction of local mechanical irritants such as a sharp chipped tooth edge or a poorly fitting dental appliance.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/ulcers-and-painful-inflammation.webp',
    alt: 'Clinical assessment and topical management of painful oral ulcers and mucosal inflammation',
    focus: 'Comfort relief, mucosal barrier repair & eliminating mechanical friction'
  },
  {
    title: 'Persistent White or Red Patches',
    tag: 'Careful Clinical Monitoring',
    desc: 'These changes need careful examination and documentation. Depending on their clinical appearance and medical history, your clinician may recommend serial monitoring, removal of contributing irritants, further tests, or a diagnostic biopsy.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/persistent-white-or-red-patches.webp',
    alt: 'Careful examination and diagnostic workup of persistent white and red oral patches',
    focus: 'Close clinical observation, habit cessation & biopsy when indicated'
  },
  {
    title: 'Infections & Recurring Oral Problems',
    tag: 'Cause-Directed Treatment',
    desc: 'When a fungal (such as oral candidiasis), viral, or bacterial infection is identified, medical therapy is directed specifically at that root cause. Repeated symptoms require careful diagnostic investigation rather than ongoing self-medication.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/infections-and-recurring-oral-problems.webp',
    alt: 'Specialist cause-directed treatment for oral fungal viral or recurrent infections',
    focus: 'Targeted antimicrobial therapy, systemic health review & prevention'
  }
];

// Section: What Happens During Your Visit? (Exact 5 Steps from PDF Page 3)
const VISIT_STEPS = [
  {
    step: '01',
    title: 'Discussing Your Symptoms',
    subtitle: 'History & Medical Review',
    desc: 'You can explain when the problem began, whether it keeps returning, what makes it worse, and any prescribed or over-the-counter medicines you currently take.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/discussing-your-symptoms.webp',
    alt: 'Patient discussing oral symptoms medical history and medications with clinician'
  },
  {
    step: '02',
    title: 'Examining the Mouth',
    subtitle: 'Comprehensive Mucosal Check',
    desc: 'The clinician carefully checks the affected area and surrounding oral tissues, noting exact changes in colour, shape, texture, margins, and tenderness.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/examining-the-mouth.webp',
    alt: 'Dentist conducting detailed clinical examination of the tongue gums and oral mucosa'
  },
  {
    step: '03',
    title: 'Investigating When Necessary',
    subtitle: 'Diagnostic Blood, Swabs or Biopsy',
    desc: 'Depending on clinical findings, routine blood tests, microbiological swabs, advanced 3D imaging, or a gentle tissue biopsy may be advised for diagnostic clarity.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/investigating-when-necessary.webp',
    alt: 'Clinician explaining diagnostic tests swabs imaging or biopsy investigation'
  },
  {
    step: '04',
    title: 'Choosing the Next Step',
    subtitle: 'Personalised Treatment Plan',
    desc: 'You receive a clear treatment plan suited to the suspected or confirmed condition, along with dedicated guidance on symptom relief and gentle oral care.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/choosing-the-next-step.webp',
    alt: 'Clinician outlining personalized oral disease treatment plan and symptom guidance'
  },
  {
    step: '05',
    title: 'Reviewing Progress',
    subtitle: 'Follow-Up & Healing Monitoring',
    desc: 'Follow-up appointments help determine whether the condition is improving as expected, whether medication needs adjusting, and whether further care is needed.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/reviewing-progress.webp',
    alt: 'Follow-up clinical appointment reviewing oral tissue healing and progress'
  }
];

// Section: Everyday Habits That Support Oral Health (Exact 6 Habits from PDF Pages 3 & 4)
const DAILY_HABITS = [
  {
    title: 'Brush Gently with a Soft Toothbrush',
    subtitle: 'Protect Fragile Tissues',
    desc: 'Use a soft-bristled toothbrush with gentle circular motions to maintain high oral hygiene standards without abrading sensitive oral tissues.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/brush-gently.webp',
    alt: 'Brushing teeth gently with a soft-bristled brush to protect delicate oral mucosa',
    tip: 'Avoid abrasive whitening pastes while oral ulcers or patches heal'
  },
  {
    title: 'Avoid Tobacco & Chewing Products',
    subtitle: 'Eliminate Harmful Irritants',
    desc: 'Avoid smoking, chewing betel nut or gutkha, and tobacco products completely, and seek support to stop if needed to protect mucosal cells.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/avoid-tobacco.webp',
    alt: 'Avoiding all tobacco and chewing products to protect oral mucosal health',
    tip: 'Tobacco cessation dramatically accelerates tissue repair and lowers risk'
  },
  {
    title: 'Limit Discomfort-Triggering Foods',
    subtitle: 'Dietary Adjustments',
    desc: 'Limit overly spicy, acidic, crunchy, sharp, or very hot foods while painful ulcers or mucosal raw areas are going through the healing process.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/limited-foods.webp',
    alt: 'Limiting spicy acidic or sharp foods that trigger mouth discomfort',
    tip: 'Opt for lukewarm, mild, soft nourishing meals until pain subsides'
  },
  {
    title: 'Drink Enough Water Daily',
    subtitle: 'Combat Dry Mouth',
    desc: 'Drink plenty of water throughout the day, especially if your mouth frequently feels dry, as adequate saliva is essential for mucosal defense.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/drink-enough-water.webp',
    alt: 'Drinking adequate water to maintain natural saliva flow and oral hydration',
    tip: 'Sip water regularly to keep oral membranes moist and comfortable'
  },
  {
    title: 'Avoid Harsh Home Remedies',
    subtitle: 'Prevent Chemical Burns',
    desc: 'Avoid applying unverified home remedies, strong chemical washes, or concentrated astringents directly to ulcers, as they can cause chemical burns.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/avoid-home-remedies.webp',
    alt: 'Avoiding harsh chemicals or unverified home remedies on mouth sores',
    tip: 'Use only clinician-approved soothing gels or warm saline rinses'
  },
  {
    title: 'Take Prescribed Medication as Directed',
    subtitle: 'Follow Clinical Guidance',
    desc: 'Take prescribed topical gels, oral medicines, or rinses exactly as directed, and attend all recommended review appointments.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/take-prescribed-medication.webp',
    alt: 'Taking prescribed oral medicine as instructed and attending follow-up reviews',
    tip: 'Complete the entire prescribed course even after symptoms improve'
  }
];

// Related Oral Medicine, Pathology & Maxillofacial Care
const RELATED_TREATMENTS = [
  {
    title: 'Oral Cancer Screening',
    desc: 'Specialist comprehensive screening and visual examination designed for early detection of premalignant and malignant oral mucosal changes.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
    alt: 'Clinical examination and visual screening for oral cancer and precancerous lesions',
    link: '/dental-care/community-dentistry/oral-cancer-screening',
    badge: 'Cancer Screening',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'Cyst & Tumour Surgery',
    desc: 'Specialist oral and maxillofacial surgical management, advanced imaging, and histological evaluation of abnormal jaw and soft tissue lesions.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
    alt: 'Maxillofacial diagnosis and surgical management of oral and jawbone lesions',
    link: '/dental-care/oral-maxillofacial-care/cyst-tumour-surgery',
    badge: 'Maxillofacial Surgery',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'TMJ Diagnosis & Treatment',
    desc: 'Comprehensive clinical evaluation and conservative management for jaw joint clicking, stiffness, and chronic facial muscle pain.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
    alt: 'Clinical examination and diagnostic assessment for TMJ disorders at Jerush',
    link: '/dental-care/tmj-care/tmj-diagnosis-treatment',
    badge: 'TMJ & Joint Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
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

// FAQs (Exact 7 Questions and Answers from PDF Pages 4 & 5)
const FAQS = [
  {
    q: '1. What does oral disease management mean?',
    a: 'It involves identifying and treating diseases affecting the mouth and oral tissues, relieving symptoms where possible and monitoring conditions that may need continued care.'
  },
  {
    q: '2. Can recurring mouth ulcers be treated?',
    a: 'Yes. Treatment depends on the cause, frequency and severity of the ulcers. Persistent ulcers may need further investigation to identify contributing factors.'
  },
  {
    q: '3. Are white patches inside the mouth always harmless?',
    a: 'No. Some are caused by irritation or infection, while others may need closer investigation. A persistent white patch should be examined rather than diagnosed at home.'
  },
  {
    q: '4. Will I need a biopsy?',
    a: 'Not everyone needs one. A biopsy may be recommended if the appearance or persistence of a lesion makes a tissue diagnosis necessary.'
  },
  {
    q: '5. Can oral diseases return after treatment?',
    a: 'Some conditions can recur, especially when they are linked to chronic inflammation or an underlying health issue. Follow-up and appropriate home care can help manage them.'
  },
  {
    q: '6. Does oral disease management involve surgery?',
    a: 'Usually not in every case. Many conditions are managed with medication, preventive measures or monitoring. Surgery or a specialist procedure may be needed for selected lesions.'
  },
  {
    q: '7. When should I book an oral medicine consultation?',
    a: 'Arrange a visit for persistent ulcers, unexplained patches, recurring oral discomfort, burning sensations or changes in the tongue or mouth that do not resolve.'
  }
];

export default function OralDiseaseManagementPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'recognising-conditions',
    'guided-treatment',
    'visit-steps',
    'daily-habits',
    'prompt-attention',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Oral Disease Management | Oral Medicine Care | Jerush';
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
          { label: 'Oral Medicine', path: '/dental-care/oral-medicine' },
          { label: 'Oral Disease Management', active: true }
        ]}
        title="Oral Disease Management"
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
                  Oral Disease Management:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Recognising, Treating &amp; Protecting Your Oral Health
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Oral disease management focuses on identifying, treating and monitoring conditions
                  that affect the mouth, tongue, gums and other oral tissues. Some problems cause pain
                  or visible changes, while others may develop gradually without obvious symptoms. The
                  right care depends on the nature of the condition, its severity and the patient’s
                  overall oral health.
                </p>
                <p>
                  At Jerush Dentofacial &amp; Cosmetic Laser Centre, the aim is to help patients
                  understand their oral condition, receive appropriate care and know when follow-up
                  or specialist treatment may be necessary.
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
                  <span>Comprehensive Mucosal Mapping</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Targeted Cause-Directed Therapy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Biopsy &amp; Histology Facilities</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Aspect-Square Clean Hero Image Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="w-full max-w-md aspect-square rounded-3xl bg-white p-3 shadow-2xl shadow-sky-950/10 border border-slate-100 relative group overflow-hidden">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-white">
                  <img
                    src="/images/medical-services/dental-care/oral-medicine/oral-disease-management/oral-disease-management.webp"
                    alt="Dentist examining oral tissues during an oral disease consultation"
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
        treatmentName="Oral Disease Management"
        title="Book an Oral Medicine Consultation"
        highlightWord="For Expert Diagnosis & Relief"
        subtitle="Arrange a clinical examination for persistent mouth ulcers, white or red patches, burning sensations, tongue soreness, or unexplained oral tissue changes."
        features={[
          {
            icon: Stethoscope,
            title: 'Detailed Clinical Examination',
            desc: 'Systematic inspection of cheeks, tongue, palate, and gums to identify the underlying cause.'
          },
          {
            icon: ShieldCheck,
            title: 'Cause-Directed Management',
            desc: 'Personalised treatment plans combining soothing topicals, infection control, and habit guidance.'
          },
          {
            icon: Activity,
            title: 'Biopsy & Laboratory Support',
            desc: 'Gentle in-house biopsy and pathology investigations available when tissue confirmation is required.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Specialist consultations available across Thuckalay, Chennai, Trichy, and Fujairah UAE.'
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

      {/* ─── SECTION: Recognising Oral Conditions That Need Attention (PDF Pages 1 & 2) ─── */}
      <section id="recognising-conditions" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              SIGNS &amp; CLINICAL INDICATIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Recognising Oral Conditions That{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Need Attention
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Changes inside the mouth should not always be dismissed as minor irritation,
              particularly when they persist, recur or become more uncomfortable. Oral disease
              management may be relevant for patients experiencing:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {ORAL_CONDITIONS.map((item, idx) => (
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

          {/* Clinical Note Callout from PDF Page 2 */}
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
                Understanding Diverse Causes
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                These symptoms can have different causes, including local irritation, infections,
                inflammatory conditions, nutritional deficiencies or other underlying medical concerns.
                A clinical examination helps determine the appropriate next step.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: Treatment is Guided by the Cause (PDF Page 2) ─── */}
      <section id="guided-treatment" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              TAILORED CLINICAL INTERVENTIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Treatment is{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Guided by the Cause
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              There is no single treatment for every oral disease. Care is selected according to the
              diagnosis, symptoms and whether the condition needs ongoing observation or specialist
              attention.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {GUIDED_TREATMENTS.map((tr, idx) => (
              <motion.div
                key={tr.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="p-4 sm:p-5 pb-0">
                    <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                      <img
                        src={tr.image}
                        alt={tr.alt}
                        className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-brandBlue border border-sky-200 inline-block">
                      {tr.tag}
                    </span>
                    <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900">
                      {tr.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {tr.desc}
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0">
                  <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-700 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                    <span>{tr.focus}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: What Happens During Your Visit? (PDF Page 3) ─── */}
      <section id="visit-steps" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              YOUR APPOINTMENT WORKFLOW
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              What Happens During{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Your Visit?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Oral disease care is a collaborative process of understanding the problem, choosing
              suitable treatment and checking how your mouth responds over time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {VISIT_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="p-3 sm:p-4 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-[11px] font-bold font-headline">
                      <ScanLine className="w-3 h-3" />
                      <span>STEP {item.step}</span>
                    </div>
                    <h3 className="font-headline font-bold text-base text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-brandBlue/90 font-headline">
                      {item.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs leading-relaxed pt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Everyday Habits That Support Oral Health (PDF Pages 3 & 4) ─── */}
      <section id="daily-habits" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              DAILY PREVENTIVE MEASURES
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Everyday Habits That{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Support Oral Health
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Good daily habits can help reduce mucosal irritation and support clinical treatment,
              although they do not replace professional care for an established oral disease.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {DAILY_HABITS.map((habit, idx) => (
              <motion.div
                key={habit.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="p-4 sm:p-5 pb-0">
                    <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
                      <img
                        src={habit.image}
                        alt={habit.alt}
                        className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-2.5">
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {habit.title}
                    </h3>
                    <p className="text-xs font-bold text-brandBlue/90 font-headline">
                      {habit.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {habit.desc}
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0">
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <HeartPulse className="w-4 h-4 text-brandSky shrink-0" />
                    <span>{habit.tip}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: When Should You Seek Prompt Attention? (PDF Page 4) ─── */}
      <section id="prompt-attention" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              RED FLAG SIGNS &amp; URGENT CARE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              When Should You Seek{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Prompt Attention?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Not every oral lesion is serious, but some conditions can look similar in their early
              stages. Timely clinical examination helps avoid unnecessary delays in diagnosis.
            </p>
          </div>

          {/* Featured Visual & Prompt Evaluation Criteria (16:9 native ratio) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-slate-50/70 rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner aspect-[16/9]">
              <img
                src="/images/medical-services/dental-care/oral-medicine/oral-disease-management/seek-prompt-attention.webp"
                alt="Collage showing oral red flag symptoms requiring prompt clinical examination"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6 space-y-4 text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-rose-50 text-rose-700 border-rose-200 inline-block">
                Prompt Care Indicators
              </span>
              <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                Key Symptoms Requiring Prompt Clinical Review
              </h3>

              <div className="space-y-2 text-xs sm:text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>A mouth ulcer that has not healed within three weeks</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>A persistent red or red-and-white patch inside the mouth</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>An unexplained lump, thickening or swelling of the oral tissues</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>An area that bleeds spontaneously without an obvious dental cause</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>Difficulty swallowing or persistent soreness when eating</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>A growing swelling in the mouth or a persistent lump in the neck</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80">
                <p className="text-xs text-rose-700 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Seek emergency medical care immediately if swelling makes breathing difficult.</span>
                </p>
              </div>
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
              Accessible Care Across{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                4 Regional Centres
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Visit any of our dedicated Jerush Dentofacial &amp; Cosmetic Laser Centres across Tamil
              Nadu and the UAE for specialist oral medicine consultations and diagnostic mucosal
              care.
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

      {/* ─── SECTION: Related Oral Medicine & Pathology Care ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                COORDINATED ORAL MEDICINE &amp; SURGICAL CARE
              </span>
              <h2
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Related Oral Medicine &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Pathology Care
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
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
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

      {/* ─── SECTION: Frequently Asked Questions (PDF Pages 4 & 5) ─── */}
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
              Clear answers to common patient questions about mouth ulcers, white patches, biopsy
              indications, recurrence, and when to book an oral medicine consultation.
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

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="ORAL MEDICINE & MAXILLOFACIAL SPECIALIST"
        titlePrefix="Get the Right Care for "
        highlightWord="Your Oral Health"
        titleSuffix=" at Jerush"
        subtitle="Do not ignore persistent changes or recurring discomfort inside your mouth. At Jerush Dentofacial & Cosmetic Laser Centre, an oral medicine consultation can help identify the problem and guide you towards appropriate treatment or further specialist care. Book a consultation to discuss your symptoms and understand the next steps for managing your oral health."
        primaryBtnText="Book a Consultation"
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
