import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Shield, Info,
  Stethoscope, ScanLine, HeartPulse, AlertTriangle, Check,
  Eye, FileText, Ban, Wine, Cigarette, HelpCircle
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: 'Early Detection', label: 'Oral Potentially Malignant Disorders (OPMDs)' },
  { value: 'Tissue Biopsy', label: 'Histopathological Staging When Indicated' },
  { value: 'Habit Support', label: 'Areca Nut & Tobacco Cessation Guidance' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'opmd-conditions', label: 'OPMD Lesions' },
  { id: 'clinical-decision', label: 'Clinical Protocol' },
  { id: 'risk-reduction', label: 'Risk Reduction' },
  { id: 'warning-signs', label: 'Red Flags' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'related-treatments', label: 'Related Care' },
  { id: 'faqs', label: 'FAQs' }
];

// Section 1: Oral Changes That May Need Further Investigation (Exact Conditions from PDF Pages 1 & 2)
const OPMD_CONDITIONS = [
  {
    title: 'Oral Leukoplakia',
    subtitle: 'Persistent White Mucosal Patches',
    desc: 'A persistent white patch inside the mouth that cannot be explained by another specific condition. Some patches require a biopsy to check for abnormal cellular changes.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/oral-leukoplakia.webp',
    alt: 'Oral leukoplakia persistent white patch on oral mucosal lining',
    badge: 'White Patch',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    clinicalNote: 'Cannot be rubbed off; requires histopathological evaluation to exclude dysplasia or malignancy.'
  },
  {
    title: 'Oral Erythroplakia',
    subtitle: 'High-Risk Velvety Red Patches',
    desc: 'A red patch that cannot be readily attributed to another condition. It warrants prompt professional evaluation because some lesions have a significant risk of containing severe cellular abnormalities.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/oral-erythroplakia.webp',
    alt: 'Oral erythroplakia velvety red patch requiring prompt clinical evaluation',
    badge: 'Red Patch',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    clinicalNote: 'Carries elevated premalignant risk; prompt tissue biopsy and specialist staging are strongly advised.'
  },
  {
    title: 'Oral Submucous Fibrosis (OSF)',
    subtitle: 'Fibrotic Tissue Stiffness & Trismus',
    desc: 'A chronic condition associated particularly with areca nut and betel quid use. It can cause stiffness of the oral tissues, burning sensations and difficulty opening the mouth.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/oral-submucous-fibrosis.webp',
    alt: 'Oral submucous fibrosis mucosal blanching and mouth opening restriction',
    badge: 'Tissue Fibrosis',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    clinicalNote: 'Characterised by loss of mucosal elasticity, vertical fibrous bands, and progressive restricted jaw opening.'
  },
  {
    title: 'Selected Oral Lichen Planus & Related Lesions',
    subtitle: 'Chronic Inflammatory Mucosal Disorders',
    desc: 'Some inflammatory conditions affecting the oral lining need symptom management and continued observation, particularly when persistent or erosive changes are present.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/oral-lichen-planus.webp',
    alt: 'Oral lichen planus lacy white striations and erosive mucosal changes',
    badge: 'Inflammatory Lesion',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200',
    clinicalNote: 'Erosive and atrophic variants warrant regular clinical surveillance and targeted topical therapy.'
  }
];

// Section 2: How Management Is Decided (Exact 5 Steps from PDF Page 2)
const CLINICAL_STEPS = [
  {
    step: '01',
    title: 'Detailed Oral Examination',
    subtitle: 'Systematic Mucosal Mapping',
    desc: 'The clinician checks the affected area, surrounding tissues and any changes in colour, texture, thickness or surface.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/oral-examination.webp',
    alt: 'Specialist conducting detailed clinical examination of oral mucosa and surrounding tissues',
    keyPoint: 'Comprehensive visual and tactile mapping of tongue, floor of mouth, cheeks, and palate'
  },
  {
    step: '02',
    title: 'Risk-Factor Review',
    subtitle: 'Comprehensive Lifestyle History',
    desc: 'Tobacco use, areca nut or betel quid chewing, alcohol consumption and other relevant medical or lifestyle factors are discussed.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/risk-factor-review.webp',
    alt: 'Clinician conducting structured risk factor review and habit assessment with patient',
    keyPoint: 'Detailed review of duration, frequency, and specific irritants influencing oral mucosal health'
  },
  {
    step: '03',
    title: 'Biopsy When Indicated',
    subtitle: 'Precision Tissue Staging',
    desc: 'A tissue sample may be needed to establish the diagnosis and determine whether dysplasia or cancerous changes are present.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/biopsy-when-indicated.webp',
    alt: 'Biopsy procedure when indicated for definitive histopathological diagnosis',
    keyPoint: 'Gentle, minimally invasive biopsy sent for expert histopathological grading of dysplasia'
  },
  {
    step: '04',
    title: 'Treatment or Surveillance',
    subtitle: 'Tailored Intervention Strategy',
    desc: 'Depending on the findings, management may involve removing contributing irritants, habit-cessation support, treating symptoms, surgical removal of selected lesions or specialist referral.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/treatment-or-surveillance.webp',
    alt: 'Personalised treatment plan or surveillance protocol tailored to clinical biopsy findings',
    keyPoint: 'Tailored options ranging from medical therapy and laser excision to close active surveillance'
  },
  {
    step: '05',
    title: 'Ongoing Reviews',
    subtitle: 'Scheduled Long-Term Monitoring',
    desc: 'Regular follow-up helps identify changes or recurrence. The review schedule depends on the diagnosis and individual risk.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/ongoing-reviews.webp',
    alt: 'Follow-up clinical appointment for ongoing surveillance and review of oral lesion',
    keyPoint: 'Rigorous review calendar established according to lesion classification and risk profile'
  }
];

// Section 3: Reducing Risk and Protecting Oral Health (Exact 6 Measures from PDF Page 3)
const RISK_REDUCTION_MEASURES = [
  {
    title: 'Stop Smoking & Avoid Smokeless Tobacco',
    subtitle: 'Eliminate Harmful Nitrosamines',
    desc: 'Stop smoking and avoid smokeless tobacco products completely, including bidi, cigars, gutkha, and snuff.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/stop-smoking.webp',
    alt: 'Stopping all smoking and smokeless tobacco products to protect oral mucosal cells',
    tip: 'Tobacco cessation dramatically halts mutagenic damage and encourages tissue recovery'
  },
  {
    title: 'Avoid Areca Nut, Betel Nut & Gutka',
    subtitle: 'Halt Fibrotic Transformation',
    desc: 'Avoid areca nut, betel nut and gutka, including products marketed as tobacco-free or natural herbal mixes.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/avoid-areca-nut.webp',
    alt: 'Avoiding areca nut and betel quid to prevent oral submucous fibrosis progression',
    tip: 'Arecoline triggers collagen cross-linking; stopping prevents worsening mouth stiffness'
  },
  {
    title: 'Avoid or Reduce Alcohol Consumption',
    subtitle: 'Lower Synergistic Carcinogenic Risk',
    desc: 'Avoid or reduce alcohol and discuss relevant risks with your clinician, especially if combined with prior tobacco use.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/avoid-or-reduce-alcohol.webp',
    alt: 'Reducing or avoiding alcohol to prevent synergistic mucosal irritation and risk',
    tip: 'Alcohol dehydrates mucosa and increases its permeability to toxic chemicals'
  },
  {
    title: 'Follow Advice on Oral Hygiene & Medication',
    subtitle: 'Support Gentle Mucosal Repair',
    desc: 'Follow advice on oral hygiene and any prescribed treatment using ultra-soft brushes and non-irritating rinses.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/follow-advice-on-oral-hygiene.webp',
    alt: 'Maintaining gentle oral hygiene and taking prescribed topical and medical therapies',
    tip: 'Adhere consistently to all prescribed topical corticosteroids or antioxidant therapies'
  },
  {
    title: 'Attend All Recommended Follow-up Visits',
    subtitle: 'Early Detection of Any Recurrence',
    desc: 'Attend all recommended follow-up appointments diligently, even if the lesion is completely painless and quiet.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/follow-up-appointments.webp',
    alt: 'Attending regular follow-up appointments for ongoing surveillance of oral lesions',
    tip: 'Potentially malignant lesions frequently remain painless despite subtle histological shifts'
  },
  {
    title: 'Seek Prompt Review for Any Tissue Changes',
    subtitle: 'Act Swiftly on New Symptoms',
    desc: 'Seek prompt review if a lesion grows, changes colour, develops an ulcer, hardens, or begins bleeding.',
    image: '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/prompt-review.webp',
    alt: 'Specialist consultation for prompt clinical review of lesion changes or new symptoms',
    tip: 'Do not wait for scheduled routine dates if you notice visual or textural changes'
  }
];

// Section 4: Warning Signs & Red Flags (From PDF Pages 3 & 4)
const RED_FLAG_SYMPTOMS = [
  'A persistent mouth ulcer or sore lasting more than 3 weeks without healing',
  'An unexplained red, white, or mixed velvety patch inside the oral cavity',
  'A new lump, nodule, or localized area of tissue thickening or induration',
  'Progressive difficulty opening the mouth (trismus), chewing, or swallowing',
  'Unexplained bleeding, numbness, or persistent tingling in the lips or mouth'
];

// Section: Related Treatments
const RELATED_TREATMENTS = [
  {
    title: 'Oral Disease Management',
    desc: 'Comprehensive clinical evaluation, targeted relief, and ongoing medical management for recurring mouth ulcers, burning sensations, and chronic oral lesions.',
    image: '/images/medical-services/dental-care/oral-medicine/oral-disease-management/oral-disease-management.webp',
    alt: 'Oral disease management clinical consultation and mucosal examination',
    link: '/dental-care/oral-medicine/oral-disease-management',
    badge: 'Oral Medicine',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Oral Cancer Screening',
    desc: 'Specialist comprehensive screening and visual examination designed for early detection of premalignant and malignant oral mucosal changes.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
    alt: 'Clinical examination and visual screening for oral cancer and precancerous lesions',
    link: '/dental-care/community-dentistry/oral-cancer-screening',
    badge: 'Cancer Screening',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'Cyst & Tumour Surgery',
    desc: 'Specialist oral and maxillofacial surgical management, advanced imaging, and histological evaluation of abnormal jaw and soft tissue lesions.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
    alt: 'Maxillofacial diagnosis and surgical management of oral and jawbone lesions',
    link: '/dental-care/oral-maxillofacial-care/cyst-tumour-surgery',
    badge: 'Maxillofacial Surgery',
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

// FAQs (Exact 7 Questions and Answers from PDF Page 4)
const FAQS = [
  {
    q: '1. Does a precancerous oral lesion mean I have oral cancer?',
    a: 'No. A potentially malignant lesion is associated with an increased risk, but it is not the same as a cancer diagnosis. Examination and, when needed, biopsy help clarify the condition.'
  },
  {
    q: '2. Will every white patch need a biopsy?',
    a: 'Not every white patch does. The decision depends on its clinical appearance, persistence, suspected cause and other risk factors. Some lesions need tissue testing to establish a diagnosis.'
  },
  {
    q: '3. Can these lesions be treated?',
    a: 'Yes, management options are available, but the appropriate approach depends on the specific condition and its biopsy findings. Some lesions may be removed, while others require monitoring and risk-factor management.'
  },
  {
    q: '4. Can oral lesions return after treatment?',
    a: 'Yes. Some conditions can recur or new lesions can develop. Continued monitoring is important even after treatment or removal.'
  },
  {
    q: '5. Is oral submucous fibrosis a potentially malignant condition?',
    a: 'Yes. It is recognised as an oral potentially malignant disorder. Early evaluation, stopping areca nut use and following the recommended treatment and surveillance plan are important.'
  },
  {
    q: '6. Are regular follow-up visits necessary if the lesion is not painful?',
    a: 'Yes. Potentially malignant oral lesions can be painless. Follow-up helps detect changes that may not be obvious to the patient.'
  },
  {
    q: '7. Which specialist should I consult?',
    a: 'An oral medicine specialist or an appropriately qualified oral and maxillofacial specialist can evaluate suspicious oral lesions and arrange further investigations or referral when needed.'
  }
];

export default function PrecancerousOralLesionsPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'opmd-conditions',
    'clinical-decision',
    'risk-reduction',
    'warning-signs',
    'regional-centres',
    'related-treatments',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Precancerous Oral Lesion Management | Jerush Oral Medicine';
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
          { label: 'Oral Medicine', path: '/dental-care/oral-medicine' },
          { label: 'Precancerous Lesions', active: true }
        ]}
        title="Management of Precancerous Oral Lesions"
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
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 border border-sky-200 text-brandBlue text-xs font-bold uppercase tracking-wider font-headline">
                <ShieldCheck className="w-4 h-4 text-brandSky" />
                Specialist Oral Medicine & Pathology Care
              </div>

              {/* Two-Color Title with Strict 1.40 Line-Height */}
              <h1
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Management of Precancerous Oral Lesions:{' '}
                <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Clinical Diagnosis, Staging & Proactive Surveillance
                </span>
              </h1>

              {/* Paragraph from PDF Page 1 */}
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                Precancerous oral lesions are changes in the lining of the mouth that may carry an increased risk of developing into oral cancer. Not every lesion becomes cancerous, but identifying suspicious changes early is vital for deciding whether monitoring, treatment or further investigation is needed.
              </p>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                At <strong className="text-slate-900 font-semibold">Jerush Dentofacial & Cosmetic Laser Centre</strong>, management focuses on evaluating abnormal oral tissues, identifying potential risk factors and arranging appropriate treatment or specialist referral when required.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-3 sm:gap-4 items-center">
                <button
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-sm sm:text-base shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  Book Specialist Consultation
                </button>
                <a
                  href="tel:+919489160055"
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-white border border-slate-200 text-slate-700 font-headline font-bold text-sm sm:text-base hover:bg-slate-50 hover:border-slate-300 hover:text-brandBlue shadow-sm transition-all"
                >
                  <Phone className="w-4 h-4 text-brandSky" />
                  +91 94891 60055
                </a>
              </div>

              {/* Trust Badges Bar */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-slate-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  <span>Oral Medicine Specialists</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  <span>Biopsy & Histology Staging</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  <span>Long-Term Surveillance</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Hero Image Card (aspect-square with NO text/pill overlays inside image) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="relative w-full max-w-[420px] rounded-3xl p-2.5 bg-gradient-to-b from-white via-white to-sky-50/50 shadow-2xl shadow-sky-950/10 border border-slate-200/80 group">
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
                  <img
                    src="/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/precancerous-oral-lesions.webp"
                    alt="Oral medicine specialist examining a potentially malignant lesion inside the mouth"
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
        treatmentName="Management of Precancerous Oral Lesions"
        title="Book an Oral Medicine Consultation"
        highlightWord="For Early Evaluation"
        subtitle="Schedule a comprehensive oral mucosal examination, risk-factor assessment, or precision tissue biopsy consultation across our 4 regional centres."
        features={[
          {
            icon: Stethoscope,
            title: 'Oral Medicine Specialists',
            desc: 'Systematic mucosal mapping and clinical staging supervised by hospital oral medicine specialists.'
          },
          {
            icon: ShieldCheck,
            title: 'Diagnostic Biopsy Staging',
            desc: 'Gentle, minimally invasive tissue sampling and histopathological testing when indicated.'
          },
          {
            icon: HeartPulse,
            title: 'Habit-Cessation Support',
            desc: 'Compassionate, evidence-based guidance to stop areca nut, betel quid, gutka, and tobacco use.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Specialist consultations available across Thuckalay, Chennai, Trichy, and Fujairah UAE.'
          }
        ]}
      />

      {/* ─── KEY STATS & COUNTER BAR (Unified Navy-to-Royal Gradient) ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {KEY_STATS.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`flex flex-col items-center justify-center ${idx > 0 && idx % 2 === 0 ? 'pt-6 lg:pt-0' : ''}`}
              >
                <span className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                  {stat.value}
                </span>
                <span className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STICKY SUB-NAVIGATION PILL BAR ─── */}
      <TreatmentSectionNav
        tabs={NAVIGATION_TABS}
        activeTab={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: ORAL CHANGES THAT MAY NEED FURTHER INVESTIGATION (#opmd-conditions) ─── */}
      <section id="opmd-conditions" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-brandBlue text-xs font-bold uppercase tracking-wider font-headline">
              <AlertCircle className="w-3.5 h-3.5 text-brandSky" />
              Oral Potentially Malignant Disorders (OPMDs)
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Oral Changes That May Need{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Further Specialist Investigation
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Several conditions are classified as oral potentially malignant disorders (OPMDs). They do not automatically mean cancer is present, but they may require careful evaluation and long-term monitoring.
            </p>
          </div>

          {/* Featured Overview Card with several-conditions.webp */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-5 aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
              <img
                src="/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/several-conditions.webp"
                alt="Clinical evaluation of oral potentially malignant disorders and mucosal variations"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs font-bold font-headline">
                <ShieldCheck className="w-3.5 h-3.5" />
                Specialist Diagnostic Mapping
              </div>
              <h3 className="font-headline font-bold text-xl sm:text-2xl text-slate-900 leading-snug">
                Understanding Potentially Malignant Mucosal Changes
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Oral mucosal tissues constantly renew themselves. Chronic mechanical irritation, tobacco exposure, areca nut chewing, or underlying immune triggers can disrupt cellular maturation, leading to persistent colour shifts, hyperkeratinisation, or mucosal thinning that require precise clinical differentiation.
              </p>
              <div className="pt-2 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
                <span className="px-3 py-1 bg-slate-100 rounded-lg">White Patches</span>
                <span className="px-3 py-1 bg-slate-100 rounded-lg">Red Velvety Patches</span>
                <span className="px-3 py-1 bg-slate-100 rounded-lg">Fibrotic Blanching</span>
                <span className="px-3 py-1 bg-slate-100 rounded-lg">Erosive Striations</span>
              </div>
            </div>
          </motion.div>

          {/* 4 OPMD Condition Cards (768x768 Square Images) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {OPMD_CONDITIONS.map((cond, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col overflow-hidden group"
              >
                {/* Clean Frame-Focused Square Image */}
                <div className="aspect-square bg-slate-100 overflow-hidden relative">
                  <img
                    src={cond.image}
                    alt={cond.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                {/* Content Box */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold font-headline border mb-2 ${cond.badgeColor}`}>
                      {cond.badge}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {cond.title}
                    </h3>
                    <p className="text-xs text-brandBlue font-semibold mb-2">
                      {cond.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {cond.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-[11px] text-slate-500 font-medium italic">
                      <strong className="text-slate-700 not-italic">Clinical Note: </strong>
                      {cond.clinicalNote}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: HOW MANAGEMENT IS DECIDED (#clinical-decision) ─── */}
      <section id="clinical-decision" className="py-12 sm:py-16 bg-white border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-brandBlue text-xs font-bold uppercase tracking-wider font-headline">
              <Stethoscope className="w-3.5 h-3.5 text-brandSky" />
              Comprehensive Clinical Protocol
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              How Management Is Decided:{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Diagnostic Staging & Care Pathways
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Treatment is individualised according to the lesion's appearance, location, clinical findings and biopsy results where indicated.
            </p>
          </div>

          {/* 5 Step Cards (768x768 Square Images) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {CLINICAL_STEPS.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="bg-slate-50/70 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col overflow-hidden group"
              >
                {/* Clean Frame-Focused Square Image */}
                <div className="aspect-square bg-slate-100 overflow-hidden relative">
                  <img
                    src={step.image}
                    alt={step.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                {/* Content Box */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-brandBlue text-white text-xs font-black font-headline">
                        {step.step}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brandBlue font-headline">
                        Phase {step.step}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs text-brandSky font-semibold mb-2">
                      {step.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {step.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60">
                    <p className="text-[11px] text-slate-500 font-medium">
                      <strong className="text-slate-700">Clinical Focus: </strong>
                      {step.keyPoint}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: REDUCING RISK AND PROTECTING ORAL HEALTH (#risk-reduction) ─── */}
      <section id="risk-reduction" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-brandBlue text-xs font-bold uppercase tracking-wider font-headline">
              <Shield className="w-3.5 h-3.5 text-brandSky" />
              Preventive Habits & Lifestyle Support
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Reducing Risk & Protecting Oral Health:{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Essential Preventive Measures
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Lifestyle changes are an important part of managing potentially malignant oral conditions, although they do not replace examination or recommended treatment.
            </p>
          </div>

          {/* 6 Habit Cards (768x768 Square Images) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {RISK_REDUCTION_MEASURES.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col overflow-hidden group"
              >
                {/* Clean Frame-Focused Square Image */}
                <div className="aspect-square bg-slate-100 overflow-hidden relative">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                {/* Content Box */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-brandBlue font-semibold mb-2">
                      {item.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{item.tip}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: WARNING SIGNS & RED FLAGS (#warning-signs) ─── */}
      <section id="warning-signs" className="py-12 sm:py-16 bg-white border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold uppercase tracking-wider font-headline">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              When to Seek Immediate Medical Attention
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Do Not Wait for Pain to Develop:{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 bg-clip-text text-transparent">
                Critical Warning Signs & Red Flags
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Do not wait for pain to develop. A persistent mouth ulcer lasting more than three weeks, an unexplained red or white patch, a lump or progressive difficulty opening the mouth should be examined promptly.
            </p>
          </div>

          {/* Banner Card featuring don't-wait-for-pain.webp (1024x512) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-br from-rose-50/60 via-slate-50/70 to-amber-50/40 rounded-3xl border border-rose-200/80 p-5 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 aspect-[2/1] rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
              <img
                src="/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/don't-wait-for-pain.webp"
                alt="Clinical guidance highlighting why patients should not wait for pain before seeking oral mucosal examination"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold font-headline">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                Prompt Medical Evaluation Advised
              </div>

              <h3 className="font-headline font-bold text-xl sm:text-2xl text-slate-900 leading-snug">
                Signs That Warrant Immediate Clinical Assessment
              </h3>

              <div className="space-y-2.5">
                {RED_FLAG_SYMPTOMS.map((symptom, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                    <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                      !
                    </span>
                    <span className="font-medium">{symptom}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-rose-200/60 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-rose-700 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  Same-Day Emergency Priority Appointments Available
                </p>
                <a
                  href="tel:+919489160055"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-headline font-bold text-xs sm:text-sm shadow-md transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Helpline: +91 94891 60055
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 5: 4 REGIONAL CENTRES (#regional-centres) ─── */}
      <section id="regional-centres" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-brandBlue text-xs font-bold uppercase tracking-wider font-headline">
              <MapPin className="w-3.5 h-3.5 text-brandSky" />
              Regional Presence & Accessibility
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Available Across Our{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                4 Regional Specialist Centres
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Consult with our specialist oral medicine and maxillofacial team across our clinical centres in Tamil Nadu and the United Arab Emirates.
            </p>
          </div>

          {/* 4 Centre Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {REGIONAL_CENTRES.map((centre, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brandBlue font-headline">
                      <MapPin className="w-3.5 h-3.5 text-brandSky" />
                      {centre.city}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {centre.badge}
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

                  <div className="space-y-1">
                    {centre.phones.map((phone, pIdx) => (
                      <a
                        key={pIdx}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="flex items-center gap-2 font-bold text-brandBlue hover:text-brandSky transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-brandSky shrink-0" />
                        <span>{phone}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: COORDINATED SPECIALIST CARE (#related-treatments) ─── */}
      <section id="related-treatments" className="py-12 sm:py-16 bg-white border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brandBlue font-headline">
                <HeartPulse className="w-3.5 h-3.5 text-brandSky" />
                Multidisciplinary Dental & Oral Care
              </span>
              <h2
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Coordinated Specialist Care:{' '}
                <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Related Medical & Surgical Procedures
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Our oral medicine practice integrates seamlessly with community screening, pathology laboratories, and reconstructive maxillofacial surgery.
              </p>
            </div>
            <button
              onClick={() => navigate('/treatments')}
              className="inline-flex items-center gap-2 text-sm font-bold text-brandBlue hover:text-brandSky transition-colors font-headline"
            >
              <span>Explore All Dental Procedures</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Related Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RELATED_TREATMENTS.map((rel, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-slate-50/70 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col overflow-hidden group cursor-pointer"
                onClick={() => handleRelatedClick(rel.link)}
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                  <img
                    src={rel.image}
                    alt={rel.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold font-headline border mb-2 ${rel.badgeColor}`}>
                      {rel.badge}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-snug">
                      {rel.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                      {rel.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brandBlue hover:text-brandSky transition-colors font-headline">
                      Learn More <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 7: FREQUENTLY ASKED QUESTIONS (#faqs) ─── */}
      <section id="faqs" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Section Header */}
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-brandBlue text-xs font-bold uppercase tracking-wider font-headline">
              <HelpCircle className="w-3.5 h-3.5 text-brandSky" />
              Clear Answers from Our Oral Medicine Team
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Frequently Asked Questions:{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Precancerous Oral Lesions
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
              Transparent answers regarding symptoms, biopsy indications, long-term surveillance, and specialist consultation.
            </p>
          </div>

          {/* FAQ Accordion List (Exact 7 FAQs from PDF Page 4) */}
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
                  <span className="font-headline font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-brandBlue shrink-0 transition-transform duration-300 ${
                      openFaqIndex === idx ? 'rotate-180 text-brandSky' : ''
                    }`}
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
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 bg-slate-50/50">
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

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Page 5) ─── */}
      <TreatmentCtaBanner
        badgeText="EARLY EVALUATION MATTERS"
        titlePrefix="Early Evaluation "
        highlightWord="Matters"
        titleSuffix=" for Oral Health"
        subtitle="At Jerush Dentofacial & Cosmetic Laser Centre, oral medicine care can help patients understand abnormal changes in the mouth and the need for appropriate investigation, treatment and follow-up. Book an oral medicine consultation if you have a persistent oral patch, recurring ulcer, mouth stiffness or another unexplained change inside the mouth."
        primaryBtnText="Book an Oral Medicine Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60055"
        secondaryBtnPhone="+919489160055"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chief Maxillofacial Surgeon & Chairman"
        doctorAlt="Dr. A. Bladbin - Chief Maxillofacial Surgeon at Jerush Dentofacial"
      />
    </div>
  );
}

