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
  { value: 'Natural Tooth', label: 'Preservation Focus' },
  { value: 'Subgingival', label: 'Deep Fracture Access' },
  { value: '4-Step', label: 'Careful Clinical Protocol' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'indications', label: 'When Recommended' },
  { id: 'procedure', label: 'Clinical Steps' },
  { id: 'benefits', label: 'Benefits & Considerations' },
  { id: 'healing', label: 'Healing & Aftercare' },
  { id: 'before-after', label: 'Before & After' },
  { id: 'faqs', label: 'FAQs' }
];

// Clinical Indications from PDF
const CLINICAL_INDICATIONS = [
  {
    number: '01',
    title: 'Deep Tooth Fractures',
    desc: 'When a fracture extends significantly below the gum line, conventional bonding or crown placement is impossible without exposing sound margins.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/tooth-fractures.webp',
    alt: 'Deep tooth fracture extending beneath the gum margin requiring surgical extrusion',
    tag: 'Deep Fracture',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    number: '02',
    title: 'Subgingival Tooth Decay',
    desc: 'When severe dental decay reaches deep areas beneath the margin that are difficult to isolate, cleanse, and restore predictably.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/subgingival-tooth-decay.webp',
    alt: 'Severe subgingival tooth decay beneath the gumline ready for repositioning',
    tag: 'Margin Isolation',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    accentBorder: 'hover:border-rose-400/70'
  },
  {
    number: '03',
    title: 'Crown–Root Fractures',
    desc: 'When traumatic injury or structural breakdown extends obliquely from the clinical crown downward into the coronal root segment.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/crown-root-fractures.webp',
    alt: 'Crown-root fracture requiring atraumatic surgical extrusion',
    tag: 'Trauma & Fractures',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/70'
  },
  {
    number: '04',
    title: 'Selected Previously Treated Teeth',
    desc: 'When a tooth with prior endodontic treatment retains adequate healthy root structure that can be preserved through carefully planned repositioning.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/previously-treated-teeth.webp',
    alt: 'Previously treated tooth with preserved root structure for restorative build-up',
    tag: 'Tooth Preservation',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  }
];

// 4 Step Procedure from PDF
const PROCEDURE_STEPS = [
  {
    step: '01',
    name: 'Examination & Treatment Planning',
    lead: 'Comprehensive diagnostic evaluation, bone assessment, and 3D digital imaging.',
    details: 'The dental specialist thoroughly evaluates the fracture or damaged area, inspects root curvature, assesses surrounding periodontal tissues, and reviews digital dental X-rays to verify that the tooth has sufficient root length and bone support for a stable outcome.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/examination-planning.webp',
    alt: 'Dentist conducting detailed examination and treatment planning for surgical extrusion',
    keyPoints: [
      'Digital periapical radiographs and 3D diagnostic evaluation',
      'Assessment of biological width, root length, and bone height',
      'Personalised case selection tailored to tooth restorability'
    ]
  },
  {
    step: '02',
    name: 'Careful Repositioning',
    lead: 'Atraumatic micro-surgical elevation under comfortable local anaesthesia.',
    details: 'Under local anaesthesia, the tooth is carefully mobilised with specialised micro-instruments and repositioned slightly towards the crown. This controlled coronal movement exposes healthy, sound tooth structure above the gum line while protecting delicate periodontal ligament fibres.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/careful-repositioning.webp',
    alt: 'Atraumatic micro-mobilisation and repositioning of the natural tooth',
    keyPoints: [
      'Gentle micro-surgical mobilisation under profound local anaesthesia',
      'Elevation of sound margins 2-3 mm above the gingival crest',
      'Maximum preservation of periodontal ligament and alveolar bone'
    ]
  },
  {
    step: '03',
    name: 'Stabilisation & Healing',
    lead: 'Temporary flexible splinting to support periodontal reattachment.',
    details: 'Depending on the case, the repositioned tooth is gently secured with a temporary flexible splint to adjacent teeth. This provides stability during the initial healing phase while the periodontal ligament reorganizes. The dentist monitors healing and checks for signs of complications.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/stabilisation-and-healing.webp',
    alt: 'Temporary flexible splinting and monitoring of the repositioned tooth',
    keyPoints: [
      'Flexible semi-rigid splinting to allow physiological micro-mobility',
      'Careful periodontal monitoring and regular review visits',
      'Healing duration tailored to individual biological response'
    ]
  },
  {
    step: '04',
    name: 'Final Restoration',
    lead: 'Comprehensive endodontic and crown reconstruction for lasting function.',
    details: 'Once the tooth has safely healed and stabilised, additional restorative treatment—such as root canal treatment, a fiber post reinforcement, or a custom ceramic crown—is performed according to its condition. This seals the margins and restores aesthetic chewing function.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/final-restoration.webp',
    alt: 'Final dental crown and restorative reconstruction on extruded tooth',
    keyPoints: [
      'Endodontic completion and durable post-and-core reinforcement',
      'High-precision CAD/CAM milled ceramic crown fabrication',
      'Complete restoration of bite alignment, aesthetics, and chewing strength'
    ]
  }
];

// 4 Potential Benefits from PDF
const POTENTIAL_BENEFITS = [
  {
    title: 'Preserving the Natural Tooth',
    desc: 'Retains the patient\'s own natural root and living periodontal ligament, maintaining natural proprioception and jaw bone architecture.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/preserving-natural-tooth.webp',
    alt: 'Preserving the natural tooth root and periodontal structure with surgical extrusion',
    tag: 'Natural Root Retention',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Improved Access for Restoration',
    desc: 'Exposes sound, supra-gingival tooth structure so the restorative dentist can achieve clean margins, optimal moisture control, and durable bonding.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/access-for-restoration.webp',
    alt: 'Improved clinical access for crown margin preparation and restoration',
    tag: 'Restorative Access',
    badgeColor: 'bg-sky-50 text-brandSky border-brandSky/20'
  },
  {
    title: 'Supporting Function & Chewing',
    desc: 'Restores comfortable chewing ability, bite balance, and natural force distribution once healing and definitive crown reconstruction are complete.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/supporting-function.webp',
    alt: 'Restored chewing function and bite alignment on treated natural tooth',
    tag: 'Functional Stability',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'An Alternative to Extraction',
    desc: 'Offers a conservative biological chance to save a compromised tooth before committing to irreversible extraction, dental implants, or bridge work.',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/alternative-to-extraction.webp',
    alt: 'Conservative biological alternative to tooth extraction and dental implants',
    tag: 'Conservative Alternative',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  }
];

// Related Endodontic & Restorative Care Cards
const RELATED_TREATMENTS = [
  {
    title: 'Single-Visit Root Canal',
    desc: 'Advanced rotary endodontic therapy that painlessly cleans, shapes, and seals infected canals in a single appointment.',
    link: '/dental-care/endodontic-care/single-visit-root-canal-treatment',
    image: '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
    alt: 'Single visit root canal therapy at Jerush Dental Hospital',
    badge: 'Endodontic Care',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/60'
  },
  {
    title: 'Fibre Post & Core',
    desc: 'Biocompatible glass-fibre posts that reinforce root-treated teeth with elasticity matching natural dentin.',
    link: '/treatments/fibre-post-core',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/final-restoration.webp',
    alt: 'Fiber post and core build-up for endodontically treated teeth',
    badge: 'Restorative Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/60'
  },
  {
    title: 'Crown Lengthening',
    desc: 'Surgical recontouring of gum and bone margins to expose healthy tooth structure for durable crown placement.',
    link: '/treatments/crown-lengthening',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/access-for-restoration.webp',
    alt: 'Surgical crown lengthening procedure for restorative margin exposure',
    badge: 'Periodontal Surgery',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/60'
  },
  {
    title: 'Crowns & Bridges',
    desc: 'Custom monolithic zirconia and ceramic crowns engineered for lifelike aesthetics and maximum biting strength.',
    link: '/treatments/crowns-bridges',
    image: '/images/medical-services/dental-care/endodontic-care/surgical-extrusion/after-treatment.webp',
    alt: 'Custom ceramic dental crown restoration',
    badge: 'Prosthodontics',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    accentBorder: 'hover:border-amber-400/60'
  }
];

// 7 FAQs from PDF
const FAQS = [
  {
    q: 'Is surgical extrusion the same as tooth extraction?',
    a: 'No. In surgical extrusion, the tooth is repositioned within its original socket to expose more tooth structure above the gum line. The aim is to preserve the natural tooth rather than remove it permanently.'
  },
  {
    q: 'Is surgical extrusion painful?',
    a: 'Local anaesthesia is used throughout the procedure, ensuring you remain completely comfortable and pain-free. Mild post-procedure soreness can occur as tissues heal, and your dentist will advise you on appropriate pain management.'
  },
  {
    q: 'Can every broken tooth be treated with surgical extrusion?',
    a: 'No. Suitability depends on several strict anatomical factors: remaining root length, root shape, fracture depth, periodontal health, and supporting alveolar bone height. A detailed clinical examination and 3D dental X-rays determine whether your tooth is a candidate.'
  },
  {
    q: 'Will I need a root canal after surgical extrusion?',
    a: 'Not always, but in many cases root canal treatment is required depending on the pulp condition, fracture location, previous treatment, and the overall restorative plan.'
  },
  {
    q: 'Will I need a dental crown after the procedure?',
    a: 'A crown is typically recommended when the remaining tooth structure requires full coverage protection and reinforcement against biting forces. The final restorative plan depends on the extent of tooth damage.'
  },
  {
    q: 'What are the possible risks of surgical extrusion?',
    a: 'Possible complications include root resorption, tooth mobility, variations in periodontal healing, and occasional tooth loss. Regular follow-up appointments and X-rays allow your specialist to monitor healing closely.'
  },
  {
    q: 'How long does surgical extrusion take to heal?',
    a: 'Initial stabilisation generally takes several weeks, while complete periodontal integration and final crown restoration vary depending on the individual case and biological response. Your dentist will confirm when the tooth is ready for its permanent restoration.'
  }
];

export default function SurgicalExtrusionPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    140
  );

  useEffect(() => {
    // Canonical SEO Setup from PDF Page 6
    document.title = 'Surgical Extrusion Treatment | Tooth Preservation at Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = 'Learn how surgical extrusion may help preserve selected teeth with deep fractures or damage below the gum line. Explore treatment options at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = 'Surgical extrusion, surgical tooth extrusion, tooth preservation treatment, deep tooth fracture treatment, subgingival tooth fracture, endodontic surgical procedures, Surgical extrusion in Nagercoil, endodontic treatment in Kanyakumari, tooth preservation in Thuckalay, dental treatment in Tirunelveli';

    // Inject FAQ Schema
    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-surgical-extrusion';
    faqSchemaScript.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': FAQS.map(faq => ({
        '@type': 'Question',
        'name': faq.q,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': faq.a
        }
      }))
    });
    document.head.appendChild(faqSchemaScript);

    return () => {
      const existingScript = document.getElementById('faq-schema-surgical-extrusion');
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

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white">
      {/* ─── Breadcrumb Hero ─── */}
      <PageBreadcrumbHero
        title="Surgical Extrusion"
        breadcrumbs={[
          { label: 'Dental Care', path: '/dental-care' },
          { label: 'Endodontic Care', path: '/dental-care/endodontic-care' },
          { label: 'Surgical Extrusion', active: true }
        ]}
      />

      {/* ─── Hero Section (Clean Hero, Aspect-Square Ratio per Rule, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/25 to-slate-50/60 py-12 lg:py-18 relative overflow-hidden border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clinic Branding, Headline & Value Content */}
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
                  className="text-3xl sm:text-4xl lg:text-[40px] xl:text-[44px] font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Surgical Extrusion:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Saving a Tooth That Is Difficult to Restore
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  When a tooth is severely damaged near or below the gum line, placing a filling or crown can become challenging. In selected cases, surgical extrusion may help preserve the natural tooth by carefully repositioning it so more healthy structure is accessible for restoration.
                </p>
                <div className="mt-4 p-4.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    This specialised procedure may be considered when a tooth has a deep fracture or damage close to the root, and conventional restorative options are difficult. Suitability depends on the tooth's condition, root anatomy, surrounding bone and gums, and the overall treatment plan.
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed pt-1 border-t border-slate-100">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, surgical extrusion is performed with micro-surgical precision across our centres in Tamil Nadu and Dubai to give compromised teeth a biological second chance.
                  </p>
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 hover:scale-[1.02] active:scale-[0.98] transition-all group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Book Consultation</span>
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

              {/* Trust Points */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Natural Tooth Preservation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Micro-Surgical Margin Elevation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Conservative Alternative to Extraction</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Hero Graphic (Clean Aspect-Square Frame per Rule) */}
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
                    src="/images/medical-services/dental-care/endodontic-care/surgical-extrusion/surgical-extrusion.webp"
                    alt="Surgical extrusion procedure to preserve a severely damaged natural tooth near the gum line"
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
            <div key={i} className="p-2">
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
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 1: WHAT IS SURGICAL EXTRUSION? (#overview)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="overview" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Column: Clinical Description & Comparison */}
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Understanding The Procedure
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                What Is{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Surgical Extrusion?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Surgical extrusion is a dental procedure in which a dentist carefully loosens a tooth and repositions it slightly outward from its socket. The aim is to expose more of the tooth structure above the gum line, making it easier for the dentist to assess and restore the damaged area.
              </p>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Unlike orthodontic extrusion, which gradually moves a tooth using braces or other appliances over weeks to months, surgical extrusion involves repositioning the tooth during a single, controlled clinical procedure.
              </p>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 text-xs font-headline font-bold text-slate-900">
                  <Info className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Case Selection is Essential</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  It is a specialised option—not the right solution for every damaged tooth—and requires careful case selection, comprehensive clinical examination, dental X-rays, and structured follow-up monitoring.
                </p>
              </div>

              {/* Comparison Cards: Surgical vs Orthodontic vs Crown Lengthening */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-brandBlue/20 text-left">
                  <span className="text-[10px] font-bold text-brandBlue uppercase tracking-wider block">Method A</span>
                  <h4 className="font-headline font-bold text-xs sm:text-sm text-slate-900 mt-1">Surgical Extrusion</h4>
                  <p className="text-[11px] text-slate-600 mt-1">Single-visit coronal elevation within socket. Preserves bone architecture.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Method B</span>
                  <h4 className="font-headline font-bold text-xs sm:text-sm text-slate-900 mt-1">Orthodontic Extrusion</h4>
                  <p className="text-[11px] text-slate-600 mt-1">Gradual appliance-guided traction over several weeks to months.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Method C</span>
                  <h4 className="font-headline font-bold text-xs sm:text-sm text-slate-900 mt-1">Crown Lengthening</h4>
                  <p className="text-[11px] text-slate-600 mt-1">Surgical removal of bone and gum margin around the affected tooth.</p>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Feature Image */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/surgical-extrusion/what-is-surgical-extrusion.webp"
                    alt="Clinical diagram and view of surgical tooth extrusion technique"
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2: WHEN MIGHT SURGICAL EXTRUSION BE RECOMMENDED? (#indications)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="indications" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Assessment
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              When Might Surgical Extrusion{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Be Recommended?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A dentist may consider this treatment when the tooth has enough healthy root structure to support a future restoration, but the damaged area is difficult to reach.
            </p>
          </div>

          {/* 4 Clinical Indications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CLINICAL_INDICATIONS.map((ind) => (
              <div
                key={ind.number}
                className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm transition-all duration-300 hover:shadow-lg ${ind.accentBorder} flex flex-col justify-between group`}
              >
                <div>
                  <div className="rounded-xl overflow-hidden aspect-square bg-slate-100 mb-4 border border-slate-100">
                    <img
                      src={ind.image}
                      alt={ind.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400 font-headline uppercase tracking-wider">
                      Case {ind.number}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${ind.badgeColor}`}>
                      {ind.tag}
                    </span>
                  </div>

                  <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {ind.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed mt-2">
                    {ind.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Diagnostic Note Banner */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-brandBlue/10 flex items-center justify-center text-brandBlue shrink-0">
              <Stethoscope className="w-5 h-5 text-brandBlue" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="font-headline font-bold text-sm text-slate-900">
                Assessment &amp; Alternative Options
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                A clinical examination and dental X-rays help the dentist assess the root, supporting tissues and feasibility of restoring the tooth. Surgical extrusion is one possible option; orthodontic extrusion, crown lengthening, or extraction and replacement may be more appropriate in other cases.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3: HOW IS THE PROCEDURE PERFORMED? (#procedure)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="procedure" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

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
              The treatment is carefully planned to protect the tooth's supporting tissues and prepare it for a stable, long-lasting restoration.
            </p>
          </div>

          {/* 4 Step Process Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCEDURE_STEPS.map((stepItem, idx) => (
              <div
                key={stepItem.step}
                className="bg-slate-50/70 hover:bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-brandSky/60 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="relative rounded-xl overflow-hidden aspect-square bg-slate-200 mb-4 border border-slate-200/60">
                    <img
                      src={stepItem.image}
                      alt={stepItem.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-lg bg-slate-900/80 backdrop-blur-md text-white font-headline font-bold text-xs flex items-center justify-center">
                      {stepItem.step}
                    </div>
                  </div>

                  <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {stepItem.name}
                  </h3>

                  <p className="text-xs text-slate-700 font-semibold mt-1.5 leading-snug">
                    {stepItem.lead}
                  </p>

                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {stepItem.details}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-1.5 text-left">
                  {stepItem.keyPoints.map((point, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-1.5 text-[11px] text-slate-600 leading-tight">
                      <Check className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 4: WHAT ARE THE POTENTIAL BENEFITS? (#benefits)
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
              When a tooth is suitable for the procedure, surgical extrusion may offer a biological alternative to immediate extraction.
            </p>
          </div>

          {/* 4 Benefits Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {POTENTIAL_BENEFITS.map((b, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="rounded-xl overflow-hidden aspect-square bg-slate-100 mb-4 border border-slate-100">
                    <img
                      src={b.image}
                      alt={b.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${b.badgeColor} inline-block mb-2`}>
                    {b.tag}
                  </span>

                  <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {b.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed mt-2">
                    {b.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Realistic Considerations & Clinical Risk Advisory (from PDF Page 3) */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-left space-y-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-headline font-bold text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Realistic Clinical Considerations &amp; Risk Discussion</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-900/85 leading-relaxed">
              However, success is not guaranteed. Root resorption, tooth mobility, problems with periodontal healing or eventual tooth loss can occur. The dentist will explain the expected benefits, limitations, and alternative treatments before proceeding.
            </p>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 5: HEALING, FOLLOW-UP AND TOOTH CARE (#healing)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="healing" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Column: Image */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/endodontic-care/surgical-extrusion/post-care.webp"
                    alt="Post-operative care and follow-up consultation for surgical extrusion"
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Detailed Guidelines */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-5 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                Post-Treatment Management
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
              >
                Healing, Follow-Up{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  and Tooth Care
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Follow-up appointments are an important part of surgical extrusion. Your dentist will assess the tooth's stability, the surrounding gums and bone, and whether additional restorative treatment is needed.
              </p>

              <div className="space-y-3 pt-1">
                <p className="text-xs sm:text-sm font-headline font-bold text-slate-800">
                  After the procedure, you may be advised to:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">Medications</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">Follow prescribed medication and oral-care instructions strictly.</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">Diet Modification</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">Choose softer foods initially and avoid biting hard foods with the treated tooth.</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">Gentle Hygiene</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">Keep the area clean without disturbing the healing periodontal tissues.</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">Scheduled Reviews</h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">Attend all scheduled reviews and X-rays when recommended.</p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-red-50/60 border border-red-200/70 text-left">
                  <p className="text-xs text-red-900 leading-relaxed">
                    <strong>Notice:</strong> Contact your dentist if you experience increasing pain, persistent swelling, noticeable looseness, or other unexpected symptoms. Avoid delaying follow-up appointments, even if the tooth feels comfortable.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 6: BEFORE AND AFTER: WHAT CAN CHANGE? (#before-after)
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
                What Can Change?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Understanding how surgical extrusion repositioning converts an unrestorable tooth fracture into a manageable restorative canvas.
            </p>
          </div>

          {/* Comparative Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            
            {/* Before Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm text-left space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-headline font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                  Before Treatment
                </span>
                <span className="text-xs text-slate-400">Compromised Tooth</span>
              </div>
              <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100 border border-slate-100">
                <img
                  src="/images/medical-services/dental-care/endodontic-care/surgical-extrusion/before-treatment.webp"
                  alt="Tooth condition before treatment showing deep fracture below gum line"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                A fracture or damaged area below the gum line may make conventional filling or crown restoration difficult or impossible without intervention.
              </p>
            </div>

            {/* After Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm text-left space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-headline font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  After Treatment &amp; Restoration
                </span>
                <span className="text-xs text-slate-400">Restored &amp; Protected</span>
              </div>
              <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100 border border-slate-100">
                <img
                  src="/images/medical-services/dental-care/endodontic-care/surgical-extrusion/after-treatment.webp"
                  alt="Tooth condition after surgical extrusion and definitive crown restoration"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                In a suitable case, repositioning may expose more tooth structure for stable reconstruction, post placement, and full crown protection.
              </p>
            </div>

          </div>

          <p className="text-[11px] text-slate-400 text-center max-w-2xl mx-auto mt-6">
            These images are illustrative clinical representations. For the Jerush website, individual outcomes vary depending on biological response, initial fracture geometry, and post-restorative care.
          </p>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 7: RELATED ENDODONTIC & RESTORATIVE CARE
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
              Explore coordinated endodontic, restorative, and periodontal procedures delivered across our 4 regional hospital centres.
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
              Everything you need to know about surgical tooth extrusion, candidate selection, healing, and restoration.
            </p>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    className="w-full py-4 px-5 sm:px-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                  >
                    <span className="font-headline font-bold text-sm sm:text-base text-slate-900">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-brandBlue shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100"
                      >
                        {faq.a}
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
            treatmentName="Surgical Extrusion"
            features={[
              {
                icon: ShieldCheck,
                title: 'Tooth-Saving Evaluation',
                desc: 'Specialist assessment to determine whether your deeply fractured tooth can be biologically preserved.'
              },
              {
                icon: Stethoscope,
                title: 'Specialist-Led Surgery',
                desc: 'Atraumatic micro-surgical repositioning performed under comfortable local anaesthesia.'
              },
              {
                icon: Layers,
                title: 'Comprehensive Restoration',
                desc: 'Coordinated root canal therapy, fiber post build-up, and custom CAD/CAM ceramic crowns.'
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
          SECTION 10: UNIFIED SIGNATURE CTA BANNER (With Dr. Ajai Shalu per PDF)
          ══════════════════════════════════════════════════════════════════ */}
      <TreatmentCtaBanner
        badgeText="TOOTH-PRESERVING SPECIALIST CARE"
        titlePrefix="Deep Tooth Fracture"
        highlightWord="Below the Gum Line?"
        titleSuffix=""
        subtitle="If a damaged tooth appears difficult to restore because the fracture or decay extends beneath the gum, a detailed endodontic and restorative evaluation can help identify possible treatment options. Patients from Thuckalay, Nagercoil, Kanyakumari, and surrounding areas can seek guidance on complex tooth-preservation procedures and suitable restorative care."
        primaryBtnText="Book Endodontic Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call Hospital Helpline"
        secondaryBtnPhone="+919489160000"
        doctorName="Dr. Ajai Shalu"
        doctorRole="Consultant Periodontologist & Dental Surgeon"
        doctorImage="/images/doctors/dr-ajaishalu-periodontologist.webp"
        doctorAlt="Dr. Ajai Shalu - Consultant Periodontologist and Dental Surgeon at Jerush Hospitals"
      />

    </div>
  );
}
