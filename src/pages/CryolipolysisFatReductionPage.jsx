import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight, ArrowLeft,
  Snowflake, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, Sparkles, Scale, HeartPulse, Target
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/body-care/fat-reduction/cryolipolysis-fat-reduction';

const STATS = [
  { value: '6 Target Zones', label: 'Abdomen, Flanks, Chin & More' },
  { value: 'Non-Surgical', label: 'No Incisions or Anaesthesia' },
  { value: '2–3 Months', label: 'Gradual Evaluation Timeline' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'target-areas', label: 'Treatment Areas' },
  { id: 'session-process', label: 'How It Works' },
  { id: 'after-treatment', label: 'Fat Clearance' },
  { id: 'contouring-vs-weight', label: 'Contouring vs Weight Loss' },
  { id: 'suitability', label: 'Suitability & Care' },
  { id: 'faqs', label: 'FAQs' }
];

// 6 Target Areas from PDF Pages 1–2 (All 768x768 Square)
const TREATMENT_AREAS = [
  {
    id: 'abdomen',
    group: 'core',
    tag: 'Core Zone',
    title: 'Abdomen',
    desc: 'Selected upper and lower abdominal fat deposits.',
    note: 'Assessed for pinchable subcutaneous fat and applicator fit.',
    image: `${IMG_BASE}/abdomen.webp`,
    alt: 'Targeted abdominal fat-freezing assessment for upper and lower belly contours'
  },
  {
    id: 'flanks',
    group: 'core',
    tag: 'Waistline',
    title: 'Flanks',
    desc: 'Localised fat around the waist and sides.',
    note: 'Contoured symmetrically along the natural waist profile.',
    image: `${IMG_BASE}/flanks.webp`,
    alt: 'Cryolipolysis contouring planned for localised flank and waist fat deposits'
  },
  {
    id: 'thighs',
    group: 'limbs',
    tag: 'Lower Body',
    title: 'Thighs',
    desc: 'Selected inner or outer thigh fat deposits.',
    note: 'Evaluated for tissue contour and suitable cooling plate or cup fit.',
    image: `${IMG_BASE}/thighs.webp`,
    alt: 'Non-surgical cryolipolysis targeting selected inner and outer thigh fat pockets'
  },
  {
    id: 'upper-arms',
    group: 'limbs',
    tag: 'Upper Body',
    title: 'Upper Arms',
    desc: 'Suitable localised fat around the upper arms.',
    note: 'Requires appropriate skin elasticity and pinchable tissue depth.',
    image: `${IMG_BASE}/upper-arm.webp`,
    alt: 'Controlled cooling treatment focus on localised upper arm fat deposits'
  },
  {
    id: 'back-bra-line',
    group: 'core',
    tag: 'Upper Torso',
    title: 'Back and Bra Line',
    desc: 'Selected fat bulges around the back and bra-line region.',
    note: 'Precisely mapped to smooth persistent back-fold fullness.',
    image: `${IMG_BASE}/back-and-bra-line.webp`,
    alt: 'Targeted back and bra-line fat reduction assessment using cryolipolysis'
  },
  {
    id: 'under-chin',
    group: 'profile',
    tag: 'Submental Zone',
    title: 'Under the Chin',
    desc: 'Selected submental fat, if the device is specifically cleared for this area.',
    note: 'Uses a dedicated submental applicator cleared for under-chin tissue.',
    image: `${IMG_BASE}/under-chin.webp`,
    alt: 'Submental under-chin fat freezing consultation for jawline contouring'
  }
];

// 6 Session Steps from PDF Pages 2–3 (All 768x768 Square)
const SESSION_STEPS = [
  {
    step: '01',
    shortLabel: 'Assessment',
    title: 'Body Assessment',
    desc: 'The treatment area is examined to identify suitable localised fat deposits.',
    detail: 'Your clinician evaluates fat distribution, pinchability, skin character and anatomical suitability before selecting the applicator.',
    image: `${IMG_BASE}/body-assessment.webp`,
    alt: 'Clinician examining localised fat deposits during cryolipolysis body assessment'
  },
  {
    step: '02',
    shortLabel: 'Marking',
    title: 'Treatment Marking',
    desc: 'The selected area is measured and marked according to the applicator’s placement requirements.',
    detail: 'Careful measurement ensures uniform positioning and balanced contour alignment across treated zones.',
    image: `${IMG_BASE}/treatment-marking.webp`,
    alt: 'Measuring and marking the target treatment zone for precise cooling applicator placement'
  },
  {
    step: '03',
    shortLabel: 'Protection',
    title: 'Skin Protection',
    desc: 'An appropriate protective membrane or pad is applied as specified by the device manufacturer.',
    detail: 'This thermal barrier safeguards the skin surface while allowing regulated cooling to reach underlying subcutaneous fat.',
    image: `${IMG_BASE}/skin-protection.webp`,
    alt: 'Applying a protective membrane pad to shield skin prior to cryolipolysis cooling'
  },
  {
    step: '04',
    shortLabel: 'Placement',
    title: 'Applicator Placement',
    desc: 'The cooling applicator is positioned over the selected fat bulge.',
    detail: 'Depending on the device architecture, gentle suction draws tissue into the cup or a flat cooling configuration rests snugly over the zone.',
    image: `${IMG_BASE}/applicator-placement.webp`,
    alt: 'Positioning the cryolipolysis cooling applicator accurately over the marked fat bulge'
  },
  {
    step: '05',
    shortLabel: 'Cooling',
    title: 'Controlled Cooling',
    desc: 'The device delivers regulated cooling for the prescribed treatment duration.',
    detail: 'Temperature is continuously monitored so fat cells experience targeted cold exposure while surrounding tissues remain protected.',
    image: `${IMG_BASE}/controlled-cooling.webp`,
    alt: 'Regulated controlled cooling phase during a non-surgical cryolipolysis session'
  },
  {
    step: '06',
    shortLabel: 'Aftercare',
    title: 'Post-Treatment Care',
    desc: 'The applicator is removed and the treated area is checked. Follow-up instructions are provided.',
    detail: 'Because the session requires no surgery or general anaesthesia, patients receive clear review guidance before returning to routine activities.',
    image: `${IMG_BASE}/post-treatment-care.webp`,
    alt: 'Post-treatment inspection and follow-up guidance after removing the cryolipolysis applicator'
  }
];

// 3 Biological Clearance Stages (derived directly from PDF Page 3)
const CLEARANCE_STAGES = [
  {
    phase: 'Stage 01',
    timing: 'During Session',
    title: 'Controlled Cold Injury to Fat Cells',
    desc: 'Fat cells are more sensitive to cold temperatures than surrounding tissues under appropriately controlled conditions, allowing targeted injury to selected fat cells.'
  },
  {
    phase: 'Stage 02',
    timing: 'Following Weeks',
    title: 'Gradual Natural Clearance',
    desc: 'Changes are not immediate. The body gradually processes and clears the affected fat cells through its natural biological pathways over time.'
  },
  {
    phase: 'Stage 03',
    timing: 'Around 2–3 Months',
    title: 'Progressive Contour Evaluation',
    desc: 'The treated area may gradually appear slimmer. Results are usually assessed over approximately 2–3 months, although further changes may continue beyond this period.'
  }
];

// 4-Row Comparison Matrix from PDF Page 4
const COMPARISON_ROWS = [
  {
    topic: 'Primary Target',
    cryo: 'Targets selected localised fat deposits',
    weight: 'Focuses on overall body weight'
  },
  {
    topic: 'Clinical Approach',
    cryo: 'Non-surgical body-contouring procedure',
    weight: 'Involves nutrition, physical activity and medical support when needed'
  },
  {
    topic: 'How Changes Appear',
    cryo: 'Changes develop gradually in the treated area',
    weight: 'Changes occur across the body'
  },
  {
    topic: 'Medical Scope',
    cryo: 'Does not treat obesity or visceral fat',
    weight: 'Can address broader weight-related health concerns'
  }
];

// 5 Suitability Criteria from PDF Pages 4–5 (All 1024x682 3:2)
const SUITABILITY_CRITERIA = [
  {
    number: '01',
    title: 'Noticeable, Pinchable Fat Deposits',
    desc: 'Have noticeable, pinchable fat deposits in selected areas.',
    image: `${IMG_BASE}/pinchable-fat.webp`,
    alt: 'Assessing noticeable pinchable subcutaneous fat deposits suitable for cryolipolysis'
  },
  {
    number: '02',
    title: 'Close to Preferred Body Weight',
    desc: 'Are close to their preferred body weight.',
    image: `${IMG_BASE}/preferred-body-weight.webp`,
    alt: 'Adult close to preferred body weight exploring localised body contouring'
  },
  {
    number: '03',
    title: 'Seeking Non-Surgical Contouring',
    desc: 'Want a non-surgical body-contouring option.',
    image: `${IMG_BASE}/non-surgical-body-contour.webp`,
    alt: 'Patient discussing non-surgical body contouring without incisions or anaesthesia'
  },
  {
    number: '04',
    title: 'Realistic Gradual Expectations',
    desc: 'Have realistic expectations about gradual and moderate fat reduction.',
    image: `${IMG_BASE}/gradual-moderate-fat-reduction.webp`,
    alt: 'Setting realistic expectations for gradual and moderate fat reduction over 2 to 3 months'
  },
  {
    number: '05',
    title: 'Suitable Skin & Tissue Character',
    desc: 'Have skin and tissue characteristics suitable for the selected applicator.',
    image: `${IMG_BASE}/skin-and-tissue-character.webp`,
    alt: 'Clinical evaluation of skin elasticity and tissue characteristics for cooling applicators'
  }
];

// 5 Maintenance Habits from PDF Page 5
const MAINTENANCE_HABITS = [
  {
    id: 'balanced-eating',
    label: 'Maintain a balanced eating pattern.'
  },
  {
    id: 'regular-activity',
    label: 'Include regular physical activity.'
  },
  {
    id: 'stay-hydrated',
    label: 'Stay adequately hydrated.'
  },
  {
    id: 'stable-weight',
    label: 'Maintain a stable body weight.'
  },
  {
    id: 'follow-reviews',
    label: 'Follow recommended post-treatment reviews.'
  }
];

// 7 Exact FAQs from PDF Pages 5–6
const FAQS = [
  {
    q: '1. What is Cryolipolysis Fat Reduction?',
    a: 'Cryolipolysis is a non-surgical fat-reduction procedure that uses controlled cooling to target selected localised fat deposits.'
  },
  {
    q: '2. Is fat freezing painful?',
    a: 'Patients may initially experience pulling, pressure, intense cold or tingling. Sensation varies depending on the device and treatment area.'
  },
  {
    q: '3. How many sessions are required?',
    a: 'The number of sessions depends on the treatment area, fat thickness, device and desired outcome. Some areas may require more than one session.'
  },
  {
    q: '4. When can I see the results?',
    a: 'Changes develop gradually. Results are commonly evaluated around 2–3 months after treatment, although individual timelines vary.'
  },
  {
    q: '5. Does Cryolipolysis reduce overall body weight?',
    a: 'No. It is intended to reduce selected localised fat deposits rather than produce significant overall weight loss.'
  },
  {
    q: '6. Can fat return after Cryolipolysis?',
    a: 'Treated fat cells are gradually removed, but remaining fat cells can enlarge with weight gain. Maintaining a stable weight helps preserve body-contouring results.'
  },
  {
    q: '7. Are there any serious side effects?',
    a: 'A rare complication called paradoxical adipose hyperplasia can cause the treated area to enlarge instead of shrink. Other risks include temporary discomfort, bruising, swelling and altered sensation.'
  }
];

const RELATED_BODY_TREATMENTS = [
  {
    title: 'Emsculpt Body Contouring',
    desc: 'High-intensity focused electromagnetic (HIFEM) muscle stimulation to support tone and definition.',
    link: '/body-care/fat-reduction/emsculpt-body-contouring',
    image: '/images/medical-services/body-care/fat-reduction/emsculpt-body-contouring/emsculpt-body-contouring.webp',
    alt: 'Emsculpt electromagnetic muscle stimulation treatment for body contouring',
    badge: 'Muscle & Contour',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Muscle Toning',
    desc: 'Targeted electromagnetic conditioning designed for abdominal, gluteal, thigh and arm definition.',
    link: '/treatments/muscle-toning',
    image: '/images/medical-services/body-care/fat-reduction/emsculpt-body-contouring/beyond-traditional-body.webp',
    alt: 'Non-surgical electromagnetic muscle toning treatment for body shaping',
    badge: 'Body Sculpting',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'RF Body Tightening',
    desc: 'Thermal radiofrequency skin firming supporting smoother contours and improved skin laxity.',
    link: '/treatments/rf-body-tightening',
    image: '/images/medical-services/cryo_sculpting.png',
    alt: 'Radiofrequency body tightening care at Jerush Dentofacial & Cosmetic Laser Centre',
    badge: 'Skin Firming',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Emsella Chair Therapy',
    desc: 'Non-invasive pelvic floor electromagnetic rehabilitation supporting core wellness comfortably.',
    link: '/treatments/emsella-chair-therapy',
    image: '/images/medical-services/body-care/fat-reduction/emsculpt-body-contouring/body-contouring-goals.webp',
    alt: 'Pelvic health and clinical body wellness therapy consultation',
    badge: 'Pelvic Wellness',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function CryolipolysisFatReductionPage() {
  const navigate = useNavigate();
  const [areaFilter, setAreaFilter] = useState('all');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [comparisonView, setComparisonView] = useState('both');
  const [checkedHabits, setCheckedHabits] = useState(['balanced-eating', 'stable-weight']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Cryolipolysis Fat Reduction in Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore Cryolipolysis Fat Reduction at Jerush. Learn about fat freezing, treatment areas, procedure, expected results and safety considerations.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Cryolipolysis Fat Reduction, Fat freezing treatment, non-surgical fat reduction, cryolipolysis treatment, body contouring treatment, stubborn fat reduction, Cryolipolysis in Nagercoil, Kanyakumari, Thuckalay and Marthandam, Kuzhithurai, Thiruvananthapuram, Tirunelveli, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-cryolipolysis-fat-reduction';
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
      const existingScript = document.getElementById('faq-schema-cryolipolysis-fat-reduction');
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

  const toggleHabit = id => {
    setCheckedHabits(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const visibleAreas =
    areaFilter === 'all'
      ? TREATMENT_AREAS
      : TREATMENT_AREAS.filter(area => area.group === areaFilter);

  const currentStep = SESSION_STEPS[activeStepIdx];

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="Cryolipolysis Fat Reduction"
        breadcrumbs={[
          { label: 'Body Care', path: '/treatments?category=body' },
          { label: 'Fat Reduction', path: '/treatments?category=body&sub=Fat%20Reduction' },
          { label: 'Cryolipolysis Fat Reduction', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/35 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.09) 0%, transparent 70%)' }}
        />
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
                  Cryolipolysis Fat Reduction:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Non-Surgical Fat Freezing
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Cryolipolysis, commonly known as <em className="text-slate-800 font-medium">fat freezing</em>, is a non-surgical body-contouring procedure designed to reduce stubborn, localised fat using carefully controlled cooling. It may be suitable for individuals who are close to their desired body weight but continue to notice specific fat deposits despite regular exercise and a balanced diet.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    The treatment is based on the principle that fat cells are more sensitive to cold temperatures than the surrounding tissues under appropriately controlled conditions. During the procedure, a specialised applicator delivers controlled cooling to the selected area, damaging some of the targeted fat cells. These cells are then gradually cleared through the body’s natural processes over the following weeks and months.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    The primary goal of Cryolipolysis at{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>{' '}
                    is to reduce the thickness of specific fat bulges and improve body contours rather than achieve overall weight loss.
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
                  <span>Book a Body Contouring Consultation</span>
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

              {/* Key Trust Points */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Regulated Controlled Cooling</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>No Surgery or General Anaesthesia</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Nagercoil, Kanyakumari, Thuckalay &amp; UAE</span>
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
                    src={`${IMG_BASE}/Cryolipolysis-body-contouring.webp`}
                    alt="Cryolipolysis fat freezing applicator delivering controlled cooling for non-surgical body contouring"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP BODY CONTOURING CONSULTATION FORM ─── */}
      <TreatmentAppointmentForm
        treatmentName="Cryolipolysis Fat Reduction"
        title="Book Your Body Contouring"
        highlightWord="Consultation"
        subtitle="Explore whether non-surgical fat freezing aligns with your body profile and goals across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Target,
            title: 'Localised Deposit Mapping',
            desc: 'Examines pinchable fat thickness and selects cleared applicators for your anatomy.'
          },
          {
            icon: Snowflake,
            title: 'Controlled Cooling Safety',
            desc: 'Uses manufacturer-specified protective membranes and continuous cooling regulation.'
          },
          {
            icon: Clock,
            title: 'Gradual 2–3 Month Progress',
            desc: 'Supports progressive, natural-looking contour refinement without surgical downtime.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Clinical consultations available in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
          }
        ]}
      />

      {/* ─── SIGNATURE KEY STATS BAR ─── */}
      <section className="w-full bg-gradient-to-r from-[#0F172A] via-[#2852A3] to-[#0F172A] py-10 sm:py-12 px-4 sm:px-6 text-white shadow-inner relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#38BDF8 1px, transparent 1px)',
            backgroundSize: '28px 28px'
          }}
        />
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10">
          {STATS.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="px-2"
            >
              <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </div>
              <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </div>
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

      {/* ─── SECTION 1: AREAS THAT MAY BE TREATED (Interactive Filter + Clean Square Cards) ─── */}
      <section
        id="target-areas"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Targeted Body Zones
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Areas That{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  May Be Treated
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Cryolipolysis can be considered for selected areas where localised fat deposits are present and suitable for the treatment applicator.
              </p>
            </div>

            {/* Interactive Zone Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80 w-fit">
              {[
                { key: 'all', label: 'All 6 Areas' },
                { key: 'core', label: 'Core & Torso' },
                { key: 'limbs', label: 'Arms & Thighs' },
                { key: 'profile', label: 'Under Chin' }
              ].map(tab => {
                const isActive = areaFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setAreaFilter(tab.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-headline font-bold transition-all cursor-pointer border-none ${
                      isActive
                        ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                        : 'bg-transparent text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {visibleAreas.map(area => (
                <motion.div
                  layout
                  key={area.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
                >
                  {/* Clean Unobstructed Square Image */}
                  <div className="p-3 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                      <img
                        src={area.image}
                        alt={area.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  {/* Card Text Below Image */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 bg-sky-50 text-brandBlue border border-brandBlue/20">
                        {area.tag}
                      </span>
                      <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                        {area.title}
                      </h3>
                      <p className="text-slate-600 text-sm leading-relaxed mt-1.5">
                        {area.desc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
                      <CheckCircle2 className="w-4 h-4 text-brandSky shrink-0 mt-0.5" />
                      <span>{area.note}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Clinical Applicator Suitability Note */}
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-white border border-brandSky/25 flex items-center justify-center shrink-0 shadow-xs">
              <Info className="w-4 h-4 text-brandBlue" />
            </div>
            <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
              <strong className="text-slate-900 font-semibold">Clinical Suitability Note:</strong> Not every applicator is suitable for every body area. Treatment locations depend on the device, anatomy and clinical assessment.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: HOW DOES A CRYOLIPOLYSIS SESSION WORK? (Horizontal 6-Step Interactive Walkthrough) ─── */}
      <section
        id="session-process"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Step-by-Step Procedure
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              How Does a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Cryolipolysis Session Work?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              The procedure is generally performed without surgery or general anaesthesia. The exact process depends on the equipment and treatment protocol.
            </p>
          </div>

          {/* Horizontal Compact 6-Step Selector Bar (Zero Stretched Vertical Gaps) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-7">
            {SESSION_STEPS.map((item, idx) => {
              const isActive = activeStepIdx === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`p-3 sm:p-3.5 rounded-2xl text-left transition-all duration-300 cursor-pointer border ${
                    isActive
                      ? 'bg-gradient-to-br from-[#0F172A] via-[#1B3A75] to-brandBlue text-white border-brandBlue shadow-lg'
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-brandSky/60 hover:bg-sky-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-[11px] font-headline font-black px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-brandSky/25 text-brandSky' : 'bg-slate-100 text-brandBlue'
                      }`}
                    >
                      Step {item.step}
                    </span>
                    {isActive && <span className="w-2 h-2 rounded-full bg-brandSky" />}
                  </div>
                  <div className={`font-headline font-bold text-xs sm:text-sm ${isActive ? 'text-white' : 'text-slate-900'}`}>
                    {item.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Step Showcase Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10"
              >
                {/* Left: Clean Aspect-Square Step Visual */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-200/80 shadow-md">
                    <img
                      src={currentStep.image}
                      alt={currentStep.alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                {/* Right: Step Details & Controls */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Snowflake className="w-3.5 h-3.5 text-brandSky" />
                      <span>Phase {currentStep.step} of 06</span>
                    </div>

                    <h3 className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {currentStep.title}
                    </h3>

                    <p className="text-slate-800 text-base sm:text-lg font-medium leading-relaxed">
                      {currentStep.desc}
                    </p>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {currentStep.detail}
                    </p>

                    {/* Progress Bar */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs font-headline font-bold text-slate-500 mb-1.5">
                        <span>Session Progress</span>
                        <span className="text-brandBlue">{Math.round(((activeStepIdx + 1) / SESSION_STEPS.length) * 100)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${((activeStepIdx + 1) / SESSION_STEPS.length) * 100}%` }}
                          transition={{ duration: 0.35 }}
                          className="h-full rounded-full bg-gradient-to-r from-brandBlue to-brandSky"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Step Navigation */}
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveStepIdx(prev => (prev === 0 ? SESSION_STEPS.length - 1 : prev - 1))}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 hover:border-brandSky bg-slate-50 hover:bg-white text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous Step</span>
                    </button>

                    <span className="text-xs font-headline font-bold text-slate-400">
                      {activeStepIdx + 1} / {SESSION_STEPS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveStepIdx(prev => (prev === SESSION_STEPS.length - 1 ? 0 : prev + 1))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="mt-5 text-xs sm:text-sm text-slate-600 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brandSky shrink-0" />
            <span>
              Some devices use suction to draw tissue into the applicator, while others use different cooling configurations.
            </span>
          </p>
        </div>
      </section>

      {/* ─── SECTION 3: WHAT HAPPENS TO FAT CELLS AFTER TREATMENT? ─── */}
      <section
        id="after-treatment"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Aspect-Square Visual */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/fat-cells-after-treatment.webp`}
                    alt="Natural gradual biological clearance of targeted fat cells over 2 to 3 months after cryolipolysis"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: Clinical Explanation + 3-Stage Clearance Timeline */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Biological Clearance Timeline
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  What Happens to{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Fat Cells After Treatment?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  The cooling process causes controlled injury to some targeted fat cells. The body gradually processes and clears these cells over time.
                </p>
              </div>

              <div className="space-y-4">
                {CLEARANCE_STAGES.map((stage, idx) => (
                  <div
                    key={stage.phase}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-brandSky/50 hover:bg-white hover:shadow-md transition-all duration-300 flex items-start gap-4"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                      0{idx + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                          {stage.title}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-headline font-bold uppercase tracking-wider bg-sky-100/80 text-brandBlue">
                          {stage.timing}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                        {stage.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/80 to-sky-50/60 border border-brandBlue/15 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong className="text-slate-900 font-semibold">Individual Variation:</strong> The amount of reduction varies between individuals and depends on the treatment area, device, settings and body characteristics.
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: CRYOLIPOLYSIS IS BODY CONTOURING, NOT WEIGHT LOSS ─── */}
      <section
        id="contouring-vs-weight"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/90 to-white border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Clear Clinical Expectations
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Cryolipolysis Is Body Contouring,{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Not Weight Loss
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                One important distinction is that fat freezing is designed for localised fat reduction, not general weight management.
              </p>
            </div>

            {/* Interactive View Switch */}
            <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs w-fit">
              {[
                { id: 'both', label: 'Side-by-Side' },
                { id: 'cryo', label: 'Cryolipolysis' },
                { id: 'weight', label: 'Weight Management' }
              ].map(view => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setComparisonView(view.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-headline font-bold transition-all cursor-pointer border-none ${
                    comparisonView === view.id
                      ? 'bg-[#0E2752] text-white shadow-sm'
                      : 'bg-transparent text-slate-600 hover:text-brandBlue'
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Interactive Comparison Matrix */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 bg-gradient-to-r from-[#0F172A] via-[#1C3D7A] to-[#0F172A] text-white">
                <div
                  className={`px-5 py-4 flex items-center gap-2.5 border-b sm:border-b-0 sm:border-r border-white/10 transition-opacity ${
                    comparisonView === 'weight' ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <Snowflake className="w-4 h-4 text-brandSky shrink-0" />
                  <span className="font-headline font-bold text-sm uppercase tracking-wider">
                    Cryolipolysis
                  </span>
                </div>
                <div
                  className={`px-5 py-4 flex items-center gap-2.5 transition-opacity ${
                    comparisonView === 'cryo' ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <Scale className="w-4 h-4 text-sky-300 shrink-0" />
                  <span className="font-headline font-bold text-sm uppercase tracking-wider">
                    Weight Management
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-2">
                    <div
                      className={`p-5 transition-all sm:border-r border-slate-100 ${
                        comparisonView === 'weight'
                          ? 'opacity-40 bg-slate-50/40'
                          : 'bg-sky-50/25'
                      }`}
                    >
                      <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-brandBlue block mb-1">
                        {row.topic}
                      </span>
                      <p className="text-slate-800 text-sm font-medium leading-relaxed">
                        {row.cryo}
                      </p>
                    </div>
                    <div
                      className={`p-5 transition-all ${
                        comparisonView === 'cryo'
                          ? 'opacity-40 bg-slate-50/40'
                          : 'bg-white'
                      }`}
                    >
                      <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        {row.topic}
                      </span>
                      <p className="text-slate-700 text-sm leading-relaxed">
                        {row.weight}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Clean 3:2 Image + Visceral Fat Distinction Note */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-lg">
                <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/cryolipolysis-is-body-contouring.webp`}
                    alt="Clinical distinction between localised cryolipolysis body contouring and overall weight management"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0F172A] text-white border border-slate-800 shadow-md space-y-2">
                <div className="flex items-center gap-2 text-brandSky text-xs font-headline font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Important Medical Distinction</span>
                </div>
                <p className="text-slate-200 text-sm leading-relaxed">
                  Cryolipolysis does not remove visceral fat surrounding internal organs and should not replace healthy lifestyle habits.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: SUITABILITY & MAINTAINING RESULTS ─── */}
      <section
        id="suitability"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Part A: Who May Be Suitable for Fat Freezing? */}
          <div>
            <div className="max-w-3xl mb-10 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Candidate Assessment
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Who May Be Suitable{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  for Fat Freezing?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Cryolipolysis may be considered for adults who meet key clinical criteria assessed during consultation:
              </p>
            </div>

            {/* Balanced 6-Col Grid (Top Row: 3x2cols, Bottom Row: 2x3cols -> Zero Orphan Gaps) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
              {SUITABILITY_CRITERIA.map((item, idx) => (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className={`flex flex-col bg-slate-50/70 hover:bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group ${
                    idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
                  }`}
                >
                  <div className="p-3 pb-0">
                    <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[3/2] border border-slate-100">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                  <div className="p-5 sm:p-6 space-y-2 flex-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-headline font-bold uppercase tracking-wider bg-brandBlue/10 text-brandBlue">
                      Criteria {item.number}
                    </span>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center gap-3 text-xs sm:text-sm text-slate-700">
              <Info className="w-4 h-4 text-brandBlue shrink-0" />
              <span>It is not a treatment for obesity or a substitute for weight-loss programmes.</span>
            </div>
          </div>

          {/* Part B: Maintaining Your Body Contouring Results */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-sky-50/35 to-white border border-slate-200/90 p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Clean 3:2 Visual */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-lg">
                  <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-slate-50">
                    <img
                      src={`${IMG_BASE}/maintaining-your-body.webp`}
                      alt="Maintaining cryolipolysis body contouring outcomes through balanced nutrition, hydration and activity"
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-2 px-1">
                  <HeartPulse className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Cryolipolysis does not prevent future fat accumulation.</span>
                </p>
              </div>

              {/* Right: Interactive Long-Term Results Checklist */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Long-Term Support
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Maintaining Your{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Body Contouring Results
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-2.5">
                    The fat cells affected by cryolipolysis are gradually cleared, but remaining fat cells can still enlarge with weight gain. To support long-term body composition and general health:
                  </p>
                </div>

                <div className="space-y-2.5">
                  {MAINTENANCE_HABITS.map(habit => {
                    const isChecked = checkedHabits.includes(habit.id);
                    return (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => toggleHabit(habit.id)}
                        className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-white border-brandSky/60 shadow-sm'
                            : 'bg-white/60 border-slate-200/80 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white'
                              : 'border-2 border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className={`text-sm sm:text-base font-medium ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                          {habit.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs font-headline font-bold text-slate-500">
                  <span>Tap habits to build your post-contouring routine</span>
                  <span className="text-brandBlue">
                    {checkedHabits.length} / {MAINTENANCE_HABITS.length} selected
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED BODY CARE TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Body Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Body Contouring Services
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Discover non-invasive body shaping, muscle definition and wellness options available across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_BODY_TREATMENTS.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-[4/3] border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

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
                    <span>Explore treatment</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: FREQUENTLY ASKED QUESTIONS ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Guidance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Frequently Asked Questions{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                About Cryolipolysis
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering comfort, session planning, gradual timelines, weight expectations and safety considerations.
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. A. BLADBIN) ─── */}
      <TreatmentCtaBanner
        badgeText="NON-SURGICAL BODY CONTOURING"
        titlePrefix="Looking to Address Stubborn"
        highlightWord="Localised Fat?"
        titleSuffix=""
        subtitle="Explore non-surgical body-contouring options and understand whether fat freezing is suitable for your goals at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book a Body Contouring Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-bladbin-portrait.webp"
        doctorName="DR. A. BLADBIN"
        doctorRole="Chairman & Maxillofacial Surgeon"
        doctorAlt="DR. A. BLADBIN - Chairman & Maxillofacial Surgeon at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
