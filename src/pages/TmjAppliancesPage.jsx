import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Phone,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  Award,
  ShieldCheck,
  Clock,
  MapPin,
  ChevronDown,
  Stethoscope,
  Sliders,
  AlertTriangle
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Key Stats Bar Data (Signature Jerush Navy Gradient)
const KEY_STATS = [
  { value: 'Custom-Engineered', label: 'Guided By Clinical Exam' },
  { value: '4 Appliance Designs', label: 'Hard, Soft, Stabilisation & Repositioning' },
  { value: 'Joint & Enamel Care', label: 'Targeted Strain & Wear Reduction' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs
const TABS = [
  { id: 'types', label: 'Appliance Types' },
  { id: 'selection', label: 'How It Is Selected' },
  { id: 'when-helps', label: 'When It Can Help' },
  { id: 'care', label: 'Everyday Care' },
  { id: 'centres', label: 'Regional Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section 1: Different Types of TMJ Appliances (PDF Pages 1 & 2 - 1024x576 16:9 Ratio)
const APPLIANCE_TYPES = [
  {
    id: 'hard-occlusal-splints',
    number: '01',
    title: 'Hard Occlusal Splints',
    badge: 'Rigid Adjustable Acrylic',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/hard-occlusal-splints.webp',
    alt: 'Rigid clear hard occlusal splint appliance designed for adjustable tooth contacts',
    desc: 'Rigid appliances that can be adjusted to provide specific tooth contacts. They may be used for selected patients with bruxism or certain jaw-related symptoms.',
    highlights: [
      'Allows fine clinical adjustment of bite contacts',
      'Durable rigid structure suited to heavy grinding forces',
      'Helps protect natural enamel and ceramic restorations'
    ]
  },
  {
    id: 'soft-splints',
    number: '02',
    title: 'Soft Splints',
    badge: 'Flexible Cushioning Layer',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/soft-splints.webp',
    alt: 'Flexible soft dental splint creating a protective cushion layer between teeth',
    desc: 'Flexible appliances that provide a protective layer between the teeth. They may be suitable in selected cases, depending on the patient’s needs.',
    highlights: [
      'Conforms gently over dental arches for mild clenching',
      'Cushions opposing chewing surfaces during wear',
      'Selected only after clinical review of bite forces'
    ]
  },
  {
    id: 'stabilisation-appliances',
    number: '03',
    title: 'Stabilisation Appliances',
    badge: 'Controlled Bite Support',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/stabilisation-appliances.webp',
    alt: 'Stabilisation TMJ appliance engineered for balanced tooth contact across the arch',
    desc: 'Designed to provide a controlled contact between the teeth and support selected TMJ management plans. Their design and wear schedule depend on the diagnosis.',
    highlights: [
      'Distributes occlusal load evenly across both arches',
      'Helps calm overworked chewing muscles',
      'Tailored wear schedule guided by joint evaluation'
    ]
  },
  {
    id: 'repositioning-appliances',
    number: '04',
    title: 'Repositioning Appliances',
    badge: 'Closely Monitored Care',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/repositioning-appliances.webp',
    alt: 'Custom mandibular repositioning TMJ appliance prescribed for selected jaw conditions',
    desc: 'Used only in selected situations when a clinician determines that guiding the jaw into a particular position is appropriate. They require careful monitoring.',
    highlights: [
      'Temporarily guides lower jaw posture when clinically indicated',
      'Prescribed strictly following diagnostic joint imaging',
      'Scheduled clinical reviews monitor bite stability'
    ]
  }
];

// Section 2: How Is the Right Appliance Selected? (PDF Page 2 - 5 Clinical Steps)
const SELECTION_STEPS = [
  {
    step: '01',
    title: 'Understanding Your Symptoms',
    tag: 'Symptom History',
    desc: 'Your clinician asks about jaw pain, headaches, clenching, grinding, locking and difficulty chewing.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/understanding-your-symptoms.webp',
    alt: 'Clinician discussing jaw pain, headaches, clicking, and grinding symptoms with patient'
  },
  {
    step: '02',
    title: 'Checking Jaw Function',
    tag: 'Functional Examination',
    desc: 'Jaw movement, muscle tenderness, tooth wear and bite contacts are examined.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/checking-jaw-function.webp',
    alt: 'Dental specialist examining jaw opening, muscle tenderness, and tooth wear patterns'
  },
  {
    step: '03',
    title: 'Choosing the Design',
    tag: 'Digital Design Plan',
    desc: 'If an appliance is appropriate, the clinician selects a type based on the diagnosis and treatment objectives. Dental impressions or a digital scan may be needed for a custom-made device.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/choosing-the-design.webp',
    alt: '3D intraoral scanning and digital appliance design selection for custom TMJ splint'
  },
  {
    step: '04',
    title: 'Fitting and Adjustment',
    tag: 'Precision Calibration',
    desc: 'The appliance is checked for comfort, retention and appropriate tooth contact.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/fitting-and-adjustment.webp',
    alt: 'Clinician fitting custom TMJ splint and calibrating even opposing bite contacts'
  },
  {
    step: '05',
    title: 'Monitoring the Response',
    tag: 'Follow-Up Reviews',
    desc: 'Follow-up visits help determine whether symptoms are improving and whether adjustments or a different approach are needed.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/monitoring-the-response.webp',
    alt: 'Follow-up review monitoring TMJ comfort, bite contacts, and appliance wear'
  }
];

// Section 3: When Can a TMJ Appliance Help? (PDF Page 2 - Native 768x768 1:1 Square)
const WHEN_APPLIANCE_HELPS = [
  {
    number: '01',
    title: 'Protecting Teeth from Grinding Wear',
    badge: 'Enamel Defense',
    desc: 'Protecting teeth from wear caused by grinding and clenching forces during sleep or stress.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/protecting-teeth.webp',
    alt: 'Clear TMJ appliance protecting dental enamel from bruxism attrition and fractures'
  },
  {
    number: '02',
    title: 'Managing Clenching & Muscle Symptoms',
    badge: 'Symptom Relief',
    desc: 'Managing selected symptoms associated with clenching and jaw muscle discomfort.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/managing-selected-symptoms.webp',
    alt: 'Patient experiencing calmer jaw muscles while wearing a custom TMJ oral appliance'
  },
  {
    number: '03',
    title: 'Controlled Biting Surface',
    badge: 'Balanced Occlusion',
    desc: 'Providing a controlled biting surface as part of a comprehensive TMJ treatment plan.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/controlled-biting.webp',
    alt: 'Occlusal surface of TMJ splint distributing biting forces evenly across the arch'
  },
  {
    number: '04',
    title: 'Supporting Jaw Joint Management',
    badge: 'Joint Support',
    desc: 'Supporting the management of certain jaw joint conditions when clinically indicated.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/supporting-the-management.webp',
    alt: 'Temporomandibular joint support diagram illustrating reduced joint strain'
  }
];

// Section 4: Everyday Care and Safe Use (PDF Page 3 - 6 Guidelines)
const EVERYDAY_CARE_RULES = [
  'Wear it only for the duration and at the times recommended by your clinician.',
  'Clean it according to the material-specific instructions provided.',
  'Avoid hot water, which may deform some appliances.',
  'Store it safely in its designated case.',
  'Never reshape or adjust it yourself.',
  'Arrange a review if it becomes loose, cracks, causes persistent soreness or changes how your teeth meet.'
];

// Section 5: 4 Regional Centres (Canonical British English Spelling)
const REGIONAL_CENTRES = [
  {
    city: 'Thuckalay (HQ)',
    name: 'Jerush Dentofacial & Cosmetic Laser Centre',
    phones: ['+91 94891 60055', '+91 94891 60000', '+91 94891 50011'],
    timing: 'Mon - Sat: 9:00 AM - 8:30 PM',
    address: 'Near Bus Stand, Brammapuram South, Thuckalay, Tamil Nadu - 629175'
  },
  {
    city: 'Chennai (Adyar)',
    name: 'Jerush Dentofacial & Cosmetic Laser Centre',
    phones: ['+91 97510 10107'],
    timing: 'Mon - Sat: 9:30 AM - 8:00 PM',
    address: 'Chandhini Apartment, 29, Mahatma Gandhi Rd, Near SBI, Shastri Nagar, Adyar, Chennai - 600020'
  },
  {
    city: 'Trichy (Thenur)',
    name: 'Jerush Dentofacial & Cosmetic Laser Centre',
    phones: ['+91 94891 60033', '+91 94891 60011'],
    timing: 'Mon - Sat: 9:30 AM - 7:30 PM',
    address: 'No. 72, Second Floor, Pattabiraman Pillai Road, Thenur, Trichy - 620017'
  },
  {
    city: 'Fujairah (UAE)',
    name: 'Jerush Dental and Aesthetic Laser Clinic LLC',
    phones: ['+971 50 725 3105'],
    timing: 'Mon - Sat: 10:00 AM - 8:00 PM',
    address: 'Flat 101 & 102, First Floor, Fahad Building, Near Talal Market, Fujairah - UAE'
  }
];

// Section 6: Frequently Asked Questions (PDF Pages 3 & 4 - 7 Verbatim FAQs)
const FAQS = [
  {
    q: 'Are TMJ appliances the same as night guards?',
    a: 'Not always. A night guard is commonly used to protect teeth from grinding, while some TMJ appliances are designed for more specific treatment objectives. The terms and designs can overlap.'
  },
  {
    q: 'Do I need a TMJ appliance if my jaw clicks?',
    a: 'Not necessarily. Painless clicking without restricted movement may not require treatment. Pain, locking or difficulty opening the mouth should be assessed before an appliance is considered.'
  },
  {
    q: 'Can a TMJ appliance cure jaw pain?',
    a: 'There is no guarantee. An appliance may help selected patients, but treatment depends on the underlying cause of the symptoms.'
  },
  {
    q: 'Should I choose a hard or soft appliance?',
    a: 'Neither is best for everyone. The choice depends on the diagnosis, tooth condition, appliance design and intended treatment.'
  },
  {
    q: 'Can I buy a TMJ appliance online?',
    a: 'It is safer to obtain professional guidance before using one, particularly if you have jaw pain, locking or changes in your bite. A poorly fitting appliance may cause discomfort or other problems.'
  },
  {
    q: 'How long should I wear my appliance?',
    a: "The schedule depends on its design and purpose. Some appliances are prescribed for sleep, while others have different instructions. Follow your clinician's guidance."
  },
  {
    q: 'Will I need follow-up appointments?',
    a: 'Yes, follow-up is important when an appliance is prescribed. It allows the clinician to check its fit, monitor symptoms and identify unwanted changes in the bite.'
  }
];

// Related TMJ & Dental Treatments
const RELATED_TREATMENTS = [
  {
    title: 'TMJ Diagnosis & Treatment',
    desc: 'Structured diagnostic evaluation for jaw pain, joint clicking, facial muscle soreness, and restricted opening.',
    link: '/dental-care/tmj-care/tmj-diagnosis-treatment',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
    alt: 'Specialist examining TMJ function and jaw joint movement',
    badge: 'Diagnostic Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Night Guards',
    desc: 'Protective sleep appliances crafted from custom scans to shield natural enamel and crowns against nocturnal grinding.',
    link: '/dental-care/tmj-care/night-guards',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
    alt: 'Custom clear protective night guard for teeth grinding',
    badge: 'Sleep Protection',
    badgeColor: 'bg-blue-50 text-brandBlue border-blue-200'
  },
  {
    title: 'Botox for TMJ Disorders',
    desc: 'Targeted masticatory muscle relaxation therapy for chronic jaw tension and severe clenching overload.',
    link: '/dental-care/tmj-care/botox-treatment',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/botox.webp',
    alt: 'Clinical Botox evaluation for temporomandibular jaw muscle tension',
    badge: 'Muscle Relaxation',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Crowns & Bridges',
    desc: 'High-strength ceramic restorations rebuilding severely worn or fractured chewing teeth to restore bite balance.',
    link: '/dental-care/prosthodontic-care/dental-crowns-bridges',
    image: '/images/medical-services/dental-care/crowns-bridges/restored-chewing-function.webp',
    alt: 'Restored biting surfaces with precision ceramic dental crowns',
    badge: 'Bite Rehabilitation',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function TmjAppliancesPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map((tab) => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'TMJ Appliances for Jaw Pain & Teeth Grinding | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore TMJ appliances for teeth grinding, clenching and selected jaw joint conditions. Learn about appliance types, fitting and care at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'TMJ appliances, TMJ oral appliance, dental splint for jaw pain, occlusal splint, jaw joint appliance, teeth grinding guard, TMJ treatment options';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-tmj-appliances';
    faqSchemaScript.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((faq) => ({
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
      const existingScript = document.getElementById('faq-schema-tmj-appliances');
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
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="TMJ Appliances"
        subtitle="Oral Splints & Stabilisation Devices Guided by Clinical Examination"
        breadcrumbs={[
          { label: 'Dental Care', href: '/dental-care' },
          { label: 'TMJ Care', href: '/dental-care/tmj-care' },
          { label: 'TMJ Appliances', active: true }
        ]}
      />

      {/* ─── SECTION 1: HERO SECTION (Clean Headline, 1.40 Line-Height, Signature Aspect-Square Clean Image) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/25 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clean Clinic Branding, Two-Color Headline & PDF Intro Content */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-5"
            >
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2.5">
                  Jerush Dentofacial & Cosmetic Laser Centre
                </span>
                <h1
                  style={{ lineHeight: 1.4 }}
                  className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  TMJ Appliances for{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Jaw Joint Support &amp; Tooth Protection
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Temporomandibular joint (TMJ) appliances are oral devices that may be recommended to help manage selected jaw joint conditions, teeth grinding, clenching and related symptoms. Depending on the appliance design, they may protect the teeth, provide a controlled biting surface or form part of a broader plan to reduce strain on the jaw.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Not every person with jaw pain needs an appliance. The right choice depends on the cause of the symptoms, the condition of the teeth and jaw, and the treatment goals.
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed pt-2 border-t border-slate-100">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, TMJ appliance selection is guided by a clinical examination and an individualised treatment plan.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 hover:scale-[1.02] active:scale-[0.98] transition-all group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Book TMJ Consultation</span>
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
                  <span>Digital Scan Custom Fit</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Occlusal &amp; Joint Evaluation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Ongoing Bite Follow-Up</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Clean Hero Image Card (Signature Aspect-Square, Zero Overlays) */}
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
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/tmj-appliances.webp"
                    alt="Custom dental TMJ appliance designed to support selected jaw joint treatment plans"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─── SECTION 2: CONSULTATION BOOKING FORM (Second Section Per Standard) ─── */}
      <TreatmentAppointmentForm
        treatmentName="TMJ Appliances"
        title="Book a TMJ Appliance"
        highlightWord="Consultation"
        subtitle="Determine whether a hard splint, soft guard, stabilisation device, or comprehensive jaw joint care plan suits your symptoms at Jerush across Tamil Nadu & UAE."
        features={[
          {
            icon: Stethoscope,
            title: 'Diagnosis-Led Selection',
            desc: 'Each splint is selected after evaluating muscle tenderness, tooth wear, and jaw joint mechanics.'
          },
          {
            icon: Sliders,
            title: 'Custom Fit & Calibration',
            desc: 'Digital scans and precise occlusal adjustments ensure balanced tooth contacts and comfortable retention.'
          },
          {
            icon: ShieldCheck,
            title: 'Tooth & Joint Protection',
            desc: 'Shields natural enamel and dental restorations from grinding strain while supporting symptom control.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Specialist TMJ evaluations available in Thuckalay, Chennai, Trichy, and Fujairah (UAE).'
          }
        ]}
      />

      {/* ─── SECTION 3: KEY STATS BAR (Signature Jerush Navy Gradient) ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10">
          {KEY_STATS.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="space-y-1"
            >
              <p className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </p>
              <p className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── STICKY SUB-NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── CLINICAL SECTION 1: Different Types of TMJ Appliances (id="types") ─── */}
      <section
        id="types"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Tailored Appliance Designs
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Different Types of{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                TMJ Appliances
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              TMJ appliances come in different designs. The choice depends on whether the main concern is tooth grinding, muscle discomfort, jaw movement or another joint-related problem.
            </p>
          </div>

          {/* 4 Appliance Types in 2x2 Clean Grid (Native 1024x576 16:9 Ratio - Zero Overlays) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {APPLIANCE_TYPES.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="p-3.5 pb-0">
                    <div className="relative rounded-2xl overflow-hidden bg-white aspect-video border border-slate-100 shadow-inner">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold font-headline text-brandSky uppercase tracking-wider">
                        Option {item.number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-brandBlue text-[10px] font-headline font-bold">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-slate-200/70 space-y-1.5">
                  {item.highlights.map((pt, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brandSky shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 2: How Is the Right Appliance Selected? (id="selection") ─── */}
      <section
        id="selection"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Clinical Evaluation Protocol
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              How Is the Right{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Appliance Selected?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A TMJ appliance should address a specific clinical need rather than simply being chosen because jaw pain or clicking is present.
            </p>
          </div>

          {/* 5 Step Cards + 1 Clinical Guidance Card (Balanced 3x2 Grid, Clean 4:3 Image Frames) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SELECTION_STEPS.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-[4/3] border border-slate-100 shadow-inner">
                    <img
                      src={step.image}
                      alt={step.alt}
                      className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-brandBlue text-white text-[10px] font-headline font-bold">
                        STEP {step.step}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-brandBlue text-[10px] font-headline font-bold">
                        {step.tag}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* 6th Card: Individualised Clinical Planning Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.4 }}
              className="rounded-3xl bg-gradient-to-br from-[#071324] via-[#0E2752] to-[#071324] text-white p-6 sm:p-7 border border-white/10 shadow-xl flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-brandSky/20 border border-brandSky/30 flex items-center justify-center text-brandSky">
                  <Award className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-brandSky block">
                  Evidence-Guided Fit
                </span>
                <h3 className="font-headline font-bold text-xl text-white leading-snug">
                  Personalised Over One-Size-Fits-All
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Every jaw joint and dental arch responds differently. Clinical diagnosis ensures the material rigidity, coverage, and occlusal scheme match your joint stability and bite needs.
                </p>
              </div>

              <button
                type="button"
                onClick={handleBookClick}
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2 border-none"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Evaluation</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 3: When Can a TMJ Appliance Help? (id="when-helps") ─── */}
      <section
        id="when-helps"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Clinical Indications
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              When Can a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                TMJ Appliance Help?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Depending on the diagnosis, an appliance may be considered for:
            </p>
          </div>

          {/* 4 Cards (Native 768x768 1:1 Square - Zero Overlays) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHEN_APPLIANCE_HELPS.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-white aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold font-headline text-brandSky uppercase tracking-wider">
                        Goal {item.number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[10px] font-headline font-bold">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Realistic Scope & Comprehensive Plan Note (PDF Page 3) */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3.5 text-xs sm:text-sm text-slate-700">
            <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
            <span>
              Appliances do not guarantee relief and do not treat every cause of jaw pain. A comprehensive plan may also include habit changes, guided exercises, physiotherapy or other treatment.
            </span>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 4: Everyday Care and Safe Use (id="care") ─── */}
      <section
        id="care"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clean 16:9 Care Image + Warning Advisory */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5 space-y-4"
            >
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-3 sm:p-4 group">
                <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/every-day-care-and-use.webp"
                    alt="Proper cleaning and safe storage case for a TMJ oral appliance"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="p-4.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  If you develop new or worsening jaw pain, locking or a noticeable bite change while using an appliance, contact your clinician for advice.
                </span>
              </div>
            </motion.div>

            {/* Right Column: Headline & 6 Maintenance Guidelines */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Hygiene &amp; Safe Handling
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Everyday Care and{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Safe Use
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  To maintain your appliance and reduce the risk of problems:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {EVERYDAY_CARE_RULES.map((rule, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-brandSky/60 transition-all flex items-start gap-3"
                  >
                    <div className="w-7 h-7 rounded-lg bg-brandBlue/10 text-brandBlue font-headline font-bold text-xs flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </div>
                    <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                      {rule}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 5: 4 Regional Centres (id="centres") ─── */}
      <section
        id="centres"
        className="w-full py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              Centres of Excellence
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="font-headline font-extrabold text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
            >
              Accessible Care Across{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                4 Regional Centres
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Visit any of our dedicated Jerush Dentofacial &amp; Cosmetic Laser Centres across Tamil Nadu and UAE for clinical TMJ evaluations, digital scanning, and appliance adjustments.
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
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brandBlue font-headline">
                    <MapPin className="w-3.5 h-3.5 text-brandSky" />
                    {centre.city}
                  </span>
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

      {/* ─── CLINICAL SECTION 6: Frequently Asked Questions (id="faqs") ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Clear Clinical Answers
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Everything you need to know about TMJ appliances, clinical evaluation, wear schedules, and ongoing follow-up at Jerush.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq, index) => {
              const isOpen = expandedFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm transition-all duration-200 hover:border-brandSky/60"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : index)}
                    className="w-full p-4.5 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/60 transition-colors"
                  >
                    <span className="font-headline font-bold text-sm sm:text-base text-slate-900 pr-2">
                      {index + 1}. {faq.q}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? 'bg-brandBlue text-white rotate-180' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4.5 sm:p-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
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

      {/* ─── RELATED JAW & BITE TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Coordinated TMJ &amp; Bite Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Related Treatments in{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                TMJ &amp; Occlusal Care
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2.5">
              Explore complementary diagnostic evaluations, protective sleep splints, muscle relaxation therapy, and bite rehabilitation options at Jerush.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_TREATMENTS.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="bg-slate-50/60 rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-white aspect-[4/3] border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-headline font-bold border mb-2 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                    <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs leading-relaxed mt-1.5">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-headline font-bold text-brandBlue group-hover:text-brandSky transition-colors">
                    <span>Explore treatment</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format + Dr. A. Bladbin per PDF Page 4) ─── */}
      <TreatmentCtaBanner
        badgeText="PERSONALISED TMJ APPLIANCE CARE"
        titlePrefix="Personalised"
        highlightWord="TMJ Appliance Care"
        titleSuffix="at Jerush"
        subtitle="The right oral appliance can form part of a carefully planned approach to managing selected TMJ symptoms and protecting the teeth. Correct selection, fitting and follow-up are essential. At Jerush Dentofacial & Cosmetic Laser Centre, a TMJ consultation can help determine whether an oral appliance is suitable for your condition."
        primaryBtnText="Book a TMJ Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chief Maxillofacial Surgeon & Chairman"
        doctorAlt="Dr. A. Bladbin - Chief Maxillofacial Surgeon at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
