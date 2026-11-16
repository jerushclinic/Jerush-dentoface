import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Shield, Info,
  Stethoscope, ScanLine, HeartPulse, AlertTriangle
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: 'Targeted Assessment', label: 'Chewing Muscle & Joint Evaluation' },
  { value: 'Conservative First', label: 'Evidence-Based Habit & Splint Care' },
  { value: 'Safety-Led Care', label: 'Administered by Qualified Specialists' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'who-considered', label: 'Who It Is For' },
  { id: 'treatment-process', label: 'Clinical Process' },
  { id: 'safety-considerations', label: 'Safety & Benefits' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: Who May Be Considered for Botox Treatment? (Exact 4 Points from PDF Page 1 - 768x768 Square Images)
const CANDIDATE_CRITERIA = [
  {
    title: 'Persistent Jaw Muscle Pain',
    subtitle: 'Continuing Discomfort',
    desc: 'Jaw muscle pain or localized masseter tenderness that continues despite an initial course of conservative care, bite guards, or physiotherapy.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/jaw-muscle-pain.webp',
    alt: 'Patient experiencing persistent jaw muscle pain and tenderness around the masseter',
    badge: 'Persistent Muscle Pain',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'Clenching-Related Symptoms',
    subtitle: 'Significant Daily Discomfort',
    desc: 'Frequent nocturnal or daytime clenching habits that generate severe muscle tension, temple headaches, and disruption to daily comfort.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/clenching.webp',
    alt: 'Patient suffering from clenching-related muscle tension affecting daily comfort',
    badge: 'Clenching Tension',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    title: 'Prior Options Reviewed',
    subtitle: 'Clear Awareness of Alternatives',
    desc: 'Other suitable treatment options—such as oral splints, habit modifications, and medication—have been thoroughly reviewed and their limitations understood.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/suitable-treatment.webp',
    alt: 'Clinician and patient reviewing suitable treatment options and their limitations',
    badge: 'Clinical Review',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Clear Clinical Justification',
    subtitle: 'Targeted Muscle Action',
    desc: 'A clear, documented clinical reason exists to consider temporarily reducing hyperactivity in specific masticatory muscles (such as the masseters).',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/clear-clinical-reason.webp',
    alt: 'Doctor identifying specific jaw muscles for temporary activity reduction',
    badge: 'Clinical Justification',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }
];

// Section: What Happens During the Treatment Process? (Exact 5 Steps from PDF Page 2 - 768x768 Square Images)
const TREATMENT_STEPS = [
  {
    step: '01',
    title: 'Clinical Consultation',
    subtitle: 'History & Prior Care Review',
    desc: 'The clinician reviews your symptoms, medical history, current medications, previous TMJ treatments, and specific clenching or joint complaints.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/clinical-consultation.webp',
    alt: 'Clinical consultation reviewing patient symptoms medical history and prior treatments'
  },
  {
    step: '02',
    title: 'Muscle & Jaw Evaluation',
    subtitle: 'Physical Examination',
    desc: 'The relevant chewing muscles (masseter and temporalis), jaw range of movement, joint noises, and possible sources of pain are thoroughly examined.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/jaw-evaluation.webp',
    alt: 'Dentist conducting muscle and jaw evaluation to identify sources of TMJ pain'
  },
  {
    step: '03',
    title: 'Treatment Discussion',
    subtitle: 'Informed Consent & Expectations',
    desc: 'The clinician explains expected benefits, limitations, non-invasive alternatives, potential side effects, and whether the proposed use is approved for that indication.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/treatment-discussion.webp',
    alt: 'Clinician discussing treatment benefits limitations alternatives and possible side effects'
  },
  {
    step: '04',
    title: 'Injection, if Appropriate',
    subtitle: 'Specialist Administration',
    desc: 'A qualified, appropriately trained healthcare professional administers the prescribed product at precisely mapped anatomical sites in the selected muscles.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/injection-if-appropriate.webp',
    alt: 'Trained healthcare professional administering prescribed injection at selected muscle sites'
  },
  {
    step: '05',
    title: 'Follow-Up Review',
    subtitle: 'Response & Outcome Monitoring',
    desc: 'The clinical response and any adverse effects are systematically reviewed. Further treatment is considered only after reassessing the outcome and ongoing need.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/follow-up.webp',
    alt: 'Clinician conducting follow-up review assessing treatment response and ongoing need'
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
    title: 'Night Guards',
    desc: 'Custom-fitted intraoral appliances designed to protect natural enamel, crowns, and fillings from nocturnal grinding wear.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/custom-fitted-night-guards.webp',
    alt: 'Custom transparent dental night guard designed to protect teeth from grinding during sleep',
    link: '/dental-care/tmj-care/night-guards',
    badge: 'Bite Protection',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    title: 'Wisdom Tooth Removal',
    desc: 'Specialist oral and maxillofacial assessment for impacted back molars causing posterior bite strain or radiating jaw pain.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/initial-examination.webp',
    alt: 'Oral and maxillofacial consultation and radiograph review for wisdom tooth removal',
    link: '/dental-care/oral-maxillofacial-care/wisdom-tooth-removal',
    badge: 'Maxillofacial Care',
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

// FAQs (Exact 7 Questions and Answers from PDF Pages 3 & 4)
const FAQS = [
  {
    q: '1. Can Botox cure TMJ disorders?',
    a: 'No. Botox temporarily reduces activity in targeted muscles; it does not correct every underlying joint or muscle condition. Evidence for its effectiveness in TMJ disorders remains inconclusive.'
  },
  {
    q: '2. Is Botox suitable for teeth grinding?',
    a: 'It may be considered in selected cases, but it is not the first choice for everyone. Conservative approaches and appropriate dental evaluation should be discussed first.'
  },
  {
    q: '3. How long does the effect last?',
    a: 'The duration varies depending on the individual, the product and the treatment indication. Your clinician can explain the expected duration and the need for reassessment.'
  },
  {
    q: '4. Is the injection painful?',
    a: 'Some discomfort or temporary tenderness may occur at the injection sites. Your clinician can explain what to expect during and after treatment.'
  },
  {
    q: '5. Can Botox affect chewing?',
    a: 'Yes. Weakening the chewing muscles can affect chewing strength, and other unwanted muscle effects may occur. This risk should be discussed before treatment.'
  },
  {
    q: '6. Are there alternatives to Botox for TMJ pain?',
    a: 'Depending on the cause, options may include self-care, temporary dietary adjustments, guided jaw exercises, physiotherapy, medication or selected oral appliances. The best approach depends on the diagnosis.'
  },
  {
    q: '7. Who should perform Botox treatment for TMJ symptoms?',
    a: 'Choose a suitably qualified and trained healthcare professional with experience in facial anatomy, the relevant product and management of potential complications.'
  }
];

export default function BotoxTmjDisordersPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'who-considered',
    'treatment-process',
    'safety-considerations',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Botox Treatment for TMJ Symptoms | Jerush';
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
          { label: 'Botox Treatment for TMJ', active: true }
        ]}
        title="Botox Treatment for TMJ Disorders"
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
                  Botox Treatment for TMJ Disorders:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Evaluating Muscle Tension &amp; Targeted Relief Options
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Botox treatment involves injecting a purified form of botulinum toxin into selected
                  muscles to reduce muscle activity temporarily. In dentistry and facial pain
                  management, it may be considered for certain patients with persistent jaw muscle
                  tension, clenching-related symptoms or other carefully evaluated conditions.
                </p>
                <p>
                  For patients with jaw discomfort linked to overactive chewing muscles, Botox may be
                  discussed as one treatment option. However, it is not suitable for everyone, and
                  evidence supporting its use for temporomandibular disorders varies. It does not
                  correct every cause of TMJ pain or treat the underlying joint problem in all cases.
                </p>
                <p>
                  At Jerush Dentofacial &amp; Cosmetic Laser Centre, treatment suitability should be
                  determined through a clinical evaluation and discussion of potential benefits,
                  limitations and risks.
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
                  <span>Comprehensive Clinical Evaluation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Conservative-First Approach</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Specialist-Led Administration</span>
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
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/botox.webp"
                    alt="Clinician examining jaw muscle tension during clinical evaluation for TMJ disorder"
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
        treatmentName="Botox Treatment for TMJ"
        title="Book a TMJ Clinical Consultation"
        highlightWord="To Evaluate Muscle Discomfort & Options"
        subtitle="Discuss persistent jaw muscle tension, clenching-related pain, and explore whether conservative therapy, custom splints, or targeted injections are clinically appropriate."
        features={[
          {
            icon: Stethoscope,
            title: 'Diagnostic Muscle Check',
            desc: 'Detailed palpation of the masseter and temporalis muscles to pinpoint overactive trigger zones.'
          },
          {
            icon: ShieldCheck,
            title: 'Conservative Options First',
            desc: 'Reviewing habit modifications, night splints, and physiotherapy before considering procedural care.'
          },
          {
            icon: Activity,
            title: 'Specialist Administration',
            desc: 'Carried out by healthcare professionals trained in advanced facial and masticatory anatomy.'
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

      {/* ─── SECTION: Who May Be Considered for Botox Treatment? (PDF Page 1) ─── */}
      <section id="who-considered" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              CLINICAL CANDIDATE EVALUATION
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Who May Be Considered for{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Botox Treatment?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Botox may be discussed for selected patients when jaw muscle overactivity is suspected
              to contribute to persistent symptoms. A specialist may consider it when:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {CANDIDATE_CRITERIA.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between"
              >
                <div>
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

                  <div className="p-5 space-y-2.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${item.badgeColor} inline-block`}>
                      {item.badge}
                    </span>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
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

          {/* Clinical Disclaimer Callout from PDF Page 2 */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto rounded-2xl bg-amber-50/90 border border-amber-200 p-5 sm:p-6 flex items-start gap-4 shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-left">
              <p className="font-headline font-bold text-sm sm:text-base text-slate-900">
                Important Clinical Note on TMJ Therapy
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                Botox is not a first-line treatment for every TMJ disorder. Research on its
                effectiveness for temporomandibular disorders remains mixed, so potential benefits
                must be carefully weighed against risks before proceeding.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: What Happens During the Treatment Process? (PDF Page 2) ─── */}
      <section id="treatment-process" className="py-14 sm:py-20 bg-slate-50/80 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              SYSTEMATIC CLINICAL STEPS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              What Happens During the{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treatment Process?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              At Jerush Dentofacial &amp; Cosmetic Laser Centre, every stage prioritises patient
              safety, detailed anatomical assessment, and informed collaborative discussion.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {TREATMENT_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col"
              >
                <div className="p-3 sm:p-4 pb-0">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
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

      {/* ─── SECTION: Benefits, Limitations and Safety Considerations (PDF Page 3) ─── */}
      <section id="safety-considerations" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              INFORMED PATIENT GUIDANCE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Benefits, Limitations &amp;{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Safety Considerations
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Transparent, balanced information to help you understand expected outcomes, temporary
              duration, and safety guidelines.
            </p>
          </div>

          {/* Featured Visual & Key Considerations Card (16:9 native ratio) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-slate-50/70 rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner aspect-[16/9]">
              <img
                src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/benefits-limitations.webp"
                alt="Diagram representing benefits limitations and safety considerations of Botox for TMJ"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6 space-y-4 text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-sky-50 text-brandBlue border-sky-200 inline-block">
                Clinical Overview
              </span>
              <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                Understanding What to Expect
              </h3>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  Botox temporarily reduces muscle activity by softening nerve signals to overactive
                  muscle fibers. Its effect is not permanent, and symptom improvement is not
                  guaranteed for every individual.
                </p>
                <p>
                  Possible side effects include injection-site discomfort, mild bruising, temporary
                  muscle weakness, facial asymmetry, and difficulty chewing firmer foods.
                </p>
                <p>
                  Treatment should only be considered after a qualified clinician has reviewed your
                  medical history, explained the alternatives, and confirmed that the potential
                  benefits justify the risks. It should not replace appropriate investigation of
                  unexplained jaw pain.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/80 flex flex-wrap gap-4 text-xs text-slate-700 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Temporary muscle relaxation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Periodic clinical review</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Emergency Warning Callout from PDF Page 3 */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto rounded-2xl bg-rose-50/90 border border-rose-200 p-5 sm:p-6 flex items-start gap-4 shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-left">
              <p className="font-headline font-bold text-sm sm:text-base text-slate-900">
                Emergency Medical Guidance
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                More serious complications can occur, including swallowing or breathing
                difficulties. Seek emergency medical care immediately if these symptoms develop
                after an injection.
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
              Accessible Care Across{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                4 Regional Centres
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Visit any of our dedicated Jerush Dentofacial &amp; Cosmetic Laser Centres across Tamil
              Nadu and the UAE for specialist TMJ evaluation, diagnostic jaw muscle checks, and
              consultations.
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

      {/* ─── SECTION: Related Dental & TMJ Treatments ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                COORDINATED JAW &amp; MAXILLOFACIAL CARE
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

      {/* ─── SECTION: Frequently Asked Questions (PDF Pages 3 & 4) ─── */}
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
              Clear answers to common patient questions about Botox effectiveness for TMJ, teeth
              grinding, duration of effect, chewing safety, and conservative alternatives.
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

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Page 4) ─── */}
      <TreatmentCtaBanner
        badgeText="ORAL & MAXILLOFACIAL TMJ SPECIALIST"
        titlePrefix="Explore Your "
        highlightWord="TMJ Treatment Options"
        titleSuffix=" at Jerush"
        subtitle="Jaw muscle pain and clenching can have several contributing factors. A careful evaluation helps determine whether conservative care, an oral appliance or another treatment is most appropriate. At Jerush Dentofacial & Cosmetic Laser Centre, a consultation can help you understand your symptoms and discuss suitable treatment options, including the potential role and limitations of Botox where clinically appropriate."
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

