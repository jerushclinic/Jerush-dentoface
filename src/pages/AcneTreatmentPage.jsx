import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, CheckCircle2, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin, Clock,
  Droplets, Layers
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment';

const STATS = [
  { value: '4 Acne Profiles', label: 'Whiteheads to Nodular Breakouts' },
  { value: 'Personalised Plans', label: 'Tailored by Severity & Skin Type' },
  { value: '6 – 12 Weeks', label: 'Typical Clinical Improvement Window' },
  { value: '4 Regional Centres', label: 'Chennai, Trichy, Thuckalay & UAE' }
];

const TABS = [
  { id: 'types', label: 'Acne Types' },
  { id: 'triggers', label: 'Breakout Triggers' },
  { id: 'journey', label: 'Care Journey' },
  { id: 'options', label: 'Treatment Options' },
  { id: 'aftercare', label: 'Habits & Scars' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Types of Acne from PDF Pages 1–2 (768x768 Square Images, zero image overlays)
const ACNE_TYPES = [
  {
    number: '01',
    title: 'Whiteheads',
    severity: 'Non-Inflamed • Closed Pore',
    desc: 'Small, skin-coloured or whitish bumps that develop when pores become blocked beneath the skin surface.',
    image: `${IMG_BASE}/whiteheads.webp`,
    alt: 'Different types of facial acne including small closed whiteheads on cheek skin',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20',
    accentBorder: 'hover:border-sky-400/70'
  },
  {
    number: '02',
    title: 'Blackheads',
    severity: 'Non-Inflamed • Open Pore',
    desc: 'Open clogged pores that appear dark because of the contents reacting with air, rather than poor hygiene.',
    image: `${IMG_BASE}/blackheads.webp`,
    alt: 'Open clogged pores appearing as dark blackheads on facial skin',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
    accentBorder: 'hover:border-slate-400/70'
  },
  {
    number: '03',
    title: 'Papules and Pustules',
    severity: 'Inflamed • Red & Tender',
    desc: 'Inflamed bumps that may appear red, tender or contain visible pus.',
    image: `${IMG_BASE}/papules-and-pustules.webp`,
    alt: 'Inflamed red papules and pus-filled pustules on acne-prone skin',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    accentBorder: 'hover:border-amber-400/70'
  },
  {
    number: '04',
    title: 'Nodules and Cysts',
    severity: 'Deep Lesions • Scar Risk',
    desc: 'Deeper, often painful acne lesions that can increase the risk of permanent scarring.',
    image: `${IMG_BASE}/nodules-and-cysts.webp`,
    alt: 'Deep nodular and cystic acne lesions requiring dermatological assessment',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    accentBorder: 'hover:border-rose-400/70'
  }
];

// 6 Common Breakout Contributors from PDF Page 2 (1024x682 native 3:2 ratio)
const BREAKOUT_TRIGGERS = [
  {
    id: 'hormonal',
    title: 'Hormonal Fluctuations',
    tag: 'Sebum Influence',
    desc: 'Changes during adolescence, menstrual cycles and certain hormonal conditions can influence oil production.',
    image: `${IMG_BASE}/hormonal-fluctuations.webp`,
    alt: 'Visual guide showing how hormonal fluctuations influence facial oil glands and breakouts',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    id: 'sebum',
    title: 'Excess Sebum',
    tag: 'Oil Overactivity',
    desc: 'Overactive oil glands can contribute to blocked pores.',
    image: `${IMG_BASE}/excess-sebum.webp`,
    alt: 'Close clinical illustration of overactive sebaceous glands causing excess sebum buildup',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    id: 'dead-cells',
    title: 'Dead Skin Cell Build-up',
    tag: 'Follicle Obstruction',
    desc: 'Accumulated cells can obstruct hair follicles.',
    image: `${IMG_BASE}/dead-skin-cell-build-up.webp`,
    alt: 'Illustration of accumulated dead skin cells obstructing hair follicles and pores',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandSky/30'
  },
  {
    id: 'genetics',
    title: 'Genetic Factors',
    tag: 'Family History',
    desc: 'A family history of acne may increase susceptibility.',
    image: `${IMG_BASE}/genetic-factors.webp`,
    alt: 'Hereditary predisposition and family history sensitivity for acne breakouts',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    id: 'skincare',
    title: 'Certain Skincare Products',
    tag: 'Comedogenic Formulas',
    desc: 'Heavy or pore-clogging products may worsen breakouts in some individuals.',
    image: `${IMG_BASE}/certain-skincare-products.webp`,
    alt: 'Comparison showing how heavy pore-clogging cosmetics can aggravate facial breakouts',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  {
    id: 'stress',
    title: 'Stress and Lifestyle Factors',
    tag: 'Aggravating Factor',
    desc: 'Stress may aggravate existing acne, although it is not the only cause.',
    image: `${IMG_BASE}/stress-and-lifestyle-factors.webp`,
    alt: 'Lifestyle stress factors that can aggravate existing acne inflammation',
    badgeColor: 'bg-teal-50 text-teal-700 border-teal-200'
  }
];

// 4-Step Acne Care Journey from PDF Page 3 (1024x682 native 3:2 ratio)
const CARE_JOURNEY_STEPS = [
  {
    step: '01',
    name: 'Understand Your Skin',
    lead: 'Review the type of acne, affected areas, skin sensitivity, previous treatments and possible contributing factors.',
    details:
      'Every clinical consultation starts by mapping your specific breakout morphology—whether comedonal, inflammatory, or deeper nodular—alongside hormonal history, skincare routines, and skin barrier tolerance.',
    highlights: [
      'Acne grade & affected zone mapping',
      'Sensitivity & barrier evaluation',
      'Prior product & medication review'
    ],
    image: `${IMG_BASE}/understand-your-skin.webp`,
    alt: 'Dermatological skin examination assessing active breakouts, redness, and skin sensitivity'
  },
  {
    step: '02',
    name: 'Choose a Suitable Approach',
    lead: 'Depending on the findings, treatment may involve topical skincare, prescription medication or selected clinical procedures.',
    details:
      'Rather than following a one-size-fits-all regimen, our skin clinicians calibrate targeted topical actives, prescription therapies, or gentle in-clinic peels according to your clinical profile.',
    highlights: [
      'Individualised active combinations',
      'Balanced for mild to severe acne',
      'Clear safety & usage guidance'
    ],
    image: `${IMG_BASE}/choose-suitable.webp`,
    alt: 'Clinician discussing suitable topical skincare, prescription medication, and clinical acne options'
  },
  {
    step: '03',
    name: 'Manage Active Breakouts',
    lead: 'The treatment plan aims to reduce inflammation, control breakouts and help prevent new acne lesions.',
    details:
      'Targeted care works to unclog follicles, calm red tender papules or pustules, regulate oil gland output, and reduce the likelihood of post-breakout pigmentation and scarring.',
    highlights: [
      'Calms active redness & swelling',
      'Targets follicular pore blockages',
      'Supports scarring prevention early'
    ],
    image: `${IMG_BASE}/manage-active-breakouts.webp`,
    alt: 'Clinical care managing active facial breakouts to calm inflammation and prevent new lesions'
  },
  {
    step: '04',
    name: 'Review Skin Progress',
    lead: 'Follow-up visits help evaluate the skin’s response and adjust the treatment plan when required.',
    details:
      'Skin recovery evolves gradually over 6 to 12 weeks. Scheduled clinical reviews help monitor tolerance, refine dosages or skincare steps, and transition smoothly into scar or mark recovery when needed.',
    highlights: [
      'Scheduled clinical progress checks',
      'Tolerance & dosage refinement',
      'Ongoing maintenance transition'
    ],
    image: `${IMG_BASE}/review-skin-progress.webp`,
    alt: 'Clinician and patient reviewing facial acne improvement during a scheduled follow-up visit'
  }
];

// 4 Treatment Options from PDF Pages 3–4 (768x768 Square Images)
const TREATMENT_OPTIONS = [
  {
    number: '01',
    title: 'Topical Acne Care',
    category: 'Targeted Actives',
    desc: "Products containing ingredients such as benzoyl peroxide, retinoids or azelaic acid may be recommended depending on the patient's skin and clinical needs.",
    image: `${IMG_BASE}/topical-acne-care.webp`,
    alt: 'Clinical topical acne skincare formulations including cleansers, serums, and soothing creams',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    number: '02',
    title: 'Oral Medication',
    category: 'Moderate to Severe Care',
    desc: 'For selected moderate or severe cases, a doctor may prescribe oral medication. The choice depends on individual suitability, medical history and potential side effects.',
    image: `${IMG_BASE}/oral-medication.webp`,
    alt: 'Doctor reviewing oral medication suitability and medical history for moderate to severe acne',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    number: '03',
    title: 'Professional Skin Procedures',
    category: 'In-Clinic Support',
    desc: 'Certain clinical procedures may be considered as part of an acne management plan. These can include selected chemical peels or other procedures based on skin condition and professional evaluation.',
    image: `${IMG_BASE}/professional-skin-procedure.webp`,
    alt: 'In-clinic chemical peel and professional dermatological acne skin procedure',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    number: '04',
    title: 'Acne Scar Management',
    category: 'Post-Control Recovery',
    desc: 'Once active acne is controlled, treatments for residual scars and uneven skin texture may be considered separately. Options depend on the type of scarring and skin characteristics.',
    image: `${IMG_BASE}/acne-scare-removal.webp`,
    alt: 'Clinical assessment for acne scar management and uneven skin texture refinement',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

// 6 Daily Habits from PDF Page 4
const DAILY_HABITS = [
  'Cleanse the face gently without excessive scrubbing.',
  'Choose non-comedogenic skincare and sunscreen.',
  'Avoid picking, squeezing or repeatedly touching pimples.',
  'Remove makeup before sleeping.',
  'Wash pillowcases and keep frequently used items clean.',
  'Follow the skincare routine recommended by your treating professional.'
];

// 4 Post-Breakout Mark & Scar Types from PDF Page 5
const AFTER_BREAKOUT_TYPES = [
  {
    title: 'Post-acne pigmentation',
    desc: 'Dark or brown marks left after inflammation.',
    accent: 'border-amber-200 bg-amber-50/70',
    dotColor: 'bg-amber-500'
  },
  {
    title: 'Post-acne redness',
    desc: 'Persistent red or pink marks following a breakout.',
    accent: 'border-rose-200 bg-rose-50/70',
    dotColor: 'bg-rose-500'
  },
  {
    title: 'Atrophic scars',
    desc: 'Depressed areas that create an uneven skin surface.',
    accent: 'border-sky-200 bg-sky-50/70',
    dotColor: 'bg-brandBlue'
  },
  {
    title: 'Raised scars',
    desc: 'Thickened areas that develop beyond the original acne lesion in some individuals.',
    accent: 'border-indigo-200 bg-indigo-50/70',
    dotColor: 'bg-indigo-500'
  }
];

// 7 Exact FAQs from PDF Pages 5–6
const FAQS = [
  {
    q: '1. What is the best treatment for pimples?',
    a: 'The best approach depends on the type and severity of acne. Mild acne may respond to topical products, while persistent or severe breakouts may require prescription treatment.'
  },
  {
    q: '2. Can acne be treated permanently?',
    a: 'Acne can often be controlled effectively, but recurrence is possible. Some people need ongoing maintenance skincare to manage future breakouts.'
  },
  {
    q: '3. Does oily skin always cause acne?',
    a: 'No. Excess oil can contribute to blocked pores, but acne also involves inflammation, follicular changes, bacteria and hormonal influences.'
  },
  {
    q: '4. Can I squeeze or pop pimples?',
    a: 'It is best to avoid squeezing pimples. Doing so can increase inflammation, introduce infection and raise the risk of scarring or pigmentation.'
  },
  {
    q: '5. How long does acne treatment take to work?',
    a: 'Improvement often takes around 6–12 weeks, depending on the treatment and severity. Some cases may require longer-term management.'
  },
  {
    q: '6. Can acne scars be treated?',
    a: 'Yes. Depending on the type of scar, options may include procedures such as microneedling, selected laser treatments or other dermatological approaches. Results vary between individuals.'
  },
  {
    q: '7. Can adults develop acne?',
    a: 'Yes. Acne can occur at any age, including adulthood. Hormonal changes, genetics, skincare products and other factors may contribute.'
  }
];

// Complementary Skin Care & Laser Treatments
const RELATED_SKIN_TREATMENTS = [
  {
    title: 'Fractional CO₂ Laser Resurfacing',
    desc: 'Deep dermal collagen remodelling to smooth depressed atrophic acne scars and uneven texture.',
    link: '/skin-care/laser-treatments/fractional-co2-laser',
    image: '/images/medical-services/fractional_co2_laser.png',
    alt: 'Fractional CO2 laser resurfacing for post-acne scar remodelling',
    badge: 'Scar Revision',
    badgeColor: 'bg-blue-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Medical Chemical Peels',
    desc: 'Controlled clinical exfoliation using salicylic, glycolic, or azelaic blends to decongest pores and fade marks.',
    link: '/treatments/chemical-peel',
    image: '/images/medical-services/chemical_peels.png',
    alt: 'Clinical chemical peel therapy for acne-prone skin and dullness',
    badge: 'Pore Clarity',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Melasma & Pigmentation Care',
    desc: 'Patterned facial pigmentation assessment and barrier-safe pigment control for stubborn dark patches.',
    link: '/skin-care/acne-and-pigmentation/melasma-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/melasma/melasma.webp',
    alt: 'Dermatological melasma and facial pigmentation evaluation',
    badge: 'Spot Correction',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'HydraFacial Deep Cleanse',
    desc: 'Gentle vortex pore extraction and soothing antioxidant hydration tailored for congested skin.',
    link: '/treatments/hydrafacial',
    image: '/images/medical-services/hydrafacial.png',
    alt: 'HydraFacial vortex cleansing and hydrating skin treatment',
    badge: 'Gentle Detox',
    badgeColor: 'bg-sky-50 text-brandSky border-brandSky/25'
  }
];

export default function AcneTreatmentPage() {
  const navigate = useNavigate();
  const [expandedFaq, setExpandedFaq] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Acne Treatment in Chennai, Trichy & Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for professional acne treatment in Chennai, Trichy or Nagercoil? Explore acne care options for pimples, breakouts and post-acne marks at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Acne Treatment, Pimple Treatment, Acne Treatment in Chennai, Acne Treatment in Trichy, Acne Treatment in Nagercoil, Facial Acne Treatment, Acne Scar Treatment, Skin Care for Pimples';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-acne-treatment';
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
      const existingScript = document.getElementById('faq-schema-acne-treatment');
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
        title="Acne Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Acne & Pigmentation',
            path: '/treatments?category=cosmetic&sub=Acne%20%26%20Pigmentation%20%2F%20Pimple%20Care'
          },
          { label: 'Acne Treatment', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Skin-Care Editorial Layout, 1.40 Line-Height, Two-Color Title, Aspect-Square Clean Image) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/30 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.08) 0%, transparent 70%)' }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clinic Branding, Two-Color H1 & Intro Content */}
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
                  Acne Treatment:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    More Than Just a Skin Concern
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Acne is a common skin condition that develops when hair follicles become blocked with excess oil, dead skin cells and bacteria. It can appear as blackheads, whiteheads, pimples, inflamed bumps or deeper painful lesions, commonly affecting the face, chest and back.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Hormonal changes, genetics, excess oil production and certain skincare habits can contribute to breakouts. At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, acne care focuses on understanding individual skin concerns and selecting suitable treatment approaches for patients exploring professional acne treatment in Chennai, Trichy, Nagercoil, Kanyakumari and other parts of Tamil Nadu.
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
                  <span>Book Your Skin Consultation</span>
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
                  <span>Topical, Oral &amp; Clinical Procedures</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Breakout &amp; Post-Acne Mark Evaluation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Chennai, Trichy, Thuckalay &amp; UAE</span>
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
                    src={`${IMG_BASE}/acne-treatments.webp`}
                    alt="Professional acne skin consultation evaluating breakouts at Jerush Dentofacial & Cosmetic Laser Centre"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP SKIN CONSULTATION BOOKING SECTION ─── */}
      <TreatmentAppointmentForm
        treatmentName="Acne Treatment"
        title="Book Your Skin"
        highlightWord="Consultation"
        subtitle="Explore personalised acne management plans across Chennai, Trichy, Thuckalay (Nagercoil / Kanyakumari) and Fujairah."
        features={[
          {
            icon: Sparkles,
            title: 'Individualised Skin Review',
            desc: 'Detailed evaluation of breakout type, triggers, skin sensitivity and prior treatments.'
          },
          {
            icon: Layers,
            title: 'Multi-Option Approach',
            desc: 'Selection of topical skincare, oral medication or clinical procedures based on need.'
          },
          {
            icon: Droplets,
            title: 'Active Control & Prevention',
            desc: 'Focused on calming inflammation and reducing future scarring or dark marks.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Consultations available across Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: Recognising Different Types of Acne (4 Square Cards) ─── */}
      <section
        id="types"
        className="w-full py-16 lg:py-24 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Identification
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Recognising Different{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Types of Acne
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Acne does not look the same on every person. Identifying the type of breakout helps determine the most appropriate skincare and treatment approach.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ACNE_TYPES.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 group ${item.accentBorder}`}
              >
                {/* Clean 1:1 Square Image Container (768x768 natural match, zero overlays inside image) */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${item.badgeColor}`}>
                        {item.severity}
                      </span>
                      <span className="text-xs font-headline font-extrabold text-slate-400">
                        {item.number}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-brandBlue font-medium">
                    <span>Skin Lesion Assessment</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: What Could Be Triggering Your Breakouts? (6 Cards in 3:2) ─── */}
      <section
        id="triggers"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Root Contributors
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              What Could Be Triggering{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Your Breakouts?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Acne usually develops through a combination of factors rather than one single cause. Common contributors include:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {BREAKOUT_TRIGGERS.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
                className="flex flex-col bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/90 hover:bg-white hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean 3:2 Container matching 1024x682 natively (zero overlays inside image) */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-white aspect-[3/2] border border-slate-100 shadow-inner">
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
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2.5 border ${item.badgeColor}`}>
                      {item.tag}
                    </span>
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
        </div>
      </section>

      {/* ─── SECTION 3: Your Acne Care Journey at Jerush (Interactive 4-Step Walkthrough) ─── */}
      <section
        id="journey"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Personalised Clinical Pathway
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Your Acne Care Journey{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                at Jerush
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Rather than treating every breakout in the same way, acne management should be selected according to the skin condition, severity and history.
            </p>
          </div>

          {/* 4-Step Horizontal Selector Strip (Compact, Equal-Height, Zero Empty Vertical Gaps) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
            {CARE_JOURNEY_STEPS.map((step, idx) => {
              const isActive = activeStepIndex === idx;
              return (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`w-full p-4 rounded-2xl text-left transition-all duration-300 flex items-start gap-3.5 border cursor-pointer ${
                    isActive
                      ? 'bg-white border-brandSky/70 shadow-md ring-2 ring-brandSky/20'
                      : 'bg-white/80 border-slate-200/80 hover:bg-white hover:border-brandSky/40 hover:shadow-sm'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl font-headline font-bold text-xs flex items-center justify-center shrink-0 transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {step.step}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span
                      className={`text-[10px] font-headline font-extrabold uppercase tracking-wider block ${
                        isActive ? 'text-brandSky' : 'text-slate-400'
                      }`}
                    >
                      Stage {step.step}
                    </span>
                    <h3
                      className={`font-headline font-bold text-sm sm:text-[15px] leading-snug transition-colors ${
                        isActive ? 'text-brandBlue' : 'text-slate-900'
                      }`}
                    >
                      {step.name}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Balanced 50/50 Active Step Showcase Card (Details Left + Uncropped 3:2 Photo Right) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStepIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28 }}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-9"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                {/* Left Column: Stage Details & Controls */}
                <div className="lg:col-span-6 space-y-4 order-2 lg:order-1">
                  <span className="inline-block px-3 py-1 rounded-lg bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-xs uppercase tracking-wider">
                    Stage {CARE_JOURNEY_STEPS[activeStepIndex].step} of 0{CARE_JOURNEY_STEPS.length}
                  </span>

                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl lg:text-[26px] text-slate-900">
                    {CARE_JOURNEY_STEPS[activeStepIndex].name}
                  </h3>

                  <p className="text-brandBlue font-medium text-xs sm:text-sm leading-relaxed">
                    {CARE_JOURNEY_STEPS[activeStepIndex].lead}
                  </p>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {CARE_JOURNEY_STEPS[activeStepIndex].details}
                  </p>

                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    {CARE_JOURNEY_STEPS[activeStepIndex].highlights.map((pt, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <div className="w-5 h-5 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      disabled={activeStepIndex === 0}
                      onClick={() => setActiveStepIndex(prev => Math.max(0, prev - 1))}
                      className="px-4 py-2 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer"
                    >
                      &larr; Previous Stage
                    </button>
                    <span className="text-slate-400 font-headline font-bold">
                      {activeStepIndex + 1} / {CARE_JOURNEY_STEPS.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeStepIndex === CARE_JOURNEY_STEPS.length - 1}
                      onClick={() =>
                        setActiveStepIndex(prev => Math.min(CARE_JOURNEY_STEPS.length - 1, prev + 1))
                      }
                      className="px-4 py-2 rounded-full bg-brandBlue text-white hover:bg-brandSky disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer border-none"
                    >
                      Next Stage &rarr;
                    </button>
                  </div>
                </div>

                {/* Right Column: Clean 3:2 Clinical Image (1024x682 Native Ratio, Zero Overlays) */}
                <div className="lg:col-span-6 order-1 lg:order-2">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-sm aspect-[3/2]">
                    <img
                      src={CARE_JOURNEY_STEPS[activeStepIndex].image}
                      alt={CARE_JOURNEY_STEPS[activeStepIndex].alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 4: Acne Treatment Options (4 Square Cards) ─── */}
      <section
        id="options"
        className="w-full py-16 lg:py-24 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Therapies
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Acne Treatment{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Options
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              The right treatment depends on the type and severity of acne. Options may include:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TREATMENT_OPTIONS.map((option, idx) => (
              <motion.div
                key={option.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex flex-col bg-slate-50/70 rounded-3xl overflow-hidden border border-slate-200/90 hover:bg-white hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                {/* Clean 1:1 Square Image Container (768x768 exact match, zero overlays) */}
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-white aspect-square border border-slate-100 shadow-inner">
                    <img
                      src={option.image}
                      alt={option.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${option.badgeColor}`}>
                        {option.category}
                      </span>
                      <span className="text-xs font-headline font-extrabold text-slate-400">
                        {option.number}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                      {option.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {option.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs text-brandBlue font-medium">
                    <span>Based on Clinical Evaluation</span>
                    <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: Daily Habits & Post-Breakout Marks/Scars (Alternating 16:9 Split Editorial Showcase) ─── */}
      <section
        id="aftercare"
        className="w-full py-16 lg:py-24 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">

          {/* Block A: Daily Habits That Support Clearer Skin */}
          <div>
            <div className="max-w-3xl mb-10 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Daily Routine Support
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Daily Habits That Support{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Clearer Skin
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
                Professional treatment works best when supported by a consistent skincare routine.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* 16:9 Image Container matching 1024x576 natively */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-6"
              >
                <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100">
                    <img
                      src={`${IMG_BASE}/daily-habit.webp`}
                      alt="Daily skincare habits for acne-prone skin including gentle cleansing, sunscreen, and clean pillowcases"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </motion.div>

              {/* 6-Habit Checklist + Timeline Reassurance */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {DAILY_HABITS.map((habit, hIdx) => (
                    <div
                      key={hIdx}
                      className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-brandSky/50 hover:shadow-md transition-all flex items-start gap-3"
                    >
                      <div className="w-7 h-7 rounded-lg bg-sky-50 border border-brandSky/25 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-4 h-4" />
                      </div>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-medium">
                        {habit}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-r from-sky-50/90 via-blue-50/60 to-white border border-brandSky/30 flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white text-brandBlue flex items-center justify-center shrink-0 border border-brandSky/30 shadow-xs">
                    <Clock className="w-5 h-5" />
                  </div>
                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                    <strong className="text-slate-900 font-semibold">Patience &amp; Follow-Up:</strong> Acne treatments may take several weeks to show noticeable improvement. Consistency and appropriate follow-up are important.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Block B: Acne Marks and Scars: What Happens After Breakouts? */}
          <div className="pt-8 border-t border-slate-200/80">
            <div className="max-w-3xl mb-10 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Post-Breakout Assessment
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Acne Marks and Scars:{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  What Happens After Breakouts?
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
                Even after active acne settles, some people notice dark spots, red marks or changes in skin texture. These concerns are not all the same.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: 4 Distinct Post-Breakout Conditions + Clinical Note */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-6 space-y-4 order-2 lg:order-1"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {AFTER_BREAKOUT_TYPES.map((mark, mIdx) => (
                    <div
                      key={mIdx}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${mark.accent}`}
                    >
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${mark.dotColor}`} />
                        <h3 className="font-headline font-bold text-sm sm:text-base text-slate-900">
                          {mark.title}
                        </h3>
                      </div>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                        {mark.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-brandBlue flex items-center justify-center shrink-0 border border-brandSky/25">
                    <Info className="w-5 h-5" />
                  </div>
                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                    Treatment for acne marks and scars differs from treatment for active pimples. A separate skin evaluation helps identify the concern and suitable options.
                  </p>
                </div>
              </motion.div>

              {/* Right Column: 16:9 Image Container showing all 4 scar/mark panels clearly */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-6 order-1 lg:order-2"
              >
                <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                  <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100">
                    <img
                      src={`${IMG_BASE}/after-breakouts.webp`}
                      alt="Acne and post-acne pigmentation, redness, atrophic scars, and raised scars progression"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
                <p className="mt-3 text-center text-xs text-slate-500 font-medium">
                  Pigmentation, persistent redness, depressed texture and raised scars each follow a tailored care plan.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: Complementary Skin & Laser Treatments ─── */}
      <section className="w-full py-16 lg:py-20 bg-white relative border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Skin Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Related Skin &amp;{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Laser Treatments
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Explore complementary dermatological and aesthetic skin treatments available across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_SKIN_TREATMENTS.map((item, idx) => (
              <Link
                key={idx}
                to={item.link}
                className="flex flex-col bg-slate-50/60 rounded-3xl overflow-hidden border border-slate-200/90 hover:bg-white hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden bg-white aspect-[4/3] border border-slate-100 shadow-inner">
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

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-headline font-bold text-brandBlue group-hover:text-brandSky transition-colors">
                    <span>Explore treatment</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 7: Frequently Asked Questions About Acne Treatment ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-24 bg-gradient-to-b from-slate-50/70 via-sky-50/15 to-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Dermatological Guidance
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Frequently Asked Questions{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                About Acne Treatment
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Clear answers to common patient questions about treating pimples, oily skin, recovery timelines, adult acne and scar options.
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
                      : 'bg-white/85 border border-slate-200/80 hover:border-brandSky/40 hover:shadow-md hover:bg-white'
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format) ─── */}
      <TreatmentCtaBanner
        badgeText="CLINICAL SKIN CARE CONSULTATION"
        titlePrefix="Still Experiencing"
        highlightWord="Frequent Breakouts?"
        titleSuffix=""
        subtitle="Persistent pimples, inflamed acne or recurring breakouts may need more than ordinary skincare products. A professional skin consultation can help identify the underlying factors and determine an appropriate acne management plan at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book Your Skin Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/dr-binila-portrait.webp"
        doctorName="DR. C. BINILA BLADBIN"
        doctorRole="Director & Cosmetic Laser Specialist"
        doctorAlt="DR. C. BINILA BLADBIN - Director & Cosmetic Laser Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
