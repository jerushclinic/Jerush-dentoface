import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, Clock, MapPin,
  ChevronDown, ArrowRight, ShieldCheck, Sparkles,
  Activity, HeartPulse, Info, Users, Stethoscope, Smile
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

// Signature Counter & Key Stats Bar Data
const KEY_STATS = [
  { value: 'Multidisciplinary', label: 'Surgeons, Speech & Orthodontic Team' },
  { value: 'Staged Care', label: 'Infancy Through Adolescence' },
  { value: 'Holistic Focus', label: 'Feeding, Speech & Facial Balance' },
  { value: '4 Regional Centres', label: 'Centres of Excellence in TN & UAE' }
];

// Sticky Sub-Navigation Tabs (Pill Buttons)
const NAVIGATION_TABS = [
  { id: 'appointment', label: 'Consultation' },
  { id: 'difference', label: 'Types of Cleft' },
  { id: 'how-surgery-helps', label: 'Surgical Procedures' },
  { id: 'right-timing', label: 'Treatment Timing' },
  { id: 'after-repair', label: 'Ongoing Care' },
  { id: 'regional-centres', label: 'Our Centres' },
  { id: 'faqs', label: 'FAQs' }
];

// Section: Understanding the Difference (Exact 3 Types from PDF Pages 1 & 2)
const CLEFT_TYPES = [
  {
    title: 'Cleft Lip',
    subtitle: 'Upper Lip Opening or Split',
    desc: 'An opening or split in the upper lip that may affect one side (unilateral) or both sides (bilateral). It can range from a small notch along the lip margin to a wider opening extending towards the base of the nose.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip.webp',
    alt: 'Medical illustration showing cleft lip anatomy on the upper lip',
    badge: 'Labial Cleft',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200',
    highlights: [
      'Affects upper lip continuity and muscle alignment',
      'May involve the nostril floor and nasal symmetry',
      'Usually repaired cleanly during early infancy'
    ]
  },
  {
    title: 'Cleft Palate',
    subtitle: 'Opening in the Roof of the Mouth',
    desc: 'An opening in the roof of the mouth that may involve the soft palate at the back, the bony hard palate in front, or both. It can make feeding suction difficult and influence early speech resonance.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-palate.webp',
    alt: 'Medical illustration explaining cleft palate opening in the roof of the mouth',
    badge: 'Palatal Cleft',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    highlights: [
      'Connects the oral cavity and nasal passage prior to repair',
      'Specialized feeding bottles support healthy nutrition',
      'Repair restores palate closure for speech & swallowing'
    ]
  },
  {
    title: 'Combined Cleft Lip & Palate',
    subtitle: 'Both Upper Lip & Palate Affected',
    desc: 'Both the upper lip and the roof of the mouth are affected together, often extending through the gum ridge (alveolus). Coordinated treatment involves staged procedures tailored to each growth milestone.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/combined-cleft-lip-palate.webp',
    alt: 'Medical illustration showing combined cleft lip and palate condition',
    badge: 'Combined Cleft',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    highlights: [
      'Requires coordinated staged lip, palate, and dental care',
      'Evaluated individually by the multidisciplinary cleft team',
      'Supports long-term jaw continuity and tooth eruption'
    ]
  }
];

// Section: How Surgery Helps (Exact 5 Procedures from PDF Page 2 - 768x768 Square Images)
const SURGICAL_PROCEDURES = [
  {
    step: '01',
    title: 'Cleft Lip Repair',
    subtitle: 'Cheiloplasty',
    desc: 'Brings the separated tissues and orbicularis muscle of the upper lip together carefully to restore lip continuity, muscular function, and balanced facial appearance.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-repair.webp',
    alt: 'Cleft lip repair surgery restoring upper lip structure and symmetry',
    tag: 'Primary Lip Closure'
  },
  {
    step: '02',
    title: 'Cleft Palate Repair',
    subtitle: 'Palatoplasty',
    desc: 'Closes the opening in the hard and soft palate while carefully repositioning palatal muscles to separate the mouth and nose, supporting comfortable feeding and clear speech.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-palate-repair.webp',
    alt: 'Cleft palate repair surgery closing roof of the mouth for speech and feeding',
    tag: 'Palatal Reconstruction'
  },
  {
    step: '03',
    title: 'Secondary Corrective Surgery',
    subtitle: 'Growth-Guided Refinements',
    desc: 'As children grow, select patients may benefit from refined procedures focusing on lip scar aesthetics, nasal tip symmetry, or secondary palate function for speech clarity.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/secondary-corrective-surgery.webp',
    alt: 'Secondary corrective cleft surgery supporting lip nasal and speech refinements',
    tag: 'Functional & Aesthetic Refinement'
  },
  {
    step: '04',
    title: 'Alveolar Bone Grafting',
    subtitle: 'Upper Gum Ridge Support',
    desc: 'In children whose cleft involves the gum ridge, targeted bone grafting fills the bony gap in the upper jaw to stabilize teeth, close oral-nasal fistulas, and support canine tooth eruption.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/alveolar-bone-grafting.webp',
    alt: 'Alveolar bone grafting supporting upper jaw continuity and permanent tooth eruption',
    tag: 'Jaw Continuity'
  },
  {
    step: '05',
    title: 'Jaw or Orthodontic Treatment',
    subtitle: 'Alignment & Facial Harmony',
    desc: 'Some children require specialized orthodontic arch expansion, braces, or later corrective jaw alignment surgery (orthognathic care) as facial bones mature through adolescence.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/jaw-or-orthodontic-treatment.webp',
    alt: 'Orthodontic and jaw alignment care for children following cleft surgery',
    tag: 'Long-Term Bite Harmony'
  }
];

// Section: When Is the Right Time for Treatment? (Exact 3 Stages from PDF Page 3)
const TREATMENT_TIMELINE = [
  {
    stage: 'Phase 01',
    title: 'During Infancy',
    subtitle: 'Nutrition, Health & Primary Repair Planning',
    desc: 'The cleft team focuses closely on feeding support, steady weight gain, general paediatric health, and scheduling the optimal clinical window for primary cleft lip or palate repair.'
  },
  {
    stage: 'Phase 02',
    title: 'As Speech Develops',
    subtitle: 'Palate Function, Speech Therapy & Hearing Checks',
    desc: 'Speech resonance, articulation, and middle-ear hearing health are monitored closely. Targeted speech and language therapy or palatal function reviews guide clear communication skills.'
  },
  {
    stage: 'Phase 03',
    title: 'Throughout Childhood & Adolescence',
    subtitle: 'Dental Eruption, Orthodontics & Facial Growth',
    desc: 'Dental alignment, jaw growth, permanent tooth eruption, and facial balance are reviewed regularly, recommending alveolar grafting, braces, or jaw procedures only when clinically needed.'
  }
];

// Section: Life After Cleft Lip or Palate Repair (Exact 6 Guidance Cards from PDF Pages 3 & 4 - 768x768 Square Images)
const ONGOING_CARE_GUIDANCE = [
  {
    title: 'Feeding Methods & Suitable Foods',
    subtitle: 'Gentle Post-Repair Nutrition',
    desc: 'Detailed guidance on specialized feeding bottles, soft or pureed spoon-fed textures, and safe nutritional options during early surgical recovery without straining suture lines.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/nutritious-feeding-foods.webp',
    alt: 'Nutritious feeding guidance and soft foods after cleft lip or palate surgery',
    tip: 'Follow feeding technique advice tailored to lip or palate repair'
  },
  {
    title: 'Wound Care & Prescribed Medicines',
    subtitle: 'Clean Healing & Comfort',
    desc: 'Clear instructions for keeping the incision area clean, administering prescribed antibiotics or pain relief medicines accurately, and protecting the repair during early healing.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/prescribed-medicines.webp',
    alt: 'Wound care and prescribed post-operative medicines after cleft repair',
    tip: 'Keep suture areas clean and dry exactly as directed'
  },
  {
    title: 'Follow-Up Appointments',
    subtitle: 'Monitoring Surgical Healing',
    desc: 'Scheduled clinic reviews allow the surgical team to assess tissue healing, check suture resolution, and adjust recovery guidance smoothly as your child recovers.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/dental-appointment.webp',
    alt: 'Follow-up clinical appointment to monitor healing after cleft surgery',
    tip: 'Consistent reviews help verify healthy mucosal closure'
  },
  {
    title: 'Dental Examinations & Orthodontics',
    subtitle: 'Protecting Developing Teeth',
    desc: 'Routine paediatric dental visits and early orthodontic monitoring protect enamel health, track permanent tooth eruption near the cleft site, and guide healthy jaw arch spacing.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/dental-examination.webp',
    alt: 'Paediatric dental examination and orthodontic monitoring as teeth develop',
    tip: 'Early preventive dental hygiene avoids cavities near the cleft'
  },
  {
    title: 'Speech & Language Support',
    subtitle: 'Confident Clear Communication',
    desc: 'Working with trained speech and language therapists helps evaluate airflow, resonance, and consonant clarity, empowering children to speak clearly and confidently at school.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/speech-and-language.webp',
    alt: 'Speech and language therapy support for children after cleft palate repair',
    tip: 'Early speech assessment builds strong pronunciation habits'
  },
  {
    title: 'Hearing Checks & Ear Care',
    subtitle: 'Middle-Ear Health Surveillance',
    desc: 'Children with cleft palate are more prone to middle-ear fluid accumulation; regular audiology checks and timely ENT care protect hearing clarity alongside speech milestones.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/hearing-checks.webp',
    alt: 'Routine hearing checks and ear care associated with cleft palate follow-up',
    tip: 'Healthy hearing directly supports normal speech acquisition'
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

// Related Oral & Maxillofacial & Paediatric Treatments
const RELATED_TREATMENTS = [
  {
    title: 'Dental Bone Grafting',
    desc: 'Targeted alveolar and jawbone regeneration supporting tooth eruption, ridge continuity, and dental implants.',
    image: '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/bone-grafting-materials.webp',
    alt: 'Dental bone grafting materials and alveolar bone regeneration at Jerush',
    link: '/dental-care/periodontal-gum-care/bone-tissue-grafting',
    badge: 'Jaw Reconstruction',
    badgeColor: 'bg-sky-50 text-brandBlue border-sky-200'
  },
  {
    title: 'Pediatric Dental Care',
    desc: 'Gentle preventive dental check-ups, habit guidance, and tailored cavity protection for growing smiles.',
    image: '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/cavity-prevention.webp',
    alt: 'Paediatric dental care and cavity prevention consultation for children',
    link: '/dental-care/kids-dentistry/pediatric-dental-care',
    badge: 'Child-Centred Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    title: 'Cyst & Tumour Surgery',
    desc: 'Specialist maxillofacial diagnosis, imaging, and surgical removal of abnormal oral or jawbone lesions.',
    image: '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
    alt: 'Oral and maxillofacial cyst and tumour surgical care',
    link: '/dental-care/oral-maxillofacial-care/cyst-tumour-surgery',
    badge: 'Maxillofacial Surgery',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }
];

// FAQs (Exact 7 Questions and Answers from PDF Pages 4 & 5)
const FAQS = [
  {
    q: '1. Can cleft lip and cleft palate be treated?',
    a: 'Yes. Surgery can repair the cleft, and additional care can address related feeding, speech, dental, hearing and jaw-development concerns. The treatment plan depends on the individual child.'
  },
  {
    q: '2. At what age is cleft lip surgery performed?',
    a: 'Cleft lip repair is commonly planned during early infancy when the child is medically ready. The precise timing depends on the surgeon’s protocol and the child’s health.'
  },
  {
    q: '3. Is cleft palate surgery different from cleft lip surgery?',
    a: 'Yes. Cleft lip repair focuses on the upper lip, while cleft palate repair closes the opening in the roof of the mouth and aims to support oral function and speech development.'
  },
  {
    q: '4. Will my child need more than one surgery?',
    a: 'Some children need only the initial repair procedures, while others require additional treatment for speech, dental alignment, jaw development or appearance. This depends on the cleft and the child’s progress.'
  },
  {
    q: '5. Can cleft palate affect speech?',
    a: 'Yes. An opening in the palate or problems with palate function can affect how speech sounds are produced. Speech and language assessment, therapy or additional treatment may be recommended.'
  },
  {
    q: '6. Will my child need braces after surgery?',
    a: 'Not every child needs braces, but orthodontic treatment is common for children whose cleft affects tooth position or jaw development. Dental care should be planned around the child’s growth and individual needs.'
  },
  {
    q: '7. Which specialist should I consult for cleft lip and palate?',
    a: 'Care may involve a cleft or craniofacial team, including an appropriately qualified surgeon, paediatric specialist, dentist, orthodontist and speech and language therapist. The right team depends on the child’s needs and the services available.'
  }
];

export default function CleftLipPalateSurgeryPage() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Section IDs for Sticky Pill Bar Scroll Spy
  const SECTION_IDS = [
    'appointment',
    'difference',
    'how-surgery-helps',
    'right-timing',
    'after-repair',
    'regional-centres',
    'faqs'
  ];

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(SECTION_IDS, 140);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Cleft Lip & Palate Surgery | Jerush Dentofacial';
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
          { label: 'Cleft Lip & Palate Surgery', active: true }
        ]}
        title="Cleft Lip & Palate Surgery"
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
                  Cleft Lip &amp; Palate Surgery:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Supporting Your Child’s Feeding, Speech &amp; Facial Development
                  </span>
                </h1>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  Cleft lip and cleft palate are congenital conditions that occur when certain tissues
                  of the lip or the roof of the mouth do not join completely during early pregnancy. A
                  cleft lip may appear as an opening in the upper lip, while a cleft palate involves an
                  opening in the roof of the mouth. Some children are born with either condition, while
                  others have both.
                </p>
                <p>
                  These conditions can affect feeding, speech, hearing, dental development and facial
                  growth. The needs of each child are different, so treatment is planned according to
                  the type and extent of the cleft and the child’s stage of development.
                </p>
                <p>
                  Cleft lip and palate surgery aims to close the opening, improve function and support
                  facial development. Treatment often involves a coordinated team that may include
                  surgeons, paediatricians, dentists, orthodontists, speech and language therapists, and
                  hearing specialists.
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
                  <span>Coordinated Cleft Care Team</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Feeding &amp; Speech Support</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0" />
                  <span>Child-Centred Growth Planning</span>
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
                    src="/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-and-palate.webp"
                    alt="Medical illustration explaining cleft lip and cleft palate anatomy"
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
        treatmentName="Cleft Lip & Palate Surgery"
        title="Book a Cleft Care Consultation"
        highlightWord="For Your Child’s Future Smile"
        subtitle="Arrange a compassionate oral and maxillofacial evaluation for cleft lip repair, palate reconstruction, alveolar bone grafting, or orthodontic growth guidance across Tamil Nadu & UAE."
        features={[
          {
            icon: ShieldCheck,
            title: 'Specialist OMFS Leadership',
            desc: 'Experienced cleft surgical planning led by Chief Maxillofacial Surgeon Dr. A. Bladbin.'
          },
          {
            icon: Activity,
            title: 'Growth-Staged Planning',
            desc: 'Individualized timelines tailored to feeding readiness, speech milestones, and tooth eruption.'
          },
          {
            icon: Sparkles,
            title: 'Multidisciplinary Support',
            desc: 'Coordinated guidance across surgery, paediatric dentistry, orthodontics, speech, and ear care.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Compassionate specialist consultations across Thuckalay, Chennai, Trichy, and UAE.'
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

      {/* ─── SECTION: Understanding the Difference (PDF Pages 1 & 2) ─── */}
      <section id="difference" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              ANATOMY &amp; CLASSIFICATION
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Understanding{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                the Difference
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Every child’s cleft pattern is unique. Clarifying whether the opening affects the upper lip,
              the roof of the mouth, or both enables our team to plan the right sequence of supportive care.
            </p>
          </div>

          {/* 3 Classification Cards - Aspect-[16/10] accommodates both 3:2 and 16:9 cleanly */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {CLEFT_TYPES.map((type, idx) => (
              <motion.div
                key={type.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 sm:p-6 space-y-5"
              >
                <div className="space-y-4">
                  <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-inner">
                    <img
                      src={type.image}
                      alt={type.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border inline-block ${type.badgeColor}`}>
                      {type.badge}
                    </span>
                    <h3 className="font-headline font-black text-xl text-slate-900 tracking-tight">
                      {type.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs sm:text-sm">
                      {type.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {type.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60 space-y-2">
                  {type.highlights.map((pt, pIdx) => (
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

      {/* ─── SECTION: How Surgery Helps (PDF Page 2) ─── */}
      <section id="how-surgery-helps" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              STAGED SURGICAL &amp; RECONSTRUCTIVE OPTIONS
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              How Surgery{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Helps Restore Function
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Surgery is carefully tailored to the child’s condition. Not every child requires all of
              these procedures—the treatment plan is guided by individual clinical needs and specialist
              recommendations.
            </p>
          </div>

          {/* 5 Surgical Procedures Grid - 768x768 Square Images inside 1:1 aspect-square cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {SURGICAL_PROCEDURES.map((proc, idx) => (
              <motion.div
                key={proc.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-headline font-black text-2xl text-brandSky/70">
                      {proc.step}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-brandBlue border border-sky-200">
                      {proc.tag}
                    </span>
                  </div>

                  {/* 1:1 Aspect Square Container */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-inner">
                    <img
                      src={proc.image}
                      alt={proc.alt}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div>
                    <h3 className="font-headline font-bold text-lg text-slate-900 tracking-tight">
                      {proc.title}
                    </h3>
                    <p className="text-brandBlue font-semibold text-xs mt-0.5">
                      {proc.subtitle}
                    </p>
                    <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                      {proc.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* 6th Complementary Overview Card using 1024x576 surgical illustration or team highlights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.4 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-[#0F172A] text-white rounded-3xl border border-slate-800 overflow-hidden shadow-lg p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
                  <img
                    src="/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-and-palate-surgery.webp"
                    alt="Coordinated multidisciplinary cleft lip and palate care"
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brandSky/20 text-brandSky inline-block">
                  Personalized Roadmap
                </span>
                <h3 className="font-headline font-bold text-xl text-white">
                  Tailored to Your Child
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Every child’s surgical sequence is guided by individual health, cleft width, tooth
                  development, and speech goals rather than a rigid one-size-fits-all template.
                </p>
              </div>

              <button
                onClick={handleBookClick}
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-brandSky text-slate-950 font-headline font-bold text-xs sm:text-sm hover:bg-sky-300 transition-colors"
              >
                <span>Arrange Specialist Review</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: When Is the Right Time for Treatment? (PDF Page 3) ─── */}
      <section id="right-timing" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              DEVELOPMENTAL CARE TIMELINE
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              When Is the Right Time{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                for Treatment?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              The timing depends on the type of cleft, the child’s health, growth and the treatment
              required. Surgery is generally planned during infancy or childhood, while supportive
              procedures may follow developmental milestones.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Image Card (1024x576 -> aspect-video) */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xl p-2 bg-white">
                <div className="w-full aspect-video rounded-2xl overflow-hidden">
                  <img
                    src="/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/right-time-for-treatment.webp"
                    alt="Cleft treatment planning from infancy through childhood and adolescence"
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-4 sm:p-5 flex items-start gap-3">
                <Info className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong>Clinical Readiness First:</strong> The exact timing of each operation is always
                  decided by the treating cleft team—readiness for surgery depends on medical and
                  clinical factors, not age alone.
                </p>
              </div>
            </motion.div>

            {/* Right Column: 3 Developmental Stages */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-4"
            >
              {TREATMENT_TIMELINE.map((item, idx) => (
                <div
                  key={item.stage}
                  className="p-5 sm:p-6 rounded-3xl bg-slate-50/90 border border-slate-200/90 hover:border-brandSky/50 transition-all shadow-sm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue">
                      {item.stage}
                    </span>
                    <Clock className="w-4 h-4 text-brandSky" />
                  </div>
                  <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-brandBlue font-semibold text-xs">
                    {item.subtitle}
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION: Life After Cleft Lip or Palate Repair (PDF Pages 3 & 4) ─── */}
      <section id="after-repair" className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              RECOVERY &amp; LONG-TERM SUPPORT
            </span>
            <h2
              className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Life After{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Cleft Lip or Palate Repair
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Surgery is an important part of care, and continued multidisciplinary support helps
              children develop and thrive. Recovery instructions vary according to the repair performed,
              with regular reviews allowing the team to adapt to changing developmental needs.
            </p>
          </div>

          {/* Wide Spotlight Card for Life After Repair (1024x576 -> aspect-video) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm"
          >
            <div className="lg:col-span-5">
              <div className="w-full aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
                <img
                  src="/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/life-after-cleft-lip-or-palate-repair.webp"
                  alt="Family support and ongoing follow-up care after cleft lip or palate surgery"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-brandBlue font-headline">
                HOLISTIC FAMILY GUIDANCE
              </span>
              <h3 className="font-headline font-black text-xl sm:text-2xl text-slate-900">
                Supporting Every Milestone Beyond Surgery
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                From safe early post-operative feeding and gentle wound hygiene to tooth eruption
                tracking, speech development, and middle-ear health, ongoing follow-up helps every child
                grow with comfort and confidence.
              </p>
            </div>
          </motion.div>

          {/* 6 Guidance Cards Grid - 768x768 Square Images inside 1:1 aspect-square cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {ONGOING_CARE_GUIDANCE.map((guide, idx) => (
              <motion.div
                key={guide.title}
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
                    <span><strong>Family Tip:</strong> {guide.tip}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION: 4 Regional Centres (Centres of Excellence) ─── */}
      <section id="regional-centres" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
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
              Oral and maxillofacial evaluations, paediatric dental consultations, and orthodontic care
              for cleft conditions available across Tamil Nadu &amp; UAE.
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
                className="bg-slate-50/80 rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between space-y-4"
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

                <div className="pt-3 border-t border-slate-200/60 space-y-2 text-xs">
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

      {/* ─── SECTION: Related Maxillofacial & Paediatric Treatments ─── */}
      <section className="py-14 sm:py-20 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
                COORDINATED SPECIALIST CARE
              </span>
              <h2
                className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Related Reconstructive &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Paediatric Treatments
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
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brandSky/40 transition-all flex flex-col justify-between p-5 space-y-4"
              >
                <div className="space-y-4">
                  <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-inner">
                    <img
                      src={rel.image}
                      alt={rel.alt}
                      className="w-full h-full object-cover object-[center_20%] hover:scale-105 transition-transform duration-500"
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

                <div className="pt-3 border-t border-slate-100">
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

      {/* ─── SECTION: Frequently Asked Questions (PDF Pages 4 & 5) ─── */}
      <section id="faqs" className="py-14 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-28 sm:scroll-mt-36">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs sm:text-sm font-bold text-brandBlue uppercase tracking-wider block font-headline">
              FAMILY GUIDANCE &amp; QUESTIONS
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
              Clear answers for parents and families exploring cleft lip and palate repair, timing,
              speech support, and orthodontic care.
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
                className="bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full py-4 sm:py-5 px-5 sm:px-6 text-left flex items-center justify-between gap-4 hover:bg-slate-100/70 transition-colors"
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
                      <div className="px-5 sm:px-6 pb-5 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200/70 bg-white">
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
        badgeText="ORAL & MAXILLOFACIAL SURGERY SPECIALIST"
        titlePrefix="Compassionate Guidance for "
        highlightWord="Cleft Lip & Palate Care"
        titleSuffix=" at Jerush"
        subtitle="Every child deserves an individual care plan that considers health, function, development and family concerns. At Jerush Dentofacial & Cosmetic Laser Centre, families can enquire about an appropriate consultation for cleft-related dental, jaw and maxillofacial care."
        primaryBtnText="Book Specialist Consultation"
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

