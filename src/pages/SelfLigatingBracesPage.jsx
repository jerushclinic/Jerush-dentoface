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
  Sparkles,
  Sliders,
  Activity,
  Smile,
  Layers,
  AlertTriangle
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Key Stats Bar Data (Signature Jerush Navy Gradient)
const STATS = [
  { value: 'Built-In Clips', label: 'No Elastic Ties Required' },
  { value: 'Metal & Ceramic', label: 'Two Aesthetic Designs' },
  { value: '24/7 Movement', label: 'Controlled Fixed Force' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

// Sticky Navigation Tabs
const TABS = [
  { id: 'how-it-works', label: 'How They Work' },
  { id: 'problems', label: 'Problems Corrected' },
  { id: 'options', label: 'Metal vs Ceramic' },
  { id: 'journey', label: 'Treatment Journey' },
  { id: 'timeline', label: 'Treatment Speed' },
  { id: 'care', label: 'Daily Care' },
  { id: 'faqs', label: 'FAQs' }
];

// Section 1: How Do Self-Ligating Braces Work? (PDF Page 1)
const MECHANISM_POINTS = [
  {
    number: '01',
    title: 'Built-in clips',
    desc: 'The bracket mechanism secures the wire in place.',
    badge: 'Sliding Door Design'
  },
  {
    number: '02',
    title: 'No conventional elastic ties',
    desc: 'The usual small elastic ligatures are not needed to hold the wire.',
    badge: 'Tie-Free Mechanism'
  },
  {
    number: '03',
    title: 'Controlled tooth movement',
    desc: 'The orthodontic wire and brackets apply forces planned to move teeth gradually.',
    badge: 'Calibrated Alignment'
  },
  {
    number: '04',
    title: 'Fixed appliance',
    desc: 'The braces remain attached throughout treatment and are adjusted by the orthodontist.',
    badge: 'Continuous Action'
  }
];

// Section 2: Which Dental Problems Can They Help Correct? (PDF Page 2 - Native 3:2 Ratio)
const INDICATIONS = [
  {
    number: '01',
    title: 'Crowded Teeth',
    tag: 'Space Relief',
    desc: 'When there is insufficient space for teeth to align properly.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/crowded-teeth.webp',
    alt: 'Crowded teeth with limited space before self-ligating orthodontic alignment'
  },
  {
    number: '02',
    title: 'Gaps Between Teeth',
    tag: 'Spacing Closure',
    desc: 'When spacing needs to be corrected.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/gaps-between-teeth.webp',
    alt: 'Noticeable gaps and spacing between teeth corrected by orthodontic archwires'
  },
  {
    number: '03',
    title: 'Crooked or Rotated Teeth',
    tag: 'Tooth Repositioning',
    desc: 'When individual teeth need repositioning.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/crooked-or-rotated-teeth.webp',
    alt: 'Crooked and rotated teeth undergoing precision orthodontic repositioning'
  },
  {
    number: '04',
    title: 'Selected Bite Problems',
    tag: 'Bite Harmony',
    desc: 'Including certain overbites, underbites or crossbites, depending on the overall treatment plan.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/bite-problems.webp',
    alt: 'Overbite, underbite, and crossbite alignment evaluation with fixed braces'
  }
];

// Section 3: Metal vs Ceramic Self-Ligating Braces (PDF Page 2 & 3 - Native 1:1 Square)
const BRACKET_OPTIONS = [
  {
    id: 'metal',
    title: 'Metal Self-Ligating Braces',
    badge: 'Durable Fixed System',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/metal-self-ligating-braces.webp',
    alt: 'Metal self-ligating brackets with built-in closing clips for orthodontic care',
    desc: 'Made with metal brackets and built-in clips. They are clearly visible but are generally durable and suitable for many orthodontic treatment plans.',
    points: [
      'Precision stainless steel brackets with integrated sliding doors',
      'Built-in clip design eliminates conventional elastic ties',
      'Strong, dependable construction across varied bite complexities'
    ]
  },
  {
    id: 'ceramic',
    title: 'Ceramic Self-Ligating Braces',
    badge: 'Tooth-Coloured Option',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/ceramic-self-ligating-braces.webp',
    alt: 'Tooth-coloured ceramic self-ligating braces designed for a more discreet appearance',
    desc: 'Use tooth-coloured brackets for a less noticeable appearance. They may appeal to patients who want a more discreet fixed appliance.',
    points: [
      'Tooth-coloured bracket bodies blend naturally with dental enamel',
      'Same built-in wire locking clip concept without elastic bands',
      'Subtle choice for adults and older teens seeking lower visibility'
    ]
  }
];

// Section 4: Your Treatment Journey (PDF Page 3 - Native 1:1 Square)
const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Assessment and Planning',
    badge: 'Diagnostic Check',
    desc: 'Your orthodontist examines your teeth and bite. Digital scans, photographs or X-rays may be taken to plan the required tooth movements.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/assessment-and-planning.webp',
    alt: 'Orthodontic assessment, digital scans, photographs, and X-rays for treatment planning'
  },
  {
    step: '02',
    title: 'Fitting the Braces',
    badge: 'Clip Bonding',
    desc: "Brackets are bonded to the teeth and the orthodontic wire is secured using each bracket's built-in mechanism.",
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/fitting-braces.webp',
    alt: 'Orthodontist bonding self-ligating brackets and engaging the wire clip'
  },
  {
    step: '03',
    title: 'Progress Reviews',
    badge: 'Scheduled Adjustments',
    desc: 'Your orthodontist checks alignment, monitors your bite and adjusts the appliance as needed. Appointment intervals depend on your individual treatment plan.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/progress-reviews.webp',
    alt: 'Orthodontic progress review and archwire adjustment check-up appointment'
  },
  {
    step: '04',
    title: 'Retention',
    badge: 'Result Stability',
    desc: 'Once the braces are removed, retainers help maintain the new tooth positions and reduce the chance of unwanted shifting.',
    image: '/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/retention.webp',
    alt: 'Orthodontic retainer helping maintain newly aligned tooth positions after braces'
  }
];

// Section 6: Caring for Your Braces Every Day (PDF Page 4)
const DAILY_CARE_STEPS = [
  'Brush at least twice daily, paying attention to the areas around the brackets and gum line.',
  'Use interdental brushes or other cleaning aids recommended by your orthodontist.',
  'Limit hard, sticky and chewy foods that may damage brackets.',
  'Reduce frequent sugary snacks and drinks.',
  'Attend your scheduled orthodontic and dental reviews.',
  'Contact your orthodontist if a bracket or clip breaks or the wire becomes uncomfortable.'
];

// Section 7: Frequently Asked Questions (PDF Page 4 & 5 - Verbatim)
const FAQS = [
  {
    q: 'What is the main difference between self-ligating and traditional braces?',
    a: 'Self-ligating braces use a built-in clip or sliding mechanism to hold the wire. Traditional braces commonly use elastic ties or metal ligatures for this purpose.'
  },
  {
    q: 'Do self-ligating braces work faster?',
    a: 'Not necessarily. Treatment duration depends on the individual orthodontic problem and treatment plan. The self-ligating mechanism does not guarantee faster results.'
  },
  {
    q: 'Are self-ligating braces less painful?',
    a: 'Discomfort varies from person to person. Some soreness or pressure can occur with either self-ligating or conventional braces, particularly after fitting and adjustments.'
  },
  {
    q: 'Can adults use self-ligating braces?',
    a: 'Yes. Adults may be suitable candidates if their teeth and gums are healthy enough for orthodontic treatment. An assessment is needed to determine suitability.'
  },
  {
    q: 'Are self-ligating braces available in clear or tooth-coloured options?',
    a: 'Some systems offer ceramic or tooth-coloured brackets. Availability and suitability depend on the orthodontic system and your treatment needs.'
  },
  {
    q: 'Do self-ligating braces require fewer appointments?',
    a: 'Appointment frequency varies with the treatment plan. The built-in mechanism may simplify some aspects of wire management, but it does not guarantee fewer visits.'
  },
  {
    q: 'Will I need a retainer after treatment?',
    a: "Yes, retainers are generally recommended after orthodontic treatment to help maintain the corrected tooth positions. Follow your orthodontist's instructions on how and when to wear them."
  }
];

// Related Orthodontic Treatments
const RELATED_TREATMENTS = [
  {
    title: 'Metal Orthodontic Braces',
    desc: 'Classic stainless steel fixed braces built for durability and reliable movement across complex malocclusions.',
    link: '/dental-care/orthodontic-care/metal-braces',
    image: '/images/medical-services/dental-care/metal-braces/modern-metal-upgrade.webp',
    alt: 'Modern stainless steel metal braces for teeth alignment',
    badge: 'Fixed Steel Braces',
    badgeColor: 'bg-sky-50 text-brandSky border-sky-200'
  },
  {
    title: 'Ceramic Braces',
    desc: 'Tooth-coloured translucent ceramic brackets designed to blend smoothly with your natural enamel shade.',
    link: '/dental-care/orthodontic-care/ceramic-braces',
    image: '/images/medical-services/dental-care/orthodontic-care/ceramic-braces/straighten-your-smile.webp',
    alt: 'Tooth-coloured ceramic braces blending with natural enamel',
    badge: 'Discreet Front Fit',
    badgeColor: 'bg-blue-50 text-brandBlue border-blue-200'
  },
  {
    title: 'Lingual Braces',
    desc: 'Custom fixed brackets bonded behind your teeth on the inner surfaces, hidden completely from view.',
    link: '/dental-care/orthodontic-care/lingual-braces',
    image: '/images/medical-services/dental-care/orthodontic-care/lingual-braces/teeth-without-brackets.webp',
    alt: 'Hidden lingual braces positioned behind the teeth',
    badge: 'Behind-the-Teeth Fit',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Jerushaligne Clear Aligners',
    desc: 'Custom removable transparent trays designed digitally for comfortable, discreet tooth straightening.',
    link: '/dental-care/orthodontic-care/clear-aligners-jerushaligne',
    image: '/images/medical-services/dental-care/jerushaligne/girl.webp',
    alt: 'Jerushaligne removable clear aligners for discreet smile alignment',
    badge: 'Removable Aligners',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function SelfLigatingBracesPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map((tab) => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Self-Ligating Braces Treatment | Orthodontic Care at Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn how self-ligating braces work, compare metal and ceramic options, and understand treatment, maintenance and suitability at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Self-ligating braces, Self-ligating orthodontic braces, metal self-ligating braces, ceramic self-ligating braces, braces for crowded teeth, orthodontic treatment';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-self-ligating-braces';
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
      const existingScript = document.getElementById('faq-schema-self-ligating-braces');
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
        title="Self-Ligating Braces"
        subtitle="A Modern Braces System Designed for Controlled Tooth Movement"
        breadcrumbs={[
          { label: 'Dental Care', href: '/dental-care' },
          { label: 'Orthodontic Care', href: '/dental-care/orthodontic-care' },
          { label: 'Self-Ligating Braces', active: true }
        ]}
      />

      {/* ─── SECTION 1: HERO SECTION (Clean Title, 1.40 Line-Height, Aspect-Square Clean Image) ─── */}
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
                  A Modern Braces System Designed for{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Controlled Tooth Movement
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  If you are considering braces to correct crowded teeth, gaps or bite problems, self-ligating braces offer another fixed orthodontic option. They look similar to conventional braces, but their brackets use a built-in clip or sliding mechanism to hold the orthodontic wire in place.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    With conventional braces, small elastic ties or metal ligatures are commonly used to secure the wire. Self-ligating brackets use their own closing mechanism instead.
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed pt-2 border-t border-slate-100">
                    This difference changes how the wire is held, but it does not automatically mean treatment will be faster or more comfortable for everyone. Your orthodontist will recommend a system based on your teeth, bite and treatment goals.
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
                  <span>Book Orthodontic Consultation</span>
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

              {/* Trust Checkmarks */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Built-In Sliding Clip Mechanism</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Metal & Tooth-Coloured Options</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>No Conventional Elastic Ties</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Hero Image (Clean Frame, Zero Overlaid Text, Signature Aspect-Square) */}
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
                    src="/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/self-ligating-braces.webp"
                    alt="Self-ligating braces with built-in clips used for orthodontic tooth alignment"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─── SECTION 2: CONSULTATION BOOKING FORM (Second Section Per Requirement) ─── */}
      <TreatmentAppointmentForm
        treatmentName="Self-Ligating Braces"
        title="Book a Self-Ligating Braces"
        highlightWord="Consultation"
        subtitle="Explore whether metal or tooth-coloured self-ligating brackets suit your alignment needs and bite goals. Arrange a clinical orthodontic assessment at Jerush across Tamil Nadu and UAE."
        features={[
          {
            icon: Sliders,
            title: 'Built-In Clip Technology',
            desc: 'Integrated sliding mechanisms hold the orthodontic wire securely without conventional elastic ties.'
          },
          {
            icon: Clock,
            title: 'Continuous Fixed Force',
            desc: 'Fixed brackets maintain steady alignment pressure throughout treatment with planned orthodontist reviews.'
          },
          {
            icon: Award,
            title: 'Specialist Orthodontists',
            desc: 'Comprehensive dental scans, bite analysis, and appliance selection tailored to your treatment goals.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Centres of Excellence located in Thuckalay, Chennai, Trichy, and Fujairah (UAE).'
          }
        ]}
      />

      {/* ─── SECTION 3: KEY STATS BAR (Signature Jerush Navy Gradient) ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10">
          {STATS.map((stat, idx) => (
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

      {/* ─── STICKY IN-PAGE SECTION NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── CLINICAL SECTION 1: How Do Self-Ligating Braces Work? (id="how-it-works") ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clean 1:1 Diagram Showcase */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl overflow-hidden bg-slate-50 border border-slate-200/90 shadow-xl p-3 sm:p-4 group">
                <div className="relative rounded-2xl overflow-hidden bg-white aspect-square border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/self-ligating-braces-work.webp"
                    alt="Diagram showing how self-ligating brackets hold the orthodontic wire using built-in clips"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Column: Headline & 4 Mechanism Features */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Orthodontic Wire Retention
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  How Do Self-Ligating{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Braces Work?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  The main feature is the bracket&apos;s built-in mechanism, which holds the orthodontic wire without requiring the usual elastic ties. Here is what makes the system different:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MECHANISM_POINTS.map((item, idx) => (
                  <motion.div
                    key={item.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/90 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold font-headline text-brandSky uppercase tracking-wider">
                        Feature {item.number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-brandBlue text-[10px] font-headline font-bold">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Material Suitability Note from PDF Page 1 */}
              <div className="p-4.5 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  Self-ligating braces are available in metal and some tooth-coloured designs. The most appropriate type depends on your orthodontic needs and preferences.
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 2: Which Dental Problems Can They Help Correct? (id="problems") ─── */}
      <section
        id="problems"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Orthodontic Indications
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Which Dental Problems Can They{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Help Correct?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Self-ligating braces may be used to treat a range of orthodontic concerns. The suitable treatment depends on the severity of the problem and how the teeth and jaws fit together. Your orthodontist may consider them for:
            </p>
          </div>

          {/* 4 Condition Cards (Native 3:2 Ratio - Clean Image Frame, Badges Outside Image) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {INDICATIONS.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-[3/2] border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold font-headline text-brandSky uppercase tracking-wider">
                        Case {item.number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-headline font-bold">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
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

          {/* Assessment Advisory Note from PDF Page 2 */}
          <div className="mt-8 p-5 rounded-2xl bg-white border border-sky-200 shadow-sm flex items-start gap-3.5 text-xs sm:text-sm text-slate-700">
            <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
            <span>
              Some complex cases may require additional orthodontic techniques or a different appliance. A clinical assessment is needed before deciding which approach is suitable.
            </span>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 3: Metal or Ceramic Self-Ligating Braces? (id="options") ─── */}
      <section
        id="options"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Bracket Material Choices
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Metal or Ceramic{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Self-Ligating Braces?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Self-ligating describes how the wire is secured—not the colour of the brackets. The brackets themselves can have different appearances.
            </p>
          </div>

          {/* 2 Option Showcase Cards (Native 1:1 Square Images, Zero Overlays) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {BRACKET_OPTIONS.map((option, idx) => (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-slate-50/70 rounded-3xl border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 overflow-hidden group flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch"
              >
                {/* Clean Square Photo Frame */}
                <div className="sm:w-5/12 lg:w-full xl:w-5/12 p-4 shrink-0">
                  <div className="relative rounded-2xl overflow-hidden bg-white aspect-square border border-slate-200/70 shadow-inner">
                    <img
                      src={option.image}
                      alt={option.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 sm:p-6 flex flex-col justify-between space-y-4 flex-1">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-headline font-bold bg-sky-50 text-brandBlue border border-sky-200 mb-2.5">
                      {option.badge}
                    </span>
                    <h3 className="font-headline font-bold text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                      {option.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mt-2.5">
                      {option.desc}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-slate-200/70">
                    {option.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 p-5 rounded-2xl bg-sky-50/70 border border-brandSky/25 text-center max-w-3xl mx-auto text-xs sm:text-sm text-slate-700">
            Your orthodontist can explain the differences in visibility, durability, cost and suitability for your case.
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 4: Your Treatment Journey (id="journey") ─── */}
      <section
        id="journey"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Step-by-Step Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Your Treatment{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Journey
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              From initial diagnostic scans to post-treatment retention, every stage is guided by your specialist orthodontist.
            </p>
          </div>

          {/* 4 Journey Steps (Native 1:1 Square Images, Zero Overlays) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {JOURNEY_STEPS.map((stepItem, idx) => (
              <motion.div
                key={stepItem.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandBlue/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={stepItem.image}
                      alt={stepItem.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-brandBlue text-white text-[10px] font-headline font-bold">
                        STEP {stepItem.step}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-brandBlue text-[10px] font-headline font-bold">
                        {stepItem.badge}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {stepItem.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {stepItem.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 5: Are Self-Ligating Braces Faster? (id="timeline") ─── */}
      <section
        id="timeline"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Honest Clinical Expectations */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Realistic Clinical Expectations
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Are Self-Ligating{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Braces Faster?
                  </span>
                </h2>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  One of the common reasons people ask about self-ligating braces is the possibility of shorter treatment or fewer appointments.
                </p>
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
                  <p className="text-slate-800 font-medium">
                    However, self-ligating braces are not guaranteed to straighten teeth faster than conventional braces.
                  </p>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Overall treatment time depends on the complexity of the alignment problem, the planned tooth movements, biological response and consistency with appointments and instructions.
                  </p>
                </div>
                <p>
                  The built-in clip may make certain wire-handling steps easier, but that does not necessarily translate into a shorter overall treatment.
                </p>
              </div>
            </div>

            {/* Right Column: Clean 1:1 Square Visual Showcase */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl overflow-hidden bg-slate-50 border border-slate-200/90 shadow-xl p-3 sm:p-4 group">
                <div className="relative rounded-2xl overflow-hidden bg-white aspect-square border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/self-ligating-faster.webp"
                    alt="Orthodontic treatment duration comparison explaining biological tooth movement speed"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 6: Caring for Your Braces Every Day (id="care") ─── */}
      <section
        id="care"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clean 16:9 Landscape Aftercare Image */}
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
                    src="/images/medical-services/dental-care/orthodontic-care/self-ligating-braces/after-care.webp"
                    alt="Patient brushing carefully around self-ligating brackets and using interdental cleaning aids"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>

              <div className="p-4.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Some pressure or tenderness is common after fitting and adjustments. This usually settles over time.
                </span>
              </div>
            </motion.div>

            {/* Right Column: Daily Care Guidelines */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Daily Oral Hygiene & Maintenance
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Caring for Your{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Braces Every Day
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Good oral hygiene is essential throughout treatment, regardless of the bracket system you choose.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {DAILY_CARE_STEPS.map((rule, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-brandSky/60 transition-all flex items-start gap-3"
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

      {/* ─── CLINICAL SECTION 7: Frequently Asked Questions (id="faqs") ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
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
              Common questions patients ask when comparing self-ligating braces, treatment expectations, and aftercare at Jerush.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq, index) => {
              const isOpen = expandedFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs transition-all duration-200 hover:border-brandSky/60"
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

      {/* ─── RELATED TREATMENTS IN ORTHODONTIC CARE ─── */}
      <section className="w-full py-16 lg:py-20 bg-slate-50/60 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Comprehensive Orthodontic Options
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Related Treatments in{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Orthodontic Care
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2.5">
              Compare self-ligating braces with fixed stainless steel, tooth-coloured ceramic, behind-the-teeth lingual, and removable clear aligner systems.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_TREATMENTS.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-[16/10] border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format + Dr. Niranjana per PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="EXPLORE YOUR ORTHODONTIC OPTIONS"
        titlePrefix="Explore Your"
        highlightWord="Orthodontic Options"
        titleSuffix="at Jerush"
        subtitle="Choosing braces involves more than selecting a bracket style. Your tooth alignment, bite, oral health and long-term goals all matter when planning treatment. At Jerush Dentofacial & Cosmetic Laser Centre, an orthodontic consultation can help you understand whether self-ligating braces are appropriate for your needs and what your personalised treatment plan may involve."
        primaryBtnText="Book Orthodontic Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/neranjana2.webp"
        doctorName="DR. NIRANJANA"
        doctorRole="Orthodontic Specialist"
        doctorAlt="DR. NIRANJANA - Orthodontic Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
