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
