import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, AlertCircle, ShieldCheck,
  Building2, Users, HeartHandshake, BookOpen, Stethoscope,
  Smile, Award, Check, HelpCircle, Lightbulb, Sparkles
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const STATS = [
  { value: '100K+', label: 'Community Screenings' },
  { value: '27+ Years', label: 'Outreach Leadership' },
  { value: 'Schools & Workplaces', label: 'Flexible Camp Venues' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

const TABS = [
  { id: 'activities', label: 'What Happens' },
  { id: 'beneficiaries', label: 'Who Can Benefit' },
  { id: 'organisation', label: 'How Camps Are Organised' },
  { id: 'habits', label: 'Daily Habits' },
  { id: 'community-outreach', label: 'Community Impact' },
  { id: 'faqs', label: 'FAQs' }
];

// 3 Core Activities from PDF
const CAMP_ACTIVITIES = [
  {
    step: '01',
    title: 'Basic Dental Screening',
    lead: 'Visual examination for early detection of oral disease.',
    desc: 'A qualified dental professional checks for visible concerns such as tooth decay, gum inflammation, plaque accumulation, and other problems that may need a closer examination.',
    keyPoints: [
      'Visual check for dental cavities, tartar, and gingival swelling',
      'Early detection of suspicious mucosal lesions and wear patterns',
      'Childhood dental alignment and habit assessment'
    ]
  },
  {
    step: '02',
    title: 'Oral Health Education',
    lead: 'Practical guidance for long-term oral hygiene.',
    desc: 'Participants learn about proper brushing techniques, cleaning between teeth, limiting frequent sugary snacks, and maintaining everyday oral hygiene habits.',
    keyPoints: [
      'Demonstration of the Modified Bass brushing technique',
      'Instruction on interdental cleaning and flossing',
      'Dietary guidance on limiting sugar exposure and snacking frequency'
    ]
  },
  {
    step: '03',
    title: 'Guidance and Referrals',
    lead: 'Individualised recommendations and treatment pathways.',
    desc: 'Participants receive clear advice based on the screening findings, along with recommendations for a full dental examination or specialized clinical treatment when necessary.',
    keyPoints: [
      'Personalised oral health summary report for each participant',
      'Clear explanation of required restorative or preventive care',
      'Referral pathways to regional Jerush hospital centres'
    ]
  }
];

// 6 Beneficiary Groups from PDF (5 categories + 1 collaborative outreach showcase)
const BENEFICIARIES = [
  {
    title: 'School Children',
    subtitle: 'Healthy Habits from Early Age',
    desc: 'To encourage healthy oral hygiene habits from an early age, educate pupils on proper brushing, and identify early cavities or dental concerns.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/school-children.webp',
    alt: 'School children receiving oral health guidance and screening',
    badge: 'Pediatric Care',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    focus: 'Early Habit Building'
  },
  {
    title: 'Working Adults',
    subtitle: 'Preventive Care for Busy Lifestyles',
    desc: 'To raise awareness of preventive care and overlooked dental concerns such as tooth grinding, gum inflammation, and enamel wear.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/working-adults.webp',
    alt: 'Working adults attending dental health camp screening',
    badge: 'Workplace Wellness',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    focus: 'Workplace Prevention'
  },
  {
    title: 'Families',
    subtitle: 'Comprehensive Household Guidance',
    desc: 'To help parents understand their children\'s dental needs and their own oral health, fostering healthy oral hygiene across the whole home.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/families.webp',
    alt: 'Families attending community dental screening consultation',
    badge: 'Family Focus',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    focus: 'Family-Wide Guidance'
  },
  {
    title: 'Older Adults',
    subtitle: 'Geriatric Comfort & Function',
    desc: 'To discuss gum health, tooth loss, dentures and other age-related oral care concerns that impact nutrition, comfort, and general health.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/older-adults.webp',
    alt: 'Older adults discussing denture care and dental health at outreach camp',
    badge: 'Geriatric Care',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    focus: 'Comfort & Denture Care'
  },
  {
    title: 'Underserved Communities',
    subtitle: 'Equitable Access & Follow-Up Care',
    desc: 'To improve access to basic oral health information, provide preliminary clinical screening, and encourage appropriate follow-up care.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/underserved-communities.webp',
    alt: 'Underserved community members receiving free oral health checkup',
    badge: 'Community Outreach',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    focus: 'Equitable Screening'
  },
  {
    title: 'Civic & Group Partnerships',
    subtitle: 'Tailored Outreach for Institutions',
    desc: 'Activities are customised to the camp\'s purpose, available facilities, and clinical team to serve schools, corporate campuses, and civic bodies.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/medical-camp-group-photo-with-police.webp',
    alt: 'Community dental outreach conducted alongside civic organisations',
    badge: 'Civic Partnerships',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/30',
    focus: 'Multidisciplinary Team'
  }
];

// 5 Organising Steps from PDF
const ORGANISING_STEPS = [
  {
    num: '01',
    title: 'Planning the Programme',
    desc: 'Identify the target group, venue, expected participants and the oral health activities to be offered.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/planning-program.webp',
    alt: 'Planning the dental health camp programme and community logistics',
    highlight: 'Target Group & Venue Assessment'
  },
  {
    num: '02',
    title: 'Preparing the Clinical Setup',
    desc: 'Arrange suitable examination equipment, hygiene supplies, consent procedures and appropriate privacy for participants.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/prepare-clinical-set-up.webp',
    alt: 'Preparing the clinical setup and sterile examination equipment',
    highlight: 'Sterile Diagnostic Instruments & Privacy'
  },
  {
    num: '03',
    title: 'Conducting Screenings',
    desc: 'Dental professionals examine participants within the scope of the camp and explain any concerns identified.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/conducting-screening.webp',
    alt: 'Dental professionals conducting screenings for community members',
    highlight: 'Oral Health Risk Detection'
  },
  {
    num: '04',
    title: 'Sharing Practical Guidance',
    desc: 'Provide clear, easy-to-understand oral hygiene instructions and preventive advice tailored to each participant.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/practical-guidance.webp',
    alt: 'Sharing practical oral hygiene guidance and preventive care instructions',
    highlight: 'Brushing Technique & Dietary Counseling'
  },
  {
    num: '05',
    title: 'Supporting Follow-Up',
    desc: 'Explain where participants can seek further evaluation or treatment when a problem is identified.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/supporting-follow-up.webp',
    alt: 'Supporting follow-up care pathways and hospital referrals',
    highlight: 'Hospital Referral & Care Pathways'
  }
];

// 6 Daily Habits from PDF
const DAILY_HABITS = [
  {
    title: 'Brush Twice Daily',
    desc: 'Brush twice daily using fluoride toothpaste to remove dental plaque and remineralise enamel.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/brush-twice-daily.webp',
    alt: 'Brush twice daily using fluoride toothpaste for healthy teeth'
  },
  {
    title: 'Clean Between Teeth',
    desc: 'Clean between the teeth every day using dental floss or interdental brushes to protect gum margins.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/clean-teeth.webp',
    alt: 'Clean between teeth every day using floss or interdental brushes'
  },
  {
    title: 'Reduce Sugary Foods & Drinks',
    desc: 'Reduce frequent consumption of sugary snacks and acidic beverages that fuel cavity-causing bacteria.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/reduce-sugary-foods.webp',
    alt: 'Reduce frequent consumption of sugary foods and drinks'
  },
  {
    title: 'Avoid Tobacco & Betel Nut',
    desc: 'Avoid tobacco, bidis, and betel nut products to safeguard oral mucosa against precancerous lesions.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/avoid-tobacco.webp',
    alt: 'Avoid tobacco and betel nut products for oral cancer prevention'
  },
  {
    title: 'Seek Timely Advice for Tooth Pain',
    desc: 'Seek professional advice for persistent tooth pain, bleeding gums, or unhealed mouth lesions promptly.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/advice-for-tooth-pain.webp',
    alt: 'Seek professional advice for persistent tooth pain or bleeding gums'
  },
  {
    title: 'Schedule Regular Dental Visits',
    desc: 'Schedule regular dental check-ups based on individual clinical needs to catch problems early.',
    image: '/images/medical-services/dental-care/community-dentistry/dental-health-camps/regular-dental-visits.webp',
    alt: 'Schedule regular dental visits based on individual needs'
  }
];

// FAQs from PDF
const FAQS = [
  {
    q: 'What is a dental health camp?',
    a: 'A dental health camp is a community-based programme that may provide basic dental screening, oral health education and guidance on accessing further dental care.'
  },
  {
    q: 'Who can attend a dental health camp?',
    a: 'Depending on the programme, camps may be open to schoolchildren, adults, families, employees, older adults or specific community groups.'
  },
  {
    q: 'Are treatments provided at every dental camp?',
    a: 'Not necessarily. Some camps focus on screening and education, while others may offer selected preventive services or treatments if appropriate facilities and qualified professionals are available.'
  },
  {
    q: 'Does a dental screening replace a regular dental check-up?',
    a: 'No. Screening helps identify visible concerns and possible risks, but a full dental examination may be needed to confirm a diagnosis and plan treatment.'
  },
  {
    q: 'What should participants bring?',
    a: 'Participants can bring relevant dental records, details of current medication and information about any ongoing dental concerns. Parents or guardians should accompany children when required.'
  },
  {
    q: 'What happens if a dental problem is identified?',
    a: 'The dental team can explain the finding and recommend a follow-up dental appointment or specialist evaluation, depending on the concern.'
  }
];

export default function DentalHealthCampsPage() {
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
      <title>Dental Health Camps | Community Dentistry | Jerush</title>
      <meta
        name="description"
        content="Discover dental health camps by Jerush Dentofacial & Cosmetic Laser Centre, offering community oral health awareness, basic dental screening and preventive care guidance."
      />
      <meta
        name="keywords"
        content="Dental health camps, Community dental camps, oral health awareness camp, school dental screening, dental outreach programme, preventive dental care, Tamil Nadu, Kanyakumari, Chennai, Trichy"
      />
      <link rel="canonical" href="https://jerushdentofacial.com/dental-care/community-dentistry/dental-health-camps" />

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
          { label: 'Community Dentistry', href: '/dental-care/community-dentistry' },
          { label: 'Dental Health Camps' }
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
                  Dental Health Camps:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Bringing Preventive Care Closer to Communities
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Dental health camps bring preventive dental care and oral health education closer to communities. They help people understand their oral health, recognise common dental problems, and learn when professional treatment may be needed.
                </p>
                <div className="mt-4 p-4.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At Jerush Dentofacial &amp; Cosmetic Laser Centre, dental health camps support community awareness through oral examinations, preventive guidance, and recommendations for further dental care when required. Depending on the programme, camps are organised in schools, workplaces, community centres, and other suitable locations.
                  </p>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                    The goal is to make oral health awareness accessible and encourage people to take care of their teeth and gums before small concerns become serious conditions.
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
                  <span>Enquire to Organise a Camp</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </button>

                <a
                  href="tel:+919489160000"
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-full border border-slate-300 hover:border-brandSky bg-white hover:bg-slate-50 text-slate-800 font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-all group"
                >
                  <Phone className="w-4 h-4 text-brandBlue group-hover:scale-110 transition-transform" />
                  <span>Call Outreach Team</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-semibold">Professional Screenings</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brandBlue shrink-0" />
                  <span className="font-semibold">Interactive Health Education</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-semibold">4 Regional Hospital Centres</span>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Image Card: Aspect-Square Frame per Rule */}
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
                    src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/free-community-medical-camp-group.webp"
                    alt="Free community dental and medical health camp group at Jerush Dentofacial"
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
          SECTION 1: WHAT HAPPENS AT A DENTAL HEALTH CAMP? (#activities)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="activities" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Camp Programme &amp; Workflow
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              What Happens at a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Dental Health Camp?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Each camp can be planned according to the age group, venue, and needs of the community. Core activities are designed to empower participants with clear knowledge.
            </p>
          </div>

          {/* Main Grid: Image on left, 3 Activities on right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Image Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img
                    src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/free-medical-checkup-community-health-camp.webp"
                    alt="Free medical and dental checkup during community health camp"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Right Activity Cards */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {CAMP_ACTIVITIES.map((act, i) => (
                <div
                  key={i}
                  className="bg-slate-50/80 rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-r from-brandSky to-brandBlue text-white font-headline font-bold text-xs flex items-center justify-center shrink-0">
                      {act.step}
                    </span>
                    <div>
                      <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                        {act.title}
                      </h3>
                      <p className="text-xs text-brandBlue font-semibold">
                        {act.lead}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                    {act.desc}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-1.5">
                    {act.keyPoints.map((pt, j) => (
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

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2: WHO CAN BENEFIT FROM A DENTAL HEALTH CAMP? (#beneficiaries)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="beneficiaries" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Community Outreach Scope
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Who Can Benefit From a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Dental Health Camp?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Community dental programmes can serve people of different ages and backgrounds. Activities are customized to the specific needs of each audience.
            </p>
          </div>

          {/* 6 Beneficiaries Grid: Balanced 3x2 Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {BENEFICIARIES.map((ben, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left group"
              >
                <div>
                  <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 mb-4 border border-slate-100 shadow-inner">
                    <img
                      src={ben.image}
                      alt={ben.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mb-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${ben.badgeColor} inline-block`}>
                      {ben.badge}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {ben.title}
                  </h3>
                  <p className="text-xs font-semibold text-brandSky mt-0.5 mb-2.5">
                    {ben.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {ben.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                  <span>{ben.focus}</span>
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3: HOW A DENTAL HEALTH CAMP IS ORGANISED (#organisation)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="organisation" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Organisation &amp; Planning
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              How a Dental Health Camp{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Is Organised
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A successful camp needs planning beyond the examination area. Jerush arranges each programme to make participation comfortable and ensure people receive clear guidance.
            </p>
          </div>

          {/* 5 Step Sequential Journey Cards: Spacious Horizontal Layout */}
          <div className="space-y-6 max-w-5xl mx-auto mb-14">
            {ORGANISING_STEPS.map((st, i) => (
              <div
                key={i}
                className="bg-slate-50/70 rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-lg hover:bg-white transition-all duration-300 flex flex-col md:flex-row items-center gap-6 text-left group"
              >
                {/* Step Image */}
                <div className="w-full md:w-64 lg:w-72 aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 relative shadow-inner">
                  <img
                    src={st.image}
                    alt={st.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1 rounded-xl bg-slate-900/85 backdrop-blur-md text-white font-headline font-black text-xs border border-white/20 shadow-sm">
                      Step {st.num}
                    </span>
                  </div>
                </div>

                {/* Step Content */}
                <div className="flex-1 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-brandSky uppercase tracking-wider">
                      Phase {st.num} of 05
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 group-hover:text-brandBlue transition-colors">
                    {st.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {st.desc}
                  </p>
                  <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-brandBlue">
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                    <span>{st.highlight}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 2 Archival Event Photos from PDF */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl p-3 border border-slate-200/90 shadow-md group">
              <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100">
                <img
                  src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/bladbin-stalin-visiting-medical-camp.webp"
                  alt="Dr. A. Bladbin accompanying Chief Minister M. K. Stalin visiting the Jerush community medical and dental outreach camp"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <p className="text-xs text-slate-600 font-medium mt-3 text-center px-2">
                Hon'ble Chief Minister visiting the Jerush community healthcare and dental screening camp.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-3 border border-slate-200/90 shadow-md group">
              <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100">
                <img
                  src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/dr-stalin-dr-bladbin-jerush-stage.webp"
                  alt="Dr. A. Bladbin on stage during major community healthcare and oral hygiene initiative"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <p className="text-xs text-slate-600 font-medium mt-3 text-center px-2">
                Public healthcare dignitaries and clinical leaders inaugurating dental outreach initiatives.
              </p>
            </div>
          </div>

          {/* Important Advisory Alert Box from PDF */}
          <div className="mt-12 p-6 rounded-3xl bg-amber-50/80 border border-amber-200/90 shadow-xs text-left max-w-4xl mx-auto flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              <strong>Clinical Advisory:</strong> A screening camp is not a substitute for a comprehensive dental examination, and it should not be presented as a guarantee that every oral condition has been detected. Complex diagnostic procedures, such as digital radiographs and 3D imaging, are conducted at our regional hospital centres when indicated.
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 4: SMALL HABITS THAT MAKE A LASTING DIFFERENCE (#habits)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="habits" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Everyday Prevention
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Small Habits That Make a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Lasting Difference
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Dental health camps are an opportunity to reinforce practical everyday habits that support long-term oral health and prevent dental disease.
            </p>
          </div>

          {/* 6 Habits Grid with Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {DAILY_HABITS.map((habit, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left group"
              >
                <div>
                  <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 mb-4 border border-slate-100 shadow-inner relative">
                    <img
                      src={habit.image}
                      alt={habit.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-white font-headline font-bold text-[11px] border border-white/20">
                        Habit 0{i + 1}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {habit.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                    {habit.desc}
                  </p>
                </div>

                <div className="pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                  <span>Daily Prevention Focus</span>
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-slate-500 text-center max-w-2xl mx-auto mt-8">
            These habits can help reduce the risk of common dental problems, while early professional care can help identify conditions that need timely treatment.
          </p>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 5: COMMUNITY IMPACT & OUTREACH HIGHLIGHTS (#community-outreach)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="community-outreach" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Jerush In The Community
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Over Two Decades of{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Community Health Leadership
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Since 1999, Jerush Dentofacial has spearheaded free medical and dental screening camps, public awareness rallies, and rural outreach drives across Tamil Nadu.
            </p>
          </div>

          {/* 4 Community Highlights Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between group">
              <div>
                <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 mb-3.5 border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/medical-awareness-rally-police-department.webp"
                    alt="Medical awareness rally conducted in partnership with police and civic departments"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                  Public Awareness Rallies
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  Organised in partnership with law enforcement and educational institutions to promote anti-tobacco awareness.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] font-semibold text-brandBlue flex items-center justify-between">
                <span>Community Partnership</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-brandSky shrink-0" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between group">
              <div>
                <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 mb-3.5 border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/medical-camp-health-screening-patient-care.webp"
                    alt="Individual patient care and oral health screening at community camp"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                  Compassionate Patient Care
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  Thorough visual oral examinations and personalized guidance delivered by senior dental surgeons and specialists.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] font-semibold text-brandBlue flex items-center justify-between">
                <span>Direct Examination</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-brandSky shrink-0" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between group">
              <div>
                <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 mb-3.5 border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/dr-vijayalaksmi-appreciation-award-medical-camp.webp"
                    alt="Doctors receiving clinical excellence and community service appreciation awards"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                  Outreach Recognition
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  Decades of recognized community service, free checkups, and awards for dedicated clinical volunteerism.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] font-semibold text-brandBlue flex items-center justify-between">
                <span>Civic Excellence</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-brandSky shrink-0" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between group">
              <div>
                <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 mb-3.5 border border-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/community-dentistry/dental-health-camps/jerush-medical-camp-group-photo.webp"
                    alt="Jerush healthcare team and volunteers participating in community outreach"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors">
                  Dedicated Specialist Faculty
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  Experienced dental surgeons and supporting clinical teams actively volunteering across regional communities.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 text-[11px] font-semibold text-brandBlue flex items-center justify-between">
                <span>Volunteer Leadership</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-brandSky shrink-0" />
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/camps"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-headline font-bold text-brandBlue hover:text-brandSky transition-colors"
            >
              <span>Explore Upcoming &amp; Past Community Camps Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 6: FREQUENTLY ASKED QUESTIONS (#faqs)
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
              Everything you need to know about dental health camps, attendee eligibility, screening scope, and organising a programme.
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
          SECTION 7: APPOINTMENT / CAMP ENQUIRY BOOKING FORM
          ══════════════════════════════════════════════════════════════════ */}
      <section id="treatment-appointment-section" className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TreatmentAppointmentForm
            treatmentName="Dental Health Camps"
            title="Organise a Camp or"
            highlightWord="Enquire for Care"
            subtitle="Connect with Jerush's community dentistry team to plan a dental screening camp or schedule a clinical examination."
            features={[
              {
                icon: ShieldCheck,
                title: 'Community Dental Screening',
                desc: 'Professional visual screening and early risk identification for community members.'
              },
              {
                icon: BookOpen,
                title: 'Oral Health Workshops',
                desc: 'Interactive demonstrations on correct brushing, flossing, and balanced dietary habits.'
              },
              {
                icon: Users,
                title: 'School & Corporate Camps',
                desc: 'Customised outreach programmes tailored for schools, colleges, and workplace teams.'
              },
              {
                icon: MapPin,
                title: '4 Regional Centres',
                desc: 'Outreach backed by our hospital bases in Thuckalay - Kanyakumari, Chennai, Trichy, and Dubai.'
              }
            ]}
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 8: UNIFIED SIGNATURE CTA BANNER (With Dr. A. Bladbin per PDF)
          ══════════════════════════════════════════════════════════════════ */}
      <TreatmentCtaBanner
        badgeText="COMMUNITY DENTISTRY & OUTREACH"
        titlePrefix="Bring Oral Health Awareness to"
        highlightWord="Your Community"
        titleSuffix="with Jerush"
        subtitle="Good oral health begins with awareness, prevention and access to appropriate dental care. Through dental health camps, Jerush Dentofacial & Cosmetic Laser Centre aims to encourage healthier habits and help communities understand the importance of timely dental evaluation. Interested in organising a dental health camp for your school, workplace or community? Contact Jerush to discuss your requirements and the programme options available."
        primaryBtnText="Enquire About Dental Camps"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call Outreach Helpline"
        secondaryBtnPhone="+919489160000"
        doctorName="DR. A. BLADBIN"
        doctorRole="Founder & Chief Medical Director"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorAlt="DR. A. BLADBIN - Founder & Chief Medical Director at Jerush Dentofacial"
      />

    </div>
  );
}
