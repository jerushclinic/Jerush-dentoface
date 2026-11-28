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
  { value: 'Flexible Barrier', label: 'Reduces Direct Tooth Contact' },
  { value: 'Upper or Lower Arch', label: 'Guided By Bite Evaluation' },
  { value: 'Clinical Fit Check', label: 'Retention & Comfort Verified' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs
const TABS = [
  { id: 'recommended', label: 'When Recommended' },
  { id: 'appearance', label: 'How It Looks' },
  { id: 'fitting', label: 'Fitting to Daily Use' },
  { id: 'care', label: 'Care Guidelines' },
  { id: 'comparison', label: 'Soft vs Hard' },
  { id: 'centres', label: 'Regional Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section 1: When Might a Soft Splint Be Recommended? (PDF Page 1 - 768x768 1:1 Square Images)
const RECOMMENDED_INDICATIONS = [
  {
    number: '01',
    title: 'Teeth Grinding (Bruxism)',
    badge: 'Wear Barrier',
    desc: 'To provide a protective flexible barrier between the upper and lower teeth and help limit direct tooth-to-tooth wear.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/teeth-grinding.webp',
    alt: 'Flexible soft splint acting as a barrier against teeth grinding and bruxism'
  },
  {
    number: '02',
    title: 'Clenching-Related Discomfort',
    badge: 'Muscle Support',
    desc: 'As part of a broader care plan for selected patients experiencing jaw muscle tenderness or clenching fatigue.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/clenching-related-discomfort.webp',
    alt: 'Managing clenching-related jaw muscle fatigue and tenderness with a soft oral splint'
  },
  {
    number: '03',
    title: 'Tooth Protection',
    badge: 'Restoration Care',
    desc: 'When repeated grinding places excessive pressure on natural enamel surfaces or existing dental restorations.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/tooth-protection.webp',
    alt: 'Protecting natural tooth enamel and fillings under heavy grinding load'
  },
  {
    number: '04',
    title: 'Selected TMJ Symptoms',
    badge: 'Conservative Aid',
    desc: 'When a clinician determines that a flexible oral appliance may be appropriate alongside other conservative treatments.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/selected-tmj-symptoms.webp',
    alt: 'Supporting selected TMJ symptoms alongside conservative clinical care'
  }
];

// Section 3: From Fitting to Everyday Use (PDF Page 2 - 5 Steps)
const FITTING_STEPS = [
  {
    step: '01',
    title: 'Reviewing Your Symptoms',
    tag: 'Clinical History',
    desc: 'Your dentist discusses grinding, clenching, tooth wear, jaw discomfort and any previous experience with dental appliances.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/reviewing-your-symptoms.webp',
    alt: 'Dentist reviewing grinding, clenching, tooth wear, and jaw symptoms with patient'
  },
  {
    step: '02',
    title: 'Selecting the Appliance',
    tag: 'Custom Suitability',
    desc: 'The dentist decides whether a soft splint is appropriate and whether a custom-made option is needed.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/selecting-the-appliance.webp',
    alt: 'Clinician selecting soft dental splint thickness and arch design'
  },
  {
    step: '03',
    title: 'Checking the Fit',
    tag: 'Comfort & Retention',
    desc: 'The appliance is checked for comfort, retention and contact with the teeth. Any required adjustments are made professionally.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/checking-the-fit.webp',
    alt: 'Dentist checking fit, retention, and opposing tooth contact of soft splint'
  },
  {
    step: '04',
    title: 'Following a Wear Schedule',
    tag: 'Guided Routine',
    desc: 'Use the splint only as directed. Depending on the reason for treatment, it may be prescribed for sleep or another specific period.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/following-a-wear-schedule.webp',
    alt: 'Patient wearing soft splint for sleep following prescribed schedule'
  },
  {
    step: '05',
    title: 'Reviewing Progress',
    tag: 'Follow-Up Checks',
    desc: 'Follow-up helps assess comfort, appliance condition, symptoms and any changes in the bite.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/reviewing-progress.webp',
    alt: 'Follow-up review checking splint condition, comfort, and bite changes'
  }
];

// Section 4: Caring for Your Soft Splint (PDF Page 3 - 6 Care Rules with Individual 768x768 Images)
const CARE_GUIDELINES = [
  {
    number: '01',
    title: 'Rinse & Clean Properly',
    desc: "Rinse and clean it according to the dentist's instructions and the manufacturer's guidance.",
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/rinse-and-clean.webp',
    alt: 'Rinsing and gently cleaning a flexible soft splint with cool water'
  },
  {
    number: '02',
    title: 'Avoid Hot or Boiling Water',
    desc: 'Avoid hot or boiling water, which may distort the flexible material.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/avoid-hot.webp',
    alt: 'Keeping soft oral splint away from boiling or hot water to prevent warping'
  },
  {
    number: '03',
    title: 'Store in Designated Clean Case',
    desc: 'Store it safely inside its ventilated, designated clean case when not in use.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/store-it.webp',
    alt: 'Storing clean soft dental splint inside its protective case'
  },
  {
    number: '04',
    title: 'Keep Away from Pets & Heat',
    desc: 'Keep the appliance away from household pets and sources of excessive heat.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/keep-it-away-from-pets.webp',
    alt: 'Protecting soft dental splint from pets and direct sunlight or heat sources'
  },
  {
    number: '05',
    title: 'Never Cut or Reshape Yourself',
    desc: 'Do not cut, bend, trim, or reshape the appliance yourself at home.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/do-not-cut.webp',
    alt: 'Warning against cutting or bending a soft dental splint at home'
  },
  {
    number: '06',
    title: 'Contact Dentist on Issues',
    desc: 'Contact your dentist if it cracks, becomes loose, causes soreness or changes how your teeth fit together.',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/contact-your-dentist.webp',
    alt: 'Scheduling dental review if splint becomes cracked, loose, or uncomfortable'
  }
];

// Section 5: Soft Splints vs Hard Splints Comparison Table (PDF Pages 3 & 4)
const COMPARISON_ROWS = [
  {
    feature: 'Material',
    soft: 'Flexible',
    hard: 'Rigid'
  },
  {
    feature: 'Feel',
    soft: 'Softer and more flexible',
    hard: 'Firmer and more stable'
  },
  {
    feature: 'Common consideration',
    soft: 'May be useful in selected cases requiring a flexible appliance',
    hard: 'May offer more controlled contact and adjustment in selected cases'
  },
  {
    feature: 'Selection',
    soft: 'Depends on symptoms and clinical findings',
    hard: 'Depends on symptoms and clinical findings'
  }
];

// Section 6: 4 Regional Centres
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

// Section 7: Frequently Asked Questions (PDF Pages 4 & 5 - 7 Verbatim FAQs)
const FAQS = [
  {
    q: 'Can a soft splint stop teeth grinding?',
    a: 'It can provide a protective barrier between the teeth, but it does not necessarily stop the grinding activity itself.'
  },
  {
    q: 'Can I wear a soft splint every night?',
    a: 'Only if your dentist recommends that schedule. Regular review is important to ensure the appliance remains comfortable and suitable.'
  },
  {
    q: 'Will a soft splint cure TMJ disorder?',
    a: 'No single appliance can be expected to cure every TMJ condition. A soft splint may form part of a broader management plan when appropriate.'
  },
  {
    q: 'Is a soft splint better than a hard splint?',
    a: "Not necessarily. The right choice depends on the cause of the symptoms, tooth condition, jaw function and the clinician's treatment goals."
  },
  {
    q: 'Can I buy a soft splint online and use it myself?',
    a: 'An over-the-counter appliance may not fit your teeth properly or be suitable for your symptoms. Professional guidance is particularly important if you have jaw pain, locking or changes in your bite.'
  },
  {
    q: 'How long does a soft splint last?',
    a: 'Its lifespan depends on the material, frequency of use, grinding intensity and maintenance. Regular checks can help identify wear or damage.'
  },
  {
    q: 'What should I do if my soft splint feels uncomfortable?',
    a: 'Do not force it into place or modify it yourself. Contact your dentist to have the fit and suitability checked.'
  }
];

// Related Treatments in TMJ & Occlusal Care
const RELATED_TREATMENTS = [
  {
    title: 'TMJ Appliances',
    desc: 'Hard occlusal, stabilisation, and repositioning oral appliances selected around clinical joint findings.',
    link: '/dental-care/tmj-care/tmj-appliances',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-appliances/tmj-appliances.webp',
    alt: 'Custom TMJ oral appliance designed to reduce joint strain and protect teeth',
    badge: 'Occlusal Splints',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Night Guards',
    desc: 'Sleep guards crafted from custom scans to protect enamel and crowns from nocturnal grinding forces.',
    link: '/dental-care/tmj-care/night-guards',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
    alt: 'Custom transparent night guard for nocturnal teeth grinding protection',
    badge: 'Sleep Protection',
    badgeColor: 'bg-blue-50 text-brandBlue border-blue-200'
  },
  {
    title: 'TMJ Diagnosis & Treatment',
    desc: 'Clinical examination for jaw clicking, facial muscle tension, and restricted jaw opening movement.',
    link: '/dental-care/tmj-care/tmj-diagnosis-treatment',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
    alt: 'Clinician evaluating jaw joint mobility and TMJ tenderness',
    badge: 'Diagnostic Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Botox for TMJ Disorders',
    desc: 'Targeted masticatory muscle relaxation therapy when chronic hyperactive clenching causes persistent discomfort.',
    link: '/dental-care/tmj-care/botox-treatment',
    image: '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/botox.webp',
    alt: 'Botox assessment for chronic TMJ jaw muscle tension',
    badge: 'Muscle Relaxation',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function SoftSplintsPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map((tab) => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Soft Splints for TMJ & Teeth Grinding | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn about soft dental splints for teeth grinding, clenching and selected TMJ symptoms. Explore appliance fitting, care and treatment guidance at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Soft splints, Soft dental splint, soft night guard, teeth grinding appliance, bruxism splint, TMJ oral appliance, dental splint for clenching';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-soft-splints';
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
      const existingScript = document.getElementById('faq-schema-soft-splints');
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
        title="Soft Splints"
        subtitle="Flexible Oral Appliances for Selected Grinding & Clenching Care"
        breadcrumbs={[
          { label: 'Dental Care', href: '/dental-care' },
          { label: 'TMJ Care', href: '/dental-care/tmj-care' },
          { label: 'Soft Splints', active: true }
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
                  Soft Splints for{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Tooth Protection &amp; Jaw Comfort
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Soft splints are flexible oral appliances that fit over the teeth and may be recommended for selected patients who experience teeth grinding, clenching or certain types of jaw discomfort. They create a protective layer between the upper and lower teeth and may help reduce direct tooth-to-tooth contact.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    A soft splint is not suitable for every TMJ condition, and its benefits vary from person to person.
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed pt-2 border-t border-slate-100">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, we guide appliance selection by evaluating the patient&apos;s symptoms, teeth, and jaw function.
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
                  <span>Flexible Biocompatible Material</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Custom Dental Arch Fit</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Professionally Monitored Progress</span>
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
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/soft-splints.webp"
                    alt="Flexible soft dental splint used to protect teeth from grinding"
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
        treatmentName="Soft Splints"
        title="Book a Soft Splint"
        highlightWord="Consultation"
        subtitle="Assess whether a flexible soft splint or another custom TMJ appliance is suitable for your teeth grinding, clenching strain, or jaw discomfort at Jerush across Tamil Nadu & UAE."
        features={[
          {
            icon: Stethoscope,
            title: 'Diagnosis-Guided Selection',
            desc: 'Clinical evaluation determines if a soft flexible guard or rigid splint fits your bite best.'
          },
          {
            icon: Sliders,
            title: 'Custom Fit Verification',
            desc: 'Checked professionally for retention, comfort, and even tooth contacts without awkward tightness.'
          },
          {
            icon: ShieldCheck,
            title: 'Enamel & Crown Barrier',
            desc: 'Helps shield teeth and existing dental restorations from direct grinding forces.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Consultations and follow-up bite checks across Thuckalay, Chennai, Trichy, and Fujairah (UAE).'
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

      {/* ─── CLINICAL SECTION 1: When Might a Soft Splint Be Recommended? (id="recommended") ─── */}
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
              When Might a Soft Splint Be{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Recommended?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Consider a soft splint when the goal is to protect the teeth or manage selected symptoms associated with jaw muscle activity:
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
              Soft splints do not correct every bite problem or guarantee relief from jaw pain. In some cases, a different appliance or another treatment approach may be more suitable.
            </span>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 2: What Does a Soft Splint Look Like? (id="appearance") ─── */}
      <section
        id="appearance"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clean 1:1 Image Frame */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-3 sm:p-4 group">
                <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/soft-splint-look-like.webp"
                    alt="Close-up view of a flexible clear soft splint fitted over dental arch"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Column */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Design &amp; Precision Fit
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  What Does a Soft Splint{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Look Like?
                  </span>
                </h2>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Soft splints are generally made from flexible material and are designed to fit over the teeth. Depending on the appliance, they may cover the upper or lower dental arch.
                </p>

                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2.5">
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                    Why Fit &amp; Professional Design Matter
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    The fit matters. An appliance that is too loose, too tight or poorly designed can cause discomfort or affect the way the teeth meet. A dentist should determine the appropriate design and check that the appliance fits correctly.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 3: From Fitting to Everyday Use (id="fitting") ─── */}
      <section
        id="fitting"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Clinical Fitting Journey
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              From Fitting to{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Everyday Use
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Every soft splint prescribed at Jerush follows a structured clinical assessment, custom fitting, and follow-up review sequence.
            </p>
          </div>

          {/* 5 Step Cards + 1 Clinical Follow-Up Card (Balanced 3x2 Grid, Clean 4:3 Image Frames) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FITTING_STEPS.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-xl hover:border-brandSky/60 transition-all duration-300 flex flex-col group"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden bg-white aspect-[4/3] border border-slate-100 shadow-inner">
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
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-brandBlue text-[10px] font-headline font-bold">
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

            {/* 6th Card: Ongoing Review Summary */}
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
                  Clinical Supervision
                </span>
                <h3 className="font-headline font-bold text-xl text-white leading-snug">
                  Guided Fit &amp; Scheduled Check-Ups
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Ongoing follow-up visits allow your clinician to verify splint integrity, adjust contacts as needed, and ensure your bite remains stable.
                </p>
              </div>

              <button
                type="button"
                onClick={handleBookClick}
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2 border-none"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Assessment</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 4: Caring for Your Soft Splint (id="care") ─── */}
      <section
        id="care"
        className="w-full py-16 lg:py-24 bg-slate-50/70 relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Hygiene &amp; Safe Maintenance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Caring for Your{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Soft Splint
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Proper cleaning and regular checks help keep the appliance hygienic, comfortable, and in good condition.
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
                    Rule {item.number}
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

          {/* Stop-Use Warning Box (PDF Page 3) */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3.5 text-xs sm:text-sm text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Stop using the appliance and seek dental advice if it causes new or worsening pain or a noticeable change in your bite.
            </span>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 5: Soft Splints vs Hard Splints (id="comparison") ─── */}
      <section
        id="comparison"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
              Appliance Comparison
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Soft Splints vs{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Hard Splints
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Both types are used as oral appliances, but they differ in material and clinical suitability.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Visual Showcase (Clean 1:1 Square - Verified Filename soft-vs-dard-splints.webp) */}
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
                    src="/images/medical-services/dental-care/temporomandibular-joint-tmj-care/soft-splints/soft-vs-dard-splints.webp"
                    alt="Side-by-side comparison of flexible soft dental splint and rigid hard acrylic splint"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Comparison Table */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gradient-to-r from-slate-900 to-[#123164] text-white">
                        <th className="p-4 sm:p-5 text-xs font-headline font-bold uppercase tracking-wider">
                          Feature
                        </th>
                        <th className="p-4 sm:p-5 text-xs font-headline font-bold uppercase tracking-wider bg-brandBlue/30 text-sky-200">
                          Soft Splint
                        </th>
                        <th className="p-4 sm:p-5 text-xs font-headline font-bold uppercase tracking-wider text-slate-300">
                          Hard Splint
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
                            {row.soft}
                          </td>
                          <td className="p-4 sm:p-5 text-slate-600">
                            {row.hard}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4.5 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  Neither option is automatically better for everyone. Your dentist can explain which design best suits your needs.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CLINICAL SECTION 6: 4 Regional Centres (id="centres") ─── */}
      <section
        id="centres"
        className="w-full py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28"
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
              Visit any of our Jerush Dentofacial &amp; Cosmetic Laser Centres across Tamil Nadu and UAE for soft splint assessments, digital impressions, and progress reviews.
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
              Clear answers about soft splints, night wear, comparison with hard splints, lifespan, and fit comfort at Jerush.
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
      <section className="w-full py-16 lg:py-20 bg-slate-50/60 border-b border-slate-200/70">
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
              Compare soft splints with rigid occlusal TMJ appliances, sleep night guards, joint diagnostic evaluations, and jaw muscle therapy.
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
                  <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-[4/3] border border-slate-100 shadow-inner">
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format + Dr. A. Bladbin per PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="TMJ & OCCLUSAL PROTECTION"
        titlePrefix="Find the Right Appliance for"
        highlightWord="Your Jaw Health"
        titleSuffix=""
        subtitle="Soft splints can be useful for selected patients who need protection from grinding or support as part of TMJ symptom management. The most appropriate appliance depends on your individual condition. At Jerush Dentofacial & Cosmetic Laser Centre, a TMJ consultation can help determine whether a soft splint or another treatment option is appropriate for you."
        primaryBtnText="Book a Consultation"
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
