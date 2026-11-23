import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, AlertCircle, ShieldCheck,
  Building2, Users, HeartHandshake, BookOpen, Stethoscope,
  Smile, Award, Check, HelpCircle, AlertTriangle, Sparkles,
  Heart, Activity, Eye
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const STATS = [
  { value: '27+ Years', label: 'Preventive Leadership' },
  { value: '100K+', label: 'Patients Screened' },
  { value: 'All Ages', label: 'Pediatric to Geriatric' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

const TABS = [
  { id: 'essentials', label: 'The Essentials' },
  { id: 'stages', label: 'Life Stages' },
  { id: 'warning-signs', label: 'When to Seek Care' },
  { id: 'professional-care', label: 'Professional Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Essentials of a Healthy Mouth from PDF
const HEALTHY_ESSENTIALS = [
  {
    title: 'Daily Tooth Cleaning',
    lead: 'Brush twice daily with fluoride toothpaste.',
    desc: 'Brush twice a day with fluoride toothpaste and a soft-bristled toothbrush. Use gentle movements and clean all tooth surfaces, including areas near the gumline.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/tooth-cleaning.webp',
    alt: 'Daily tooth cleaning with fluoride toothpaste and soft-bristled toothbrush',
    badge: 'Daily Practice',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    focus: 'Plaque Removal & Enamel Shield'
  },
  {
    title: 'Cleaning Between Teeth',
    lead: 'Daily flossing and interdental cleaning.',
    desc: 'Floss or use suitable interdental cleaners daily to remove plaque from spaces a toothbrush may not reach effectively, safeguarding gum margins.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/cleaning-between-teeth.webp',
    alt: 'Cleaning between teeth using dental floss or interdental brushes',
    badge: 'Interdental Care',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    focus: 'Interdental & Gumline Health'
  },
  {
    title: 'Food Choices for Oral Health',
    lead: 'Balanced diet and regular hydration.',
    desc: 'Limit frequent sugary snacks and drinks. Choose a balanced diet and drink water regularly to support saliva flow, acid neutralisation, and general well-being.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/food-choices.webp',
    alt: 'Nutritious food choices and hydration supporting oral health',
    badge: 'Diet & Nutrition',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    focus: 'Enamel Remineralisation'
  },
  {
    title: 'Routine Dental Visits',
    lead: 'Timely examinations and risk assessment.',
    desc: 'Professional examinations help identify concerns such as tooth decay, gum disease, and unusual oral changes. Your dentist can recommend an ideal recall schedule.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/routine-dental-visit.webp',
    alt: 'Routine dental visit and clinical oral examination',
    badge: 'Clinical Assessment',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    focus: 'Early Detection & Prevention'
  }
];

// 4 Life Stages from PDF
const LIFE_STAGES = [
  {
    stage: 'Children',
    subtitle: 'Early Habits & Pediatric Protection',
    desc: 'Establish brushing habits early, use age-appropriate fluoride toothpaste, supervise brushing until dexterity matures, and arrange dental visits as recommended.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/children.webp',
    alt: 'Children developing healthy oral hygiene habits with early dental care',
    badge: 'Pediatric Care',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    focus: 'Primary Teeth & Cavity Shield'
  },
  {
    stage: 'Teenagers',
    subtitle: 'Appliance Hygiene & Diet Control',
    desc: 'Pay special attention to meticulous oral hygiene around braces or aligners, reduce frequent sugary drinks and snacks, and protect active teeth with mouthguards.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/teenagers.webp',
    alt: 'Teenagers maintaining excellent oral hygiene around braces and aligners',
    badge: 'Adolescent Care',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    focus: 'Orthodontic & Enamel Care'
  },
  {
    stage: 'Adults',
    subtitle: 'Gum Health & Restorative Longevity',
    desc: 'Maintain gum health, address tooth sensitivity promptly, and seek clinical advice about grinding, clenching, or restoring worn dental fillings and crowns.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/adults.webp',
    alt: 'Adults receiving comprehensive gum care and restorative dental evaluations',
    badge: 'Adult Wellness',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    focus: 'Periodontal & Bite Integrity'
  },
  {
    stage: 'Older Adults',
    subtitle: 'Geriatric Comfort & Denture Care',
    desc: 'Give additional attention to dry mouth symptoms, root surface recession, denture maintenance, and adapting cleaning techniques for optimal daily comfort.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/older-adults.webp',
    alt: 'Older adults receiving gentle oral health care and denture support',
    badge: 'Geriatric Health',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    focus: 'Comfort, Function & Nutrition'
  }
];

// 6 Warning Signs from PDF Table
const WARNING_SIGNS = [
  {
    num: '01',
    sign: 'Bleeding or Swollen Gums',
    why: 'May indicate gum inflammation (gingivitis) or progressing periodontal disease requiring professional scaling.',
    icon: Activity,
    badge: 'Periodontal Health',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    action: 'Gingival Assessment'
  },
  {
    num: '02',
    sign: 'Toothache or Persistent Sensitivity',
    why: 'May be associated with tooth decay, cracked tooth structure, leaking restorations, or pulp inflammation.',
    icon: AlertTriangle,
    badge: 'Restorative / Endodontic',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    action: 'Dental Pulp Evaluation'
  },
  {
    num: '03',
    sign: 'Persistent Bad Breath (Halitosis)',
    why: 'Can stem from oral bacteria, periodontal pockets, or non-oral medical causes requiring clinical evaluation.',
    icon: Stethoscope,
    badge: 'Microbial Health',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    action: 'Bacterial Load Screening'
  },
  {
    num: '04',
    sign: 'Loose Teeth or Changes in Bite',
    why: 'Requires prompt dental examination to evaluate underlying bone support, occlusal trauma, or periodontitis.',
    icon: ShieldCheck,
    badge: 'Occlusion & Stability',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    action: 'Bone & Bite Evaluation'
  },
  {
    num: '05',
    sign: 'Mouth Ulcer Lasting More Than Three Weeks',
    why: 'Any persistent ulcer that fails to heal after three weeks warrants an urgent professional soft tissue evaluation.',
    icon: AlertCircle,
    badge: 'Soft Tissue Alert',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    action: 'Urgent Mucosal Check'
  },
  {
    num: '06',
    sign: 'Unexplained Red or White Patches or a Lump',
    why: 'Should be examined clinically and histopathologically, especially if persistent, painless, or changing in size.',
    icon: Eye,
    badge: 'Oral Pathology',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    action: 'Histopathology Screen'
  }
];

// 4 Professional Care Steps from PDF
const PROFESSIONAL_CARE_STEPS = [
  {
    num: '01',
    title: 'Reviewing Your Oral Health',
    desc: 'Your dentist discusses your daily habits, concerns, diet, and relevant dental or medical history to establish a baseline.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/oral-health-review.webp',
    alt: 'Dentist reviewing oral health history and patient habits',
    highlight: 'Comprehensive Medical & Lifestyle Review'
  },
  {
    num: '02',
    title: 'Checking Teeth and Gums',
    desc: 'The clinical examination looks for signs of decay, gum disease, tooth wear patterns, and changes in the oral mucosa.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/checking-teeth.webp',
    alt: 'Dentist conducting detailed clinical examination of teeth and gums',
    highlight: 'Meticulous Dental & Soft Tissue Screening'
  },
  {
    num: '03',
    title: 'Recommending Appropriate Care',
    desc: 'You receive clear guidance on brushing techniques, interdental cleaning, dietary tips, and preventive in-clinic treatments.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/appropriate-care.webp',
    alt: 'Dentist recommending appropriate preventive oral care and demonstrations',
    highlight: 'Personalised Preventive Recommendations'
  },
  {
    num: '04',
    title: 'Planning Further Treatment',
    desc: 'If a clinical concern is identified, your dentist explains options, diagnostic imaging needs, and specialist pathways.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-health-care/treatment-planning.webp',
    alt: 'Dentist explaining transparent treatment planning options',
    highlight: 'Transparent Treatment Protocols'
  }
];

// 7 FAQs from PDF
const FAQS = [
  {
    q: 'How many times should I brush my teeth each day?',
    a: 'Brush twice daily with fluoride toothpaste. Take care to clean all tooth surfaces gently and follow your dentist\'s advice if you have specific oral health concerns.'
  },
  {
    q: 'Is brushing enough to keep my mouth healthy?',
    a: 'Brushing is essential, but cleaning between your teeth, maintaining a balanced diet and attending regular dental examinations are also important.'
  },
  {
    q: 'Why do my gums bleed when I brush?',
    a: 'Bleeding can be a sign of gum inflammation (gingivitis), although other causes are possible. Arrange a dental examination if it continues rather than avoiding the affected area when cleaning.'
  },
  {
    q: 'Does everyone need professional dental cleaning?',
    a: 'Not necessarily at the same frequency. Your dentist can determine whether cleaning is needed based on plaque and tartar accumulation and the condition of your gums.'
  },
  {
    q: 'How can I protect my child\'s teeth?',
    a: 'Encourage twice-daily brushing with age-appropriate fluoride toothpaste, supervise brushing when needed, limit frequent sugary foods and drinks, and arrange dental visits as recommended.'
  },
  {
    q: 'Can poor oral health affect general health?',
    a: 'Oral diseases can affect eating, speaking, comfort and quality of life. Some oral conditions are also associated with broader health concerns, so persistent symptoms deserve appropriate medical and dental attention.'
  },
  {
    q: 'When should I book an oral health appointment?',
    a: 'Arrange a visit if you have tooth pain, bleeding gums, persistent sensitivity, recurring ulcers or other unexplained changes. Regular preventive visits are also valuable even when you have no noticeable symptoms.'
  }
];

export default function OralHealthCarePage() {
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
      <title>Oral Health Care | Preventive Dentistry | Jerush</title>
      <meta
        name="description"
        content="Learn how to maintain healthy teeth and gums with oral hygiene guidance, preventive dental care and professional examinations at Jerush Dentofacial & Cosmetic Laser Centre."
      />
      <meta
        name="keywords"
        content="Oral health care, Oral hygiene, preventive dental care, healthy teeth and gums, dental health education, oral care routine, routine dental examination, Tamil Nadu, Kanyakumari, Chennai, Trichy"
      />
      <link rel="canonical" href="https://jerushdentofacial.com/dental-care/community-dentistry/oral-health-care" />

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
          { label: 'Oral Health Care' }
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
                  Oral Health Care:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Protecting Your Smile at Every Stage of Life
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Oral health care involves the everyday habits, preventive measures and professional dental services that help keep the teeth, gums and other oral tissues healthy. Good oral health supports comfortable eating, clear speech and overall well-being.
                </p>
                <div className="mt-4 p-4.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    From brushing correctly to recognising early signs of dental problems, small steps can make a meaningful difference over time. At Jerush Dentofacial &amp; Cosmetic Laser Centre, oral health care focuses on promoting preventive habits, improving awareness and helping individuals understand when professional dental attention may be needed.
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
                  <span>Book Oral Health Consultation</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </button>

                <a
                  href="tel:+919489160000"
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-full border border-slate-300 hover:border-brandSky bg-white hover:bg-slate-50 text-slate-800 font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-all group"
                >
                  <Phone className="w-4 h-4 text-brandBlue group-hover:scale-110 transition-transform" />
                  <span>Call Dental Helpline</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-semibold">Evidence-Based Prevention</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brandBlue shrink-0" />
                  <span className="font-semibold">Life-Stage Dental Guidance</span>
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
                    src="/images/medical-services/dental-care/community-dentistry/oral-health-care/community-oral-health-care.webp"
                    alt="Comprehensive community oral health care at Jerush Dentofacial"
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
          SECTION 1: THE ESSENTIALS OF A HEALTHY MOUTH (#essentials)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="essentials" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Daily Foundations
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              The Essentials of a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Healthy Mouth
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              A healthy smile depends on more than brushing alone. Caring for the teeth, gums and oral tissues together helps reduce the risk of common dental problems.
            </p>
          </div>

          {/* 4 Essentials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HEALTHY_ESSENTIALS.map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left group"
              >
                <div>
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 mb-4 border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mb-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${item.badgeColor} inline-block`}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs font-semibold text-brandSky mt-0.5 mb-2.5">
                    {item.lead}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                  <span>{item.focus}</span>
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2: ORAL CARE AT EVERY STAGE OF LIFE (#stages)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="stages" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Lifespan Dentistry
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Oral Care at{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Every Stage of Life
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Oral health needs change with age, dental development and individual circumstances. Personalised care supports lifelong comfort and functional oral health.
            </p>
          </div>

          {/* 4 Life Stages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {LIFE_STAGES.map((stg, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left group"
              >
                <div>
                  <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 mb-4 border border-slate-100 shadow-inner">
                    <img
                      src={stg.image}
                      alt={stg.alt}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mb-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${stg.badgeColor} inline-block`}>
                      {stg.badge}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                    {stg.stage}
                  </h3>
                  <p className="text-xs font-semibold text-brandSky mt-0.5 mb-2.5">
                    {stg.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {stg.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                  <span>{stg.focus}</span>
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3: RECOGNISING WHEN YOUR MOUTH NEEDS ATTENTION (#warning-signs)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="warning-signs" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Warning Indicators
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              Recognising When Your Mouth{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Needs Attention
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Some dental problems begin quietly, while others produce noticeable symptoms. Knowing when to seek help can prevent unnecessary complications and tooth loss.
            </p>
          </div>

          {/* Feature Showcase Banner with 16:9 Image */}
          <div className="rounded-3xl bg-slate-50/80 border border-slate-200/90 shadow-sm p-6 sm:p-8 mb-10 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 rounded-2xl overflow-hidden aspect-video bg-white border border-slate-200/80 shadow-inner">
                <img
                  src="/images/medical-services/dental-care/community-dentistry/oral-health-care/oral-care-all-age-group.webp"
                  alt="Oral health care consultation and clinical examination across all age groups"
                  className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="lg:col-span-7 text-left space-y-3.5">
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline">
                  Early Detection Protocol
                </span>
                <h3 className="font-headline font-bold text-xl sm:text-2xl text-slate-900 leading-snug">
                  Timely Intervention Protects Your Natural Teeth
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Regular self-checks and being aware of early changes in your mouth are crucial. If you notice any persistent discomfort, swelling, or changes in how your bite feels, prompt clinical examination avoids complex restorative or surgical treatments later.
                </p>
                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-3 text-xs sm:text-sm text-amber-950 leading-relaxed">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Clinical Notice:</strong> Do not rely on home remedies alone for ongoing symptoms. Seek prompt dental advice when a problem persists, worsens or interferes with eating and speaking.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 6 Diagnostic Warning Cards Grid: Balanced 3x2 Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {WARNING_SIGNS.map((item, i) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={i}
                  className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-brandBlue group-hover:bg-gradient-to-r group-hover:from-brandSky group-hover:to-brandBlue group-hover:text-white transition-all shadow-xs">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {item.sign}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5">
                      <strong className="text-slate-800 font-semibold block text-xs uppercase tracking-wider text-slate-500 mb-1">
                        Clinical Significance:
                      </strong>
                      {item.why}
                    </p>
                  </div>

                  <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                    <span>{item.action}</span>
                    <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 4: HOW PROFESSIONAL ORAL HEALTH CARE CAN HELP (#professional-care)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="professional-care" className="py-16 sm:py-20 border-b border-slate-200/70 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider block font-headline mb-2">
              Clinical Excellence &amp; Workflow
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-headline text-slate-900 leading-[1.4] tracking-tight"
            >
              How Professional Oral Health{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Care Can Help
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Depending on your needs, a dental visit may involve preventive guidance, a routine examination, professional cleaning or treatment for an identified condition.
            </p>
          </div>

          {/* 4 Professional Care Steps: Spacious Horizontal Cards with 1:1 Square Images */}
          <div className="space-y-6 max-w-5xl mx-auto mb-10">
            {PROFESSIONAL_CARE_STEPS.map((st, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col md:flex-row items-center gap-6 text-left group"
              >
                {/* Step Image: 1:1 Aspect-Square matches native 768x768 */}
                <div className="w-full md:w-56 lg:w-60 aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shrink-0 relative shadow-inner">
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
                      Care Phase {st.num} of 04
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

          {/* Individualised Care Notice from PDF */}
          <div className="mt-8 p-5 rounded-2xl bg-white border border-slate-200/90 text-center max-w-3xl mx-auto shadow-xs text-xs sm:text-sm text-slate-600">
            <strong>Personalised Care Schedules:</strong> The care recommended will depend on your findings. Not everyone needs the same treatments or the same schedule of dental visits.
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 5: FREQUENTLY ASKED QUESTIONS (#faqs)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="faqs" className="py-16 sm:py-20 border-b border-slate-200/70 bg-white">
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
              Answers to everyday questions about oral hygiene routines, brushing techniques, gum bleeding, and dental appointments.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className="bg-slate-50/70 rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-all duration-200"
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
                        <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200/70">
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
          SECTION 6: CONSULTATION BOOKING FORM
          ══════════════════════════════════════════════════════════════════ */}
      <section id="treatment-appointment-section" className="py-16 sm:py-20 bg-slate-50/60 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TreatmentAppointmentForm
            treatmentName="Oral Health Care"
            title="Book Your Comprehensive"
            highlightWord="Oral Health Consultation"
            subtitle="Schedule an evaluation with Jerush's dental surgeons to review your oral hygiene, examine your teeth and gums, and receive tailored preventive advice."
            features={[
              {
                icon: ShieldCheck,
                title: 'Comprehensive Examination',
                desc: 'Thorough evaluation of teeth, gums, enamel wear, and oral mucosal tissues.'
              },
              {
                icon: BookOpen,
                title: 'Personalised Hygiene Coaching',
                desc: 'Practical demonstrations on brushing, flossing, and dietary habits tailored to your lifestyle.'
              },
              {
                icon: Users,
                title: 'Life-Stage Care Pathways',
                desc: 'Specialised preventive protocols for children, adolescents, adults, and seniors.'
              },
              {
                icon: MapPin,
                title: '4 Regional Hospital Centres',
                desc: 'World-class hospital care across Thuckalay - Kanyakumari, Chennai, Trichy, and Dubai.'
              }
            ]}
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 7: UNIFIED SIGNATURE CTA BANNER (With Dr. C. Binila Bladbin per PDF)
          ══════════════════════════════════════════════════════════════════ */}
      <TreatmentCtaBanner
        badgeText="PREVENTIVE & COMMUNITY DENTISTRY"
        titlePrefix="Make Oral Health Part of Your"
        highlightWord="Everyday Routine"
        titleSuffix="with Jerush"
        subtitle="Healthy teeth and gums are supported by consistent daily care, preventive guidance and timely professional attention. At Jerush Dentofacial & Cosmetic Laser Centre, oral health care helps patients understand their needs and take practical steps towards maintaining a healthy mouth. Book a dental consultation to discuss your oral health concerns and receive guidance suited to your needs."
        primaryBtnText="Book Oral Health Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call Hospital Helpline"
        secondaryBtnPhone="+919489160000"
        doctorName="DR. C. BINILA BLADBIN"
        doctorRole="Director & Oral Surgeon"
        doctorImage="/images/doctors/dr-binila-portrait.webp"
        doctorAlt="DR. C. BINILA BLADBIN - Director & Oral Surgeon at Jerush Dentofacial"
      />

    </div>
  );
}
