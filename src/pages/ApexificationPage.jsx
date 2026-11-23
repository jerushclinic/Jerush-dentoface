import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Star, ChevronDown, Calendar, Phone, CheckCircle2,
  Clock, Award, Heart, Shield, Activity, Smile, Sparkles, ArrowRight,
  Info, Check, HelpCircle, AlertCircle, MapPin, ChevronRight,
  Stethoscope, AlertTriangle, Lightbulb, HeartHandshake, Eye,
  Compass, Layers, CheckSquare, Sparkles as SparklesIcon, FileText,
  RotateCcw, Building2
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const STATS = [
  { value: 'Open Apex', label: 'Root-End Sealing Focus' },
  { value: 'Bioceramic', label: 'MTA Hard-Tissue Barrier' },
  { value: '4-Step', label: 'Careful Clinical Protocol' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'indications', label: 'When Recommended' },
  { id: 'procedure', label: 'Clinical Steps' },
  { id: 'benefits', label: 'Benefits & Considerations' },
  { id: 'aftercare', label: 'Healing & Aftercare' },
  { id: 'before-after', label: 'Before & After' },
  { id: 'faqs', label: 'FAQs' }
];

// Clinical Indications from PDF
const CLINICAL_INDICATIONS = [
  {
    number: '01',
    title: 'Dental Trauma',
    desc: 'A fall, accident or sports injury damages an immature permanent tooth before the root has fully closed, requiring intervention to protect the developing jawbone.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/dental-trauma.webp',
    alt: 'Dental trauma injuring an immature permanent tooth requiring apexification',
    tag: 'Dental Trauma',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    number: '02',
    title: 'Deep Tooth Decay',
    desc: 'Bacterial decay penetrates deep into the pulp chamber before the root has fully developed, compromising pulp vitality and halting normal dentine formation.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/tooth-decay.webp',
    alt: 'Deep tooth decay reaching the pulp in an immature permanent tooth',
    tag: 'Deep Decay',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    accentBorder: 'hover:border-rose-400/70'
  },
  {
    number: '03',
    title: 'Pulp Infection or Necrosis',
    desc: 'The dental pulp becomes infected or non-vital, preventing normal cellular root completion and making conventional root canal therapy difficult without an apical plug.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/pulp-infection.webp',
    alt: 'Pulp infection or necrosis in immature tooth with open root apex',
    tag: 'Pulp Necrosis',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    accentBorder: 'hover:border-amber-400/70'
  },
  {
    number: '04',
    title: 'An Open Root Apex',
    desc: 'The root end remains wide and funnel-shaped, making conventional root canal obturation unpredictable without creating an artificial biocompatible barrier.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/open-root-apex.webp',
    alt: 'Wide open root apex of an immature permanent tooth',
    tag: 'Open Root Apex',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  }
];

// 4-Step Clinical Protocol from PDF
const PROCEDURE_STEPS = [
  {
    step: '01',
    name: 'Examination and Diagnosis',
    lead: 'Comprehensive diagnostic evaluation, bone assessment, and 3D digital imaging.',
    details: 'The dentist examines the tooth, checks for signs of infection and reviews dental X-rays to assess the open root apex and surrounding tissues. Root wall thickness, canal diameter, and periapical bone health are carefully evaluated to tailor an individualised treatment plan.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/examination-diagnosis.webp',
    alt: 'Dentist conducting detailed examination and diagnosis for apexification treatment',
    keyPoints: [
      'Digital periapical radiographs and 3D diagnostic evaluation',
      'Assessment of open apex width and fragile root wall thickness',
      'Personalised case selection tailored to the tooth\'s developmental stage'
    ]
  },
  {
    step: '02',
    name: 'Cleaning and Disinfection',
    lead: 'Gentle antimicrobial canal cleansing adapted to fragile, thin root walls.',
    details: 'Under appropriate anaesthesia, the dentist accesses the root canal and carefully cleans and disinfects it. The approach is specially adapted to the thin walls and open end of the immature root, avoiding aggressive mechanical filing to protect fragile tooth structure.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/cleaning-and-disinfection.webp',
    alt: 'Careful cleaning and disinfection of immature root canal under local anaesthesia',
    keyPoints: [
      'Gentle micro-irrigation protecting delicate periapical tissues',
      'Minimally invasive protocol avoiding thinning of fragile dentinal walls',
      'Profound local anaesthesia ensuring completely comfortable treatment'
    ]
  },
  {
    step: '03',
    name: 'Creating the Root-End Barrier',
    lead: 'Precision placement of biocompatible mineral trioxide aggregate (MTA).',
    details: 'A suitable material is placed near the open apex to form a barrier that helps the dentist seal the root canal. Materials such as mineral trioxide aggregate (MTA) or other calcium-silicate-based bioceramics establish an immediate, dense, biocompatible apical plug.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/creating-the-root-end-barrier.webp',
    alt: 'Placement of biocompatible MTA root-end barrier in immature tooth',
    keyPoints: [
      'Placement of biocompatible Mineral Trioxide Aggregate (MTA) apical plug',
      'Immediate artificial barrier facilitating predictable canal sealing',
      'Biocompatible seal supporting healthy periapical tissue response'
    ]
  },
  {
    step: '04',
    name: 'Sealing and Restoring the Tooth',
    lead: 'Hermetic canal obturation and reinforced definitive tooth restoration.',
    details: 'Once appropriate conditions are achieved, the root canal is filled and the tooth is restored. Follow-up appointments help assess healing and the long-term condition of the tooth. Some modern apexification techniques use a directly placed apical barrier, which may reduce the number of visits compared with older protocols.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/sealing-and-restoring-the-tooth.webp',
    alt: 'Sealing and definitive restoration of the apexified tooth',
    keyPoints: [
      'Thermoplastic root canal filling above the solid apical barrier',
      'Bonded coronal restoration to protect and reinforce weakened tooth structure',
      'Structured clinical follow-up to monitor periodontal healing and stability'
    ]
  }
];

// Benefits from PDF
const BENEFITS = [
  {
    title: 'A More Predictable Root-End Seal',
    desc: 'The bioceramic apical barrier helps the dentist seal the canal securely, eliminating the risk of filling materials extending beyond the open root tip into surrounding bone.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/more-predictable-root-end-seal.webp',
    alt: 'Predictable root-end sealing achieved with apexification barrier',
    badge: 'Hermetic Seal',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    title: 'Management of Infection',
    desc: 'Careful chemo-mechanical cleaning and antimicrobial disinfection eliminate active bacterial colonies within the canal, resolving periapical inflammation and swelling.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/management-of-infection.webp',
    alt: 'Effective management and elimination of root canal infection',
    badge: 'Infection Control',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  },
  {
    title: 'A Chance to Retain the Tooth',
    desc: 'Treatment allows the natural immature permanent tooth to remain functional in the dental arch, maintaining natural jawbone volume, aesthetics, and arch alignment.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/retain-the-tooth.webp',
    alt: 'Retaining the natural permanent tooth through apexification',
    badge: 'Tooth Retention',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentBorder: 'hover:border-emerald-400/70'
  },
  {
    title: 'A Foundation for Restoration',
    desc: 'Once the canal is sealed with an apical barrier, the remaining coronal structure can be reinforced with bonded composites or full crowns tailored to the tooth\'s structure.',
    image: '/images/medical-services/dental-care/endodontic-care/apexification/foundation-for-restoration.webp',
    alt: 'Solid foundation for coronal restoration following apexification',
    badge: 'Restorative Base',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/70'
  }
];

// Related Treatments
const RELATED_TREATMENTS = [
  {
    title: 'Single-Visit Root Canal Treatment',
    desc: 'State-of-the-art rotary endodontic therapy to eliminate infection and preserve mature natural teeth in a single comfortable visit.',
    link: '/dental-care/endodontic-care/single-visit-root-canal-treatment',
    image: '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
    alt: 'Single-visit root canal treatment at Jerush Hospitals',
    badge: 'Endodontic Care',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    title: 'Surgical Extrusion',
    desc: 'Advanced atraumatic micro-surgical repositioning to preserve teeth fractured deeply near or below the gum margin.',
    link: '/dental-care/endodontic-care/surgical-extrusion',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/surgical-extrusion.webp',
    alt: 'Surgical tooth extrusion at Jerush Hospitals',
    badge: 'Tooth Preservation',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  },
  {
    title: 'Multiple-Visit Root Canal Treatment',
    desc: 'Specialised multi-stage endodontic protocol with therapeutic intracanal medicaments for severe or persistent infections.',
    link: '/dental-care/endodontic-care/multiple-visit-root-canal-treatment',
    image: '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
    alt: 'Multiple-visit root canal therapy at Jerush Hospitals',
    badge: 'Infection Therapy',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/70'
  },
  {
    title: 'Crowns & Bridges',
    desc: 'Custom CAD/CAM zirconia and ceramic restorations designed to protect and reinforce endodontically treated teeth.',
    link: '/dental-care/prosthodontic-care/crowns-bridges',
    image: '/images/medical-services/dental-care/crowns-bridges/dental-crown-indication.webp',
    alt: 'Custom ceramic crowns and bridges at Jerush Hospitals',
    badge: 'Prosthodontic Care',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
    accentBorder: 'hover:border-slate-400/70'
  }
];

// FAQs from PDF
const FAQS = [
  {
    q: 'What is the main purpose of apexification?',
    a: 'Its main purpose is to establish a barrier at the open root end of an immature permanent tooth so the root canal can be sealed appropriately.'
  },
  {
    q: 'Is apexification performed on baby teeth?',
    a: 'It is primarily used for immature permanent teeth with open apices and a non-vital pulp. Treatment for baby teeth is different and depends on the diagnosis.'
  },
  {
    q: 'Is apexification painful?',
    a: 'Local anaesthesia is generally used during treatment. Some discomfort may occur afterwards, but your dentist can advise you on appropriate pain relief.'
  },
  {
    q: 'How many visits are required?',
    a: 'The number of visits depends on the technique, infection status and healing. Some cases can be treated with a one-step apical barrier using biocompatible bioceramics (such as MTA), while others require additional appointments for medication and canal conditioning.'
  },
  {
    q: 'Does apexification help the root grow longer?',
    a: 'Not necessarily. Apexification creates or establishes a barrier at the root end; it does not reliably produce continued root lengthening or thickening. Regenerative endodontic treatment may be considered when continued development is a treatment goal.'
  },
  {
    q: 'Will the tooth need a crown?',
    a: 'Not every tooth needs a crown. The dentist will assess how much healthy tooth structure remains and recommend a restoration that provides suitable protection, such as a bonded composite build-up or a protective ceramic crown.'
  },
  {
    q: 'Can an apexified tooth last for many years?',
    a: 'A treated tooth may remain functional for many years, but longevity cannot be guaranteed. The original damage, root structure, restoration and follow-up care all influence the outcome.'
  }
];

export default function ApexificationPage() {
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
      <title>Apexification Treatment for Immature Permanent Teeth | Jerush</title>
      <meta
        name="description"
        content="Learn about apexification, a specialised endodontic treatment for immature permanent teeth with open root tips. Explore the procedure, benefits and aftercare at Jerush."
      />
      <meta
        name="keywords"
        content="Apexification, Apexification treatment, open apex treatment, immature permanent tooth root canal, apical barrier, endodontic care, Jerush Dental"
      />
      <link rel="canonical" href="https://jerushdentofacial.com/dental-care/endodontic-care/apexification" />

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
          { label: 'Apexification' }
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
                  Apexification:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Helping an Immature Tooth Develop a Protective Root-End Barrier
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  When a permanent tooth is damaged before its root has fully developed, the root tip may remain open. If the pulp inside the tooth becomes infected or dies, the root may not complete its normal development, making the tooth more challenging to treat and restore.
                </p>
                <div className="mt-4 p-4.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Apexification is an endodontic treatment used in selected cases to create a hard-tissue barrier or an artificial barrier near the open root end. This helps the dentist seal the root canal and plan the next treatment stage. The procedure is particularly relevant for immature permanent teeth with an open apex.
                  </p>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                    Treatment depends on the tooth's development, the condition of the surrounding tissues and the findings from clinical examination and dental X-rays.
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
                  <span className="font-semibold">Immature Tooth Preservation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brandBlue shrink-0" />
                  <span className="font-semibold">Bioceramic MTA Barrier Protocol</span>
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
                    src="/images/medical-services/dental-care/endodontic-care/apexification/apexification.webp"
                    alt="Apexification treatment showing an apical barrier in an immature permanent tooth"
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
          SECTION 1: WHAT IS APEXIFICATION? (#overview)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="overview" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Understanding The Procedure
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                What Is{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Apexification?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Apexification is a specialised root canal procedure for a permanent tooth whose root has not fully formed and whose pulp is no longer healthy.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                In a fully developed tooth, the root tip is usually narrow enough to help the dentist seal the root canal. In an immature tooth, the opening can be wide, making it difficult to achieve a predictable seal.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Apexification addresses this challenge by creating or placing a barrier at the root end. Materials such as mineral trioxide aggregate (MTA) or other calcium-silicate-based materials may be used, depending on the clinical situation.
              </p>
              <div className="p-4.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs sm:text-sm leading-relaxed flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Clinical Perspective:</strong> It is important to understand that apexification helps establish a barrier for sealing the root canal; it does not necessarily encourage the root to continue growing longer or become thicker.
                </p>
              </div>

              {/* Comparative Feature Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                    <span>Open Apex Challenge</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Wide, divergent root tips make standard gutta-percha compaction difficult without extrusion into periapical bone.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0" />
                    <span>MTA Apical Barrier</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Biocompatible calcium-silicate cement hardens reliably in moisture, forming a permanent hard-tissue seal.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/apexification/what-is-apexification.webp"
                    alt="What is apexification - specialised root canal procedure for immature permanent tooth"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2: WHEN IS APEXIFICATION NEEDED? (#indications)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="indications" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Assessment
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              When Might Apexification{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Be Recommended?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A dentist may recommend apexification when a permanent tooth has an open root tip and the pulp is irreversibly damaged or dead.
            </p>
          </div>

          {/* 4 Indications Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {CLINICAL_INDICATIONS.map((ind, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row gap-5 items-start group ${ind.accentBorder}`}
              >
                {/* Image */}
                <div className="w-full sm:w-44 md:w-48 aspect-square rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                  <img
                    src={ind.image}
                    alt={ind.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 text-left">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-headline font-bold text-slate-400">
                      Indication {ind.number}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${ind.badgeColor}`}>
                      {ind.tag}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {ind.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                    {ind.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Callout Notice from PDF */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-brandBlue/10 flex items-center justify-center text-brandBlue shrink-0">
              <Lightbulb className="w-5 h-5 text-brandBlue" />
            </div>
            <div className="text-left text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong>Individual Clinical Evaluation:</strong> Not every immature tooth needs apexification. In some cases, regenerative endodontic treatment may be considered to support continued root development. The dentist will assess which option is most appropriate based on vitality tests, radiographic root stage, and clinical findings.
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3: HOW IS APEXIFICATION PERFORMED? (#procedure)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="procedure" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Protocol
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              How Is the Procedure{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Performed?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The procedure is planned according to the tooth's condition and the type of root-end barrier required to seal the immature canal securely.
            </p>
          </div>

          {/* 4 Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {PROCEDURE_STEPS.map((step, i) => (
              <div
                key={i}
                className="bg-slate-50/70 rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Step Image */}
                  <div className="relative rounded-2xl overflow-hidden bg-slate-100 aspect-video mb-5 border border-slate-200/60">
                    <img
                      src={step.image}
                      alt={step.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-lg bg-slate-900/80 backdrop-blur-md text-white font-headline font-bold text-xs flex items-center justify-center">
                      {step.step}
                    </div>
                  </div>

                  {/* Step Title & Details */}
                  <div className="text-left">
                    <span className="text-xs font-headline font-bold text-brandBlue tracking-wider uppercase block mb-1">
                      Step {step.step}
                    </span>
                    <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {step.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 leading-snug">
                      {step.lead}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                      {step.details}
                    </p>
                  </div>
                </div>

                {/* Key Points Checklist */}
                <div className="mt-5 pt-4 border-t border-slate-200/70 space-y-2 text-left">
                  {step.keyPoints.map((pt, j) => (
                    <div key={j} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Technique Highlight Banner */}
          <div className="mt-12 p-6 rounded-3xl bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border border-brandSky/20 text-left flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 max-w-2xl">
              <h4 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                Single-Step vs Multi-Visit Apexification
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Some modern apexification techniques use a directly placed mineral trioxide aggregate (MTA) apical barrier, which may reduce the number of visits compared with older calcium-hydroxide protocols. The exact sequence depends on the clinical findings and materials used.
              </p>
            </div>
            <button
              onClick={handleBookClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brandBlue hover:bg-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer shadow-sm"
            >
              <span>Consult Endodontist</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 4: BENEFITS & IMPORTANT CONSIDERATIONS (#benefits)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="benefits" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Advantages &amp; Considerations
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              What Are the{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Potential Benefits?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Apexification can help manage an immature permanent tooth with a non-vital pulp when conventional root canal treatment is difficult because of the open apex.
            </p>
          </div>

          {/* 4 Benefits Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((ben, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left group ${ben.accentBorder}`}
              >
                <div>
                  <div className="rounded-xl overflow-hidden aspect-video bg-slate-100 mb-4 border border-slate-100">
                    <img
                      src={ben.image}
                      alt={ben.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${ben.badgeColor} inline-block mb-2`}>
                    {ben.badge}
                  </span>
                  <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {ben.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-2">
                    {ben.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Important Clinical Consideration Callout from PDF */}
          <div className="mt-10 p-6 rounded-3xl bg-amber-50/80 border border-amber-200/90 shadow-sm text-left max-w-4xl mx-auto">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-headline font-bold text-amber-900 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Important Considerations: Thin Root Walls</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-950/85 leading-relaxed">
              Immature teeth can have thin, fragile root walls. Apexification does not necessarily strengthen these walls or complete natural root development. The dentist may discuss alternative treatments and appropriate restorative protection based on the tooth's condition.
            </p>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 5: AFTERCARE AND FOLLOW-UP (#aftercare)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="aftercare" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Image */}
            <div className="lg:col-span-5 order-2 lg:order-1 relative">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/apexification/after-care.webp"
                    alt="Aftercare and follow-up guidance following apexification treatment"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Detailed Guidelines from PDF */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-5 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Post-Treatment Management
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                Aftercare and{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Follow-Up Care
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Following apexification, protecting the treated tooth and attending review appointments are essential to safeguard the root-end barrier and monitor periodontal healing.
              </p>

              {/* Guidelines List */}
              <div className="space-y-3 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brandSky/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-brandBlue" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Oral Hygiene &amp; Medication:</strong> Follow your dentist's instructions for meticulous oral hygiene and prescribed medication.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brandSky/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-brandBlue" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Dietary Precautions:</strong> Avoid biting hard foods with a weakened or temporarily restored tooth to prevent vertical fractures.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brandSky/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-brandBlue" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Monitoring &amp; Check-Ups:</strong> Attend scheduled review appointments so the dentist can monitor bone healing and the status of the restoration.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brandSky/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-brandBlue" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Symptom Reporting:</strong> Report increasing pain, swelling, a bad taste or other unexpected symptoms promptly to our clinical helpline.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brandSky/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-brandBlue" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong>Definitive Protection:</strong> Ask whether the tooth needs additional protection, such as a suitable definitive bonded restoration or crown.
                  </div>
                </div>
              </div>

              {/* Long term outlook */}
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed pt-2">
                The long-term outlook depends on the original damage, the root's structure, infection control and the quality of the final restoration.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 6: BEFORE AND AFTER: TREATING AN OPEN ROOT APEX (#before-after)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="before-after" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Visual Understanding
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Before and After:{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treating an Open Root Apex
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Understanding how apexification creates a stable hard-tissue barrier to seal an immature tooth with an open apex.
            </p>
          </div>

          {/* Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Before */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm text-left space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-headline font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                  Before Treatment
                </span>
                <span className="text-xs text-slate-400">Clinical Stage 01</span>
              </div>
              <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100 border border-slate-100">
                <img
                  src="/images/medical-services/dental-care/endodontic-care/apexification/before-treatment.webp"
                  alt="Immature permanent tooth with open root end and damaged or non-vital pulp before treatment"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <h3 className="font-headline font-bold text-base text-slate-900">
                Immature Tooth with Open Apex
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                An immature permanent tooth with an open root end and damaged or non-vital pulp, making conventional obturation difficult.
              </p>
            </div>

            {/* After */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm text-left space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-headline font-bold text-brandBlue bg-blue-50 px-3 py-1 rounded-full border border-brandBlue/20">
                  After Treatment
                </span>
                <span className="text-xs text-slate-400">Clinical Outcome</span>
              </div>
              <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100 border border-slate-100">
                <img
                  src="/images/medical-services/dental-care/endodontic-care/apexification/after-treatment.webp"
                  alt="Biocompatible apical barrier established to seal the root canal"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <h3 className="font-headline font-bold text-base text-slate-900">
                Protective Root-End Barrier
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                A root-end barrier is established with biocompatible bioceramics to help seal the canal predictably, preserving the natural tooth.
              </p>
            </div>
          </div>

          {/* Clinical Disclaimer from PDF */}
          <p className="text-[11px] text-slate-400 text-center max-w-2xl mx-auto mt-6">
            These are illustrative images, not actual patient results. For the Jerush website, genuine, consented clinical photographs or X-rays are used when available and do not imply that every treated tooth will have the same outcome.
          </p>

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
              Related Tooth-Preserving{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Treatments
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Explore coordinated endodontic, restorative, and pediatric dental procedures delivered across our 4 regional hospital centres.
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
              Everything you need to know about apexification for immature permanent teeth, candidate selection, barrier materials, and longevity.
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
            treatmentName="Apexification"
            features={[
              {
                icon: ShieldCheck,
                title: 'Open Apex Evaluation',
                desc: 'Specialist endodontic assessment to determine the tooth developmental stage and canal configuration.'
              },
              {
                icon: Stethoscope,
                title: 'Bioceramic Precision',
                desc: 'Biocompatible Mineral Trioxide Aggregate (MTA) placement providing a predictable apical seal.'
              },
              {
                icon: Layers,
                title: 'Reinforced Restoration',
                desc: 'Coordinated restorative protocols designed to support and protect thin, fragile immature root walls.'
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
          SECTION 10: UNIFIED SIGNATURE CTA BANNER (With Dr. Jasmin Shamili)
          ══════════════════════════════════════════════════════════════════ */}
      <TreatmentCtaBanner
        badgeText="YOUNG PERMANENT TOOTH CARE"
        titlePrefix="Protecting Young Permanent Teeth"
        highlightWord="at Jerush"
        titleSuffix=""
        subtitle="An injured or infected permanent tooth with an incompletely developed root needs careful evaluation. Early diagnosis can help identify suitable treatment options and support the best possible long-term outcome. At Jerush Dentofacial & Cosmetic Laser Centre, an endodontic assessment can help determine whether apexification or another approach is appropriate for the tooth."
        primaryBtnText="Book Endodontic Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call Hospital Helpline"
        secondaryBtnPhone="+919489160000"
        doctorName="DR. V. JASMIN SHAMILI"
        doctorRole="Consultant Endodontist & Conservative Dentist (BDS, MDS)"
        doctorImage="/images/doctors/dr-jasmin-endodontist.webp"
        doctorAlt="DR. V. JASMIN SHAMILI - Endodontic Specialist at Jerush Dentofacial"
      />

    </div>
  );
}
