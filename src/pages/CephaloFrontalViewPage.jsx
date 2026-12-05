import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, ChevronDown, ArrowRight,
  ShieldCheck, Check, Info, Shield, ScanLine,
  Stethoscope, AlertCircle, MapPin, Clock
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const STATS = [
  { value: 'Frontal PA View', label: 'Skull & Facial Structure Clarity' },
  { value: '100% Painless', label: 'Quick Non-Invasive Capture' },
  { value: 'Clinically Justified', label: 'Radiation-Protection Protocols' },
  { value: '4 Regional Centres', label: 'Centres of Excellence' }
];

const TABS = [
  { id: 'evaluate', label: 'What It Evaluates' },
  { id: 'recommended', label: 'When Recommended' },
  { id: 'procedure', label: 'Procedure Steps' },
  { id: 'safety', label: 'Safety & Radiation' },
  { id: 'faqs', label: 'FAQs' }
];

// 5 Evaluation Areas from PDF Page 1 (768x768 Square Images, zero image overlays)
const EVALUATION_POINTS = [
  {
    number: '01',
    title: 'Facial Symmetry',
    tag: 'Left–Right Balance',
    desc: 'Differences between the left and right sides of the face.',
    clinicalNote: 'Visualises bilateral skeletal and facial contour harmony in the coronal plane.',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/facial-symmetry.webp',
    alt: 'Frontal cephalometric X-ray illustrating left and right facial symmetry analysis',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/70'
  },
  {
    number: '02',
    title: 'Jaw Alignment',
    tag: 'Skeletal Position',
    desc: 'The relative position and shape of the upper and lower jaws.',
    clinicalNote: 'Evaluates transverse width and spatial alignment between the maxilla and mandible.',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/jaw-alignment.webp',
    alt: 'Frontal cephalometric X-ray showing facial bones and jaw alignment for orthodontic evaluation.',
    badgeColor: 'bg-sky-50 text-brandSky border-brandSky/25',
    accentBorder: 'hover:border-sky-400/70'
  },
  {
    number: '03',
    title: 'Dental Midline',
    tag: 'Midline Relationship',
    desc: 'The relationship between the centre lines of the teeth and facial structures.',
    clinicalNote: 'Helps pinpoint dental versus skeletal midline shifts prior to appliance planning.',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/dental-midline.webp',
    alt: 'Frontal cephalometric radiograph comparing upper and lower dental midlines to facial landmarks',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/70'
  },
  {
    number: '04',
    title: 'Orthodontic Concerns',
    tag: 'Treatment Planning',
    desc: 'Certain jaw discrepancies that may influence treatment planning.',
    clinicalNote: 'Supports orthodontists assessing arch constriction, crossbites, or occlusal canting.',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/orthodontic-concerns.webp',
    alt: 'Cephalometric evaluation of orthodontic jaw discrepancies and occlusal alignment',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/70'
  },
  {
    number: '05',
    title: 'Facial Growth',
    tag: 'Skeletal Patterns',
    desc: 'Selected skeletal patterns in growing patients when clinically indicated.',
    clinicalNote: 'Tracks transverse facial growth patterns alongside clinical orthodontic records.',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/facial-growth.webp',
    alt: 'Cephalometric imaging evaluating skeletal facial growth patterns in developing patients',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentBorder: 'hover:border-emerald-400/70'
  }
];

// 4 Procedure Steps from PDF Page 2 (768x768 Square Images)
const PROCEDURE_STEPS = [
  {
    step: '01',
    name: 'Positioning',
    lead: 'The radiography professional positions your head carefully in the imaging unit.',
    details:
      'Head stabilisers and gentle alignment guides help keep your face oriented symmetrically toward the sensor so frontal skeletal landmarks are captured accurately without distortion.',
    keyPoints: [
      'Guided symmetrical head posture',
      'Gentle non-invasive ear-rod support',
      'Lead apron protective shielding placed'
    ],
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/positioning.webp',
    alt: 'Radiography professional positioning a patient carefully in the cephalometric imaging unit'
  },
  {
    step: '02',
    name: 'Image Capture',
    lead: 'You will be asked to remain still while the frontal X-ray is taken.',
    details:
      'Once alignment is verified, the scan takes place rapidly while you remain still and breathe normally. The imaging unit captures the frontal skull projection painlessly without touching your teeth.',
    keyPoints: [
      'Fast digital radiographic exposure',
      'Completely non-invasive and painless',
      'Bite remains calm and relaxed'
    ],
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/image-capture.webp',
    alt: 'Digital cephalometric frontal X-ray capture in progress at dental radiology suite'
  },
  {
    step: '03',
    name: 'Image Review',
    lead: 'The resulting image is checked for diagnostic quality.',
    details:
      'Our radiology team immediately inspects the digital frontal radiograph on a calibrated diagnostic monitor to verify clarity, head orientation, and anatomical visibility before completing your visit.',
    keyPoints: [
      'Instant digital quality verification',
      'Clear visualisation of left–right structures',
      'Avoids unnecessary repeat scans'
    ],
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/image-review.webp',
    alt: 'Clinician reviewing a frontal cephalometric X-ray on a diagnostic monitor for clarity'
  },
  {
    step: '04',
    name: 'Treatment Planning',
    lead: 'Your dentist or orthodontist interprets the findings alongside your examination and other records.',
    details:
      'The frontal X-ray is evaluated together with your clinical examination, intraoral findings, and additional radiographs or scans to build an accurate, individualised care plan.',
    keyPoints: [
      'Integrated with clinical examination findings',
      'Supports orthodontic & surgical decisions',
      'Available across all Jerush regional centres'
    ],
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/treatment-planning.webp',
    alt: 'Dentist and orthodontist interpreting frontal cephalometric X-ray findings for treatment planning'
  }
];

// 7 Exact FAQs from PDF Page 3
const FAQS = [
  {
    q: '1. What is a Cephalo Frontal View?',
    a: 'It is a specialised X-ray taken from the front to show facial bones and jaw structures for diagnostic evaluation.'
  },
  {
    q: '2. Is it the same as an OPG?',
    a: 'No. An OPG provides a panoramic view of the teeth and jaws, while a Cephalo Frontal View focuses on frontal facial and skeletal relationships.'
  },
  {
    q: '3. Is the X-ray painful?',
    a: 'No. The procedure is non-invasive and painless. You only need to remain still during image capture.'
  },
  {
    q: '4. Why might an orthodontist request this X-ray?',
    a: 'It may help evaluate facial symmetry, jaw alignment, and skeletal discrepancies relevant to orthodontic treatment planning.'
  },
  {
    q: '5. Do all patients who need braces require this X-ray?',
    a: "No. The need for imaging depends on the patient's individual condition and the orthodontist's diagnostic requirements."
  },
  {
    q: '6. How long does the procedure take?',
    a: 'Image capture is usually brief, but positioning and preparation can take longer.'
  },
  {
    q: '7. Can this X-ray show whether jaw surgery is needed?',
    a: 'It may provide useful diagnostic information, but a comprehensive clinical evaluation and, when appropriate, additional imaging are needed to decide on surgery.'
  }
];

// Related Dental Radiology Views (verified routes & assets)
const RELATED_RADIOLOGY = [
  {
    title: 'CBCT 3D Imaging',
    desc: 'High-resolution 3D Cone Beam Computed Tomography for implants, nerve mapping, and maxillofacial evaluation.',
    link: '/dental-care/radiology/cbct-3d',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/image-capture.webp',
    alt: '3D CBCT digital cone beam dental imaging system',
    badge: '3D Volumetric Scan',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-blue-400/60'
  },
  {
    title: 'OPG Panoramic X-Ray',
    desc: 'Wide-view Orthopantomogram digital radiograph capturing upper and lower jaws, roots, and wisdom teeth in one view.',
    link: '/dental-care/radiology/opg',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/panoramic-dental-X-Ray.webp',
    alt: 'Digital panoramic OPG dental X-ray showing upper and lower arches',
    badge: 'Full Arch Overview',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accentBorder: 'hover:border-cyan-400/60'
  },
  {
    title: 'Towen’s View',
    desc: 'Specialised anteroposterior radiographic projection highlighting mandibular condyles, subcondylar necks, and cranial base.',
    link: '/dental-care/radiology/towen-s-view',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/frontal-view.webp',
    alt: 'Frontal anteroposterior skull radiograph showing mandibular condyles and cranial symmetry',
    badge: 'Condylar Projection',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'hover:border-indigo-400/60'
  },
  {
    title: 'Water’s View',
    desc: 'Occipitomental radiographic projection angled specifically to evaluate maxillary sinuses, zygomatic arches, and orbital floors.',
    link: '/dental-care/radiology/water-s-view',
    image: '/images/medical-services/dental-care/radiology/cephalo-frontal-view/image-review.webp',
    alt: 'Clinician reviewing Water’s View sinus and midface radiograph',
    badge: 'Sinus & Midface',
    badgeColor: 'bg-sky-50 text-brandSky border-brandSky/20',
    accentBorder: 'hover:border-sky-400/60'
  }
];

export default function CephaloFrontalViewPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Cephalo Frontal View X-ray | Dental Radiology – Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Learn how a Cephalo Frontal View X-ray helps evaluate facial symmetry, jaw alignment and orthodontic concerns at Jerush Dentofacial & Cosmetic Laser Centre.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Cephalo Frontal View, Frontal cephalometric X-ray, dental radiology, orthodontic X-ray, facial symmetry X-ray, jaw alignment imaging';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-cephalo-frontal-view';
    faqSchemaScript.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map(faq => ({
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
      const existingScript = document.getElementById('faq-schema-cephalo-frontal-view');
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
      {/* ─── Breadcrumb Hero ─── */}
      <PageBreadcrumbHero
        title="Cephalo Frontal View"
        breadcrumbs={[
          { label: 'Dental Care', path: '/dental-care' },
          { label: 'Dental Radiology', path: '/dental-care/radiology' },
          { label: 'Cephalo Frontal View', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Hero, 1.40 Line-Height, Two-Color Title, Aspect-Square Clean Image) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/25 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clinic Branding, Headline & Intro Copy from PDF */}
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
                  Cephalo Frontal{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    View X-Ray
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  A Cephalometric Frontal View is a specialised dental X-ray that captures the skull and facial structures from the front. It helps dentists and orthodontists evaluate facial symmetry, jaw alignment, and differences between the left and right sides of the face.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, this imaging technique may be recommended as part of orthodontic planning or when a detailed view of facial and jaw relationships is needed. The scan is selected according to the patient&apos;s clinical requirements.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 hover:scale-[1.02] active:scale-[0.98] transition-all group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Book Radiology Consultation</span>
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

              {/* Key Reassurance Points */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Quick &amp; Non-Invasive Capture</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Painless Digital Imaging</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Radiation-Protection Protocols</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Signature Aspect-Square Hero Image Card (100% Clean, Unobstructed) */}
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
                    src="/images/medical-services/dental-care/radiology/cephalo-frontal-view/cephalo-frontal-view-safe.webp"
                    alt="Frontal cephalometric X-ray imaging unit and diagnostic scan review at Jerush Dentofacial & Cosmetic Laser Centre."
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP APPOINTMENT CONSULTATION FORM ─── */}
      <TreatmentAppointmentForm
        treatmentName="Cephalo Frontal View"
        title="Book a Dental Radiology"
        highlightWord="Consultation"
        subtitle="Need a Cephalo Frontal View recommended by your dentist or orthodontist? Enquire about imaging availability across our 4 regional centres."
        features={[
          {
            icon: ScanLine,
            title: 'Frontal Craniofacial View',
            desc: 'Captures skull, jaw alignment, and left–right facial symmetry in one standardised view.'
          },
          {
            icon: Clock,
            title: 'Quick & Painless Scan',
            desc: 'Non-invasive digital image capture designed for patient comfort during positioning.'
          },
          {
            icon: ShieldCheck,
            title: 'Clinically Justified Exposure',
            desc: 'Performed strictly under radiation-protection protocols for diagnostic clarity.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Available across Thuckalay (Kanyakumari HQ), Trichy, Chennai, and Fujairah (UAE).'
          }
        ]}
      />

      {/* ─── SIGNATURE KEY STATS BAR ─── */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white relative z-10">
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

      {/* ─── STICKY SECTION NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: What Can a Cephalo Frontal X-ray Help Evaluate? ─── */}
      <section
        id="evaluate"
        className="w-full py-16 lg:py-24 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Diagnostic Capabilities
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              What Can a Cephalo Frontal X-ray{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Help Evaluate?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              The frontal view provides information that may support the evaluation of:
            </p>
          </div>

          {/* 5 Evaluation Cards: Symmetrical Centered Flex-Wrap Grid (3+2 Desktop, 2+2+1 Tablet, 1 Mobile) */}
          <div className="flex flex-wrap justify-center gap-6 lg:gap-7">
            {EVALUATION_POINTS.map((item, index) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className={`w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.17rem)] flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 group ${item.accentBorder}`}
              >
                {/* Clean 1:1 Square Image Frame (Zero Overlays Inside Image) */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-950 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${item.badgeColor}`}>
                        {item.tag}
                      </span>
                      <span className="text-xs font-headline font-extrabold text-slate-400">
                        {item.number}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-700 text-sm leading-relaxed mt-2 font-medium">
                      {item.desc}
                    </p>
                    <p className="text-slate-500 text-xs leading-relaxed mt-2">
                      {item.clinicalNote}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                    <span>Frontal Evaluation Metric</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: When Is This X-ray Recommended? ─── */}
      <section
        id="recommended"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Indications
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              When Is This X-ray{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Recommended?
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Clean Landscape Clinical Review Image (1024x576 native 16:9, zero overlays) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100">
                  <img
                    src="/images/medical-services/dental-care/radiology/cephalo-frontal-view/when-x-ray-recommended.webp"
                    alt="Dental specialist reviewing a frontal cephalometric radiograph on screen with a patient"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-500 font-medium">
                Radiographs are recommended only when clinical findings show added diagnostic value.
              </p>
            </motion.div>

            {/* Right Side Indications & Decision Framework */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="p-6 sm:p-7 rounded-3xl bg-slate-50/80 border border-slate-200/90 hover:bg-white hover:border-brandSky/50 hover:shadow-md transition-all duration-300 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-brandBlue flex items-center justify-center shrink-0 border border-brandBlue/20">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <h3 className="font-headline font-bold text-lg text-slate-900">
                    Supporting Complex Diagnostic Records
                  </h3>
                </div>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Your dentist or orthodontist may recommend a Cephalo Frontal View when evaluating facial asymmetry, suspected jaw discrepancies, or complex orthodontic cases. It can also be used alongside other diagnostic records when planning treatment that involves the relationship between the teeth and facial bones.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-sky-50/90 via-blue-50/60 to-white border border-brandSky/30 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-brandBlue flex items-center justify-center shrink-0 border border-brandSky/30 shadow-xs">
                    <Info className="w-5 h-5" />
                  </div>
                  <h3 className="font-headline font-bold text-lg text-slate-900">
                    Individualised Clinical Necessity
                  </h3>
                </div>
                <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                  Not every patient needs this X-ray. The decision depends on the clinical examination and whether the image is likely to provide useful information for diagnosis or treatment planning.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleBookClick}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brandBlue hover:bg-brandSky text-white text-xs font-headline font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer border-none"
                  >
                    <span>Discuss With a Specialist</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: How Is the Procedure Performed? (Interactive 4-Step Showcase) ─── */}
      <section
        id="procedure"
        className="w-full py-16 lg:py-24 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Step-by-Step Walkthrough
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              How Is the{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Procedure Performed?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              The procedure is generally quick and non-invasive. Follow our 4-step clinical workflow:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Step Selection List (Left Column) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
              {PROCEDURE_STEPS.map((step, idx) => {
                const isActive = activeStepIndex === idx;
                return (
                  <button
                    key={step.step}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    className={`w-full p-4 sm:p-5 rounded-2xl text-left transition-all duration-300 flex items-start gap-4 border cursor-pointer ${
                      isActive
                        ? 'bg-white border-brandSky/60 shadow-md ring-2 ring-brandSky/20'
                        : 'bg-white/75 border-slate-200/80 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl font-headline font-bold text-sm flex items-center justify-center shrink-0 transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {step.step}
                    </div>
                    <div className="space-y-1">
                      <h3
                        className={`font-headline font-bold text-base transition-colors ${
                          isActive ? 'text-brandBlue' : 'text-slate-900'
                        }`}
                      >
                        {step.name}
                      </h3>
                      <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                        {step.lead}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Step Showcase Card (Right Column, Clean Uncropped 1:1 Image with Zero Overlays) */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStepIndex}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5">
                      <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shadow-md aspect-square">
                        <img
                          src={PROCEDURE_STEPS[activeStepIndex].image}
                          alt={PROCEDURE_STEPS[activeStepIndex].alt}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-3">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-xs uppercase tracking-wider">
                        Step {PROCEDURE_STEPS[activeStepIndex].step} of 0{PROCEDURE_STEPS.length}
                      </span>
                      <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                        {PROCEDURE_STEPS[activeStepIndex].name}
                      </h3>
                      <p className="text-brandBlue font-medium text-xs sm:text-sm leading-relaxed">
                        {PROCEDURE_STEPS[activeStepIndex].lead}
                      </p>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed pt-1">
                        {PROCEDURE_STEPS[activeStepIndex].details}
                      </p>
                    </div>
                  </div>

                  {/* Key Highlights */}
                  <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-bold text-slate-900 uppercase tracking-wider font-headline">
                      What to Expect:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {PROCEDURE_STEPS[activeStepIndex].keyPoints.map((point, pIdx) => (
                        <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-brandBlue shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step Controls */}
                  <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
                    <button
                      type="button"
                      disabled={activeStepIndex === 0}
                      onClick={() => setActiveStepIndex(prev => Math.max(0, prev - 1))}
                      className="px-4 py-2 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer"
                    >
                      &larr; Previous Step
                    </button>
                    <span className="text-slate-400 font-headline font-bold">
                      {activeStepIndex + 1} / {PROCEDURE_STEPS.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeStepIndex === PROCEDURE_STEPS.length - 1}
                      onClick={() => setActiveStepIndex(prev => Math.min(PROCEDURE_STEPS.length - 1, prev + 1))}
                      className="px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer border-none"
                    >
                      Next Step &rarr;
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Closing Reassurance Strip from PDF Page 2 */}
          <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
              <strong className="text-slate-900 font-semibold">Comfort &amp; Timing Note:</strong> The X-ray itself is painless. The duration may vary depending on the equipment and positioning required.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: Is a Cephalo Frontal View Safe? ─── */}
      <section
        id="safety"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Radiation Protection &amp; Precautions
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Is a Cephalo Frontal View{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Safe?
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Safety Information Cards from PDF Page 3 */}
            <div className="lg:col-span-6 space-y-5">
              <div className="p-6 sm:p-7 rounded-3xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-brandSky/50 hover:shadow-md transition-all duration-300 space-y-3">
                <div className="flex items-center gap-3 text-brandBlue">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-brandBlue flex items-center justify-center shrink-0 border border-brandBlue/20">
                    <Shield className="w-5 h-5" />
                  </div>
                  <h3 className="font-headline font-bold text-lg text-slate-900">
                    Justified Exposure &amp; Shielding
                  </h3>
                </div>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Dental X-rays use ionising radiation, so they should be taken only when clinically justified. The radiology team will follow appropriate radiation-protection procedures and use the exposure needed to obtain a diagnostically useful image.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                <div className="flex items-center gap-3 text-amber-800">
                  <div className="w-10 h-10 rounded-xl bg-white text-amber-600 flex items-center justify-center shrink-0 border border-amber-200 shadow-xs">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h3 className="font-headline font-bold text-lg text-amber-950">
                    Important Pregnancy Disclosure
                  </h3>
                </div>
                <p className="text-amber-900 text-sm sm:text-base leading-relaxed">
                  <strong className="text-amber-950 font-semibold">Tell your dental team if you are pregnant or think you may be pregnant before the examination.</strong> They can determine whether the imaging is necessary and discuss suitable precautions.
                </p>
              </div>
            </div>

            {/* Clean Landscape Safety Image (16:9 matching 1024x576 naturally) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100">
                  <img
                    src="/images/medical-services/dental-care/radiology/cephalo-frontal-view/cephalo-frontal-view-safe.webp"
                    alt="Patient wearing protective shielding during a safe digital Cephalo Frontal View examination"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-500 font-medium">
                Protective shielding and calibrated exposure settings safeguard patient wellbeing.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: Related Dental Radiology Services ─── */}
      <section className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Diagnostic Imaging Suite
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Related Dental{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Radiology Services
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Explore complementary digital dental imaging projections available across Jerush Dentofacial &amp; Cosmetic Laser Centre.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_RADIOLOGY.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className={`flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 ${item.accentBorder} hover:shadow-xl transition-all duration-300 group`}
              >
                {/* Clean Image Frame (Zero Overlays Inside Image) */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-950 aspect-[4/3] border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 border ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-headline font-bold text-brandBlue group-hover:text-brandSky transition-colors">
                    <span>Explore imaging</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: Frequently Asked Questions (7 Exact PDF Questions) ─── */}
      <section id="faqs" className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Patient Guidance &amp; Answers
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
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Find clear answers to common patient questions about the Cephalo Frontal View scan, comparison with OPG, safety, duration, and surgical planning.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isExpanded = expandedFaq === index;
              return (
                <motion.div
                  key={index}
                  className={`rounded-2xl overflow-hidden transition-all duration-300 ${
                    isExpanded
                      ? 'bg-gradient-to-r from-white via-blue-50/50 to-sky-50/40 border border-brandSky/40 shadow-md ring-1 ring-brandSky/20'
                      : 'bg-slate-50/60 border border-slate-200/80 hover:border-brandSky/40 hover:shadow-md hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isExpanded ? null : index)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left font-headline font-bold text-sm sm:text-base text-slate-900 hover:text-brandBlue transition-colors group cursor-pointer"
                  >
                    <span className="pr-4">{faq.q}</span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isExpanded
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white rotate-180 shadow-sm'
                          : 'bg-gradient-to-br from-brandBlue/10 to-brandSky/10 text-brandBlue group-hover:bg-brandBlue group-hover:text-white'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 bg-gradient-to-br from-white/40 via-blue-50/20 to-slate-50/50 font-body">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format + Dr. C. Binila Bladbin per PDF Page 3) ─── */}
      <TreatmentCtaBanner
        badgeText="DENTAL RADIOLOGY CONSULTATION"
        titlePrefix="Book a Dental Radiology"
        highlightWord="Consultation"
        titleSuffix=""
        subtitle="If your dentist has recommended a Cephalo Frontal View, the team at Jerush Dentofacial & Cosmetic Laser Centre can help you understand its purpose and how it may support your dental or orthodontic treatment planning. Contact Jerush to enquire about dental radiology services and appointment availability."
        primaryBtnText="Book Radiology Consultation"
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
