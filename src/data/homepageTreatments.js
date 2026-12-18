// Shared defaults for the homepage "Advanced Dental & Cosmetic Treatments" section.
// Used as the instant initial display and as the initial seed when an admin first edits
// Admin -> Treatments -> Homepage Showcase.

export const HOMEPAGE_TREATMENT_CATEGORIES = [
  { id: 'cosmetic', label: 'Skin & Laser', gif: '/gifs/cosmetic.gif' },
  { id: 'dental', label: 'Dental Care', gif: '/gifs/dental-care.gif' },
  { id: 'hair', label: 'Hair Restoration', gif: '/gifs/hair.gif' },
  { id: 'body', label: 'Body Contouring', gif: '/gifs/body-reduction.gif' }
];

export const normalizeHomepageCategory = (raw) => {
  const val = String(raw || '').toLowerCase().trim();
  if (val === 'dental' || val.includes('dent')) return 'dental';
  if (val === 'hair' || val.includes('scalp')) return 'hair';
  if (val === 'body' || val.includes('contour') || val.includes('fat')) return 'body';
  return 'cosmetic';
};

export const getHomepageCategoryLabel = (categoryId) => {
  const clean = normalizeHomepageCategory(categoryId);
  return HOMEPAGE_TREATMENT_CATEGORIES.find((c) => c.id === clean)?.label || 'Skin & Laser';
};

export const DEFAULT_HOMEPAGE_TREATMENTS = {
  cosmetic: [
    {
      slug: 'laser-hair-removal',
      title: 'Laser Hair Removal',
      subtitle: 'Triple-wavelength diode cooling technology',
      image: '/images/medical-services/hydrafacial.png',
      path: '/treatments/laser-hair-removal',
      tag: 'Permanent Reduction'
    },
    {
      slug: 'fractional-co2-laser',
      title: 'CO2 Fractional Laser',
      subtitle: 'Fractional CO₂ skin & scar resurfacing',
      image: '/images/medical-services/skin-care/skin-glow-rejuvenation/co2-fractional-laser-therapy/co2-fractional-laser.webp',
      path: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
      tag: 'Collagen Resurfacing'
    },
    {
      slug: 'acne-treatment',
      title: 'Pimples Treatment',
      subtitle: 'Clinical acne control & salicylic peels',
      image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/acne-treatment/acne-treatments.webp',
      path: '/skin-care/acne-and-pigmentation/acne-treatment',
      tag: 'Active Acne Care'
    },
    {
      slug: 'skin-whitening-treatment',
      title: 'Skin Lightening Treatment',
      subtitle: 'Medical brightening & glow therapy',
      image: '/images/medical-services/skin_whitening.png',
      path: '/treatments/skin-whitening-treatment',
      tag: 'Radiant Complexion'
    },
    {
      slug: 'pigmentation-treatment',
      title: 'Melasma & Pigmentation Care',
      subtitle: 'Patterned facial pigmentation & barrier care',
      image: '/images/medical-services/skin-care/acne-pigmentation-pimple-care/melasma/melasma.webp',
      path: '/skin-care/acne-and-pigmentation/melasma-treatment',
      tag: 'Pigment Control'
    },
    {
      slug: 'hydrafacial',
      title: 'HydraFacial Deep Glow',
      subtitle: '4-stage cleansing, extraction & hydration',
      image: '/images/medical-services/skin-care/skin-glow-rejuvenation/hydrafacial/hydrafacial.webp',
      path: '/skin-care/skin-glow-and-rejuvenation/hydrafacial',
      tag: 'Instant Radiance'
    },
    {
      slug: 'carbon-peel-laser-treatment',
      title: 'Carbon Peel Laser',
      subtitle: 'Carbon lotion & laser pore refreshing',
      image: '/images/medical-services/skin-care/skin-glow-rejuvenation/carbon-peel-laser/carbon-peel-laser.webp',
      path: '/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser',
      tag: 'Oil & Pore Care'
    },
    {
      slug: 'botox-fillers',
      title: 'Botox & Dermal Fillers',
      subtitle: 'Natural-looking wrinkle & contour care',
      image: '/images/medical-services/skin-care/anti-ageing-aesthetics/botox/botox.webp',
      path: '/skin-care/anti-ageing-and-aesthetics/botox-treatment',
      tag: 'Expression Care'
    }
  ],
  dental: [
    {
      slug: 'clear-aligners',
      title: 'Jerushaligne Clear Aligners',
      subtitle: 'Custom 3D CAD/CAM invisible aligners',
      image: '/images/medical-services/dental-care/jerushaligne/girl.webp',
      path: '/dental-care/orthodontic-care/clear-aligners-jerushaligne',
      tag: 'Virtually Invisible'
    },
    {
      slug: 'dental-implants',
      title: 'Advanced Dental Implants',
      subtitle: 'CBCT-guided permanent titanium roots',
      image: '/images/medical-services/dental-care/dental-implants/anatomy-of-healthy-teeth-and-tooth-dental-implant.webp',
      path: '/dental-care/prosthodontic-care/dental-implants',
      tag: 'Lifetime Durability'
    },
    {
      slug: 'smile-makeover',
      title: 'Cosmetic Smile Makeover',
      subtitle: 'Digital smile design & aesthetic veneers',
      image: '/images/medical-services/dental-care/cosmetic-dentistry/smile-designing/smile-design-around-you.webp',
      path: '/treatments/smile-makeover',
      tag: 'Custom Aesthetics'
    },
    {
      slug: 'root-canal',
      title: 'Single-Visit Root Canal',
      subtitle: 'Painless rotary endodontics in 1 sitting',
      image: '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
      path: '/dental-care/endodontic-care/single-visit-root-canal-treatment',
      tag: 'Save Natural Tooth'
    },
    {
      slug: 'metal-braces',
      title: 'Orthodontic Braces',
      subtitle: 'Tooth-coloured ceramic & precision braces',
      image: '/images/medical-services/dental-care/metal-braces/modern-metal-upgrade.webp',
      path: '/dental-care/orthodontic-care/metal-braces',
      tag: 'Precision Alignment'
    },
    {
      slug: 'teeth-whitening',
      title: 'Laser Teeth Whitening',
      subtitle: 'Up to 8 shades whiter in 45 minutes',
      image: '/images/medical-services/teeth_whitening.png',
      path: '/treatments/teeth-whitening',
      tag: 'Instant Brightness'
    },
    {
      slug: 'fixed-partial-denture',
      title: 'Crowns & Bridges (FPD)',
      subtitle: 'Premium monolithic zirconia restoration',
      image: '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fixed-partial-dentures-crowns-bridges/natural-look-crowns-and-bridges.webp',
      path: '/dental-care/prosthodontic-care/dental-crowns-bridges',
      tag: 'Zirconia Strength'
    },
    {
      slug: 'wisdom-tooth',
      title: 'Wisdom Tooth Surgery',
      subtitle: 'Minimally invasive impacted extraction',
      image: '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp',
      path: '/treatments/wisdom-tooth',
      tag: 'Painless Relief'
    }
  ],
  hair: [
    {
      slug: 'gfc-hair',
      title: 'GFC Growth Factor Therapy',
      subtitle: 'Concentrated autologous growth serum',
      image: '/images/medical-services/gfc_hair_therapy.png',
      path: '/hair-care/growth-factor-therapy/gfc-hair',
      tag: 'High Density'
    },
    {
      slug: 'hair-transplant',
      title: 'FUE Hair Transplant',
      subtitle: 'Artistic hairline micro-extraction',
      image: '/images/medical-services/gfc_hair_therapy.png',
      path: '/hair-care/hair-transplant/fue-hair-transplant',
      tag: 'Permanent Growth'
    },
    {
      slug: 'prp-hair-treatment',
      title: 'Clinical PRP Hair Therapy',
      subtitle: 'Platelet-rich plasma follicle revitalization',
      image: '/images/medical-services/gfc_hair_therapy.png',
      path: '/hair-care/growth-factor-therapy/gfc-hair',
      tag: 'Root Strengthening'
    },
    {
      slug: 'qr678-hair',
      title: 'QR 678® Neo Therapy',
      subtitle: 'US FDA-patented peptide formulation',
      image: '/images/medical-services/qr678_therapy.png',
      path: '/hair-care/growth-factor-therapy/gfc-hair',
      tag: 'Proven Regrowth'
    },
    {
      slug: 'mesotherapy-hair',
      title: 'Scalp Mesotherapy',
      subtitle: 'Targeted vitamin & peptide micro-dosing',
      image: '/images/medical-services/gfc_hair_therapy.png',
      path: '/hair-care/growth-factor-therapy/gfc-hair',
      tag: 'Follicle Boost'
    },
    {
      slug: 'anti-dandruff-scalp',
      title: 'Clinical Scalp Detox',
      subtitle: 'Anti-fungal & sebum rebalancing therapy',
      image: '/images/medical-services/hydrafacial.png',
      path: '/hair-care/growth-factor-therapy/gfc-hair',
      tag: 'Healthy Scalp'
    },
    {
      slug: 'laser-hair-stimulation',
      title: 'Laser Hair Stimulation',
      subtitle: 'Cold red-light follicle bio-activation',
      image: '/images/medical-services/pico_laser.png',
      path: '/hair-care/growth-factor-therapy/gfc-hair',
      tag: 'Light Therapy'
    }
  ],
  body: [
    {
      slug: 'cryolipolysis-fat-reduction',
      title: 'Cryolipolysis Fat Reduction',
      subtitle: 'Non-surgical fat freezing for stubborn zones',
      image: '/images/medical-services/body-care/fat-reduction/cryolipolysis-fat-reduction/Cryolipolysis-body-contouring.webp',
      path: '/body-care/fat-reduction/cryolipolysis-fat-reduction',
      tag: 'Fat Freezing'
    },
    {
      slug: 'emsculpt-body-contouring',
      title: 'Emsculpt Body Contouring',
      subtitle: 'HIFEM electromagnetic muscle stimulation',
      image: '/images/medical-services/body-care/fat-reduction/emsculpt-body-contouring/emsculpt-body-contouring.webp',
      path: '/body-care/fat-reduction/emsculpt-body-contouring',
      tag: 'Muscle & Contour'
    },
    {
      slug: 'hifu-skin-tightening',
      title: 'HIFU Skin Tightening',
      subtitle: 'Focused ultrasound collagen remodelling',
      image: '/images/medical-services/skin-care/anti-ageing-aesthetics/hifu-skin-tightening/hifu.webp',
      path: '/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening',
      tag: 'Face & Neck Lift'
    },
    {
      slug: 'dermal-fillers',
      title: 'Dermal Fillers',
      subtitle: 'Hyaluronic acid volume & contour balance',
      image: '/images/medical-services/skin-care/anti-ageing-aesthetics/dermal-fillers/dermal-filters.webp',
      path: '/skin-care/anti-ageing-and-aesthetics/dermal-fillers',
      tag: 'Youthful Volume'
    },
    {
      slug: 'anti-ageing-facial',
      title: 'Clinical Collagen Therapy',
      subtitle: 'Micro-currents & peptide skin firming',
      image: '/images/medical-services/hydrafacial.png',
      path: '/treatments/anti-ageing-facial',
      tag: 'Supple Elasticity'
    },
    {
      slug: 'rf-body-contouring',
      title: 'RF Body Contouring',
      subtitle: 'Radiofrequency dermal tissue tightening',
      image: '/images/medical-services/cryo_sculpting.png',
      path: '/treatments/rf-body-tightening',
      tag: 'Tone & Firm'
    },
    {
      slug: 'double-chin-reduction',
      title: 'Double Chin Sculpting',
      subtitle: 'Submental cryolipolysis & jaw contouring',
      image: '/images/medical-services/body-care/fat-reduction/cryolipolysis-fat-reduction/under-chin.webp',
      path: '/body-care/fat-reduction/cryolipolysis-fat-reduction',
      tag: 'Jaw Definition'
    },
    {
      slug: 'stretch-mark-reduction',
      title: 'Stretch Mark Revision',
      subtitle: 'Fractional CO₂ laser dermal remodelling',
      image: '/images/medical-services/skin-care/skin-glow-rejuvenation/co2-fractional-laser-therapy/uneven-skin.webp',
      path: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy',
      tag: 'Texture Renewal'
    }
  ]
};

export const flattenDefaultHomepageTreatments = () => {
  const flat = [];
  let tempId = 1;
  for (const cat of HOMEPAGE_TREATMENT_CATEGORIES) {
    const items = DEFAULT_HOMEPAGE_TREATMENTS[cat.id] || [];
    items.forEach((item, index) => {
      flat.push({
        id: `default-${cat.id}-${item.slug}-${tempId++}`,
        slug: item.slug,
        category: cat.id,
        title: item.title,
        subtitle: item.subtitle || '',
        image: item.image || '',
        path: item.path || `/treatments/${item.slug}`,
        tag: item.tag || '',
        sort_order: index + 1,
        is_visible: true,
        _isDefaultSeed: true
      });
    });
  }
  return flat;
};

// Map bundled /images/medical-services/home-showcase/* assets by upload stem, slug, and title
const HOME_SHOWCASE_UPLOAD_STEM_MAP = {
  // Skin & Laser
  'laser-hair-removal': '/images/medical-services/home-showcase/skin/laser-hair-removal.webp',
  'hydrafacial-1': '/images/medical-services/home-showcase/skin/hydrafacial-1.webp',
  'hydrafacial': '/images/medical-services/home-showcase/skin/hydrafacial-1.webp',
  'pigmentation-removal': '/images/medical-services/home-showcase/skin/pigmentation-removal.webp',
  'pimple-treatment': '/images/medical-services/home-showcase/skin/pimple-treatment.webp',
  'lip-pigmentation': '/images/medical-services/home-showcase/skin/lip-pigmentation.webp',
  'medi-facial': '/images/medical-services/home-showcase/skin/medi-facial.webp',
  'chemical-peel': '/images/medical-services/home-showcase/skin/chemical-peel.webp',
  'botox': '/images/medical-services/home-showcase/skin/botox.webp',
  'co2-laser-therapy': '/images/medical-services/home-showcase/skin/co2-laser-therapy.webp',
  'excimer-laser-therapy': '/images/medical-services/home-showcase/skin/excimer-laser-therapy.webp',
  'face-analysis': '/images/medical-services/home-showcase/skin/face-analysis.webp',
  'glutathione-iv-treatment': '/images/medical-services/home-showcase/skin/glutathione-iv-treatment.webp',
  'skin-tag-removal': '/images/medical-services/home-showcase/skin/skin-tag-removal.webp',
  'skin-tag-removal2': '/images/medical-services/home-showcase/skin/skin-tag-removal2.webp',
  // Dental Care
  'clear-aligner': '/images/medical-services/home-showcase/dental/clear-aligner.webp',
  'dental-varnish': '/images/medical-services/home-showcase/dental/dental-varnish.webp',
  'flap-surgery': '/images/medical-services/home-showcase/dental/flap-surgery.webp',
  'root-canal-treatment': '/images/medical-services/home-showcase/dental/root-canal-treatment.webp',
  'cbct-scan': '/images/medical-services/home-showcase/dental/3d-dental-imaging.webp',
  '3d-dental-imaging': '/images/medical-services/home-showcase/dental/3d-dental-imaging.webp',
  'dental-scaling': '/images/medical-services/home-showcase/dental/dental-scaling.webp',
  'dental-filling': '/images/medical-services/home-showcase/dental/dental-filling.webp',
  'wisdom-tooth-surgery': '/images/medical-services/home-showcase/dental/wisdom-tooth-surgery.webp',
  // Hair Restoration
  'gfc-hair-therapy': '/images/medical-services/home-showcase/hair/gfc-hair-therapy.webp',
  'hair-transplant': '/images/medical-services/home-showcase/hair/hair-transplant.webp',
  'platelet-rich-plasma-prp': '/images/medical-services/home-showcase/hair/platelet-rich-plasma-PRP.webp',
  'bio-cell-therapy': '/images/medical-services/home-showcase/hair/bio-cell-therapy.webp',
  'qr-678': '/images/medical-services/home-showcase/hair/qr-678.webp',
  'hair-analyser': '/images/medical-services/home-showcase/hair/hair-analyser.webp',
  'exocell-therapy': '/images/medical-services/home-showcase/hair/exocell-therapy.webp',
  'scalp-treatment': '/images/medical-services/home-showcase/hair/scalp-treatment.webp',
  // Body Contouring
  'cryolipolysis': '/images/medical-services/home-showcase/body/cryolipolysis.webp',
  'em-sculpting': '/images/medical-services/home-showcase/body/em-sculpting.webp',
  'arm-fat-reduction': '/images/medical-services/home-showcase/body/arm-fat-reduction.webp'
};

const HOME_SHOWCASE_CATEGORY_DEFAULTS = {
  cosmetic: '/images/medical-services/home-showcase/skin/hydrafacial-1.webp',
  dental: '/images/medical-services/home-showcase/dental/clear-aligner.webp',
  hair: '/images/medical-services/home-showcase/hair/gfc-hair-therapy.webp',
  body: '/images/medical-services/home-showcase/body/cryolipolysis.webp'
};

const DEFAULT_IMAGE_BY_SLUG = Object.values(DEFAULT_HOMEPAGE_TREATMENTS)
  .flat()
  .reduce((acc, item) => {
    if (item?.slug && item?.image) acc[item.slug.toLowerCase()] = item.image;
    return acc;
  }, {});

export const resolveHomepageTreatmentFallbackImage = (item) => {
  if (!item) return '/images/medical-services/hydrafacial.png';

  // 1. Match bundled local asset from Admin upload filename stem (<stem>_<timestamp>_<hash>.ext)
  const rawImg = String(item.image || '').trim();
  const uploadMatch = rawImg.match(/\/uploads\/treatments\/([^/?#]+?)(?:_\d{6,}_[a-f0-9]+)?\.[a-z0-9]+$/i);
  if (uploadMatch && uploadMatch[1]) {
    const stem = uploadMatch[1].toLowerCase();
    if (HOME_SHOWCASE_UPLOAD_STEM_MAP[stem]) {
      return HOME_SHOWCASE_UPLOAD_STEM_MAP[stem];
    }
  }

  // 2. Match curated showcase photo by semantic title keywords (resilient even when title/slug were edited)
  const title = String(item.title || '').toLowerCase();
  if (/laser\s*hair/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['laser-hair-removal'];
  if (/hydra\s*facial/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['hydrafacial-1'];
  if (/medi\s*facial/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['medi-facial'];
  if (/pigment|melasma/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['pigmentation-removal'];
  if (/pimple|acne/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['pimple-treatment'];
  if (/lip/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['lip-pigmentation'];
  if (/chemical\s*peel/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['chemical-peel'];
  if (/botox|filler/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['botox'];
  if (/aligner/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['clear-aligner'];
  if (/varnish|fluoride/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['dental-varnish'];
  if (/flap/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['flap-surgery'];
  if (/root\s*canal/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['root-canal-treatment'];
  if (/3d|cbct|imaging/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['cbct-scan'];
  if (/scaling/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['dental-scaling'];
  if (/wisdom/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['wisdom-tooth-surgery'];
  if (/gfc/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['gfc-hair-therapy'];
  if (/transplant/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['hair-transplant'];
  if (/prp/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['platelet-rich-plasma-prp'];
  if (/bio[-\s]?cell/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['bio-cell-therapy'];
  if (/qr\s*678/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['qr-678'];
  if (/analyser|analyzer/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['hair-analyser'];
  if (/exocell/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['exocell-therapy'];
  if (/cryolipolysis/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['cryolipolysis'];
  if (/emsculpt/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['em-sculpting'];
  if (/arm\s*fat|hifu/.test(title)) return HOME_SHOWCASE_UPLOAD_STEM_MAP['arm-fat-reduction'];

  // 3. Match canonical default by slug, or category-appropriate showcase image
  const slug = String(item.slug || item.id || '').toLowerCase();
  if (DEFAULT_IMAGE_BY_SLUG[slug]) return DEFAULT_IMAGE_BY_SLUG[slug];

  const cat = normalizeHomepageCategory(item.category);
  return HOME_SHOWCASE_CATEGORY_DEFAULTS[cat] || '/images/medical-services/hydrafacial.png';
};
