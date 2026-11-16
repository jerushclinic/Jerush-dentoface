import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Shield, Info,
  Stethoscope, ScanLine, HeartPulse
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: '25,000+', label: 'Wisdom Teeth Managed' },
  { value: '3D CBCT', label: 'Nerve & Root Canal Mapping' },
  { value: 'Atraumatic', label: 'Minimally Invasive Disimpaction' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'when-needed', label: 'When Needed' },
  { id: 'impaction-types', label: 'Impaction Types' },
  { id: 'procedure-steps', label: 'Surgical Steps' },
  { id: 'recovery-care', label: 'Recovery Care' },
  { id: 'healing-period', label: 'Healing Period' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: When Might a Wisdom Tooth Need Removal? (Exact 5 Points from PDF Pages 1 & 2 - 768x768 Square Images)
const REMOVAL_INDICATIONS = [
  {
    title: 'Repeated Gum Infections',
    subtitle: 'Pericoronitis & Inflammation',
    desc: 'Food and bacteria can collect beneath the gum covering a partially erupted tooth, causing painful inflammation and swelling known as pericoronitis.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/repeated-gum-infection.webp',
    alt: 'Repeated gum infection and pericoronitis around a partially erupted wisdom tooth',
    badge: 'Gum Infection',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    title: 'Impacted Teeth',
    subtitle: 'Blocked Eruption Path',
    desc: 'A wisdom tooth may remain trapped beneath the gum tissue or jawbone, or grow sideways because there is insufficient space in the dental arch.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/impacted-teeth.webp',
    alt: 'Impacted wisdom tooth trapped beneath gum tissue and jawbone',
    badge: 'Jaw Impaction',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    title: 'Tooth Decay',
    subtitle: 'Hard-to-Clean Back Molars',
    desc: 'Wisdom teeth located far at the back of the mouth are difficult to brush and floss effectively, significantly increasing the risk of deep cavities.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/tooth-decay.webp',
    alt: 'Tooth decay developing on a difficult to clean wisdom tooth',
    badge: 'Caries Risk',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200'
  },
  {
    title: 'Damage to Neighbouring Teeth',
    subtitle: 'Adjacent Second Molar Stress',
    desc: 'An incorrectly positioned wisdom tooth pressing against the adjacent second molar can contribute to decay, root resorption, or gum bone loss.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/damage-to-neighbouring-teeth.webp',
    alt: 'Impacted wisdom tooth beside the second molar causing neighbouring tooth damage',
    badge: 'Molar Protection',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Cysts or Other Abnormalities',
    subtitle: 'Follicular & Jawbone Changes',
    desc: 'In some cases, an impacted wisdom tooth can become associated with a fluid-filled cyst or pathological bone change around the developing crown.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/cysts-abnormalities.webp',
    alt: 'Dental cyst or jaw abnormality developing around an impacted wisdom tooth',
    badge: 'Jaw Pathology',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }
];

// Section: Understanding Different Types of Impacted Wisdom Teeth (Exact 4 Types from PDF Page 2 - 768x768 Square Images)
const IMPACTION_TYPES = [
  {
    title: 'Mesioangular Impaction',
    tag: 'Forward Tilt',
    desc: 'The wisdom tooth tilts forward at an angle towards the neighbouring second molar. This is the most common type of lower wisdom tooth impaction.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/mesioangular-impaction.webp',
    alt: 'Mesioangular wisdom tooth impaction tilting forward toward neighbouring molar'
  },
  {
    title: 'Vertical Impaction',
    tag: 'Upright Blocked',
    desc: 'The tooth is positioned upright in a normal vertical direction, but has not erupted completely because dense bone or gum blocks its full emergence.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/vertical-impaction.webp',
    alt: 'Vertical wisdom tooth impaction positioned upright beneath gum or bone'
  },
  {
    title: 'Horizontal Impaction',
    tag: 'Sideways Position',
    desc: 'The wisdom tooth lies completely sideways within the jawbone, pressing directly into the roots of the adjacent molar and requiring precision sectioning.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/horizontal-impaction.webp',
    alt: 'Horizontal wisdom tooth impaction lying sideways inside the jawbone'
  },
  {
    title: 'Distoangular Impaction',
    tag: 'Backward Angle',
    desc: 'The tooth angles backward towards the posterior jawbone (ascending ramus) and rear of the mouth, needing careful surgical angulation planning.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/distoangular-impaction.webp',
    alt: 'Distoangular wisdom tooth impaction angling backward toward rear of mouth'
  }
];

// Section: How Is Wisdom Tooth Removal Performed? (Exact 7 Steps from PDF Page 3 - 1024x682 3:2 Images)
const SURGICAL_STEPS = [
  {
    step: '01',
    title: 'Initial Examination',
    subtitle: 'Clinical & Radiographic Planning',
    desc: 'The oral surgeon examines the tooth clinically and reviews panoramic dental X-rays (OPG) or 3D CBCT scans to understand its exact position, root curvature, and surrounding nerves.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/initial-examination.webp',
    alt: 'Initial dental examination and radiograph review for wisdom tooth removal'
  },
  {
    step: '02',
    title: 'Anaesthesia',
    subtitle: 'Comfort-First Numbing',
    desc: 'Local anaesthesia is carefully administered to completely numb the treatment area. Conscious sedation or general anaesthesia options may be considered in selected complex cases.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/anaesthesia.webp',
    alt: 'Local anaesthesia administration ensuring comfortable painless wisdom tooth surgery'
  },
  {
    step: '03',
    title: 'Gum Incision',
    subtitle: 'Conservative Tissue Access',
    desc: 'If the wisdom tooth is partially or fully impacted beneath the gums, a small, precision micro-incision is gently made in the gum tissue to expose the crown and bone.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/gum-incision.webp',
    alt: 'Precision gum incision to expose an impacted wisdom tooth safely'
  },
  {
    step: '04',
    title: 'Bone Removal',
    subtitle: 'Targeted Relief Around Crown',
    desc: 'When bone covers the impacted tooth, a minimal, carefully controlled amount of surrounding bone is relieved under sterile saline irrigation to create safe access.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/bone-removal.webp',
    alt: 'Controlled minimal bone relief around impacted third molar'
  },
  {
    step: '05',
    title: 'Tooth Extraction',
    subtitle: 'Gentle Sectioning & Delivery',
    desc: 'The wisdom tooth is gently loosened and lifted out. For horizontally or deeply impacted teeth, it may be divided into smaller sections for easier, trauma-free removal.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/tooth-extraction.webp',
    alt: 'Surgical wisdom tooth removal by an oral and maxillofacial surgeon'
  },
  {
    step: '06',
    title: 'Cleaning & Suturing',
    subtitle: 'Socket Care & Closure',
    desc: 'The extraction socket is thoroughly irrigated and cleaned to remove any debris, and fine biocompatible stitches may be placed when needed to support smooth gum healing.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/cleaning-and-suturing.webp',
    alt: 'Socket cleaning and gentle suturing after wisdom tooth extraction'
  },
  {
    step: '07',
    title: 'Post-Procedure Care',
    subtitle: 'Tailored Recovery Guidance',
    desc: 'Before discharge, the oral surgeon provides clear instructions on pain relief medication, gentle oral hygiene, soft diet timelines, and follow-up expectations.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/post-procedure-care.webp',
    alt: 'Post-procedure recovery instructions given by oral surgery specialist'
  }
];

// Section: Recovery and Care After Wisdom Tooth Removal (Exact 6 Instructions from PDF Page 4 - 768x768 Square Images)
const RECOVERY_CARE_ITEMS = [
  {
    title: 'Choose Soft Foods',
    subtitle: 'Protect the Healing Site',
    desc: 'Choose soft foods such as yoghurt, mashed vegetables, soft rice, or cooled soups, and avoid chewing directly over the extraction site during initial healing.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/choose-soft-foods.webp',
    alt: 'Soft foods recommended after wisdom tooth extraction',
    tip: 'Avoid hard, crunchy, spicy, or very hot foods'
  },
  {
    title: 'Follow Prescribed Medication',
    subtitle: 'Comfort & Infection Control',
    desc: 'Follow your surgeon’s exact instructions regarding prescribed pain relief, anti-inflammatory tablets, and antibiotic medications to recover smoothly.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/follow-surgeons-instructions.webp',
    alt: 'Following oral surgeon medication instructions after wisdom tooth surgery',
    tip: 'Take medications promptly with food as advised'
  },
  {
    title: 'Avoid Smoking & Heavy Exertion',
    subtitle: 'Preserve Tissue Blood Flow',
    desc: 'Avoid smoking, tobacco, and strenuous physical activity during the advised recovery period so the socket blood supply and healing clot remain stable.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/avoid-smoking.webp',
    alt: 'Avoiding smoking and strenuous exercise after wisdom tooth surgery',
    tip: 'Rest with your head slightly elevated on Day 1'
  },
  {
    title: 'Do Not Disturb the Blood Clot',
    subtitle: 'Prevent Dry Socket',
    desc: 'Protect the natural blood clot forming in the socket by avoiding vigorous rinsing, forceful spitting, or drinking through a straw during early healing.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/do-not-disturb-blood-clot.webp',
    alt: 'Protecting the surgical blood clot without straws or vigorous spitting',
    tip: 'Bite gently on sterile gauze if mild oozing occurs'
  },
  {
    title: 'Keep the Rest of Your Mouth Clean',
    subtitle: 'Careful Daily Brushing',
    desc: 'Continue brushing the rest of your teeth gently to keep bacterial levels low while carefully avoiding direct bristle trauma to the fresh surgical wound.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/keep-mouth-clean.webp',
    alt: 'Keeping mouth clean gently after wisdom tooth removal',
    tip: 'Use a soft-bristled brush carefully around neighbouring teeth'
  },
  {
    title: 'Begin Gentle Rinsing After 24 Hours',
    subtitle: 'Warm Saline Soothing Rinse',
    desc: 'Begin gentle warm salt-water or prescribed antiseptic rinsing only when advised—commonly starting after the first 24 hours—letting the rinse drain gently.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/begin-gentle-rinsing.webp',
    alt: 'Gentle oral rinsing starting 24 hours after wisdom tooth extraction',
    tip: 'Do not swish aggressively; tilt head gently side to side'
  }
];

// Section: What Happens During the Healing Period? (Exact 3 Stages from PDF Pages 4 & 5 - 1024x576 16:9 Images)
const HEALING_STAGES = [
  {
    step: '01',
    title: 'Blood Clot Formation',
    subtitle: 'Early Socket Protection',
    desc: 'A blood clot forms inside the extraction socket, protecting the underlying bone and nerve endings during early healing. The gum gradually closes over the area, while the jawbone takes longer to remodel naturally.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/blood-clot-formation.webp',
    alt: 'Blood clot formation protecting extraction socket during early wisdom tooth healing',
    accent: 'border-sky-200 bg-sky-50/40'
  },
  {
    step: '02',
    title: 'Follow-Up and Healing',
    subtitle: 'Clinical Review & Suture Care',
    desc: 'A follow-up appointment may be recommended depending on the complexity of the extraction, whether stitches were placed, and how the soft tissue and jaw recovery progress over the first week.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/follow-up-and-healing.webp',
    alt: 'Follow-up clinical appointment verifying healing after wisdom tooth removal',
    accent: 'border-emerald-200 bg-emerald-50/40'
  },
  {
    step: '03',
    title: 'Possible Complications',
    subtitle: 'Informed Surgical Awareness',
    desc: 'Dry socket can occur if the protective blood clot is lost early. Infection, prolonged discomfort, and temporary or—less commonly—persistent sensory changes are possible risks your oral surgeon explains prior to treatment.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/possible-complications.webp',
    alt: 'Understanding dry socket and recovery precautions after wisdom tooth removal',
    accent: 'border-amber-200 bg-amber-50/40'
  }
];

// Section: Related Oral & Maxillofacial Treatments (Exact 4 Items from PDF Page 5)
const RELATED_TREATMENTS = [
  {
    title: 'Impacted Tooth Removal',
    desc: 'Surgical removal of a tooth that remains trapped beneath the gum tissue or within the jawbone.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/bone-removal.webp',
    alt: 'Impacted tooth surgical removal at Jerush',
    link: '/dental-care/oral-maxillofacial-care/tooth-impaction',
    badge: 'Surgical Disimpaction',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Tooth Extraction',
    desc: 'Gentle removal of a tooth that cannot be preserved or requires extraction for a clinical reason.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/cleaning-and-suturing.webp',
    alt: 'Atraumatic tooth extraction care at Jerush',
    link: '/dental-care/oral-maxillofacial-care/tooth-extraction',
    badge: 'Atraumatic Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    title: 'Oral & Maxillofacial Consultation',
    desc: 'Specialist evaluation of conditions affecting the teeth, jaws, mouth and surrounding facial structures.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/initial-examination.webp',
    alt: 'Oral and maxillofacial consultation for wisdom tooth problems',
    link: '#appointment',
    badge: 'Diagnostic Evaluation',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Cyst & Tumour Surgery',
    desc: 'Surgical management of selected cystic or abnormal growths in the oral and jaw region.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
    alt: 'Cyst and tumour surgery in the oral and jaw region',
    link: '/dental-care/oral-maxillofacial-care/cyst-tumour-surgery',
    badge: 'Jaw Pathology Care',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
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

// FAQs (Exact 7 Questions and Answers from PDF Pages 5 & 6)
const FAQS = [
  {
    q: '1. Does every wisdom tooth need to be removed?',
    a: 'No. Healthy wisdom teeth that are properly positioned, functional and easy to clean may not need removal. They can be monitored during routine dental visits.'
  },
  {
    q: '2. What are the signs of an impacted wisdom tooth?',
    a: 'Possible symptoms include pain at the back of the mouth, swollen or tender gums, difficulty opening the mouth, unpleasant taste and repeated gum infections. Some impacted teeth may not cause noticeable symptoms.'
  },
  {
    q: '3. Is wisdom tooth removal painful?',
    a: 'Local anaesthesia is used to numb the area during the procedure. You may feel pressure or movement, but should not feel sharp pain. Some soreness and swelling are common afterwards.'
  },
  {
    q: '4. How long does it take to recover?',
    a: 'Initial discomfort and swelling often improve over several days. However, recovery depends on the complexity of removal, and complete healing of the gum and underlying bone takes longer.'
  },
  {
    q: '5. Can an impacted wisdom tooth damage the neighbouring tooth?',
    a: 'Yes. Depending on its position, it may contribute to decay, gum problems or damage to the adjacent molar. Examination and imaging help identify these concerns.'
  },
  {
    q: '6. What foods can I eat after wisdom tooth removal?',
    a: 'Soft foods such as yoghurt, mashed vegetables, soft rice and cooled soups may be suitable initially. Gradually return to your usual diet as comfort improves, following your surgeon’s instructions.'
  },
  {
    q: '7. When should I contact the dentist after removal?',
    a: 'Seek dental advice if you experience persistent bleeding, severe or worsening pain, increasing swelling, fever or signs of infection. Do not wait for a routine follow-up if symptoms develop.'
  }
];

export default function WisdomToothRemovalPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'when-needed',
    'impaction-types',
    'procedure-steps',
    'recovery-care',
    'healing-period',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Wisdom Tooth Removal | Jerush Dentofacial';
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
          { label: 'Oral & Maxillofacial Care', path: '/dental-care/oral-maxillofacial-care' },
          { label: 'Wisdom Tooth Removal', active: true }
        ]}
        title="Wisdom Tooth Removal"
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
              <div className="space-y-2">
                <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                  JERUSH DENTOFACIAL &amp; COSMETIC LASER CENTRE
                </span>
                <h1
                  className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                  style={{ lineHeight: 1.4 }}
                >
                  Wisdom Tooth Removal:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Relief From Problematic &amp; Impacted Wisdom Teeth
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Wisdom teeth are the last permanent teeth to develop, usually appearing during the late
                  teens or early twenties. Some people develop all four wisdom teeth, while others may
                  have fewer or none at all.
                </p>
                <p>
                  When there is insufficient space for a wisdom tooth to emerge properly, it may grow at an
                  angle, remain partly covered by gum tissue or become trapped within the jawbone. This is
                  known as an impacted wisdom tooth.
                </p>
                <p>
                  Wisdom tooth removal is recommended when a tooth causes problems such as repeated gum
                  infections, decay, pain or damage to neighbouring teeth. However, healthy wisdom teeth
                  that are not causing problems may simply need regular monitoring.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-3 sm:gap-4 items-center">
                <button
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-sm sm:text-base shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>BOOK CONSULTATION</span>
                </button>
                <a
                  href="tel:+919489160000"
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-white border border-slate-200 text-slate-700 font-headline font-bold text-sm sm:text-base hover:bg-slate-50 hover:border-slate-300 hover:text-brandBlue shadow-sm transition-all"
                >
                  <Phone className="w-4 h-4 text-brandBlue" />
                  <span>CALL +91 94891 60000</span>
                </a>
              </div>

              {/* Trust Indicators / Badges */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-slate-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Specialist Oral Surgeons</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>3D CBCT Nerve Mapping</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Comfort-First Local Anaesthesia</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Aspect-Square Clean Hero Image Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="w-full max-w-md aspect-square rounded-3xl bg-white p-3 shadow-2xl shadow-sky-950/10 border border-slate-100 relative group overflow-hidden">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-100">
                  <img
                    src="/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp"
                    alt="Wisdom tooth examination at a dental clinic"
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
        treatmentName="Wisdom Tooth Removal"
        title="Book an Oral & Maxillofacial Consultation"
        highlightWord="For Safe Wisdom Tooth Removal"
        subtitle="Schedule a specialist third molar evaluation, panoramic OPG or 3D CBCT nerve mapping, and gentle surgical consultation across Tamil Nadu & UAE."
        features={[
          {
            icon: ShieldCheck,
            title: 'Specialist OMFS Surgeons',
            desc: 'Impacted wisdom tooth procedures led by Chief Maxillofacial Surgeon Dr. A. Bladbin.'
          },
          {
            icon: Activity,
            title: 'Digital OPG & 3D CBCT Scans',
            desc: 'Accurate mapping of third molar roots relative to the inferior alveolar nerve.'
          },
          {
            icon: Sparkles,
            title: 'Gentle Atraumatic Removal',
            desc: 'Controlled micro-incisions and tooth sectioning for faster, more comfortable recovery.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Hospital-grade surgical care across Thuckalay, Chennai, Trichy, and UAE.'
          }
        ]}
      />

      {/* ─── 3RD SECTION: SIGNATURE COUNTER & KEY STATS BAR ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-400/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {KEY_STATS.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className={`flex flex-col items-center justify-center ${idx > 0 && idx % 2 === 0 ? 'pt-6 lg:pt-0' : ''}`}
              >
                <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                  {stat.value}
                </div>
                <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1.5">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STICKY SUB-NAVIGATION TABS (PILL BAR) ─── */}
      <TreatmentSectionNav
        tabs={NAVIGATION_TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION: When Might a Wisdom Tooth Need Removal? (PDF Pages 1 & 2) ─── */}
      <section id="when-needed" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              CLINICAL INDICATIONS FOR EXTRACTION
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              When Might a Wisdom Tooth{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Need Removal?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Not every wisdom tooth requires extraction. However, removal may be advised when its
              position or condition creates a risk to surrounding teeth and oral health. An examination
              and appropriate dental imaging help determine whether removal or continued monitoring is the
              better option.
            </p>
          </div>

          {/* 5 Indications Grid - 768x768 Square Images inside 1:1 aspect-square cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {REMOVAL_INDICATIONS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  {/* 1:1 Aspect Square Image Container */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border inline-block ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs">
                      {item.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center text-xs font-semibold text-brandBlue">
                  <span>Clinical assessment recommended</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Understanding Different Types of Impacted Wisdom Teeth (PDF Page 2) ─── */}
      <section id="impaction-types" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              TOOTH POSITION &amp; 3D IMAGING EVALUATION
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Understanding Different Types of{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Impacted Wisdom Teeth
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              An impacted wisdom tooth cannot emerge fully because its path is blocked by the
              neighbouring tooth, gum tissue or jawbone. Dental X-rays help identify the tooth’s
              position, and in selected cases a 3D scan clarifies its relationship with nearby nerves
              and roots.
            </p>
          </div>

          {/* 4 Impaction Types Grid - 768x768 Square Images inside 1:1 aspect-square cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {IMPACTION_TYPES.map((type, idx) => (
              <motion.div
                key={type.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-inner">
                    <img
                      src={type.image}
                      alt={type.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brandSky/10 text-brandBlue inline-block">
                      {type.tag}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {type.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {type.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: How Is Wisdom Tooth Removal Performed? (PDF Page 3) ─── */}
      <section id="procedure-steps" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              STEP-BY-STEP SURGICAL WORKFLOW
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              How Is Wisdom Tooth{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Removal Performed?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              The surgical approach depends on the angle and depth of your wisdom tooth and whether it
              is fully erupted or impacted beneath gum and jawbone.
            </p>
          </div>

          {/* Featured Procedure Overview Split Card (Uses 768x768 Square Image Cleanly) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-slate-50/80 rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="w-full max-w-sm aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-lg">
                <img
                  src="/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/how-wisdom-tooth-removal-performs.webp"
                  alt="Different positions of impacted wisdom teeth and surgical planning"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-5"
            >
              <div className="space-y-3">
                <div className="flex gap-4 p-4 rounded-2xl bg-white border border-slate-200/80">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-brandBlue flex items-center justify-center shrink-0">
                    <ScanLine className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      Radiographic &amp; 3D Nerve Precision
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                      Every extraction is planned around panoramic OPG or 3D CBCT imaging to map exact root
                      morphology and safeguard surrounding sensory nerves.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 rounded-2xl bg-white border border-slate-200/80">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-brandBlue flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      Comfort-Focused Anaesthesia Options
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                      Effective local anaesthesia blocks sharp discomfort completely, while sedation or
                      general anaesthesia may be arranged for anxious or multi-tooth cases.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 rounded-2xl bg-white border border-slate-200/80">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      Atraumatic Surgical Sectioning
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                      Impacted wisdom teeth are gently divided into smaller sections to preserve healthy
                      surrounding jawbone and minimize post-operative swelling.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 7 Sequential Procedure Steps - 1024x682 3:2 Images inside aspect-[3/2] containers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {SURGICAL_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-headline font-black text-2xl text-brandSky/70">
                      {item.step}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      Stage {idx + 1}
                    </span>
                  </div>

                  {/* 3:2 Landscape Aspect Container matching 1024x682 images */}
                  <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs mt-0.5">
                      {item.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Recovery and Care After Wisdom Tooth Removal (PDF Page 4) ─── */}
      <section id="recovery-care" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              POST-OPERATIVE INSTRUCTIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Recovery &amp; Care{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                After Wisdom Tooth Removal
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Some swelling, tenderness, jaw stiffness and mild bruising can occur after the procedure.
              Recovery varies depending on the tooth’s position and complexity. Following these initial
              recovery guidelines promotes clean, comfortable healing.
            </p>
          </div>

          {/* 6 Recovery Cards Grid - 768x768 Square Images inside 1:1 aspect-square cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {RECOVERY_CARE_ITEMS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs mt-0.5">
                      {item.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60 bg-sky-50/50 -mx-5 -mb-5 p-4 rounded-b-3xl">
                  <div className="flex items-start gap-2 text-xs text-slate-700">
                    <Info className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                    <span><strong>Care Tip:</strong> {item.tip}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Urgent Clinical Alert Strip from PDF Page 4 */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl bg-rose-50/80 border border-rose-200 p-4 sm:p-5 flex items-start sm:items-center gap-3.5 max-w-4xl mx-auto"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs sm:text-sm text-rose-900 leading-relaxed font-medium">
              <strong>When to Contact Your Dental Team:</strong> Please seek prompt clinical advice if you
              experience severe or worsening pain, increasing swelling after Day 3, persistent bleeding,
              fever, or other signs of infection.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION: What Happens During the Healing Period? (PDF Pages 4 & 5) ─── */}
      <section id="healing-period" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              BIOLOGICAL TISSUE &amp; BONE REMODELLING
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              What Happens During{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                the Healing Period?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Understanding how your socket recovers—from initial blood clot formation to follow-up reviews
              and prevention of complications—supports a predictable healing outcome.
            </p>
          </div>

          {/* 3 Healing Stage Cards - 1024x576 16:9 Images inside aspect-video containers */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {HEALING_STAGES.map((stage, idx) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`rounded-3xl border overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between p-5 sm:p-6 space-y-4 ${stage.accent}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-headline font-black text-xl text-brandBlue">
                      Stage {stage.step}
                    </span>
                    <HeartPulse className="w-5 h-5 text-brandSky" />
                  </div>

                  {/* 16:9 Aspect Video Container matching 1024x576 images */}
                  <div className="w-full aspect-video rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={stage.image}
                      alt={stage.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {stage.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs mt-0.5">
                      {stage.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: 4 Regional Centres (Centres of Excellence) ─── */}
      <section id="regional-centres" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              CENTRES OF EXCELLENCE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Accessible Care Across{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                4 Regional Centres
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Digital panoramic imaging, 3D CBCT scanning, and specialist surgical wisdom tooth removal
              available across Tamil Nadu &amp; UAE.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {REGIONAL_CENTRES.map((centre, idx) => (
              <motion.div
                key={centre.city}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brandSky/10 text-brandBlue">
                      {centre.badge}
                    </span>
                    <MapPin className="w-4 h-4 text-brandSky" />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {centre.city}
                    </h3>
                    <p className="text-brandBlue font-medium text-xs mt-0.5">
                      {centre.name}
                    </p>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed">
                    {centre.address}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                    <Clock className="w-3.5 h-3.5 text-brandSky shrink-0" />
                    <span>{centre.timing}</span>
                  </div>

                  <div className="space-y-1">
                    {centre.phones.map((phone, pIdx) => (
                      <a
                        key={pIdx}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="flex items-center gap-1.5 text-brandBlue hover:text-brandSky font-semibold transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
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

      {/* ─── SECTION: Related Oral & Maxillofacial Treatments (PDF Page 5) ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                ORAL &amp; MAXILLOFACIAL CARE
              </span>
              <h2
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Related Oral &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Maxillofacial Treatments
                </span>
              </h2>
            </div>
            <button
              onClick={() => navigate('/treatments?category=dental')}
              className="inline-flex items-center gap-2 text-sm font-bold text-brandBlue hover:text-brandSky transition-colors font-headline"
            >
              <span>Explore All Dental Procedures</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_TREATMENTS.map((rel, idx) => (
              <motion.div
                key={rel.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
                    <img
                      src={rel.image}
                      alt={rel.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${rel.badgeColor} inline-block mb-2`}>
                      {rel.badge}
                    </span>
                    <h3 className="font-headline font-bold text-lg text-slate-900">
                      {rel.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1.5 leading-relaxed">
                      {rel.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60">
                  <button
                    onClick={() => handleRelatedClick(rel.link)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brandBlue hover:text-brandSky transition-colors font-headline"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Frequently Asked Questions (PDF Pages 5 & 6) ─── */}
      <section id="faqs" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              PATIENT GUIDANCE &amp; QUESTIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Clear answers to common patient questions about wisdom tooth impaction, anaesthesia comfort,
              recovery diet, and healing timelines.
            </p>
          </div>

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
                  <span className="font-headline font-bold text-sm sm:text-base text-slate-900">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-brandSky transition-transform duration-300 shrink-0 ${openFaqIndex === idx ? 'rotate-180' : ''}`}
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
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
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

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Page 6) ─── */}
      <TreatmentCtaBanner
        badgeText="ORAL & MAXILLOFACIAL SURGERY SPECIALIST"
        titlePrefix="Wisdom Tooth "
        highlightWord="Pain or Swelling?"
        titleSuffix=" Consult Jerush"
        subtitle="Experiencing pain at the back of your mouth or recurring swelling around a wisdom tooth? An oral and maxillofacial consultation at Jerush Dentofacial & Cosmetic Laser Centre can help identify the cause and determine whether monitoring, extraction or surgical removal is appropriate."
        primaryBtnText="Book a Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chief Maxillofacial Surgeon & Chairman"
        doctorAlt="Dr. A. Bladbin - Chief Maxillofacial Surgeon at Jerush Dentofacial"
      />
    </div>
  );
}

