import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Star, ChevronDown, Calendar, Phone, CheckCircle2,
  Clock, Award, Heart, Shield, Activity, Smile, Sparkles, ArrowRight,
  Info, Check, HelpCircle, AlertCircle, MapPin, ChevronRight,
  Stethoscope, AlertTriangle, Lightbulb, HeartHandshake, Eye,
  Compass, Layers, CheckSquare, Sparkles as SparklesIcon, FileText,
  RotateCcw, Building2, Pill, ShieldAlert
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const STATS = [
  { value: 'Multi-Stage', label: 'Disinfection Protocol' },
  { value: 'Intracanal', label: 'Active Medication' },
  { value: 'Complex Canal', label: 'Anatomy Precision' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'why-multiple-visits', label: 'Why Multiple Visits?' },
  { id: 'stages', label: 'Each Visit Stages' },
  { id: 'medication', label: 'Intracanal Medication' },
  { id: 'aftercare', label: 'Care Between Visits' },
  { id: 'protection', label: 'Tooth Protection' },
  { id: 'faqs', label: 'FAQs' }
];

// Why Multiple Visits - 5 Reasons from PDF
const MULTIPLE_VISIT_REASONS = [
  {
    number: '01',
    title: 'Significant Infection is Present',
    desc: 'When infection is extensive or extends into surrounding periapical tissues, additional chemo-mechanical cleaning, antibacterial irrigation, and disinfection intervals are essential.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/significant-infection.webp',
    alt: 'Significant root canal infection requiring multi-stage disinfection',
    tag: 'Extensive Infection',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    accentBorder: 'hover:border-rose-400/70'
  },
  {
    number: '02',
    title: 'Persistent Inflammation or Symptoms',
    desc: 'Active tenderness, swelling, or lingering inflammation requires inter-appointment antibacterial therapy so the dentist can reassess the tooth before completing final sealing.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/inflammation-or-symptoms.webp',
    alt: 'Persistent dental inflammation requiring monitored staging',
    tag: 'Symptom Relief',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    accentBorder: 'hover:border-amber-400/70'
  },
  {
    number: '03',
    title: 'Complex Root Canal Anatomy',
    desc: 'Severely curved, calcified, narrow, or accessory canals require meticulous microscopic exploration and specialised instrumentation that cannot be rushed in one appointment.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/complex-root-canal.webp',
    alt: 'Complex curved and narrow root canal anatomy',
    tag: 'Complex Anatomy',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    number: '04',
    title: 'Drainage or Infection Control Needed',
    desc: 'Teeth with periapical exudate or active drainage require therapeutic medicament intervals between appointments to ensure dry, sterile canals prior to permanent obturation.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/infection-control.webp',
    alt: 'Infection control and drainage management in root canals',
    tag: 'Exudate Control',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  },
  {
    number: '05',
    title: 'Further Biological Evaluation Necessary',
    desc: 'Evaluating how the periapical bone and surrounding periodontal tissues respond over time ensures the tooth has stabilized before permanent obturation and crown placement.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/evaluation.webp',
    alt: 'Clinical evaluation and diagnostic response monitoring',
    tag: 'Tissue Response',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/70'
  }
];

// What Happens During Each Visit - 3 Stages from PDF
const VISIT_STAGES = [
  {
    step: '01',
    name: 'First Visit – Cleaning and Initial Disinfection',
    lead: 'Pulp removal, thorough canal shaping, antimicrobial medication, and temporary seal.',
    details: 'The affected tooth is examined and local anaesthesia is given to make the procedure completely comfortable. An opening is made to access the pulp chamber, and infected or damaged pulp tissue is removed. The root canals are cleaned, shaped and disinfected. When indicated, therapeutic medication is placed inside the canals, and a temporary filling is placed to seal the access cavity.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/first-visit.webp',
    alt: 'First visit cleaning and initial disinfection of the root canal system',
    keyPoints: [
      'Profound local anaesthesia for complete patient comfort',
      'Removal of infected pulp tissue and precision canal shaping',
      'Placement of therapeutic intracanal medicament and secure temporary seal'
    ]
  },
  {
    step: '02',
    name: 'Second Visit – Reassessment and Further Cleaning',
    lead: 'Symptom evaluation, canal re-cleansing, and medication renewal or preparation.',
    details: 'The dentist checks the tooth for symptoms and evaluates the progress of treatment. If further disinfection is needed, the canals are cleaned again and medication may be replaced. A temporary restoration is placed until the next appointment, or if canals are completely symptom-free and dry, final obturation is planned.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/second-visit.webp',
    alt: 'Second visit reassessment and further disinfection of the tooth',
    keyPoints: [
      'Detailed clinical check for complete absence of symptoms and swelling',
      'Canal re-irrigation and replacement of active antimicrobial medication if needed',
      'Confirmation of dry, sterile canal conditions prior to final sealing'
    ]
  },
  {
    step: '03',
    name: 'Final Visit – Root Canal Filling and Restoration',
    lead: 'Biocompatible hermetic filling, permanent coronal seal, and crown planning.',
    details: 'Once the canals are considered ready for completion, they are filled with a suitable biocompatible root canal filling material (gutta-percha with bioceramic sealer) and hermetically sealed. Depending on the remaining tooth structure, a permanent composite core build-up or a protective dental crown is recommended to restore complete chewing function.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/final-visit.webp',
    alt: 'Final visit permanent root canal filling and definitive restoration',
    keyPoints: [
      '3D hermetic obturation preventing bacterial reinfection',
      'Placement of bonded core build-up or post reinforcement',
      'Custom crown recommendation to protect against future fracture'
    ]
  }
];

// Caring for Your Tooth Between Visits - 5 Rules from PDF
const CARE_RULES = [
  {
    title: 'Avoid Hard or Sticky Foods',
    desc: 'Avoid biting hard or sticky foods with the temporarily restored tooth. Temporary fillings are softer than permanent restorations, and weakened tooth walls need protection.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/hard-foods.webp',
    alt: 'Avoid biting hard or sticky foods on temporary tooth filling',
    icon: ShieldAlert
  },
  {
    title: 'Maintain Regular, Gentle Brushing',
    desc: 'Maintain regular brushing and gentle cleaning around the treated area. Good oral hygiene keeps the gums healthy and prevents plaque accumulation around the temporary seal.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/brushing.webp',
    alt: 'Maintain regular brushing and gentle cleaning around the treated area',
    icon: CheckCircle2
  },
  {
    title: 'Do Not Remove or Adjust the Filling',
    desc: 'Do not attempt to remove or adjust the temporary filling yourself. The seal is vital to prevent saliva, food debris, and oral bacteria from reinfecting the cleaned canals.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/do-not-remove-filling.webp',
    alt: 'Do not attempt to remove or adjust the temporary filling yourself',
    icon: AlertTriangle
  },
  {
    title: 'Attend All Scheduled Appointments',
    desc: 'Attend all scheduled appointments to avoid unnecessary delays. Postponing appointments allows temporary fillings to wear down, risking coronal leakage and reinfection.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/appointment-schedule.webp',
    alt: 'Attend all scheduled endodontic appointments on time',
    icon: Calendar
  },
  {
    title: 'Contact Your Dentist If Symptoms Arise',
    desc: 'Contact your dentist if you experience increasing pain, facial swelling, a bad taste, or if the temporary filling comes loose. Our clinical helplines are available 24/7.',
    image: '/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/contact-dentist.webp',
    alt: 'Contact your dentist promptly if unexpected symptoms occur',
    icon: Phone
  }
];

// Related Endodontic & Restorative Treatments from PDF
const RELATED_TREATMENTS = [
  {
    title: 'Single-Visit Root Canal Treatment',
    desc: 'Root canal cleaning, shaping and filling completed in one appointment when clinical conditions are suitable.',
    link: '/dental-care/endodontic-care/single-visit-root-canal-treatment',
    image: '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
    alt: 'Single-visit root canal treatment at Jerush Hospitals',
    badge: 'Single Appointment',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    title: 'Dental Crowns & Bridges',
    desc: 'A protective restoration custom-crafted in CAD/CAM zirconia or ceramic used to cover and strengthen a weakened tooth.',
    link: '/dental-care/prosthodontic-care/crowns-bridges',
    image: '/images/medical-services/dental-care/crowns-bridges/dental-crown-indication.webp',
    alt: 'Custom dental crowns to protect root canal treated teeth',
    badge: 'Tooth Protection',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  },
  {
    title: 'Post & Core Restoration',
    desc: 'A restorative option for selected teeth with substantial loss of natural structure to anchor a definitive crown.',
    link: '/dental-care/prosthodontic-care/fibre-post-core',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/final-restoration.webp',
    alt: 'Post and core restoration build up at Jerush Hospitals',
    badge: 'Structural Build-Up',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/70'
  },
  {
    title: 'Surgical Extrusion',
    desc: 'A specialised procedure to reposition fractured or subgingivally broken roots into a restorable margin without extraction.',
    link: '/dental-care/endodontic-care/surgical-extrusion',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/surgical-extrusion.webp',
    alt: 'Surgical tooth extrusion at Jerush Hospitals',
    badge: 'Tooth Preservation',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
    accentBorder: 'hover:border-slate-400/70'
  }
];

// FAQs from PDF
const FAQS = [
  {
    q: 'Why does my root canal treatment require more than one visit?',
    a: 'Some teeth have extensive infection, persistent symptoms or complex root canal anatomy. Additional appointments allow the dentist to continue disinfection and assess the tooth before completing treatment.'
  },
  {
    q: 'What is placed inside the tooth between visits?',
    a: 'In selected cases, an intracanal medication (such as calcium hydroxide or antibacterial paste) is placed inside the cleaned root canals to help control microbial activity. The tooth is then sealed with a temporary filling.'
  },
  {
    q: 'Will I experience pain between appointments?',
    a: 'Some tenderness may occur after treatment, but it usually improves within 24 to 48 hours. Follow your dentist\'s instructions and seek advice if pain becomes severe, persists or is accompanied by swelling.'
  },
  {
    q: 'What happens if my temporary filling falls out?',
    a: 'Contact your dentist as soon as possible. The temporary filling helps protect the tooth between visits, so it should not be left unsealed to prevent bacterial saliva contamination.'
  },
  {
    q: 'Can I eat normally between root canal appointments?',
    a: 'You can generally eat soft foods, but avoid hard or sticky foods on the treated tooth until the permanent restoration is completed to protect the temporary seal and fragile tooth structure.'
  },
  {
    q: 'Does every root canal-treated tooth need a crown?',
    a: 'Not necessarily. The need for a crown depends on how much natural tooth structure remains, the tooth\'s location and its expected chewing load. Your dentist will recommend the appropriate restoration.'
  },
  {
    q: 'What happens if I delay the next appointment?',
    a: 'Delaying treatment may leave the tooth vulnerable to leakage, contamination or further problems. Follow the appointment schedule recommended by your dentist to ensure optimal long-term success.'
  }
];

export default function MultipleVisitRootCanalPage() {
  const navigate = useNavigate();
  const activeSection = useTreatmentScrollSpy(TABS.map((t) => t.id));
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleBookClick = () => {
    const appointmentEl = document.getElementById('treatment-appointment-section');
    if (appointmentEl) {
      appointmentEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/contact');
    }
  };

  return (
    <div className="min-h-screen bg-white font-body selection:bg-brandSky/20 selection:text-brandBlue">

      {/* ─── SEO Metadata & Schema ─── */}
      <title>Multiple-Visit Root Canal Treatment | Jerush</title>
      <meta
        name="description"
        content="Learn about multiple-visit root canal treatment, including canal disinfection, medication between appointments, temporary fillings and final tooth restoration at Jerush."
      />
      <meta
        name="keywords"
        content="Multiple-visit root canal treatment, Multiple appointment root canal, staged root canal treatment, infected tooth treatment, root canal medication, endodontic treatment, Chennai, Trichy, Kanyakumari, Nagercoil, Tamil Nadu"
      />
      <link rel="canonical" href="https://jerushdentofacial.com/dental-care/endodontic-care/multiple-visit-root-canal-treatment" />

      {/* Structured Schema: FAQPage */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': FAQS.map((faq) => ({
            '@type': 'Question',
            'name': faq.q,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': faq.a
            }
          }))
        })}
      </script>

      {/* ─── Hero Breadcrumbs Header ─── */}
      <PageBreadcrumbHero
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Medical Services', href: '/medical-services' },
          { label: 'Dental Care', href: '/dental-care' },
          { label: 'Endodontic Care', href: '/dental-care/endodontic-care' },
          { label: 'Multiple-Visit Root Canal Treatment' }
        ]}
      />

      {/* ══════════════════════════════════════════════════════════════════
          HERO SECTION (Aspect-Square Ratio & 1.40 Line-Height Convention)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/60 via-white to-white py-12 sm:py-16 lg:py-20 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Content Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-left"
            >
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2.5">
                  Jerush Dentofacial &amp; Cosmetic Laser Centre
                </span>
                <h1
                  style={{ lineHeight: 1.4 }}
                  className="text-3xl sm:text-4xl lg:text-[40px] xl:text-[44px] font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Multiple-Visit Root Canal Treatment:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Saving a Tooth Through Carefully Planned Treatment
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  A tooth with deep decay, infection or inflammation inside its pulp may require root canal treatment to preserve its natural structure. While some root canal procedures can be completed in a single appointment, others require multiple visits depending on the condition of the tooth and the complexity of treatment.
                </p>
                <div className="mt-4 p-4.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Multiple-visit root canal treatment involves cleaning and disinfecting the root canals over separate appointments. In selected cases, medication is placed inside the canals between visits to help control infection before the treatment is completed.
                  </p>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                    This approach may be recommended when there is significant infection, persistent symptoms, complex root canal anatomy or a need for additional disinfection. The treatment plan is decided after examining the tooth and assessing its condition across our centres in Chennai, Trichy, Thuckalay - Kanyakumari, and Dubai.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 hover:scale-[1.02] active:scale-[0.98] transition-all group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Endodontic Consultation</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </button>

                <a
                  href="tel:+919489160000"
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-full border border-slate-300 hover:border-brandSky bg-white hover:bg-slate-50 text-slate-800 font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-all group"
                >
                  <Phone className="w-4 h-4 text-brandBlue group-hover:scale-110 transition-transform" />
                  <span>Call Hospital Helpline</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-semibold">Staged Disinfection Protocol</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brandBlue shrink-0" />
                  <span className="font-semibold">Intracanal Medicament Therapy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-semibold">4 Regional Hospital Centres</span>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Image Card: Clean Frame & Aspect-Square Ratio per Rule */}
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
                    src="/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/multiple-visit-root-canal.webp"
                    alt="Multiple-visit root canal treatment for complex and infected natural teeth"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─── Stats Bar (Signature Jerush Navy Gradient per Rule) ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10">
          {STATS.map((stat, i) => (
            <div key={i} className="p-1 sm:p-2">
              <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </div>
              <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Sticky Section Navigation ─── */}
      <TreatmentSectionNav tabs={TABS} activeTab={activeSection} />

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 1: OVERVIEW & COMPARISON (#overview)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="overview" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Carefully Staged Endodontics
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                Understanding{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Multiple-Visit Root Canal Therapy
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Root canal treatment is designed to eliminate bacteria from infected root canals, prevent reinfection of the tooth, and preserve natural biological tooth structure. While modern technology allows many straightforward teeth to be treated in a single visit, more complex or extensively infected teeth benefit significantly from a staged approach.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                In a multiple-visit procedure, our specialist clinicians clean and disinfect the canal spaces meticulously, place antibacterial medicaments, and apply a temporary seal. This allows time for the infection to subside, inflammation to settle, and tissues to respond before the final hermetic root canal filling and permanent crown restoration are placed.
              </p>

              {/* Comparative Feature Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                    <span>Targeted Disinfection</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Active intracanal medicaments work continuously over days to eradicate deep microbial biofilms.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0" />
                    <span>Biological Healing Check</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Allows clinical confirmation of symptom resolution, tissue calming, and dry canals before permanent obturation.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Comparison Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/evaluation.webp"
                    alt="Clinical evaluation and diagnosis for multiple-visit root canal treatment"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2: WHY DOES ROOT CANAL TREATMENT SOMETIMES NEED MULTIPLE VISITS? (#why-multiple-visits)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="why-multiple-visits" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Indications
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Why Does Root Canal Treatment{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Sometimes Need Multiple Visits?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The number of appointments depends on the condition of the tooth, the extent of infection and the complexity of its root canal system. A single appointment may be sufficient for some teeth, while others benefit from a staged approach.
            </p>
          </div>

          {/* 5 Reasons Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {MULTIPLE_VISIT_REASONS.map((reason, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group ${reason.accentBorder} ${i === 3 || i === 4 ? 'md:col-span-1 lg:col-span-1' : ''}`}
              >
                <div>
                  {/* Image */}
                  <div className="w-full aspect-video rounded-xl overflow-hidden bg-slate-100 mb-4 border border-slate-100">
                    <img
                      src={reason.image}
                      alt={reason.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-headline font-bold text-slate-400">
                      Reason {reason.number}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${reason.badgeColor}`}>
                      {reason.tag}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {reason.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                    {reason.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Callout from PDF */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 max-w-4xl mx-auto">
            <div className="w-10 h-10 rounded-xl bg-brandBlue/10 flex items-center justify-center text-brandBlue shrink-0">
              <Lightbulb className="w-5 h-5 text-brandBlue" />
            </div>
            <div className="text-left text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong>Clinical Goal:</strong> The aim is to reduce infection within the root canal system, ensure complete microbiological eradication, and create suitable conditions for completing the treatment reliably.
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3: WHAT HAPPENS DURING EACH VISIT? (#stages)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="stages" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Stages
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              What Happens During{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Each Visit?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Multiple-visit root canal treatment is carried out in stages. The exact sequence may vary depending on the tooth and the clinical findings.
            </p>
          </div>

          {/* 3 Stages Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {VISIT_STAGES.map((stage, i) => (
              <div
                key={i}
                className="bg-slate-50/70 rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Stage Image */}
                  <div className="relative rounded-2xl overflow-hidden bg-slate-100 aspect-video mb-5 border border-slate-200/60">
                    <img
                      src={stage.image}
                      alt={stage.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-lg bg-slate-900/80 backdrop-blur-md text-white font-headline font-bold text-xs flex items-center justify-center">
                      {stage.step}
                    </div>
                  </div>

                  {/* Stage Title & Details */}
                  <div className="text-left">
                    <span className="text-xs font-headline font-bold text-brandBlue tracking-wider uppercase block mb-1">
                      Stage {stage.step}
                    </span>
                    <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {stage.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 leading-snug">
                      {stage.lead}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                      {stage.details}
                    </p>
                  </div>
                </div>

                {/* Key Points Checklist */}
                <div className="mt-5 pt-4 border-t border-slate-200/70 space-y-2 text-left">
                  {stage.keyPoints.map((pt, j) => (
                    <div key={j} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 4: THE ROLE OF MEDICATION BETWEEN APPOINTMENTS (#medication)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="medication" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/role-of-medication.webp"
                    alt="The role of intracanal medication between root canal appointments"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Detailed Guidelines from PDF */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Active Antimicrobial Therapy
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                The Role of Medication{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Between Appointments
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                In some multiple-visit procedures, medication is placed inside the cleaned root canals before the temporary filling is applied. This is intended to help reduce the remaining microbial activity within the canal system between appointments.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                The temporary filling protects the access opening and helps prevent food debris and bacteria from entering the tooth. It is important to avoid chewing hard foods on the treated tooth and to return for the scheduled appointment.
              </p>

              {/* Alert Warning Box from PDF */}
              <div className="p-4.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-950 text-xs sm:text-sm leading-relaxed flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Important Notice on Temporary Fillings:</strong> A temporary filling is not a permanent restoration. If it becomes loose, breaks or falls out, contact your dentist for advice immediately to prevent saliva leakage into the root canals.
                </div>
              </div>

              {/* Medication Benefits */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Sustained antibacterial action against persistent intracanal microorganisms</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Neutralisation of acidic inflammatory by-products in surrounding bone</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Allows complete calming of periodontal ligament tissues prior to final obturation</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 5: CARING FOR YOUR TOOTH BETWEEN VISITS (#aftercare)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="aftercare" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Patient Guidelines
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Caring for Your Tooth{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Between Visits
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Some tenderness or mild discomfort may occur after an appointment, particularly when the tooth was infected before treatment. Follow your dentist's instructions regarding medication and daily care.
            </p>
          </div>

          {/* 5 Care Rules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CARE_RULES.map((rule, i) => {
              const IconComponent = rule.icon;
              return (
                <div
                  key={i}
                  className={`bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left group ${i === 3 || i === 4 ? 'lg:col-span-1' : ''}`}
                >
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video bg-slate-100 mb-4 border border-slate-100">
                      <img
                        src={rule.image}
                        alt={rule.alt}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-lg bg-brandBlue/10 flex items-center justify-center text-brandBlue shrink-0">
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                        {rule.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                      {rule.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 6: PROTECTING THE TOOTH AFTER TREATMENT (#protection)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="protection" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Guidelines from PDF */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Definitive Restoration
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                Protecting the Tooth{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  After Root Canal Treatment
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Completing the root canal procedure is an important step, but the tooth may still need additional restoration. A tooth that has lost a significant amount of its natural structure may be more vulnerable to fracture during normal chewing.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Depending on the remaining tooth structure and the tooth's position, the dentist may recommend a permanent filling, an onlay or a dental crown. A crown can cover and protect the weakened tooth when clinically indicated.
              </p>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Routine dental check-ups also help monitor the restoration and the surrounding tissues across our clinical centres in Tamil Nadu &amp; Dubai.
              </p>

              {/* Protective Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                    <span>CAD/CAM Ceramic Crowns</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Full-coverage monolithic zirconia or ceramic crowns distribute bite forces evenly, preventing tooth fracture.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0" />
                    <span>Post &amp; Core Build-Up</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Fiber post reinforcement provides retention for definitive crown placement in severely broken down teeth.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/multiple-visit-root-canal-treatment/after-treatment.webp"
                    alt="Definitive dental crown protecting the tooth after root canal treatment"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 7: RELATED TREATMENTS
          ══════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Comprehensive Dental Solutions
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Related Endodontic &amp; Restorative{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treatments
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Depending on the condition of the affected tooth, your dentist may also discuss related endodontic and restorative options.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_TREATMENTS.map((tr, i) => (
              <Link
                key={i}
                to={tr.link}
                className={`bg-slate-50/70 hover:bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group ${tr.accentBorder}`}
              >
                <div>
                  <div className="rounded-xl overflow-hidden aspect-square bg-slate-100 mb-4 border border-slate-100">
                    <img
                      src={tr.image}
                      alt={tr.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${tr.badgeColor} inline-block mb-2`}>
                    {tr.badge}
                  </span>
                  <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {tr.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-2">
                    {tr.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-headline font-bold text-brandBlue">
                  <span>Learn More</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 8: FREQUENTLY ASKED QUESTIONS (#faqs)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="faqs" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clear Answers
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear clinical answers regarding visit intervals, pain management, temporary fillings, and crown protection.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    className="w-full py-4 px-5 sm:px-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="font-headline font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2.5">
                      <HelpCircle className="w-4 h-4 text-brandSky shrink-0" />
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-brandBlue' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 9: APPOINTMENT BOOKING FORM
          ══════════════════════════════════════════════════════════════════ */}
      <section id="treatment-appointment-section" className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TreatmentAppointmentForm
            treatmentName="Multiple-Visit Root Canal Treatment"
            features={[
              {
                icon: ShieldCheck,
                title: 'Staged Infection Control',
                desc: 'Specialist endodontic assessment to eradicate deep bacterial colonies across scheduled visits.'
              },
              {
                icon: Pill,
                title: 'Intracanal Medication',
                desc: 'Therapeutic medicament intervals ensuring complete canal disinfection and symptom relief.'
              },
              {
                icon: Layers,
                title: 'Definitive Crown Protection',
                desc: 'Coordinated prosthodontic restoration reinforcing weakened natural tooth structures.'
              },
              {
                icon: MapPin,
                title: '4 Regional Centres',
                desc: 'Accessible consultations across Thuckalay - Kanyakumari, Chennai, Trichy, and Dubai.'
              }
            ]}
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 10: UNIFIED SIGNATURE CTA BANNER (With Dr. Sherine Ponraj per PDF)
          ══════════════════════════════════════════════════════════════════ */}
      <TreatmentCtaBanner
        badgeText="ENDODONTIC & RESTORATIVE CARE"
        titlePrefix="Tooth Pain or"
        highlightWord="Deep Decay?"
        titleSuffix=""
        subtitle="Persistent toothache or deep decay may require more than a routine filling. At Jerush Dentofacial & Cosmetic Laser Centre, an endodontic evaluation can help identify whether multiple-visit root canal treatment is appropriate to manage infection and preserve your natural tooth."
        primaryBtnText="Book a Dental Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call Hospital Helpline"
        secondaryBtnPhone="+919489160000"
        doctorName="DR. SHERINE PONRAJ"
        doctorRole="Prosthodontic Specialist in Crowns & Bridges (BDS)"
        doctorImage="/images/doctors/dr-sherine-ponraj-prosthodontist.webp"
        doctorAlt="Dr. Sherine Ponraj - Prosthodontic and Restorative Dental Specialist at Jerush Hospitals"
      />

    </div>
  );
}
