import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Phone, ChevronDown, ArrowRight,
  Sparkles, ShieldCheck, Check, Info, MapPin,
  Clock, CheckCircle2, AlertTriangle, Grid3X3, Sun, Layers
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import TreatmentSectionNav from '../components/common/TreatmentSectionNav';
import TreatmentAppointmentForm from '../components/common/TreatmentAppointmentForm';
import useTreatmentScrollSpy from '../hooks/useTreatmentScrollSpy';

const IMG_BASE = '/images/medical-services/skin-care/skin-glow-rejuvenation/co2-fractional-laser-therapy';
const REJUV_BASE = '/images/medical-services/skin-care/skin-glow-rejuvenation';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 }
  }
};

const FADE_UP_ITEM = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE_SMOOTH }
  }
};

const STATS = [
  { value: 'Fractional CO₂', label: 'Micro-Column Resurfacing Zones' },
  { value: '4 Core Concerns', label: 'Scars, Texture, Lines & Sun Damage' },
  { value: 'Topical Numbing', label: 'Guided Comfort & Recovery Care' },
  { value: '4 Regional Centres', label: 'Thuckalay, Trichy, Chennai & UAE' }
];

const TABS = [
  { id: 'how-it-works', label: 'How CO₂ Works' },
  { id: 'skin-concerns', label: 'Skin Concerns' },
  { id: 'procedure-recovery', label: 'Procedure & Recovery' },
  { id: 'suitability-safety', label: 'Suitability & Safety' },
  { id: 'faqs', label: 'FAQs' }
];

// 3 Mechanism Pillars from PDF Page 1
const FRACTIONAL_MECHANISM = [
  {
    code: '01',
    title: 'Microscopic Treatment Columns',
    desc: 'Unlike traditional full-field resurfacing, fractional CO₂ technology delivers controlled energy into tiny columns of tissue.'
  },
  {
    code: '02',
    title: 'Intact Surrounding Skin',
    desc: 'Leaving surrounding skin bridges untreated helps support natural healing while keeping energy intensity customised per concern.'
  },
  {
    code: '03',
    title: 'Gradual Collagen Remodelling',
    desc: 'Controlled micro-zones activate skin renewal and collagen remodelling, supporting gradual improvement in texture, firmness and scar appearance.'
  }
];

// 4 Skin Concerns from PDF Pages 1–2 (All 768x768 Square)
const TARGET_CONCERNS = [
  {
    id: 'acne-scars',
    tag: 'Depressed Scars',
    title: 'Acne Scars',
    desc: 'May improve the appearance of selected depressed acne scars by encouraging collagen remodelling.',
    image: `${IMG_BASE}/acne-scars.webp`,
    alt: 'CO2 fractional laser therapy targeting selected depressed facial acne scars'
  },
  {
    id: 'uneven-texture',
    tag: 'Surface Renewal',
    title: 'Uneven Skin Texture',
    desc: 'Helps resurface areas with roughness and irregular surface texture.',
    image: `${IMG_BASE}/uneven-skin.webp`,
    alt: 'Resurfacing rough and irregular skin texture using fractional CO2 laser'
  },
  {
    id: 'fine-lines',
    tag: 'Collagen Support',
    title: 'Fine Lines and Wrinkles',
    desc: 'May soften the appearance of selected fine lines through skin resurfacing and collagen remodelling.',
    image: `${IMG_BASE}/fine-line.webp`,
    alt: 'Softening fine lines and surface wrinkles through fractional CO2 skin renewal'
  },
  {
    id: 'sun-damage',
    tag: 'Photo-Ageing Care',
    title: 'Selected Sun-Damaged Skin',
    desc: 'May improve certain surface changes associated with sun damage, following professional evaluation.',
    image: `${IMG_BASE}/selected-sun-damaged-skin.webp`,
    alt: 'Professional evaluation of sun-damaged skin for fractional CO2 resurfacing'
  }
];

// Recovery Aftercare Checklist from PDF Pages 2–3
const RECOVERY_CARE_RULES = [
  { id: 'keep-clean', label: 'Keep the treated skin clean as instructed by your clinician.' },
  { id: 'healing-balm', label: 'Use only recommended moisturising or healing products.' },
  { id: 'no-picking', label: 'Avoid picking or scratching healing spots or small crusts.' },
  { id: 'sun-shield', label: 'Protect healing skin strictly from direct sunlight.' },
  { id: 'resume-actives', label: 'Resume makeup and active skincare ingredients only when advised.' }
];

// 4 Safety & Suitability Screening Cards from PDF Page 3
const SUITABILITY_CHECKS = [
  {
    title: 'Skin Tone & PIH Precaution',
    desc: 'Darker skin tones and individuals prone to post-inflammatory hyperpigmentation require particular care because laser resurfacing can sometimes cause additional pigmentation.'
  },
  {
    title: 'Active Skin Infections & Acne',
    desc: 'People with active skin infections or inflamed acne may need to avoid or postpone fractional CO₂ treatment until skin stabilises.'
  },
  {
    title: 'Healing & Scarring History',
    desc: 'Certain healing problems or a tendency to develop abnormal scars are carefully screened before considering laser resurfacing.'
  },
  {
    title: 'Transparent Downtime & Outcomes',
    desc: 'A qualified professional explains expected downtime, realistic scar improvement limits and alternative options before proceeding.'
  }
];

// 7 Exact FAQs from PDF Pages 3–4
const FAQS = [
  {
    q: '1. Is CO2 fractional laser painful?',
    a: 'Topical anaesthesia is commonly used to reduce discomfort. Some warmth, stinging or sensitivity may still be experienced during and after the procedure.'
  },
  {
    q: '2. How many sessions are required?',
    a: 'The number depends on the depth of the scars, skin condition and treatment settings. Some concerns may need multiple sessions.'
  },
  {
    q: '3. How long does recovery take?',
    a: 'Recovery varies with treatment intensity. Redness, swelling and peeling may last several days or longer, and deeper treatments can require additional healing time.'
  },
  {
    q: '4. Can CO2 fractional laser remove acne scars completely?',
    a: 'It may improve the appearance of selected acne scars, but complete removal cannot be guaranteed. Different scar types may require different treatment approaches.'
  },
  {
    q: '5. Does the treatment stimulate collagen?',
    a: 'Yes. Fractional CO2 laser creates controlled treatment zones that activate the skin’s healing response and encourage collagen remodelling.'
  },
  {
    q: '6. Can it be used on darker skin tones?',
    a: 'It requires careful evaluation. Darker skin tones may have a greater risk of post-inflammatory pigmentation, so laser settings and alternative options should be considered by an experienced professional.'
  },
  {
    q: '7. When will I notice the results?',
    a: 'Initial changes become visible as the skin heals. Further improvements may develop gradually over the following weeks and months as collagen remodelling continues.'
  }
];

const RELATED_REJUVENATION = [
  {
    title: 'Chemical Peel',
    desc: 'Superficial and medium-depth acid exfoliation addressing surface marks and uneven tone.',
    link: '/skin-care/skin-glow-and-rejuvenation/chemical-peel',
    image: `${REJUV_BASE}/chemical-peel/chemical-peel.webp`,
    alt: 'Professional chemical peel treatment at Jerush Centre',
    badge: 'Skin Exfoliation',
    badgeColor: 'bg-sky-50 text-brandBlue border-brandBlue/20'
  },
  {
    title: 'Carbon Peel Laser',
    desc: 'Gentle carbon-laser facial helping address oily skin, congested pores and surface dullness.',
    link: '/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser',
    image: `${REJUV_BASE}/carbon-peel-laser/carbon-peel-laser.webp`,
    alt: 'Carbon Peel Laser treatment for pore congestion and glow',
    badge: 'Zero-Peel Glow',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    title: 'HydraFacial Treatment',
    desc: 'Non-invasive four-stage deep cleansing, gentle extraction and hydrating serum care.',
    link: '/skin-care/skin-glow-and-rejuvenation/hydrafacial',
    image: `${REJUV_BASE}/hydrafacial/hydrafacial.webp`,
    alt: 'HydraFacial deep cleansing and hydration treatment',
    badge: 'Hydration Care',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    title: 'Acne Treatment',
    desc: 'Medical acne care managing active inflammation before considering scar resurfacing.',
    link: '/skin-care/acne-and-pigmentation/acne-treatment',
    image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment/acne-treatments.webp',
    alt: 'Dermatological acne control consultation',
    badge: 'Active Breakout Care',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
];

export default function Co2FractionalLaserPage() {
  const navigate = useNavigate();
  const [journeyTab, setJourneyTab] = useState('procedure');
  const [checkedRecovery, setCheckedRecovery] = useState(['keep-clean', 'no-picking', 'sun-shield']);
  const [expandedFaq, setExpandedFaq] = useState(0);

  const { activeSection, scrollToSection } = useTreatmentScrollSpy(
    TABS.map(tab => tab.id),
    138
  );

  useEffect(() => {
    document.title = 'CO2 Fractional Laser Treatment in Nagercoil | Jerush';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content =
      'Explore CO2 fractional laser therapy at Jerush for selected acne scars, uneven skin texture and fine lines. Enquire about suitability and recovery.';

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content =
      'CO2 fractional laser treatment, Fractional CO2 laser, CO2 laser resurfacing, acne scar laser treatment, skin resurfacing treatment, CO2 laser treatment in Nagercoil, acne scar treatment in Kanyakumari, laser skin treatment in Thuckalay, Marthandam, Kuzhithurai, Thiruvananthapuram, Dubai, UAE';

    const faqSchemaScript = document.createElement('script');
    faqSchemaScript.type = 'application/ld+json';
    faqSchemaScript.id = 'faq-schema-co2-fractional-laser';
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
      const existingScript = document.getElementById('faq-schema-co2-fractional-laser');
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

  const toggleRecovery = id => {
    setCheckedRecovery(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full font-body text-left relative min-h-screen text-slate-800 bg-white selection:bg-brandSky/20 selection:text-brandBlue">
      {/* ─── Breadcrumb Navigation ─── */}
      <PageBreadcrumbHero
        title="CO2 Fractional Laser Therapy"
        breadcrumbs={[
          { label: 'Skin Care', path: '/treatments?category=cosmetic' },
          {
            label: 'Skin Glow & Rejuvenation',
            path: '/treatments?category=cosmetic&sub=Skin%20Glow%20%26%20Rejuvenation'
          },
          { label: 'CO2 Fractional Laser Therapy', active: true }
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
              transition={{ duration: 0.65, ease: EASE_SMOOTH }}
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
                  CO2 Fractional{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Laser Therapy
                  </span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mt-4">
                  CO2 Fractional Laser Therapy is an advanced skin resurfacing procedure used to improve selected concerns involving acne scars, uneven skin texture, fine lines and certain types of skin damage. It uses fractional carbon dioxide laser energy to create tiny, controlled treatment zones in the skin while leaving surrounding areas untreated.
                </p>

                <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm space-y-2.5">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    This approach activates the skin’s natural healing response and encourages collagen remodelling over the following weeks and months.
                  </p>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    At{' '}
                    <strong className="text-slate-900 font-semibold">
                      Jerush Dentofacial &amp; Cosmetic Laser Centre
                    </strong>
                    , CO2 fractional laser treatment may be considered for individuals looking to improve skin texture and the appearance of scars through a professionally guided procedure.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBookClick}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-gradient-to-r from-brandSky via-[#198BC8] to-brandBlue text-white font-headline font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-brandSky/25 hover:shadow-brandSky/40 transition-shadow group cursor-pointer border-none"
                >
                  <Calendar className="w-4 h-4 text-white" />
                  <span>Book a Skin Consultation</span>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                </motion.button>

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
                  <span>Micro-Column Collagen Remodelling</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-brandBlue shrink-0" />
                  <span>Careful Skin-Tone &amp; Downtime Planning</span>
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
              transition={{ duration: 0.7, delay: 0.12, ease: EASE_SMOOTH }}
              className="lg:col-span-5 relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-tr from-brandSky/20 via-brandBlue/15 to-transparent rounded-3xl blur-2xl -z-10" />
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-2xl p-2.5 sm:p-3 group">
                <div className="relative rounded-2xl overflow-hidden bg-slate-50 aspect-square">
                  <img
                    src={`${IMG_BASE}/co2-fractional-laser.webp`}
                    alt="CO2 fractional laser skin resurfacing treatment at Jerush Dentofacial & Cosmetic Laser Centre"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TOP SKIN CONSULTATION FORM ─── */}
      <TreatmentAppointmentForm
        treatmentName="CO2 Fractional Laser Therapy"
        title="Book a Skin"
        highlightWord="Consultation"
        subtitle="Evaluate depressed acne scars, uneven texture and realistic recovery timelines across Thuckalay (Nagercoil / Kanyakumari), Trichy, Chennai and Fujairah."
        features={[
          {
            icon: Grid3X3,
            title: 'Fractional Depth Control',
            desc: 'Adjusts energy settings carefully to scar depth, treatment zone and tolerance.'
          },
          {
            icon: ShieldCheck,
            title: 'Skin-Tone PIH Screening',
            desc: 'Evaluates pigmentation history and darker skin tones before setting laser parameters.'
          },
          {
            icon: Clock,
            title: 'Guided Recovery Protocol',
            desc: 'Clear healing care instructions for post-resurfacing redness, peeling and SPF.'
          },
          {
            icon: MapPin,
            title: '4 Regional Centres',
            desc: 'Supervised laser consultations in Thuckalay HQ, Trichy, Chennai and Fujairah (UAE).'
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
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center relative z-10"
        >
          {STATS.map((stat, idx) => (
            <motion.div key={idx} variants={FADE_UP_ITEM} className="px-2">
              <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                {stat.value}
              </div>
              <div className="text-brandSky text-xs sm:text-sm font-bold uppercase tracking-wider mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── STICKY SECTION NAVIGATION ─── */}
      <TreatmentSectionNav
        tabs={TABS}
        activeSection={activeSection}
        onTabClick={scrollToSection}
      />

      {/* ─── SECTION 1: HOW DOES FRACTIONAL CO2 LASER WORK? ─── */}
      <section
        id="how-it-works"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clean Square Science Visual */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-blue-50/60 p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-50 border border-slate-100">
                  <img
                    src={`${IMG_BASE}/does-works.webp`}
                    alt="Microscopic fractional CO2 laser columns leaving surrounding skin intact for collagen remodelling"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>

            {/* Right: 3 Mechanism Pillars */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Fractional Resurfacing Science
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  How Does{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Fractional CO2 Laser Work?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  The CO2 laser delivers controlled energy into selected areas of the skin. The treatment depth and intensity are adjusted according to the skin concern, treatment area and individual suitability.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="space-y-3.5"
              >
                {FRACTIONAL_MECHANISM.map(item => (
                  <motion.div
                    key={item.code}
                    variants={FADE_UP_ITEM}
                    whileHover={{ x: 4 }}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/85 border border-slate-200/80 hover:border-brandSky/60 hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white font-headline font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {item.code}
                    </div>
                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: SKIN CONCERNS IT MAY HELP ADDRESS (4 Staggered Square Cards) ─── */}
      <section
        id="skin-concerns"
        className="w-full py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Noticeable Texture &amp; Scar Care
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Skin Concerns It May{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Help Address
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              CO2 fractional laser is generally considered for more noticeable texture concerns that may not respond sufficiently to basic skincare treatments.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {TARGET_CONCERNS.map(item => (
              <motion.div
                key={item.id}
                variants={FADE_UP_ITEM}
                whileHover={{ y: -6 }}
                className="flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
              >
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

                <div className="p-5 sm:p-6 flex flex-col flex-1 space-y-2">
                  <span className="inline-block w-fit px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-brandBlue border border-brandBlue/20">
                    {item.tag}
                  </span>
                  <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 3: PROCEDURE & RECOVERY AFTERCARE (Interactive layoutId Switcher) ─── */}
      <section
        id="procedure-recovery"
        className="w-full py-16 lg:py-20 bg-white relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl text-left">
              <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                Clinical Process &amp; Healing
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
              >
                What Happens During the Procedure &amp;{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Recovery Care
                </span>
              </h2>
            </div>

            {/* Interactive Switcher with layoutId */}
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/90 w-fit">
              {[
                { id: 'procedure', label: 'During the Procedure' },
                { id: 'recovery', label: 'Recovery & Aftercare' }
              ].map(tab => {
                const isSelected = journeyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setJourneyTab(tab.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold transition-colors cursor-pointer border-none ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="co2-journey-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky z-0"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {journeyTab === 'procedure' ? (
              <motion.div
                key="co2-procedure-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-slate-50/75 rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl bg-white p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                        <img
                          src={`${IMG_BASE}/during-procedure.webp`}
                          alt="Practitioner passing the fractional CO2 laser handpiece using controlled settings"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Layers className="w-3.5 h-3.5 text-brandSky" />
                      <span>Step-by-Step Clinical Session</span>
                    </span>

                    <div className="space-y-4">
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        Before treatment, the skin is examined to understand the concern and determine whether fractional CO2 laser is appropriate. The treatment area is cleansed, and topical anaesthesia may be applied to improve comfort.
                      </p>
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        The laser handpiece is then passed over the selected area using carefully controlled settings.
                      </p>
                      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                        <p className="text-slate-700 text-sm leading-relaxed">
                          <strong className="text-slate-900 font-semibold">Immediate Post-Laser Appearance:</strong> After treatment, the skin may appear red and swollen, with tiny treatment spots or a bronzed appearance. Some areas may develop small crusts as the skin begins to heal.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="co2-recovery-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32, ease: EASE_SMOOTH }}
                className="bg-slate-50/75 rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-3xl bg-white p-3 border border-slate-200/80 shadow-md">
                      <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                        <img
                          src={`${IMG_BASE}/care-after-treatment.webp`}
                          alt="Post-CO2 laser soothing skin care and sun protection during recovery"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed px-1">
                      Results develop gradually as the skin heals and collagen remodelling continues. The number of sessions and expected recovery time depend on the laser settings and individual skin response.
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brandSky/30 text-brandBlue text-xs font-headline font-bold uppercase tracking-wider">
                      <Sun className="w-3.5 h-3.5 text-brandSky" />
                      <span>Recovery &amp; Skin Care After Treatment</span>
                    </span>

                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      CO2 fractional laser involves more recovery than gentle facial treatments or superficial exfoliation. Depending on treatment intensity, redness, swelling, dryness and peeling may continue for several days or longer.
                    </p>

                    <div className="space-y-2.5">
                      {RECOVERY_CARE_RULES.map(rule => {
                        const isChecked = checkedRecovery.includes(rule.id);
                        return (
                          <motion.button
                            key={rule.id}
                            type="button"
                            whileTap={{ scale: 0.99 }}
                            onClick={() => toggleRecovery(rule.id)}
                            className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                              isChecked
                                ? 'bg-white border-brandSky/60 shadow-xs'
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
                            <span className={`text-xs sm:text-sm font-medium ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                              {rule.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── SECTION 4: IS CO2 FRACTIONAL LASER SUITABLE FOR EVERYONE? ─── */}
      <section
        id="suitability-safety"
        className="w-full py-16 lg:py-20 bg-slate-50/75 border-y border-slate-200/70 relative scroll-mt-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: 4 Suitability & Safety Cards */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-7 space-y-6"
            >
              <div>
                <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
                  Clinical Evaluation &amp; Safety
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
                >
                  Is CO2 Fractional Laser{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Suitable for Everyone?
                  </span>
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
                  Although fractional CO2 laser can be useful for selected skin concerns, it is not suitable for every person or every type of scar. Skin tone, pigmentation history, current skin condition and medical history all influence treatment decisions.
                </p>
              </div>

              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {SUITABILITY_CHECKS.map((item, idx) => (
                  <motion.div
                    key={idx}
                    variants={FADE_UP_ITEM}
                    whileHover={{ y: -3 }}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-brandSky/50 shadow-xs space-y-2 transition-all"
                  >
                    <div className="flex items-center gap-2 text-brandBlue font-headline font-bold text-sm">
                      {idx === 0 ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-brandSky shrink-0" />
                      )}
                      <span>{item.title}</span>
                    </div>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Clean Square Consultation Visual */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-white p-3 border border-slate-200/90 shadow-xl group">
                <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100">
                  <img
                    src={`${IMG_BASE}/co2-suitable-for-everyone.webp`}
                    alt="Clinician evaluating skin phototype, scar depth and healing history before fractional CO2 laser"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── RELATED SKIN GLOW TREATMENTS ─── */}
      <section className="w-full py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-brandBlue uppercase tracking-wider font-headline block mb-2.5">
              Complementary Skin Rejuvenation
            </span>
            <h2
              style={{ lineHeight: 1.4 }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-headline text-slate-900 tracking-tight leading-[1.4]"
            >
              Explore Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Skin Glow Services
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Explore complementary exfoliation, hydration and medical acne care across our Tamil Nadu and UAE centres.
            </p>
          </div>

          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {RELATED_REJUVENATION.map((item, idx) => (
              <motion.div key={idx} variants={FADE_UP_ITEM} whileHover={{ y: -5 }}>
                <Link
                  to={item.link}
                  className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"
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
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 5: FREQUENTLY ASKED QUESTIONS ─── */}
      <section
        id="faqs"
        className="w-full py-16 lg:py-20 bg-slate-50/60 border-t border-slate-200/70 relative scroll-mt-28 overflow-hidden"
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
                About CO2 Fractional Laser
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">
              Clear answers covering comfort, session planning, recovery days, acne scar realism, darker skin tones and collagen timelines.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isExpanded = expandedFaq === index;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className={`rounded-2xl overflow-hidden transition-all duration-300 ${
                    isExpanded
                      ? 'bg-gradient-to-r from-white via-blue-50/50 to-sky-50/40 border border-brandSky/40 shadow-md ring-1 ring-brandSky/20'
                      : 'bg-white border border-slate-200/80 hover:border-brandSky/40 hover:shadow-md'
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

      {/* ─── BOTTOM CTA BANNER (Unified Dark Navy Format featuring DR. T. AMEEGA JOLLY) ─── */}
      <TreatmentCtaBanner
        badgeText="ADVANCED LASER RESURFACING"
        titlePrefix="Looking to Improve Acne Scars or"
        highlightWord="Skin Texture?"
        titleSuffix=""
        subtitle="If you are concerned about deeper acne scars, rough skin or visible fine lines, explore whether CO2 Fractional Laser Therapy is appropriate for your skin. Speak with the team at Jerush Dentofacial & Cosmetic Laser Centre."
        primaryBtnText="Book a Skin Consultation"
        onPrimaryClick={handleBookClick}
        secondaryBtnText="Call +91 94891 60000"
        secondaryBtnPhone="+919489160000"
        doctorImage="/images/doctors/ameega2.webp"
        doctorName="DR. T. AMEEGA JOLLY"
        doctorRole="Cosmetologist"
        doctorAlt="DR. T. AMEEGA JOLLY - Cosmetologist at Jerush Dentofacial & Cosmetic Laser Centre"
      />
    </div>
  );
}
