import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Shield, Info,
  Stethoscope, ScanLine, HeartPulse, Check
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: 'Custom-Fit', label: 'High-Precision Digital Impressions' },
  { value: 'Dual Defense', label: 'Enamel & Dental Restorations' },
  { value: 'Comfort First', label: 'Hard, Soft & Hybrid Splints' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'signs-symptoms', label: 'Signs You Need One' },
  { id: 'guard-types', label: 'Night Guard Types' },
  { id: 'fitting-process', label: 'Fitting Process' },
  { id: 'care-hygiene', label: 'Care & Hygiene' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: Signs You May Need a Night Guard (Exact 6 Signs from PDF Pages 1 & 2 - 768x768 Square Images)
const NIGHT_GUARD_SIGNS = [
  {
    title: 'Worn or Flattened Teeth',
    subtitle: 'Gradual Enamel Attrition',
    desc: 'Repeated nocturnal grinding can gradually wear down natural tooth surfaces, smoothing away chewing cusps and thinning enamel.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/worn-or-flattened-teeth.webp',
    alt: 'Worn or flattened teeth caused by nocturnal bruxism and teeth grinding',
    badge: 'Enamel Wear',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'Morning Jaw Soreness',
    subtitle: 'Chewing Muscle Fatigue',
    desc: 'Waking up with tired, tight, or aching chewing muscles across the cheeks and temples after hours of unconscious clenching.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/jaw-soreness.webp',
    alt: 'Morning jaw soreness and facial muscle fatigue caused by nighttime teeth clenching',
    badge: 'Muscle Soreness',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    title: 'Tooth Sensitivity',
    subtitle: 'Exposed Dentine Reactions',
    desc: 'Worn enamel or micro-cracks from heavy bite load can contribute to sharp sensitivity when drinking hot, cold, or sweet beverages.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/tooth-sensitivity.webp',
    alt: 'Tooth sensitivity and exposed dentine resulting from grinding wear',
    badge: 'Tooth Sensitivity',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200'
  },
  {
    title: 'Frequent Daytime Clenching',
    subtitle: 'Subconscious Stress Habit',
    desc: 'You may notice that you hold your upper and lower teeth tightly clamped together during work, driving, or stressful daytime moments.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/frequent-clenching.webp',
    alt: 'Frequent daytime teeth clenching and facial muscle tension',
    badge: 'Daytime Clenching',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Damage to Dental Restorations',
    subtitle: 'Stress on Fillings & Crowns',
    desc: 'Grinding places intense structural stress on composite fillings, porcelain crowns, bridges, and implant prosthetics.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/damage-teeth.webp',
    alt: 'Damage to dental crowns fillings and restorations caused by heavy bite force',
    badge: 'Restoration Stress',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Sleep-Related Grinding Sounds',
    subtitle: 'Audible Friction During Sleep',
    desc: 'A sleeping partner or family member notices audible scraping or clicking sounds while you are asleep.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/sleep-related-grinding.webp',
    alt: 'Sleep-related teeth grinding noises noticed by sleeping partner',
    badge: 'Audible Grinding',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

// Section: Choosing the Right Night Guard (Exact 3 Types from PDF Page 2 - 768x768 Square Images)
const GUARD_TYPES = [
  {
    title: 'Hard Night Guards',
    tag: 'Durable & Rigid Material',
    desc: 'Made from rigid dental acrylic, these appliances can be finely adjusted by your dentist to provide controlled, balanced tooth contact. They are suitable for patients requiring high durability and precise bite protection against heavy grinding.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/hard-night-guard.webp',
    alt: 'Hard dental night guard made of rigid durable clear acrylic in protective case',
    suitability: 'Moderate to heavy nocturnal grinding & long-term restoration defense',
    fitContain: true
  },
  {
    title: 'Soft Night Guards',
    tag: 'Flexible Cushioning Material',
    desc: 'Made from flexible biocompatible material, these offer a softer, cushioned feel and may suit selected mild cases. They are not automatically the best option for severe grinding or chronic TMJ symptoms, as chewy materials may stimulate clenching.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/soft-night-guard.webp',
    alt: 'Soft flexible night guard appliance in protective storage case',
    suitability: 'Selected mild clenching or initial adaptation under clinical advice',
    fitContain: true
  },
  {
    title: 'Custom-Fitted Night Guards',
    tag: 'Digitally Tailored Precision',
    desc: 'Designed around your exact dental anatomy using precision impressions or digital intraoral scans. A custom appliance provides a secure, low-profile fit that stays comfortably in place all night and can be professionally adjusted over time.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/custom-fitted-night-guards.webp',
    alt: 'Custom-fitted transparent dental night guard designed from digital intraoral scan',
    suitability: 'Tailored anatomical retention, zero slippage, and optimal comfort'
  }
];

// Section: Getting Your Night Guard Made and Fitted (Exact 5 Steps from PDF Page 3)
const FITTING_STEPS = [
  {
    step: '01',
    title: 'Dental Examination',
    subtitle: 'Clinical Assessment',
    desc: 'Your dentist checks tooth wear patterns, existing fillings and crowns, bite contacts, and any jaw muscle or joint discomfort.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/dental-examination.webp',
    alt: 'Dentist conducting clinical dental examination for tooth wear and jaw discomfort'
  },
  {
    step: '02',
    title: 'Appliance Selection',
    subtitle: 'Tailored Material Choice',
    desc: 'The material, thickness, and design are selected based on your grinding severity, dental condition, and the purpose of treatment.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/appliance-selection.webp',
    alt: 'Clinician selecting appropriate night guard appliance material and design'
  },
  {
    step: '03',
    title: 'Impressions or Digital Scanning',
    subtitle: 'Anatomical Digital Mapping',
    desc: 'High-precision 3D digital intraoral scanning or impressions record every contour of your teeth to ensure an accurate fit.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/digital-scanning.webp',
    alt: 'Patient receiving 3D intraoral digital scan for custom night guard fabrication'
  },
  {
    step: '04',
    title: 'Fitting Appointment',
    subtitle: 'Comfort & Bite Verification',
    desc: 'The dentist checks comfort, retention, and how your opposing teeth meet against the guard, refining contacts if necessary.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/fitting.webp',
    alt: 'Dentist placing and verifying the comfort and bite fit of a custom night guard'
  },
  {
    step: '05',
    title: 'Follow-Up Review',
    subtitle: 'Ongoing Wear Monitoring',
    desc: 'The appliance is evaluated during follow-up reviews for surface wear, retention, and any positive changes in symptoms or bite.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/follow-up-review.webp',
    alt: 'Clinician conducting follow-up review inspecting custom night guard condition'
  }
];

// Section: Night Guard Care Measures (Exact 6 Measures from PDF Page 3)
const CARE_MEASURES = [
  {
    title: 'Rinse & Clean Daily',
    desc: 'Rinse thoroughly under cool running water and clean gently as directed by your dentist and the appliance manufacturer.'
  },
  {
    title: 'Avoid Boiling or Hot Water',
    desc: 'Never soak or wash your guard in hot or boiling water, which can soften, warp, or permanently distort the custom fit.'
  },
  {
    title: 'Dry Before Storing',
    desc: 'Allow the guard to air-dry completely on a clean towel before closing it inside its ventilated protective case.'
  },
  {
    title: 'Keep in a Protective Case',
    desc: 'Store your appliance safely inside its case away from curious pets (who are attracted to saliva) and direct sunlight.'
  },
  {
    title: 'Bring to Dental Reviews',
    desc: 'Bring your night guard along to regular dental check-ups so your dentist can inspect wear patterns and verify retention.'
  },
  {
    title: 'Never Adjust It Yourself',
    desc: 'Do not trim, bend, file, or attempt to modify the appliance at home; all adjustments must be performed by your dentist.'
  }
];

// Related Dental & TMJ Treatments
const RELATED_TREATMENTS = [
  {
    title: 'TMJ Diagnosis & Treatment',
    desc: 'Comprehensive clinical evaluation and conservative management for jaw clicking, stiffness, and chronic joint pain.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
    alt: 'Clinical examination and diagnostic assessment for TMJ disorders at Jerush',
    link: '/dental-care/tmj-care/tmj-diagnosis-treatment',
    badge: 'TMJ & Joint Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Crowns & Bridges',
    desc: 'Precision ceramic restorations restoring worn, cracked, or missing teeth to re-establish balanced chewing function.',
    image: '/images/medical-services/dental-care/crowns-bridges/restored-chewing-function.webp',
    alt: 'Restored chewing balance and enamel protection with dental crowns',
    link: '/dental-care/prosthodontic-care/crowns-and-bridges',
    badge: 'Tooth Restoration',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    fitContain: true
  },
  {
    title: 'Wisdom Tooth Removal',
    desc: 'Specialist oral surgery evaluating impacted third molars that create posterior bite interference and pericoronal pain.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/initial-examination.webp',
    alt: 'Specialist consultation and radiograph review for wisdom tooth removal',
    link: '/dental-care/oral-maxillofacial-care/wisdom-tooth-removal',
    badge: 'Oral Surgery',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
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

// FAQs (Exact 7 Questions and Answers from PDF Page 4)
const FAQS = [
  {
    q: '1. Does a night guard stop teeth grinding?',
    a: 'A night guard mainly protects the teeth from direct grinding contact. It does not necessarily stop the underlying grinding or clenching activity.'
  },
  {
    q: '2. Should I wear a night guard every night?',
    a: "If it has been prescribed for nighttime use, follow your dentist's instructions. The recommended schedule depends on the appliance and your individual needs."
  },
  {
    q: '3. Can a night guard help with jaw pain?',
    a: 'It may help selected patients when grinding or clenching contributes to their symptoms. Jaw pain has several possible causes, so an examination is important before choosing an appliance.'
  },
  {
    q: '4. Is a custom night guard better than a ready-made one?',
    a: 'A custom-fitted guard is designed around your teeth and can be professionally checked and adjusted. The best choice depends on your dental condition, appliance needs and clinical advice.'
  },
  {
    q: '5. Can I use a sports mouthguard instead?',
    a: 'Sports mouthguards are designed primarily to protect against impact during physical activity. They are not necessarily suitable substitutes for a night guard prescribed for grinding.'
  },
  {
    q: '6. How long does a night guard last?',
    a: 'Its lifespan depends on the material, frequency of use and severity of grinding. Regular dental reviews can help identify when it needs repair or replacement.'
  },
  {
    q: '7. What if I still wake up with jaw pain while wearing a night guard?',
    a: 'Contact your dentist for a review. The fit, appliance design and possible causes of the pain may need to be reassessed.'
  }
];

export default function NightGuardsPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'signs-symptoms',
    'guard-types',
    'fitting-process',
    'care-hygiene',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Night Guards for Teeth Grinding | TMJ Care | Jerush';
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
          { label: 'Night Guards', active: true }
        ]}
        title="Night Guards"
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
                  Night Guards:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Protecting Your Teeth &amp; Jaw While You Sleep
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Night guards are dental appliances worn over the teeth, usually during sleep, to
                  help protect them from the effects of grinding or clenching. These habits,
                  collectively known as bruxism, can contribute to tooth wear, sensitivity, jaw
                  muscle soreness and damage to existing dental restorations.
                </p>
                <p>
                  A night guard creates a protective barrier between the upper and lower teeth.
                  Depending on its design, it may also help manage selected symptoms associated with
                  jaw muscle activity. However, it does not necessarily stop grinding itself or treat
                  every cause of TMJ discomfort.
                </p>
                <p>
                  At Jerush Dentofacial &amp; Cosmetic Laser Centre, a dental evaluation can help
                  determine whether a night guard is appropriate and which type best suits your
                  needs.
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
                  <span>Custom Digital Fit</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Enamel &amp; Crown Protection</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Specialist TMJ Assessment</span>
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
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp"
                    alt="Custom transparent dental night guard designed to protect teeth from grinding during sleep"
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
        treatmentName="Night Guards"
        title="Book a Night Guard Consultation"
        highlightWord="To Protect Your Teeth While You Sleep"
        subtitle="Evaluate tooth wear patterns, nocturnal clenching strain, or morning jaw soreness with our dental and maxillofacial specialists across Tamil Nadu & UAE."
        features={[
          {
            icon: ShieldCheck,
            title: 'Custom Anatomical Fit',
            desc: 'Precision digital scanning ensures snug retention and comfort without bulky slippage during sleep.'
          },
          {
            icon: Shield,
            title: 'Enamel & Restoration Defense',
            desc: 'Creates a durable barrier absorbing destructive clenching and friction forces across your teeth.'
          },
          {
            icon: Stethoscope,
            title: 'Specialist Bite Evaluation',
            desc: 'Maxillofacial and prosthodontic assessment to determine whether a hard or soft appliance best suits your needs.'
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

      {/* ─── SECTION: Signs You May Need a Night Guard (PDF Pages 1 & 2) ─── */}
      <section id="signs-symptoms" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              BRUXISM &amp; WEAR INDICATIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Signs You May Need a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Night Guard
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Teeth grinding often happens during sleep, so you may not realise you are doing it until
              symptoms appear. Common signs include:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {NIGHT_GUARD_SIGNS.map((item, idx) => (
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
                Understanding Grinding Symptoms
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                These symptoms can have other causes, too. A thorough dental examination helps
                establish whether grinding is likely to be contributing to the problem before an
                appliance is selected.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: Choosing the Right Night Guard (PDF Page 2) ─── */}
      <section id="guard-types" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              APPLIANCE OPTIONS &amp; MATERIALS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Choosing the Right{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Night Guard
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Night guards differ in material, thickness, fit and intended use. The most suitable
              option depends on your teeth, grinding pattern and any associated jaw symptoms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {GUARD_TYPES.map((guard, idx) => (
              <motion.div
                key={guard.title}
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
                        src={guard.image}
                        alt={guard.alt}
                        className={`w-full h-full ${guard.fitContain ? 'object-contain p-4' : 'object-cover object-center'} hover:scale-105 transition-transform duration-500`}
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-brandBlue border border-sky-200 inline-block">
                      {guard.tag}
                    </span>
                    <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900">
                      {guard.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {guard.desc}
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 pt-0">
                  <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-700 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                    <span>{guard.suitability}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Getting Your Night Guard Made and Fitted (PDF Page 3) ─── */}
      <section id="fitting-process" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              STEP-BY-STEP CLINICAL WORKFLOW
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Getting Your Night Guard{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Made and Fitted
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              A custom-fitted appliance is designed around your dental anatomy to provide balanced
              tooth contact, gentle retention, and lasting nocturnal comfort.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {FITTING_STEPS.map((item, idx) => (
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

      {/* ─── SECTION: Night Guard Care: Keeping It Clean and Effective (PDF Page 3) ─── */}
      <section id="care-hygiene" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              DAILY HYGIENE &amp; MAINTENANCE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Night Guard Care:{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Keeping It Clean &amp; Effective
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              A night guard needs regular cleaning and inspection to remain comfortable, hygienic,
              and structurally protective over the long term.
            </p>
          </div>

          {/* Featured Visual & 6 Care Guidelines (16:9 native ratio) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner aspect-[16/9]">
              <img
                src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard-care.webp"
                alt="Illustrated guidelines for cleaning storing and taking care of a dental night guard"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6 space-y-4 text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 inline-block">
                Essential Care Routine
              </span>
              <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                Simple Measures for Hygiene &amp; Fit
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {CARE_MEASURES.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-brandSky/20 text-brandBlue flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <h4 className="font-headline font-bold text-xs sm:text-sm text-slate-900">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-slate-600 text-[11px] sm:text-xs leading-relaxed pl-7">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Caution Alert Box from PDF Page 3 */}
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
                Important Fit &amp; Damage Warning
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                If the guard becomes cracked, loose or uncomfortable, or you notice a change in how
                your teeth fit together, contact your dentist before continuing to use it.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: 4 Regional Centres ─── */}
      <section id="regional-centres" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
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
              Nadu and the UAE for custom night guard fabrication, digital scanning, and bite
              protection.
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
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm hover:shadow-lg hover:border-brandSky/40 transition-all flex flex-col justify-between space-y-4"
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

                <div className="pt-3 border-t border-slate-200/60 space-y-2 text-xs">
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

      {/* ─── SECTION: Related Dental & TMJ Treatments ─── */}
      <section className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                COORDINATED DENTAL &amp; JAW CARE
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
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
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

                <div className="pt-3 border-t border-slate-100">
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

      {/* ─── SECTION: Frequently Asked Questions (PDF Page 4) ─── */}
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
              Clear answers to common patient questions about nocturnal grinding, custom night guard
              benefits, wearing schedule, and lifespan.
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

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Pages 4 & 5) ─── */}
      <TreatmentCtaBanner
        badgeText="ORAL & MAXILLOFACIAL TMJ SPECIALIST"
        titlePrefix="Protect Your Teeth "
        highlightWord="While You Sleep"
        titleSuffix=" with Jerush"
        subtitle="A properly selected night guard can help reduce tooth-to-tooth wear in people who grind or clench their teeth. The right fit and regular review are important, particularly when jaw discomfort or existing dental restorations are involved. At Jerush Dentofacial & Cosmetic Laser Centre, a dental consultation can help determine whether a night guard is suitable for your needs. Book a consultation to discuss teeth grinding, morning jaw soreness or tooth wear and explore appropriate treatment options."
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

