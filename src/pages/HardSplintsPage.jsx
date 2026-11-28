import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Phone,
  ArrowRight,
  Check,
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
  { value: 'Rigid Occlusal Surface', label: 'Precisely Adjusted Contacts' },
  { value: 'Custom Arch Design', label: 'Impression or Digital Scan' },
  { value: 'Clinical Bite Review', label: 'Scheduled Fit & Wear Checks' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs
const TABS = [
  { id: 'recommended', label: 'Why Recommended' },
  { id: 'fitting', label: 'Getting the Fit Right' },
  { id: 'comparison', label: 'Hard vs Soft Splints' },
  { id: 'care', label: 'Wearing & Maintenance' },
  { id: 'centres', label: 'Regional Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section 1: Why Might a Hard Splint Be Recommended? (PDF Pages 1 & 2 - 768x768 1:1 Images)
const RECOMMENDED_INDICATIONS = [
  {
    number: '01',
    title: 'Teeth Grinding',
    badge: 'Surface Defence',
    desc: 'Helps protect tooth surfaces from direct contact and excessive wear caused by habitual grinding.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/teeth-grinding.webp',
    alt: 'Rigid hard dental splint shielding enamel surfaces from excessive teeth grinding wear'
  },
  {
    number: '02',
    title: 'Clenching-Related Symptoms',
    badge: 'Muscle Support',
    desc: 'May form part of a management plan for selected patients experiencing jaw muscle discomfort from clenching.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/clenching-related-symptoms.webp',
    alt: 'Managing clenching-related jaw muscle discomfort with a prescribed hard splint'
  },
  {
    number: '03',
    title: 'Bite Contact Management',
    badge: 'Precision Control',
    desc: 'Can be adjusted by a dentist to provide specific contacts between the upper and lower teeth when clinically indicated.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/bite-contact-management.webp',
    alt: 'Clinician refining controlled occlusal contacts on a rigid hard dental splint'
  },
  {
    number: '04',
    title: 'Selected TMJ Conditions',
    badge: 'Conservative Care',
    desc: 'May be used alongside other conservative measures when a rigid oral appliance is clinically appropriate.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/selected-tmj-conditions.webp',
    alt: 'Comprehensive TMJ evaluation and hard occlusal appliance planning'
  }
];

// Section 2: Getting the Fit Right (PDF Page 2 - 5 Steps with 768x768 1:1 Images)
const FITTING_STEPS = [
  {
    step: '01',
    title: 'Reviewing Your Symptoms',
    tag: 'Clinical Evaluation',
    desc: 'Your dentist discusses tooth grinding, clenching, jaw discomfort, tooth wear and previous dental treatment.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/reviewing-your-symptoms.webp',
    alt: 'Dentist reviewing teeth grinding, jaw discomfort, and tooth wear history'
  },
  {
    step: '02',
    title: 'Recording Your Teeth',
    tag: 'Scan or Impression',
    desc: 'A dental impression or digital scan may be taken to create a rigid appliance shaped to your teeth.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/recording-your-teeth.webp',
    alt: 'Recording dental arches via digital scan or impression for custom hard splint design'
  },
  {
    step: '03',
    title: 'Checking Bite Contacts',
    tag: 'Precision Adjustment',
    desc: 'The appliance is fitted and adjusted, where needed, to achieve the intended contact between the teeth.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/checking-bite-contacts.webp',
    alt: 'Dentist checking and fine-tuning occlusal bite contacts on a rigid hard splint'
  },
  {
    step: '04',
    title: 'Establishing a Wear Schedule',
    tag: 'Guided Routine',
    desc: 'Your dentist explains when to wear the splint, how to insert and remove it, and how to clean it safely.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/establishing-a-wear-schedule.webp',
    alt: 'Dentist explaining prescribed wear schedule, insertion, removal, and cleaning instructions'
  },
  {
    step: '05',
    title: 'Reviewing Its Performance',
    tag: 'Follow-Up Checks',
    desc: 'Follow-up appointments allow the dentist to check fit, comfort, wear patterns and any changes in symptoms or bite.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/reviewing-its-performance.webp',
    alt: 'Follow-up clinical appointment reviewing hard splint performance and bite stability'
  }
];

// Section 3: Hard Splints vs Soft Splints Comparison Cards & Table (PDF Pages 2 & 3)
const MATERIAL_COMPARISON_CARDS = [
  {
    title: 'Hard Splints',
    subhead: 'Rigid Material',
    badge: 'Precise Bite Adjustment',
    badgeStyle: 'bg-sky-50 text-brandBlue border-brandSky/30',
    desc: 'Provide a firm surface that can be precisely adjusted by a dentist. Often considered when controlled bite contacts are an important treatment goal.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/rigid-material.webp',
    alt: 'Rigid clear acrylic hard dental splint displayed on a clinical stainless tray'
  },
  {
    title: 'Soft Splints',
    subhead: 'Flexible Material',
    badge: 'Softer Cushion Feel',
    badgeStyle: 'bg-slate-100 text-slate-700 border-slate-200',
    desc: 'Offer a softer, more flexible feel. They may suit selected situations but are not necessarily preferable for every patient.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/flexible-material.webp',
    alt: 'Flexible clear soft dental splint beside a protective storage case'
  }
];

const COMPARISON_ROWS = [
  {
    feature: 'Material Structure',
    hard: 'Rigid acrylic or firm dental polymer',
    soft: 'Flexible, softer polymer material'
  },
  {
    feature: 'Bite Adjustment',
    hard: 'Can be finely adjusted for controlled tooth contacts',
    soft: 'Limited scope for fine occlusal equilibration'
  },
  {
    feature: 'Clinical Focus',
    hard: 'Often chosen when controlled bite contacts and durability are priorities',
    soft: 'Often considered when a cushioned flexible barrier suits selected symptoms'
  },
  {
    feature: 'Suitability',
    hard: 'Guided by symptoms, bite alignment, and clinician diagnosis',
    soft: 'Guided by symptoms, bite alignment, and clinician diagnosis'
  }
];

// Section 4: Wearing and Maintaining Your Appliance (PDF Page 3 - 6 Care Rules with 768x768 1:1 Images)
const CARE_GUIDELINES = [
  {
    number: '01',
    title: 'Clean as Instructed',
    desc: 'Clean the appliance carefully according to the guidance given by your dentist and its manufacturer.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/clean-the-appliance.webp',
    alt: 'Cleaning a rigid hard dental splint gently with a soft brush and cool water'
  },
  {
    number: '02',
    title: 'Avoid Hot Water',
    desc: 'Never soak or rinse with hot water, which could distort or damage the rigid polymer material.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/avoid-hot.webp',
    alt: 'Keeping a hard dental splint away from hot water to preserve shape and fit'
  },
  {
    number: '03',
    title: 'Store in Protective Case',
    desc: 'Keep the hard splint safely inside its protective storage case whenever it is not in your mouth.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/protective-case.webp',
    alt: 'Storing a clean hard dental splint inside a hard ventilated case'
  },
  {
    number: '04',
    title: 'Do Not Adjust Yourself',
    desc: 'Do not grind down, file, trim, or attempt to alter the biting surface of the appliance yourself.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/do-not-grind.webp',
    alt: 'Reminder not to file, grind down, or adjust a hard splint at home'
  },
  {
    number: '05',
    title: 'Bring to Review Visits',
    desc: 'Bring your appliance to review appointments so your dentist can inspect it for wear, cracks, and accurate fit.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/review-appointments.webp',
    alt: 'Bringing hard splint to routine dental review appointment for fit and wear checks'
  },
  {
    number: '06',
    title: 'Contact Dentist on Changes',
    desc: 'Contact your dentist if the splint causes new soreness, feels loose, cracks, or changes how your teeth meet.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/contact-your-dentist.webp',
    alt: 'Consulting your dentist if a hard splint causes soreness, looseness, or bite changes'
  }
];

// Section 5: 4 Regional Centres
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

// Section 6: Frequently Asked Questions (PDF Page 4 - 7 Verbatim FAQs)
const FAQS = [
  {
    q: 'What is a hard dental splint made of?',
    a: 'Hard splints are commonly made from rigid dental materials, such as hard acrylic or other suitable dental polymers. The material depends on the appliance design.'
  },
  {
    q: 'Are hard splints used for teeth grinding?',
    a: 'Yes. They may be recommended to protect teeth from grinding-related contact. However, they do not necessarily eliminate the grinding activity itself.'
  },
  {
    q: 'Can a hard splint relieve TMJ pain?',
    a: 'It may help selected patients, but results vary. TMJ pain can have several causes, and an appliance should be chosen only when appropriate for the individual condition.'
  },
  {
    q: 'Is a hard splint uncomfortable to wear?',
    a: 'Some patients need time to adjust to wearing an appliance. Persistent pain, pressure, a poor fit or changes in the bite should be checked by the dentist.'
  },
  {
    q: 'How long should I wear a hard splint?',
    a: 'The schedule depends on why it was prescribed and the appliance design. Some are intended for sleep, while others may have a different prescribed schedule.'
  },
  {
    q: 'How long does a hard splint last?',
    a: 'Its lifespan depends on the material, grinding intensity, frequency of use and maintenance. Regular checks help identify wear or damage.'
  },
  {
    q: 'Do I need a custom-made hard splint?',
    a: 'A custom-made appliance can be designed to fit your teeth and meet specific treatment goals. Your dentist can advise whether it is appropriate for your situation.'
  }
];

// Related Treatments in TMJ & Occlusal Care
const RELATED_TREATMENTS = [
  {
    title: 'Soft Splints',
    desc: 'Flexible custom-fitted appliances offering cushioned protection for selected grinding and clenching cases.',
    link: '/dental-care/tmj-care/soft-splints',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/soft-splints.webp',
    alt: 'Flexible soft dental splint designed to cushion teeth during clenching',
    badge: 'Flexible Option',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'TMJ Appliances',
    desc: 'Overview of stabilisation, repositioning, and protective oral appliances tailored to jaw joint findings.',
    link: '/dental-care/tmj-care/tmj-appliances',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/tmj-appliances.webp',
    alt: 'Custom TMJ oral appliance designed to support jaw comfort and bite protection',
    badge: 'Appliance Range',
    badgeColor: 'bg-blue-50 text-brandBlue border-blue-200'
  },
  {
    title: 'Night Guards',
    desc: 'Custom sleep guards crafted from digital scans to shield enamel and restorations from nocturnal bruxism.',
    link: '/dental-care/tmj-care/night-guards',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
    alt: 'Custom transparent dental night guard for nocturnal grinding protection',
    badge: 'Sleep Protection',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'TMJ Diagnosis & Treatment',
    desc: 'Structured clinical examination for jaw clicking, muscle soreness, and restricted opening movement.',
    link: '/dental-care/tmj-care/tmj-diagnosis-treatment',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
    alt: 'Clinician performing temporomandibular joint function examination',
    badge: 'Diagnostic Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function HardSplintsPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map((tab) => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Hard Splints for TMJ & Teeth Grinding | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn about hard dental splints for teeth grinding and selected TMJ conditions, including fitting, use and maintenance at Jerush Dentofacial & Cosmetic Laser Centre.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Hard splints, Hard dental splint, rigid occlusal splint, hard night guard, TMJ splint, teeth grinding appliance, bruxism treatment';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-hard-splints';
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
      const existingScript = document.getElementById('faq-schema-hard-splints');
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
        title="Hard Splints"
        subtitle="Rigid Occlusal Appliances for Controlled Bite Contact & Enamel Protection"
        breadcrumbs={[
          { label: 'Dental Care', href: '/dental-care' },
          { label: 'TMJ Care', href: '/dental-care/tmj-care' },
          { label: 'Hard Splints', active: true }
        ]}
      />

      {/* ─── SECTION 1: HERO SECTION (Clean Headline, 1.40 Line-Height, Aspect-Square Clean Image) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/25 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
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
                  Hard Splints for{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Controlled Bite &amp; TMJ Support
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Hard splints are rigid dental appliances designed to fit over the teeth and provide controlled contact between the upper and lower dental arches. They may be recommended for selected patients with teeth grinding, clenching or certain temporomandibular joint (TMJ) conditions.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Compared with flexible soft splints, hard splints are made from a firm material that can be adjusted by a dentist to achieve the intended fit and contact. Their suitability depends on the patient&apos;s symptoms, bite, dental condition and treatment goals.
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed pt-2 border-t border-slate-100">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, the choice of an oral appliance follows a proper clinical evaluation rather than relying on the type of splint alone.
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

              {/* Trust Checks */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Rigid Durable Dental Polymer</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Precision Bite Contact Adjustment</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Diagnosis-Led Follow-Up Care</span>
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
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/hard-splints/hard-splints.webp"
                    alt="Rigid dental occlusal splint designed to fit over the teeth"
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
        treatmentName="Hard Splints"
        title="Book a Hard Splint"
        highlightWord="Consultation"
        subtitle="Assess whether a rigid hard occlusal splint, soft splint, or structured TMJ management plan suits your teeth grinding and jaw symptoms across Tamil Nadu & UAE."
        features={[
          {
            icon: Stethoscope,
            title: 'Diagnosis-First Assessment',
            desc: 'Comprehensive evaluation of jaw joints, muscle tenderness, tooth wear, and existing bite contacts.'
          },
          {
            icon: Sliders,
            title: 'Controlled Occlusal Contacts',
            desc: 'Rigid polymer surface allows fine chairside adjustment for intended arch-to-arch balance.'
          },
          {
            icon: ShieldCheck,
            title: 'Durable Enamel Protection',
            desc: 'Designed to shield natural teeth and dental restorations from direct grinding forces.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Consultations, digital scans, and follow-up reviews across Thuckalay, Chennai, Trichy, and Fujairah (UAE).'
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

      {/* ─── CLINICAL SECTION 1: Why Might a Hard Splint Be Recommended? (id="recommended") ─── */}
      <section
        id="recommended"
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
              Why Might a Hard Splint Be{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Recommended?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A hard splint may be considered when a dentist wants a durable appliance with a more precisely controlled biting surface:
            </p>
          </div>

          {/* 4 Cards (Native 768x768 1:1 Square Images, Zero Overlays) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {RECOMMENDED_INDICATIONS.map((item, idx) => (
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
                        Case {item.number}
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

          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3.5 text-xs sm:text-sm text-slate-700">
            <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
            <span>
              A hard splint does not automatically stop grinding or cure every TMJ disorder. The intended benefit depends on the diagnosis and the appliance design.
            </span>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 2: Getting the Fit Right (id="fitting") ─── */}
      <section
        id="fitting"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Custom Fabrication &amp; Adjustment
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Getting the{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Fit Right
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A hard splint is generally designed around the patient&apos;s dental anatomy. The fitting process typically includes five clinical stages:
            </p>
          </div>

          {/* 5 Step Cards + 1 Clinical Summary Card (Balanced 3x2 Grid, Clean 1:1 Image Frames) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FITTING_STEPS.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={step.image}
                      alt={step.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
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
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-brandBlue text-[10px] font-headline font-bold">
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

            {/* 6th Card: Precision Occlusal Calibration Summary */}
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
                  Specialist Supervision
                </span>
                <h3 className="font-headline font-bold text-xl text-white leading-snug">
                  Precision Fit &amp; Long-Term Bite Monitoring
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Because a rigid splint maintains controlled contacts between upper and lower teeth, periodic chairside reviews ensure wear patterns remain balanced and comfortable over time.
                </p>
              </div>

              <button
                type="button"
                onClick={handleBookClick}
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2 border-none"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Bite Assessment</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 3: Hard Splints and Soft Splints: What's the Difference? (id="comparison") ─── */}
      <section
        id="comparison"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Material &amp; Design Comparison
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Hard Splints and Soft Splints:{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                What&apos;s the Difference?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Both appliances can have a role in selected cases, but their material properties and adjustment characteristics differ meaningfully.
            </p>
          </div>

          {/* Side-by-Side Material Cards (Native 1024x576 16:9 Images, Zero Overlays) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {MATERIAL_COMPARISON_CARDS.map((card, idx) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/90 shadow-lg hover:shadow-xl hover:border-brandSky/50 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 sm:p-4 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-white aspect-[16/9] border border-slate-100 shadow-inner">
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-6 sm:p-7 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-headline font-bold uppercase tracking-wider text-brandBlue">
                        {card.subhead}
                      </span>
                      <span className={`px-3 py-0.5 rounded-full border text-[11px] font-headline font-bold ${card.badgeStyle}`}>
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="font-headline font-extrabold text-xl text-slate-900">
                      {card.title}
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  {card.title === 'Soft Splints' && (
                    <div className="pt-3 border-t border-slate-200/70">
                      <Link
                        to="/dental-care/tmj-care/soft-splints"
                        className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-brandBlue hover:text-brandSky transition-colors"
                      >
                        <span>Explore Soft Splints Page</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Structured Comparison Matrix */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-900 to-[#123164] text-white">
                    <th className="p-4 sm:p-5 text-xs font-headline font-bold uppercase tracking-wider">
                      Clinical Aspect
                    </th>
                    <th className="p-4 sm:p-5 text-xs font-headline font-bold uppercase tracking-wider bg-brandBlue/30 text-sky-200">
                      Hard Splint
                    </th>
                    <th className="p-4 sm:p-5 text-xs font-headline font-bold uppercase tracking-wider text-slate-300">
                      Soft Splint
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {COMPARISON_ROWS.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 sm:p-5 font-headline font-bold text-slate-900">
                        {row.feature}
                      </td>
                      <td className="p-4 sm:p-5 font-semibold text-brandBlue bg-sky-50/40">
                        {row.hard}
                      </td>
                      <td className="p-4 sm:p-5 text-slate-600">
                        {row.soft}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3.5 text-xs sm:text-sm text-slate-700">
            <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
            <span>
              The best option is the one suited to the patient&apos;s clinical findings. A dentist should also consider whether an appliance is needed at all.
            </span>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 4: Wearing and Maintaining Your Appliance (id="care") ─── */}
      <section
        id="care"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Daily Hygiene &amp; Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Wearing and Maintaining{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Your Appliance
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Proper hygiene, safe handling, and scheduled dental checks keep your hard splint hygienic, intact, and comfortable.
            </p>
          </div>

          {/* 6 Visual Care Cards (Native 768x768 1:1 Square Frames, Zero Overlays) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CARE_GUIDELINES.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-2 flex-1">
                  <span className="text-xs font-bold font-headline text-brandSky uppercase tracking-wider block">
                    Guideline {item.number}
                  </span>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Warning Box (PDF Page 3) */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3.5 text-xs sm:text-sm text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Use the appliance only according to your prescribed schedule. If symptoms worsen or your bite feels different after removing it, seek professional advice.
            </span>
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
              Visit any of our Jerush Dentofacial &amp; Cosmetic Laser Centres across Tamil Nadu and UAE for hard splint assessments, digital scans, and bite contact adjustments.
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
              Clear clinical answers on hard splint materials, bruxism management, comfort, wear schedules, lifespan, and custom fitting.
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

      {/* ─── RELATED TMJ & OCCLUSAL TREATMENTS ─── */}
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
                TMJ Care
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2.5">
              Compare rigid hard splints with flexible soft splints, protective sleep guards, and comprehensive TMJ diagnostics.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_TREATMENTS.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format + Dr. C. Binila Bladbin per PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="TMJ & OCCLUSAL PROTECTION"
        titlePrefix="Find an Appliance That"
        highlightWord="Suits Your Needs"
        titleSuffix=""
        subtitle="Hard splints can help protect teeth and support the management of selected jaw-related conditions when used appropriately. Correct diagnosis, careful fitting and follow-up are important parts of treatment. At Jerush Dentofacial & Cosmetic Laser Centre, a TMJ consultation can help determine whether a hard splint, soft splint or another treatment approach is appropriate. Book a consultation to discuss teeth grinding, jaw discomfort or other symptoms affecting your oral comfort."
        primaryBtnText="Book a Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-binila-portrait.webp"
        doctorName="DR. C. BINILA BLADBIN"
        doctorRole="Director & Oral Surgeon"
        doctorAlt="DR. C. BINILA BLADBIN - Director & Oral Surgeon at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
