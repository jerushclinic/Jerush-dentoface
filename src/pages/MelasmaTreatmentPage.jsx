import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Sun, ScanFace, Microscope, Umbrella
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/acne-pigmentation-pimple-care/melasma';

const STATS = [
  { value: '3 Facial Patterns', label: 'Centrofacial, Malar & Mandibular' },
  { value: 'UV & Visible Light', label: 'Dual-Spectrum Trigger Defence' },
  { value: 'Gentle Protocol', label: 'Barrier-Safe Pigment Control' },
  { value: '4 Regional Centres', label: 'Chennai, Trichy, Thuckalay & UAE' }
];

const TABS = [
  { id: 'causes', label: 'Why Melasma Develops' },
  { id: 'patterns', label: 'Facial Patterns' },
  { id: 'differential', label: 'Patch Comparison' },
  { id: 'treatment-plan', label: 'Treatment Plan' },
  { id: 'sun-care', label: 'Sun Protection' },
  { id: 'consultation', label: 'Consultation' },
  { id: 'faqs', label: 'FAQs' }
];

// 4 Biological Causes & Triggers from PDF Pages 1–2 (768x768 Square Images)
const MELASMA_CAUSES = [
  {
    id: 'sun-exposure',
    number: '01',
    title: 'Sun Exposure',
    tag: 'UV + Visible Light',
    desc: 'Ultraviolet radiation can stimulate pigment production and make existing melasma darker. Visible light may also contribute, particularly in darker skin tones.',
    clinicalNote: 'Daily broad-spectrum + iron-oxide protection helps limit melanocyte reactivation.',
    image: `${IMG_BASE}/sun-exposure.webp`,
    alt: 'Ultraviolet radiation and visible light stimulating facial melasma pigmentation',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    ringColor: 'ring-amber-200 border-amber-300'
  },
  {
    id: 'hormonal-changes',
    number: '02',
    title: 'Hormonal Changes',
    tag: 'Internal Influence',
    desc: 'Pregnancy and hormonal influences can play a role in the development of melasma. Some people notice changes while using hormonal medications.',
    clinicalNote: 'Management adapts smoothly during and after hormonal shifts or medication changes.',
    image: `${IMG_BASE}/hormonal-changes.webp`,
    alt: 'Hormonal influences and pregnancy triggers associated with facial melasma',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    ringColor: 'ring-rose-200 border-rose-300'
  },
  {
    id: 'genetic-tendency',
    number: '03',
    title: 'Genetic Tendency',
    tag: 'Inherited Factor',
    desc: 'A family history of melasma may increase the likelihood of developing the condition.',
    clinicalNote: 'When predisposition is present, consistent long-term maintenance care is essential.',
    image: `${IMG_BASE}/genetic-tendency.webp`,
    alt: 'Family history and genetic predisposition contributing to facial melasma',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    ringColor: 'ring-indigo-200 border-indigo-300'
  },
  {
    id: 'skin-sensitivity',
    number: '04',
    title: 'Skin Sensitivity & Inflammation',
    tag: 'Irritation Rebound',
    desc: 'Irritation from unsuitable skincare products or aggressive procedures can worsen pigmentation in some individuals.',
    clinicalNote: 'Calming the skin barrier prevents rebound darkening from harsh active ingredients.',
    image: `${IMG_BASE}/skin-sensitivity-and-inflammation.webp`,
    alt: 'Skin sensitivity and inflammation from harsh products triggering darker melasma patches',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20',
    ringColor: 'ring-sky-200 border-brandSky/60'
  }
];

// 3 Facial Distribution Patterns from PDF Page 2
const MELASMA_PATTERNS = [
  {
    id: 'centrofacial',
    step: '01',
    name: 'Centrofacial Pattern',
    zoneSummary: 'Forehead, Cheeks, Nose, Upper Lip & Chin',
    desc: 'Pigmented patches appear around the forehead, cheeks, nose, upper lip and chin. This is a commonly observed distribution.',
    clinicalNote: 'Often responds gradually to coordinated topical pigment control paired with strict visible-light photoprotection across central sun-exposed zones.',
    image: `${IMG_BASE}/centrofacial-pattern.webp`,
    imageFitClass: 'object-cover object-center',
    alt: 'Centrofacial melasma pattern showing symmetrical pigmentation on forehead, cheeks, nose, upper lip, and chin',
    highlightZone: 'Left Zone on Mapping Chart'
  },
  {
    id: 'malar',
    step: '02',
    name: 'Malar Pattern',
    zoneSummary: 'Cheekbones & Upper Cheek Areas',
    desc: 'Pigmentation is mainly visible over the cheekbones and upper cheek areas.',
    clinicalNote: 'Because upper cheekbones receive high vertical UV exposure daily, tinted sunscreen application and hat shade significantly protect clearance progress.',
    image: `${IMG_BASE}/malar.webp`,
    imageFitClass: 'object-cover object-center',
    alt: 'Malar melasma pattern concentrated over the upper cheekbones and cheeks',
    highlightZone: 'Centre Zone on Mapping Chart'
  },
  {
    id: 'mandibular',
    step: '03',
    name: 'Mandibular Pattern',
    zoneSummary: 'Jawline & Lower Facial Region',
    desc: 'Dark patches are concentrated along the jawline and lower facial region.',
    clinicalNote: 'Careful assessment distinguishes mandibular melasma from post-inflammatory acne marks or hormonal jawline pigmentation before choosing therapy depth.',
    image: `${IMG_BASE}/mandibular-pattern.webp`,
    imageFitClass: 'object-cover object-right',
    alt: 'Mandibular melasma pattern mapped along the jawline and lower facial contour',
    highlightZone: 'Right Zone on Mapping Chart'
  }
];

// Differential Pigmentation Comparator (PDF Pages 2–3)
const DIFFERENTIAL_TYPES = [
  {
    id: 'melasma',
    label: 'Melasma Patches',
    appearance: 'Symmetric brown or grey-brown patches across the cheeks, forehead, upper lip, nose, or jawline with irregular borders.',
    depthFactor: 'Can sit within the superficial epidermis, deeper dermis, or a mixed pattern.',
    whyEvaluationMatters:
      'Because heat and inflammation can make melasma rebound darker, dermatologist-guided topical pigment control and gentle care are prioritised over harsh ablation.'
  },
  {
    id: 'sunspots',
    label: 'Sunspots (Solar Lentigines)',
    appearance: 'Well-defined, discrete round or oval tan-to-dark spots appearing on sun-exposed areas without symmetric facial patches.',
    depthFactor: 'Typically localised epidermal pigment clusters triggered cumulatively by UV exposure.',
    whyEvaluationMatters:
      'Targeted pigment light or selected spot procedures that clear isolated sunspots cleanly may over-stimulate surrounding melasma if misdiagnosed.'
  },
  {
    id: 'pih',
    label: 'Post-Inflammatory Hyperpigmentation',
    appearance: 'Flat brown or dark spots left directly behind after pimples, rashes, minor burns, or skincare irritation heal.',
    depthFactor: 'Triggered by localised inflammation rather than hormonal or symmetrical melanocyte activation.',
    whyEvaluationMatters:
      'Calming any underlying active breakouts or barrier sensitivity first prevents fresh dark spots while existing marks fade steadily.'
  }
];

// 4 Gentle Treatment Pillars from PDF Pages 3–4 (768x768 Square Images)
const TREATMENT_PILLARS = [
  {
    number: '01',
    title: 'Prescription and Pigment-Control Skincare',
    tag: 'First-Line Targeted Topicals',
    desc: 'Certain topical ingredients may help reduce excess pigmentation and improve uneven skin tone. Options can include azelaic acid, hydroquinone or dermatologist-selected ingredients. The choice, concentration and duration need professional guidance.',
    caution: 'Strength, cycling duration and combinations require clinical monitoring.',
    image: `${IMG_BASE}/prescription.webp`,
    alt: 'Dermatologist prescribing targeted topical pigment-control skincare during facial assessment',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    number: '02',
    title: 'Chemical Peels',
    tag: 'Controlled Surface Renewal',
    desc: 'Selected superficial chemical peels may help improve pigmentation by encouraging the removal of pigmented surface skin cells. The type and strength must be chosen carefully, especially for skin that is prone to post-inflammatory pigmentation.',
    caution: 'Always tailored gently to prevent barrier irritation in deeper skin tones.',
    image: `${IMG_BASE}/chemical-peels.webp`,
    alt: 'Clinical supervision of gentle superficial chemical peel application for melasma care',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    number: '03',
    title: 'Laser and Light-Based Treatments',
    tag: 'Selective Low-Heat Option',
    desc: 'Certain laser or light-based procedures may be considered for selected patients who have not responded adequately to other approaches. These treatments require particular caution because excessive heat or inflammation can sometimes worsen melasma or cause pigmentation to return.',
    caution: 'Considered cautiously only after assessing pigment depth and skin sensitivity.',
    image: `${IMG_BASE}/laser-light-based.webp`,
    alt: 'Cautious laser or light-based pigmentation treatment with full clinical eye protection',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    number: '04',
    title: 'Medical-Grade Skincare',
    tag: 'Barrier Support & Maintenance',
    desc: 'A carefully selected skincare routine can support pigment management while maintaining the skin barrier. Ingredients and products should be chosen according to skin sensitivity and treatment response.',
    caution: 'Reinforces long-term clarity once active patches begin fading.',
    image: `${IMG_BASE}/medical-grade-skincare.webp`,
    alt: 'Dermatologist-curated medical-grade skincare routine protecting skin barrier hydration',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

// 5 Daily Sun Protection Rules from PDF Page 4
const SUN_PROTECTION_RULES = [
  'Choose a broad-spectrum SPF 30–50+ sunscreen as recommended by your dermatologist.',
  'Consider a tinted sunscreen containing iron oxides, which can provide additional protection against visible light.',
  'Reapply sunscreen as directed, especially when outdoors.',
  'Use hats, umbrellas and shade to reduce direct sun exposure.',
  'Avoid unnecessary tanning and prolonged exposure during peak sunlight hours.'
];

// 4 Consultation Journey Steps from PDF Page 4
const CONSULTATION_STEPS = [
  {
    step: '01',
    title: 'Map Location, Pattern & Triggers',
    desc: 'Your clinician examines where the patches appear, how long they have been present, and whether sunlight exposure or hormonal factors influence darkening.'
  },
  {
    step: '02',
    title: 'Review Products & Irritation History',
    desc: 'Previous treatments, over-the-counter bleaching creams, current skincare habits and any history of stinging or irritation are carefully noted.'
  },
  {
    step: '03',
    title: 'Build an Individualised Care Plan',
    desc: 'Based on clinical findings, a combined plan may include home skincare, prescribed topical formulations, or carefully selected professional procedures.'
  },
  {
    step: '04',
    title: 'Track Response & Adjust Safely',
    desc: 'Scheduled follow-up visits assess how the skin is responding over time and refine treatment strength to maintain clarity safely.'
  }
];

// All 7 FAQs from PDF Page 5
const FAQS = [
  {
    q: '1. Is melasma the same as ordinary tanning?',
    a: 'No. Tanning is a skin response to ultraviolet exposure, whereas melasma is a pigmentation condition involving increased melanin production in specific areas. Sun exposure can worsen both, but their patterns and management may differ.'
  },
  {
    q: '2. Can melasma be permanently removed?',
    a: 'Melasma can often be improved, but it is a recurring condition. Pigmentation may return due to sunlight, hormonal influences and other triggers. Long-term maintenance is important.'
  },
  {
    q: '3. Does melasma occur only during pregnancy?',
    a: 'No. Hormonal changes during pregnancy can contribute to melasma, but it can also develop in people who are not pregnant. Genetics, sun exposure and other factors may be involved.'
  },
  {
    q: '4. Can laser treatment completely clear melasma?',
    a: 'No laser can guarantee permanent clearance. Certain procedures may be considered for selected patients, but they can sometimes worsen pigmentation. A careful skin assessment is necessary before choosing laser treatment.'
  },
  {
    q: '5. How long does melasma treatment take?',
    a: 'Improvement is usually gradual and varies between individuals. Some patients may need several weeks or months of consistent treatment, followed by maintenance care.'
  },
  {
    q: '6. Is sunscreen necessary even when staying indoors?',
    a: 'Daily sun protection is important, particularly when exposed to sunlight through windows or spending time in bright environments. Tinted sunscreen may be recommended for additional visible-light protection.'
  },
  {
    q: '7. Can I use home remedies to treat melasma?',
    a: 'It is better to avoid harsh home remedies, bleaching mixtures and aggressive scrubs. These can irritate the skin and potentially make pigmentation worse. Use dermatologist-recommended products instead.'
  }
];

// Related Skin Care & Pigmentation Links
const RELATED_SKIN_TREATMENTS = [
  {
    title: 'Uneven Skin Tone Treatment',
    desc: 'Targeted skincare, gentle peels and pigment support for dull, patchy skin tone and dark marks.',
    link: '/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone/uneven-skin-tone.webp',
    alt: 'Clinical uneven skin tone correction showing balanced facial complexion clarity',
    badge: 'Complexion Care',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Freckles Removal Treatment',
    desc: 'Carefully assessed pigment lasers, IPL and photoprotection protocols for visible freckles.',
    link: '/skin-care/acne-and-pigmentation/freckles-removal',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/freckles-removal/clearer-looking-skin.webp',
    alt: 'Freckles removal evaluation for clearer-looking facial skin',
    badge: 'Spot Clarity',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'Acne Treatment',
    desc: 'Individualised clinical acne care for active breakouts and post-inflammatory dark marks.',
    link: '/skin-care/acne-and-pigmentation/acne-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment/acne-treatments.webp',
    alt: 'Dermatological acne skin consultation for breakouts and post-acne pigmentation',
    badge: 'Breakout Control',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Medical Chemical Peels',
    desc: 'Controlled superficial skin renewal calibrated safely for pigment-prone Indian skin tones.',
    link: '/treatments/chemical-peel',
    image: '/images/medical-services/chemical_peels.png',
    alt: 'Clinical chemical peel facial treatment for pigmentation and surface brightness',
    badge: 'Gentle Renewal',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function MelasmaTreatmentPage() {
  const navigate = useNavigate();
  const [activeCauseIdx, setActiveCauseIdx] = useState(0);
  const [activePatternIdx, setActivePatternIdx] = useState(0);
  const [activeDiffIdx, setActiveDiffIdx] = useState(0);
  const [activeConsultIdx, setActiveConsultIdx] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'Melasma Treatment in Chennai & Kanyakumari | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Looking for melasma treatment in Chennai or Kanyakumari? Explore professional options for facial pigmentation, dark patches and uneven skin tone at Jerush.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'Melasma Treatment, Facial Melasma Treatment, Melasma Pigmentation Treatment, Facial Pigmentation Treatment, Dark Patches on Face, Uneven Skin Tone Treatment, Melasma Treatment in Nagercoil, Facial Pigmentation Treatment in Kanyakumari, Skin Treatment in Chennai, melasma treatment in trichy';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-melasma-treatment';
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
      const existingScript = document.getElementById('faq-schema-melasma-treatment');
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
        title="Melasma Treatment"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Acne & Pigmentation',
            path: '/treatments?category=cosmetic&sub=Acne%20%26%20Pigmentation%20%2F%20Pimple%20Care'
          },
          { label: 'Melasma Treatment', active: true }
        ]}
      />

      {/* ─── HERO SECTION (Clean Aspect-Square Image, Two-Color Title, 1.40 Line-Height) ─── */}
      <section className="w-full bg-gradient-to-b from-white via-sky-50/30 to-slate-50/60 py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-slate-200/70">
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.08) 0%, transparent 70%)' }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Clinic Branding & Hero Content */}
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
                  className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold font-headline tracking-tight leading-[1.4] text-slate-900"
                >
                  Melasma Treatment:{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    More Even-Looking Skin Starts with Understanding Pigmentation
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  Dark, patchy areas on the cheeks, forehead, nose or upper lip can make the skin tone appear uneven. One common cause of this type of pigmentation is melasma, a skin condition in which brown or grey-brown patches develop due to increased melanin production.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    Melasma is often influenced by sun exposure, hormonal changes and individual skin characteristics. It can be persistent, and pigmentation may become darker again even after improvement.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At <strong className="text-slate-900 font-semibold">Jerush Dentofacial &amp; Cosmetic Laser Centre</strong>, melasma care focuses on understanding the pattern of pigmentation, identifying possible triggers and selecting suitable skincare or professional treatment options according to the individual’s skin type.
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
                  <span>Book Your Melasma Consultation</span>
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
                  <span>Topical, Peel &amp; Cautious Light Care</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>UV &amp; Visible-Light Photoprotection</span>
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
                    src={`${IMG_BASE}/melasma.webp`}
                    alt="Dermatologist assessing facial melasma patches and underlying triggers at Jerush Dentofacial & Cosmetic Laser Centre"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP MELASMA CONSULTATION BOOKING SECTION ─── */}
      <TreatmentAppointmentForm
        treatmentName="Melasma Treatment"
        title="Book Your Melasma"
        highlightWord="Consultation"
        subtitle="Explore dermatologist-guided pigmentation care across Chennai, Trichy, Thuckalay (Nagercoil / Kanyakumari) and Fujairah."
        features={[
          {
            icon: ScanFace,
            title: 'Pattern & Depth Assessment',
            desc: 'Distinguishes melasma patterns from sunspots and post-inflammatory dark marks.'
          },
          {
            icon: ShieldCheck,
            title: 'Barrier-First Planning',
            desc: 'Carefully calibrates pigment control to avoid harsh irritation or rebound darkening.'
          },
          {
            icon: Sun,
            title: 'Dual-Light Defence',
            desc: 'Combines medical treatment with targeted UV and visible-light maintenance routines.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'In-clinic care across Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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

      {/* ─── SECTION 1: Understanding Why Melasma Develops (Interactive 4-Factor Biological Inspector) ─── */}
      <section
        id="causes"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
            <div className="lg:col-span-8 text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Melanocyte Activity &amp; Triggers
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                Understanding Why{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Melasma Develops
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                Melasma occurs when pigment-producing cells called melanocytes become more active and produce excess melanin in certain areas of the skin. It commonly appears on parts of the face that receive regular sunlight.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="p-4 rounded-2xl bg-white border border-brandSky/30 shadow-xs text-xs text-slate-700 leading-relaxed flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                <span>
                  Click any contributing factor below to inspect its clinical impact on melanocyte activity.
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {MELASMA_CAUSES.map((cause, idx) => {
              const isSelected = activeCauseIdx === idx;
              return (
                <motion.button
                  key={cause.id}
                  type="button"
                  onClick={() => setActiveCauseIdx(idx)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -4 }}
                  className={`flex flex-col text-left bg-white rounded-3xl overflow-hidden border transition-all duration-300 group cursor-pointer ${
                    isSelected
                      ? `shadow-xl ring-2 ${cause.ringColor}`
                      : 'border-slate-200/90 shadow-sm hover:shadow-lg hover:border-brandSky/50'
                  }`}
                >
                  {/* Clean 1:1 Square Container (768x768 exact match, zero overlays inside image) */}
                  <div className="p-3 pb-0 w-full">
                    <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100 shadow-inner">
                      <img
                        src={cause.image}
                        alt={cause.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex flex-col flex-1 w-full">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${cause.badgeColor}`}>
                        {cause.tag}
                      </span>
                      <span className="text-xs font-headline font-extrabold text-slate-400">
                        {cause.number}
                      </span>
                    </div>
                    <h3 className={`font-headline font-bold text-base sm:text-lg transition-colors ${isSelected ? 'text-brandBlue' : 'text-slate-900 group-hover:text-brandBlue'}`}>
                      {cause.title}
                    </h3>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-2">
                      {cause.desc}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Animated Active Clinical Trigger Spotlight Bar */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCauseIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F172A] text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-white/15 text-brandSky font-headline font-bold text-xs uppercase tracking-wider shrink-0">
                  Factor {MELASMA_CAUSES[activeCauseIdx].number}
                </span>
                <div>
                  <span className="font-headline font-bold text-sm text-white block sm:inline sm:mr-2">
                    {MELASMA_CAUSES[activeCauseIdx].title}:
                  </span>
                  <span className="text-slate-200 text-xs sm:text-sm">
                    {MELASMA_CAUSES[activeCauseIdx].clinicalNote}
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-brandSky shrink-0">
                Melanocyte Assessment
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 2: Recognising the Different Patterns of Melasma (Interactive Pattern Studio + 3:1 Mapping Bar) ─── */}
      <section
        id="patterns"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Clinical Facial Mapping
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Recognising the Different{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Patterns of Melasma
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Melasma does not look the same in everyone. The location and distribution of pigmentation help a dermatologist assess the condition accurately.
            </p>
          </div>

          {/* 3-Pattern Selector Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-6">
            {MELASMA_PATTERNS.map((pattern, idx) => {
              const isActive = activePatternIdx === idx;
              return (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() => setActivePatternIdx(idx)}
                  className={`p-4 rounded-2xl text-left border transition-all duration-300 flex items-center gap-3.5 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-50 to-white border-brandSky/70 shadow-md ring-2 ring-brandSky/20'
                      : 'bg-slate-50/70 border-slate-200/80 hover:bg-white hover:border-brandSky/40'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl font-headline font-bold text-xs flex items-center justify-center shrink-0 transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {pattern.step}
                  </div>
                  <div className="min-w-0">
                    <h3 className={`font-headline font-bold text-sm sm:text-base ${isActive ? 'text-brandBlue' : 'text-slate-900'}`}>
                      {pattern.name}
                    </h3>
                    <p className="text-slate-500 text-xs truncate mt-0.5">
                      {pattern.zoneSummary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Pattern Showcase Card */}
          <div className="bg-gradient-to-br from-slate-50/80 via-white to-sky-50/30 rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-9 space-y-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePatternIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
              >
                {/* Left Details */}
                <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-brandSky/25 text-brandBlue font-headline font-bold text-xs uppercase tracking-wider">
                    <span>Pattern {MELASMA_PATTERNS[activePatternIdx].step} of 03</span>
                    <span>•</span>
                    <span>{MELASMA_PATTERNS[activePatternIdx].zoneSummary}</span>
                  </div>

                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl lg:text-3xl text-slate-900">
                    {MELASMA_PATTERNS[activePatternIdx].name}
                  </h3>

                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    {MELASMA_PATTERNS[activePatternIdx].desc}
                  </p>

                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
                    <span className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandBlue block">
                      Clinical Significance
                    </span>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {MELASMA_PATTERNS[activePatternIdx].clinicalNote}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-sky-50/70 border border-brandSky/25 flex items-start gap-2.5 text-xs text-slate-700">
                    <Info className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <span>
                      These patterns describe where pigmentation appears. The depth and type of pigment also influence how the condition responds to treatment.
                    </span>
                  </div>
                </div>

                {/* Right Focus Visual (Aspect-Square with Exact Framing per Image) */}
                <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
                  <div className="w-full max-w-[360px] rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-md p-2">
                    <div className="rounded-xl overflow-hidden bg-slate-50 aspect-square">
                      <img
                        src={MELASMA_PATTERNS[activePatternIdx].image}
                        alt={MELASMA_PATTERNS[activePatternIdx].alt}
                        className={`w-full h-full ${MELASMA_PATTERNS[activePatternIdx].imageFitClass}`}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Panoramic Side-by-Side 3:1 Pattern Comparison Chart (1024x341 Native Aspect, Zero Overlays) */}
            <div className="pt-6 border-t border-slate-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-headline font-bold uppercase tracking-wider text-slate-800">
                  Full 3-Zone Facial Mapping Reference
                </span>
                <span className="text-xs text-brandBlue font-medium">
                  Active Highlight: {MELASMA_PATTERNS[activePatternIdx].highlightZone}
                </span>
              </div>

              <div className="rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xs aspect-[3/1]">
                <img
                  src={`${IMG_BASE}/mandibular-pattern.webp`}
                  alt="Side-by-side comparison of Centrofacial, Malar, and Mandibular facial melasma patterns"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                {MELASMA_PATTERNS.map((pattern, idx) => (
                  <button
                    key={pattern.id}
                    type="button"
                    onClick={() => setActivePatternIdx(idx)}
                    className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-headline font-bold transition-all cursor-pointer border ${
                      activePatternIdx === idx
                        ? 'bg-brandBlue text-white border-brandBlue shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-brandSky/50 hover:text-brandBlue'
                    }`}
                  >
                    {pattern.name.replace(' Pattern', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: Is It Melasma or Another Type of Pigmentation? (Interactive Pigmentation Comparator) ─── */}
      <section
        id="differential"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* Left Column: Dermoscopy Assessment Photo (768x768 Square) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-square border border-slate-100">
                  <img
                    src={`${IMG_BASE}/is-it-melasma.webp`}
                    alt="Clinician examining facial pigmentation with illuminated magnifying lens to distinguish melasma from sunspots"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Column: Differential Evaluation & Interactive Switcher */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                  Accurate Diagnosis First
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Is It Melasma or{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Another Type of Pigmentation?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Not every dark patch on the face is melasma. Sunspots, post-inflammatory hyperpigmentation and other pigment-related conditions can sometimes look similar. A skin evaluation helps distinguish between these concerns so an appropriate plan is selected.
                </p>
              </div>

              {/* Interactive Comparator Tabs */}
              <div className="flex flex-wrap gap-2">
                {DIFFERENTIAL_TYPES.map((item, dIdx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveDiffIdx(dIdx)}
                    className={`px-4 py-2 rounded-full text-xs font-headline font-bold transition-all cursor-pointer border ${
                      activeDiffIdx === dIdx
                        ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white border-transparent shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-brandSky/50 hover:text-brandBlue'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Animated Comparator Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDiffIdx}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-5 sm:p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-brandBlue block mb-1">
                        Visual Appearance
                      </span>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                        {DIFFERENTIAL_TYPES[activeDiffIdx].appearance}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-brandBlue block mb-1">
                        Pigment Characteristic
                      </span>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                        {DIFFERENTIAL_TYPES[activeDiffIdx].depthFactor}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-sky-50/75 border border-brandSky/25 flex items-start gap-3">
                    <Microscope className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                    <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                      <strong className="text-slate-900 font-semibold">Why This Distinction Matters:</strong>{' '}
                      {DIFFERENTIAL_TYPES[activeDiffIdx].whyEvaluationMatters}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: A Treatment Plan That Respects Your Skin (2x2 Horizontal Editorial Split Cards) ─── */}
      <section
        id="treatment-plan"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Respectful Clinical Strategy
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              A Treatment Plan That{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Respects Your Skin
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Melasma management usually involves a combination of pigment control, skin protection and maintenance. There is no single procedure that works for every person, and treatment needs to be selected carefully to avoid irritation or worsening pigmentation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {TREATMENT_PILLARS.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex flex-col sm:flex-row gap-5 p-4 sm:p-5 rounded-3xl bg-slate-50/70 border border-slate-200/90 hover:bg-white hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group items-center"
              >
                {/* Clean 1:1 Square Visual (768x768 match, zero overlays inside image) */}
                <div className="w-full sm:w-44 md:w-48 shrink-0">
                  <div className="rounded-2xl overflow-hidden bg-white aspect-square border border-slate-200/80 shadow-sm">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                {/* Structured Content */}
                <div className="flex-1 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${item.badgeColor}`}>
                      {item.tag}
                    </span>
                    <span className="text-xs font-headline font-extrabold text-slate-400">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {item.desc}
                  </p>

                  <div className="pt-2 border-t border-slate-200/70 flex items-start gap-2 text-xs text-slate-700 font-medium">
                    <ShieldCheck className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                    <span>{item.caution}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: Why Sun Protection Is Essential in Melasma Care (16:9 Visual + Interactive Defence Pillars) ─── */}
      <section
        id="sun-care"
        className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-sky-50/25 to-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

              {/* Left Column: Clean 16:9 Sun Protection Photo */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55 }}
                className="lg:col-span-6 space-y-4"
              >
                <div className="rounded-3xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-md p-2 group">
                  <div className="rounded-2xl overflow-hidden aspect-video">
                    <img
                      src={`${IMG_BASE}/sun-protection.webp`}
                      alt="Broad-spectrum and tinted iron-oxide sunscreen paired with hats, umbrellas, and outdoor shade for melasma control"
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/75 border border-brandSky/25 flex items-start gap-3">
                  <Umbrella className="w-5 h-5 text-brandBlue shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Sun protection is not simply an additional step after treatment — it is one of the most important parts of managing melasma during active care and maintenance.
                  </p>
                </div>
              </motion.div>

              {/* Right Column: Title & 5 Sun Protection Rules */}
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2">
                    Core Daily Defence
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                  >
                    Why Sun Protection Is Essential in{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Melasma Care
                    </span>
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-3">
                    Even when pigmentation becomes lighter, regular exposure to sunlight and visible light can trigger renewed darkening. Consistent daily photoprotection helps preserve improvements.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {SUN_PROTECTION_RULES.map((rule, rIdx) => (
                    <motion.div
                      key={rIdx}
                      initial={{ opacity: 0, x: 14 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: rIdx * 0.06 }}
                      className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:bg-white hover:border-brandSky/50 hover:shadow-sm transition-all flex items-start gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-slate-700 text-xs sm:text-sm leading-relaxed font-medium">
                        {rule}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: What Happens During a Melasma Consultation? (Interactive Clinical Timeline + 16:9 Photo) ─── */}
      <section
        id="consultation"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Structured Dermatology Review
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              What Happens During a{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Melasma Consultation?
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3.5">
              Melasma care begins with understanding your pigmentation history rather than selecting a procedure immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Interactive 4-Step Clinical Consultation Timeline */}
            <div className="lg:col-span-6 space-y-3 order-2 lg:order-1">
              {CONSULTATION_STEPS.map((item, idx) => {
                const isActive = activeConsultIdx === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveConsultIdx(idx)}
                    className={`w-full p-4 sm:p-5 rounded-2xl text-left border transition-all duration-300 flex items-start gap-4 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-sky-50/90 via-white to-white border-brandSky/70 shadow-md ring-2 ring-brandSky/15'
                        : 'bg-slate-50/60 border-slate-200/80 hover:bg-white hover:border-brandSky/40'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl font-headline font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {item.step}
                    </div>
                    <div className="space-y-1">
                      <h3 className={`font-headline font-bold text-sm sm:text-base ${isActive ? 'text-brandBlue' : 'text-slate-900'}`}>
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Clean 16:9 Consultation Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 order-1 lg:order-2"
            >
              <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl p-2.5 sm:p-3 group">
                <div className="rounded-2xl overflow-hidden bg-slate-50 aspect-video border border-slate-100">
                  <img
                    src={`${IMG_BASE}/what-happen-during-consultation.webp`}
                    alt="Skin specialist reviewing facial melasma pattern and skin layers during patient consultation"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-500 font-medium">
                Care plans combine personalised topical guidance, sun defence and scheduled skin reviews.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── RELATED SKIN CARE & PIGMENTATION TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50/70 via-sky-50/15 to-white relative border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Skin Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Related Pigmentation &amp;{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Skin Treatments
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Explore complementary dermatological care available across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RELATED_SKIN_TREATMENTS.map((item, idx) => (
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

      {/* ─── SECTION 7: Frequently Asked Questions About Melasma Treatment ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Patient Questions Answered
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Frequently Asked Questions{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                About Melasma
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear clinical answers about pregnancy-related pigmentation, sun protection indoors, laser caution and maintenance care.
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. L. V. SARU PADMA) ─── */}
      <TreatmentCtaBanner
        badgeText="PIGMENTATION & MELASMA CARE"
        titlePrefix="Concerned About Dark Patches or"
        highlightWord="Uneven Skin Tone?"
        titleSuffix=""
        subtitle="Melasma needs a thoughtful approach rather than aggressive skin treatments. A professional skin consultation can help identify the pigmentation pattern and guide you towards suitable treatment and maintenance options at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book Your Melasma Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/saaru2.webp"
        doctorName="DR. L. V. SARU PADMA"
        doctorRole="Dental Surgeon & Aesthetic Specialist"
        doctorAlt="DR. L. V. SARU PADMA - Dental Surgeon & Aesthetic Specialist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
