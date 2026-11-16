import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, AlertCircle, Check, Shield,
  Layers, Info, Sparkle, Award, Stethoscope,
  Microscope, HeartPulse, FileText, ExternalLink
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: '15,000+', label: 'Maxillofacial & Oral Procedures' },
  { value: '3D CBCT', label: 'Ultra-Low Dose Digital Tomography' },
  { value: 'Micro-Precision', label: 'Nerve & Root Preservation' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'overview', label: 'Overview' },
  { id: 'lesion-types', label: 'Types of Lesions' },
  { id: 'warning-signs', label: 'Warning Signs' },
  { id: 'treatment-planning', label: 'Treatment Planning' },
  { id: 'recovery-care', label: 'Recovery & Care' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: Types of Lesions Affecting the Jaw (From PDF Pages 1 & 2 - 1024x576 16:9 Images)
const LESION_TYPES = [
  {
    id: 'jaw-cysts',
    title: 'Jaw Cysts',
    subtitle: 'Abnormal Fluid-Filled Cavities',
    desc: 'Abnormal cavities lined by epithelium that develop within the jawbone or adjacent to teeth. Often associated with deep tooth infection, impacted wisdom teeth, or developmental tooth follicle alterations.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/jaw-cysts.webp',
    alt: 'Jaw cysts developing within the jawbone or around teeth',
    badge: 'Odontogenic Cysts',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200',
    points: [
      'Frequently discovered incidentally on panoramic dental X-rays',
      'Common types include radicular cysts, dentigerous cysts, and keratocysts',
      'Expand gradually by osmotic fluid pressure, displacing bone margins'
    ]
  },
  {
    id: 'benign-tumours',
    title: 'Benign Tumours',
    subtitle: 'Non-Cancerous Jaw Growths',
    desc: 'Slow-growing, non-cancerous cellular neoplasms arising from odontogenic or mesenchymal tissues. Although non-malignant, certain types can expand persistently, causing bone expansion and tooth displacement.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/benign-tumours.webp',
    alt: 'Benign tumours arising from tissues associated with teeth or jawbone',
    badge: 'Benign Neoplasms',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    points: [
      'Includes ameloblastomas, odontomas, and central giant cell granulomas',
      'Require complete pathological excision to prevent recurrence',
      'Preserves adjacent bone contour and neurovascular structures'
    ]
  },
  {
    id: 'soft-tissue-lesions',
    title: 'Soft-Tissue Lesions',
    subtitle: 'Gums, Tongue & Cheek Changes',
    desc: 'Unusual tissue growths or persistent mucosal alterations affecting the gums, inner cheeks, palate, floor of mouth, or tongue that warrant specialized clinical examination and diagnostic sampling.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/soft-tissue-lesions.webp',
    alt: 'Soft-tissue oral lesions affecting gums tongue cheeks or oral mucosa',
    badge: 'Mucosal Pathology',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    points: [
      'Encompasses irritation fibromas, papillomas, pyogenic granulomas, and mucoceles',
      'Prompt evaluation prevents chronic irritation and secondary ulceration',
      'Tissue biopsies performed under gentle local anesthesia'
    ]
  },
  {
    id: 'further-investigation',
    title: 'Lesions Requiring Investigation',
    subtitle: 'Diagnostic Biopsy & Histopathology',
    desc: 'Abnormalities that cannot be definitively classified by visual inspection or radiographic imaging alone. A diagnostic biopsy and specialized laboratory histopathology are essential to confirm cell architecture.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/further-investigation.webp',
    alt: 'Lesions requiring further diagnostic biopsy and histopathological investigation',
    badge: 'Histopathological Analysis',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    points: [
      'Incisional or excisional biopsy provides definitive cellular diagnosis',
      'Differentiates inflammatory reactions from true neoplastic lesions',
      'Determines the precise surgical margin required for complete cure'
    ]
  }
];

// Section: Signs That Should Not Be Ignored (From PDF Pages 2 & 3 - 768x768 Square Images)
const WARNING_SIGNS = [
  {
    title: 'Persistent Lump or Swelling',
    subtitle: 'Mouth or Jaw Growth',
    desc: 'A persistent lump, firm thickening, or localized swelling in the mouth, jaw, or gums that does not resolve after 10–14 days.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/persistent-lump-or-swelling.webp',
    alt: 'Persistent lump or swelling in the mouth or jaw',
    tag: 'Early Indicator'
  },
  {
    title: 'Increasing Facial Asymmetry',
    subtitle: 'Gradual Jawline Shift',
    desc: 'Gradually developing asymmetry in the jawline, cheek, or lower face as an internal bony cavity expands over weeks or months.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/increasing-facial-asymmetry.webp',
    alt: 'Gradually increasing facial asymmetry requiring surgical evaluation',
    tag: 'Structural Change'
  },
  {
    title: 'Teeth Becoming Loose or Shifting',
    subtitle: 'Unexplained Tooth Mobility',
    desc: 'Teeth becoming loose or shifting position without gum disease or obvious trauma, caused by an underlying jawbone lesion.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/teeth-becoming-loose.webp',
    alt: 'Teeth becoming loose or shifting without an obvious explanation',
    tag: 'Root Displacement'
  },
  {
    title: 'Pain or Tenderness',
    subtitle: 'Deep Jaw Discomfort',
    desc: 'Deep aching discomfort, throbbing, or localized tenderness around a specific section of the jawbone or soft tissues.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/pain-or-tenderness.webp',
    alt: 'Pain or tenderness around the affected jaw area',
    tag: 'Symptom Warning'
  },
  {
    title: 'Repeated Swelling or Infection',
    subtitle: 'Recurrent Episodes',
    desc: 'Recurrent swelling, drainage, or localized secondary infection near a tooth root that fails to heal with standard measures.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/swelling-or-infection.webp',
    alt: 'Repeated swelling or infection near a tooth root',
    tag: 'Recurrent Signs'
  },
  {
    title: 'Numbness or Altered Sensation',
    subtitle: 'Lip or Chin Paresthesia',
    desc: 'Numbness, tingling, or altered nerve sensation in the lower lip, chin, or gums indicating pressure on the alveolar nerve.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/numbness-or-altered-sensation.webp',
    alt: 'Numbness or altered sensation in the lip chin or surrounding area',
    tag: 'Nerve Compression'
  },
  {
    title: 'Sore or Growth That Does Not Heal',
    subtitle: 'Chronic Mucosal Ulcer',
    desc: 'An ulcer, red or white lesion, or oral sore that persists beyond two weeks without clear signs of spontaneous biological healing.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/sore-or-growth.webp',
    alt: 'A sore or growth in the oral cavity that does not heal',
    tag: 'Clinical Urgency'
  }
];

// Section: How the Treatment Is Planned (From PDF Page 3 - 768x768 Square Images)
const TREATMENT_STEPS = [
  {
    step: '01',
    title: 'Imaging the Affected Area',
    subtitle: 'Digital OPG & 3D CBCT Volumetric Scans',
    desc: 'Dental X-rays, panoramic imaging (OPG), or high-resolution 3D CBCT scans are conducted to clearly evaluate the lesion’s precise dimensions, internal density, cortical expansion, and anatomical proximity to the inferior alveolar nerve and adjacent roots.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/imaging-the-affected-area.webp',
    alt: 'Imaging the affected jaw area using advanced 3D CBCT and panoramic X-ray',
    keyPoints: [
      'High-resolution multi-planar bone slice reconstruction',
      'Precise nerve mapping to prevent neurosensory deficit',
      'Assesses bone thickness and cortical integrity'
    ]
  },
  {
    step: '02',
    title: 'Identifying the Lesion',
    subtitle: 'Biopsy & Histopathological Profiling',
    desc: 'Depending on clinical and radiological findings, a tissue sample (biopsy) is collected under local anesthesia. Microscopic histopathology identifies the cellular nature of the lesion, confirming whether it is cystic, inflammatory, or a benign neoplasm.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/Identifying-the-lesion.webp',
    alt: 'Identifying the jaw lesion through tissue biopsy and histopathological analysis',
    keyPoints: [
      'Incisional biopsy for extensive or ambiguous lesions',
      'Definitive diagnostic confirmation by oral pathologists',
      'Informs precise surgical approach and margins required'
    ]
  },
  {
    step: '03',
    title: 'Choosing the Appropriate Procedure',
    subtitle: 'Tailored Surgical Enucleation or Resection',
    desc: 'Surgical options range from complete enucleation (meticulous removal of the entire cyst lining in one piece) and decompression/marsupialisation (for large cysts to stimulate bone regrowth), to conservative excision or resection for aggressive benign tumours.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/appropriate-procedure.webp',
    alt: 'Choosing the appropriate surgical procedure for cyst and tumour management',
    keyPoints: [
      'Enucleation with peripheral ostectomy when necessary',
      'Marsupialisation to preserve vital anatomy in young patients',
      'Reconstruction with bone grafting when structural support is needed'
    ]
  },
  {
    step: '04',
    title: 'Monitoring Healing & Long-Term Review',
    subtitle: 'Follow-Up Visits & Radiographic Tracking',
    desc: 'Scheduled follow-up appointments assess clinical soft tissue closure, review final laboratory margins, and monitor progressive bony infill with periodic panoramic radiographs to ensure complete osseous regeneration and verify zero recurrence.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/monitoring-healing.webp',
    alt: 'Monitoring surgical healing and long-term radiographic bone regeneration',
    keyPoints: [
      'Periodic OPG radiographs to track new bone deposition',
      'Regular soft-tissue and nerve function assessments',
      'Tailored follow-up intervals based on lesion biology'
    ]
  }
];

// Section: Recovery and Follow-Up Care (From PDF Page 4 - 768x768 Square Images)
const RECOVERY_GUIDELINES = [
  {
    title: 'Eating Soft Foods',
    subtitle: 'Nutritional Protection',
    desc: 'Follow a soft food diet (smoothies, warm broths, yogurts, mashed vegetables) for the period specified in your post-operative instructions to prevent mechanical pressure on the surgical site.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/soft-foods.webp',
    alt: 'Eating soft foods during post-operative jaw recovery',
    tip: 'Avoid crunchy, spicy, or hot foods during initial healing'
  },
  {
    title: 'Gentle Oral Cleanliness',
    subtitle: 'Hygiene Without Disturbance',
    desc: 'Keep the surgical area clean without disturbing fragile healing tissues or sutures. Gentle warm salt-water or prescribed antiseptic chlorhexidine rinses protect the wound bed after 24 hours.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/dental-healing-rinse.webp',
    alt: 'Keeping the surgical area clean with gentle oral healing rinses',
    tip: 'Do not spit forcefully or rinse vigorously during the first 24 hours'
  },
  {
    title: 'Prescribed Medications',
    subtitle: 'Comfort & Infection Defense',
    desc: 'Take all prescribed antibiotics, anti-inflammatory analgesics, and mouth rinses exactly as directed by your surgical team to ensure pain control and prevent bacterial contamination.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/prescription-medication-essentials.webp',
    alt: 'Taking prescribed medication essentials as directed after oral surgery',
    tip: 'Complete the entire course of prescribed antibiotics'
  },
  {
    title: 'Smoking & Activity Restrictions',
    subtitle: 'Protecting Blood Clots',
    desc: 'Refrain strictly from smoking, tobacco usage, and strenuous physical exertion during recovery. Nicotine severely impairs micro-vascular blood flow, impeding bone healing and raising infection risks.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/smoking-and-following-activity-restrictions.webp',
    alt: 'Avoiding smoking and following physical activity restrictions',
    tip: 'Elevate your head while sleeping to minimize facial swelling'
  },
  {
    title: 'Attending Follow-Up Visits',
    subtitle: 'Clinical Progress Checks',
    desc: 'Attend all scheduled follow-up visits for suture evaluation, soft-tissue healing inspection, and recommended diagnostic imaging to verify that bone regeneration is progressing smoothly.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/follow-up-visits.webp',
    alt: 'Attending regular follow-up visits and imaging appointments',
    tip: 'Timely review confirms appropriate bone matrix consolidation'
  },
  {
    title: 'Reviewing Laboratory Report',
    subtitle: 'Histopathology Correlation',
    desc: 'Review the official histopathology report with your maxillofacial surgeon. Understanding the definitive cellular diagnosis helps determine if ongoing periodic radiographic reviews are advised.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/reviewing-the-laboratory-report.webp',
    alt: 'Reviewing the histopathology laboratory report and discussing next steps',
    tip: 'Provides absolute clarity and peace of mind regarding lesion nature'
  }
];

// Section: Regional Centres (British English Spelling Convention)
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

// Related Oral & Maxillofacial Treatments
const RELATED_TREATMENTS = [
  {
    title: 'Wisdom Tooth Removal',
    desc: 'Precision surgical extraction of impacted third molars preventing cystic degeneration, infection, and crowding.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/panoramic-dental-X-Ray.webp',
    alt: 'Wisdom tooth extraction at Jerush',
    link: '/dental-care/oral-maxillofacial-care/wisdom-tooth-removal',
    badge: 'Impacted Tooth Surgery',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandSky/20'
  },
  {
    title: 'Dental Bone Grafting',
    desc: 'Advanced biocompatible bone augmentation restoring jawbone height, ridge density, and implant readiness.',
    image: '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/allograft.webp',
    alt: 'Dental bone grafting at Jerush',
    link: '/dental-care/periodontal-gum-care/bone-grafting',
    badge: 'Regenerative Surgery',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    title: 'Oral Cancer Screening',
    desc: 'Comprehensive mucosal examination utilizing digital fluorescence imaging and clinical tissue sampling.',
    image: '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
    alt: 'Oral cancer screening and pathology consultation',
    link: '/dental-care/community-dentistry/oral-cancer-screening',
    badge: 'Preventive Oncology',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }
];

// FAQs (Exact 7 Questions and Answers from PDF Pages 4 & 5)
const FAQS = [
  {
    q: '1. Are all jaw cysts and tumours cancerous?',
    a: 'No. Many jaw cysts and tumours are benign. However, symptoms and imaging alone cannot always establish the diagnosis, so further investigation or histopathological examination may be necessary.'
  },
  {
    q: '2. Does every cyst or tumour need surgery?',
    a: 'Not always. The decision depends on the type of lesion, its size, location, symptoms and potential risks. Some may be monitored, while others require removal or another form of treatment.'
  },
  {
    q: '3. Will the procedure affect nearby teeth?',
    a: 'It depends on the lesion’s position and its relationship to the teeth and supporting bone. The treatment plan aims to manage the lesion while considering the preservation of healthy structures whenever possible.'
  },
  {
    q: '4. Is a biopsy necessary before surgery?',
    a: 'A biopsy may be performed before definitive treatment when the diagnosis is uncertain or the findings require it. In other cases, the removed tissue is sent for histopathological examination after surgery.'
  },
  {
    q: '5. Can a jaw cyst return after removal?',
    a: 'Some cysts can recur, depending on their type and the treatment performed. Regular follow-up is important when recommended by the treating specialist.'
  },
  {
    q: '6. How long does recovery take after cyst or tumour surgery?',
    a: 'Recovery depends on the extent of the procedure and the individual’s healing. More extensive operations may require longer recovery and additional reviews than smaller procedures.'
  },
  {
    q: '7. When should I seek urgent attention?',
    a: 'Seek prompt care for a rapidly enlarging swelling, unexplained numbness, persistent oral lesions or worsening pain. Difficulty breathing or swallowing, or rapidly increasing facial swelling, requires emergency medical attention.'
  }
];

export default function CystTumourSurgeryPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'overview',
    'lesion-types',
    'warning-signs',
    'treatment-planning',
    'recovery-care',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Cyst & Tumour Surgery | Jerush Dentofacial';
  }, []);

  const handleBookClick = () => {
    const el = document.getElementById('appointment');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/contact');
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
          { label: 'Cyst & Tumour Surgery', active: true }
        ]}
        title="Cyst & Tumour Surgery"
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
                  Cyst &amp; Tumour Surgery:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Treating Abnormal Growths in the Mouth and Jaw
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  A swelling inside the mouth or a lesion in the jawbone may not always cause pain.
                  Some develop slowly and are discovered during a routine dental examination or when an X-ray
                  is taken for another reason.
                </p>
                <p>
                  Cyst and tumour surgery involves the investigation and surgical management of selected
                  abnormal spaces, growths or lesions affecting the jaws and surrounding oral tissues. These
                  conditions vary widely: many jaw cysts are benign, and some tumours are non-cancerous, while
                  other lesions may require more extensive investigation and specialist treatment.
                </p>
                <p>
                  The first step is to identify the nature of the lesion. Depending on its appearance, location
                  and size, a dental or oral and maxillofacial specialist may recommend imaging, a biopsy or
                  surgical removal.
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
                  <span>Specialist Maxillofacial Care</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>3D CBCT Volumetric Scans</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Nerve &amp; Root Preservation</span>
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
                    src="/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp"
                    alt="Oral and maxillofacial specialist reviewing jaw imaging for cyst and tumour treatment planning"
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
        treatmentName="Cyst & Tumour Surgery"
        title="Book an Oral & Maxillofacial Consultation"
        highlightWord="For Oral & Jaw Lesions"
        subtitle="Schedule a comprehensive clinical assessment, 3D CBCT digital imaging, or tissue biopsy evaluation with our oral and maxillofacial surgery team across Tamil Nadu & UAE."
        features={[
          {
            icon: ShieldCheck,
            title: 'Specialist OMFS Care',
            desc: 'Expert surgical management led by Chief Maxillofacial Surgeon Dr. A. Bladbin.'
          },
          {
            icon: Activity,
            title: 'Advanced 3D CBCT & OPG',
            desc: 'Precise volumetric mapping of jaw cavities, nerve canals, and tooth roots.'
          },
          {
            icon: Sparkles,
            title: 'Biopsy & Histopathology',
            desc: 'Complete pathological examination and tissue typing for definitive diagnosis.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'World-class surgical care across Thuckalay, Trichy, Chennai, and UAE.'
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

      {/* ─── SECTION: Clinical Overview ─── */}
      <section id="overview" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              SPECIALIST CLINICAL INVESTIGATION
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Treating Abnormal Growths{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                in the Mouth &amp; Jaw
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Oral and maxillofacial lesions require specialized diagnostic expertise. Our multi-disciplinary
              hospital protocol prioritizes gentle tissue handling, nerve preservation, and definitive
              histopathological verification to deliver lasting clinical outcomes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Visual Feature Card (Panoramic Dental X-Ray) */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div className="rounded-3xl overflow-hidden bg-slate-900 border border-slate-200/80 shadow-xl group">
                <div className="w-full aspect-[16/10] overflow-hidden bg-slate-950">
                  <img
                    src="/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/panoramic-dental-X-Ray.webp"
                    alt="Panoramic dental X-ray showing jawbone structure and lesion localization"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>
              </div>
            </motion.div>

            {/* Clinical Highlights */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="space-y-4">
                <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brandSky/40 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-brandBlue flex items-center justify-center shrink-0">
                    <Microscope className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      Definitive Diagnostic Pathology
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                      Microscopic tissue sampling differentiates inflammatory granulomas, benign odontogenic
                      cysts, and aggressive jaw tumours for tailored surgical management.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brandSky/40 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-brandBlue flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      Neurovascular &amp; Root Preservation
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                      Pre-operative 3D mapping safeguards the inferior alveolar nerve, mental nerve, and
                      adjacent natural tooth roots during enucleation or decompression.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brandSky/40 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      Structured Recovery &amp; Radiographic Follow-Up
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                      Comprehensive post-operative protocols ensure comfortable soft tissue healing, osseous
                      remodelling, and long-term surveillance against recurrence.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: Types of Lesions Affecting the Jaw (From PDF Pages 1 & 2) ─── */}
      <section id="lesion-types" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              ODONTOGENIC &amp; NON-ODONTOGENIC CONDITIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              What Types of Lesions{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Can Affect the Jaw?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Different lesions can affect the jawbone, gums and other tissues of the mouth. Their treatment
              depends on the diagnosis rather than appearance alone.
            </p>
          </div>

          {/* 4 Cards Grid - 1024x576 16:9 Images Displayed in Aspect-[16/10] Containers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {LESION_TYPES.map((lesion, idx) => (
              <motion.div
                key={lesion.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 sm:p-6 space-y-5"
              >
                <div className="space-y-4">
                  {/* Aspect-[16/10] container for clean uncropped presentation */}
                  <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
                    <img
                      src={lesion.image}
                      alt={lesion.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${lesion.badgeColor}`}>
                        {lesion.badge}
                      </span>
                    </div>
                    <h3 className="font-headline font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                      {lesion.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs sm:text-sm">
                      {lesion.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {lesion.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  {lesion.points.map((pt, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: Signs That Should Not Be Ignored (From PDF Pages 2 & 3) ─── */}
      <section id="warning-signs" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              EARLY DETECTION &amp; CLINICAL SYMPTOMS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Signs That Should{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Not Be Ignored
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Some cysts and tumours produce few symptoms in their early stages. Others may cause noticeable
              changes. These signs do not automatically mean a tumour is present, but persistent or unexplained
              changes should be examined promptly, especially if growing or accompanied by numbness.
            </p>
          </div>

          {/* 7 Warning Signs Grid - 768x768 Square Images in 1:1 Aspect-Square Containers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {WARNING_SIGNS.map((sign, idx) => (
              <motion.div
                key={sign.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-4 sm:p-5 space-y-4"
              >
                <div className="space-y-3">
                  {/* 1:1 Aspect Square Container ensures full view without cropping */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={sign.image}
                      alt={sign.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brandSky/10 text-brandBlue inline-block mb-1.5">
                      {sign.tag}
                    </span>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                      {sign.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm mt-1.5 leading-relaxed">
                      {sign.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center text-xs font-semibold text-brandBlue">
                  <span>Specialist evaluation advised</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: How the Treatment Is Planned (From PDF Page 3) ─── */}
      <section id="treatment-planning" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              DIAGNOSTIC PROTOCOL &amp; SURGICAL ROADMAPPING
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              How the Treatment{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Is Planned &amp; Executed
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              The treatment plan depends on what the lesion is, how far it extends and whether nearby teeth,
              nerves or other structures are involved.
            </p>
          </div>

          {/* 4 Sequential Steps Grid - 768x768 Square Images */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TREATMENT_STEPS.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-headline font-black text-2xl text-brandSky/60">
                      {step.step}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      Step {idx + 1}
                    </span>
                  </div>

                  {/* 1:1 Aspect Square Container */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
                    <img
                      src={step.image}
                      alt={step.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs mt-0.5">
                      {step.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  {step.keyPoints.map((pt, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-1.5 text-xs text-slate-600">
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

      {/* ─── SECTION: Recovery and Follow-Up Care (From PDF Page 4) ─── */}
      <section id="recovery-care" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              POST-OPERATIVE HEALING &amp; REHABILITATION
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Recovery &amp; Follow-Up{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Care Instructions
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Healing varies according to the size and location of the lesion and the extent of surgery.
              Smaller procedures may require less recovery time, while operations involving larger areas of the
              jaw can require more extensive aftercare. A lesion may need long-term monitoring even after removal.
            </p>
          </div>

          {/* 6 Recovery Guidelines Grid - 768x768 Square Images in 1:1 Aspect-Square Containers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {RECOVERY_GUIDELINES.map((guide, idx) => (
              <motion.div
                key={guide.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  {/* 1:1 Aspect Square Container */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={guide.image}
                      alt={guide.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {guide.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs mt-0.5">
                      {guide.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {guide.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60 bg-sky-50/50 -mx-5 -mb-5 p-4 rounded-b-3xl">
                  <div className="flex items-start gap-2 text-xs text-slate-700">
                    <Info className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                    <span><strong>Clinical Guidance:</strong> {guide.tip}</span>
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
              Specialist oral &amp; maxillofacial surgery consultations, 3D imaging diagnostics, and advanced
              pathological care available across Tamil Nadu &amp; UAE.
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

      {/* ─── SECTION: Related Maxillofacial & Dental Treatments ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                COMPREHENSIVE MAXILLOFACIAL CARE
              </span>
              <h2
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Related Surgical &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Restorative Treatments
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {RELATED_TREATMENTS.map((rel, idx) => (
              <motion.div
                key={rel.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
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
                    onClick={() => navigate(rel.link)}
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

      {/* ─── SECTION: Frequently Asked Questions (From PDF Pages 4 & 5) ─── */}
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
              Clear answers to common questions about jaw cysts, benign oral tumours, biopsies, and recovery.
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

      {/* ─── Final Bottom CTA Banner (Dr. A. Bladbin & Exact Content from PDF Page 5 & 6) ─── */}
      <TreatmentCtaBanner
        badgeText="ORAL & MAXILLOFACIAL SURGERY SPECIALIST"
        titlePrefix="Get the Right Care for "
        highlightWord="Oral & Jaw Lesions"
        titleSuffix=" at Jerush"
        subtitle="An unexplained growth in the mouth or jaw deserves a careful evaluation. Identifying the type of lesion is essential to choosing the right treatment and determining whether further specialist care is required. At Jerush Dentofacial & Cosmetic Laser Centre, patients can enquire about an oral and maxillofacial consultation for abnormal oral growths, jaw swelling and related concerns."
        primaryBtnText="Book Surgical Consultation"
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

