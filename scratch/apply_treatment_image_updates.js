import fs from 'fs';
import path from 'path';

// Load treatments.js
const treatmentsFilePath = 'src/data/treatments.js';
let content = fs.readFileSync(treatmentsFilePath, 'utf8');

// The treatments mapping: ID -> new Hero Image
const heroImageMap = {
  // Kids Dentistry / Pedodontics
  'pediatric-dental-care': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  'dental-consultation': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  'dental-varnish': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pit-fissure-sealants/grooves-of-growing-teeth.webp',
  'pit-fissure-sealants': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pit-fissure-sealants/grooves-of-growing-teeth.webp',
  'pedo-extractions': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pedo-extractions/Gentle-pediatric-tooth-extraction.webp',
  'space-maintainers': '/images/medical-services/dental-care/kids-dentistry-pedodontics/habit-breaking-appliances/develop-healthier-oral-habits.webp',
  'pulpotomy': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  'pulpectomy': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  'mouth-guards': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  'dental-trainers': '/images/medical-services/dental-care/kids-dentistry-pedodontics/habit-breaking-appliances/develop-healthier-oral-habits.webp',
  'functional-appliances': '/images/medical-services/dental-care/kids-dentistry-pedodontics/habit-breaking-appliances/develop-healthier-oral-habits.webp',
  'habit-breaking-appliances': '/images/medical-services/dental-care/kids-dentistry-pedodontics/habit-breaking-appliances/develop-healthier-oral-habits.webp',
  'tongue-tie': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  'cleft-lip-palate-correction': '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-and-palate.webp',
  'proclination-malalignment-correction': '/images/medical-services/dental-care/orthodontic-care/ceramic-braces/straighten-your-smile.webp',

  // Cosmetic Dentistry
  'smile-designing': '/images/medical-services/dental-care/cosmetic-dentistry/smile-designing/smile-design-around-you.webp',
  'veneers-laminates': '/images/medical-services/dental-care/cosmetic-dentistry/veneers-laminates/smile-with-dental-veneers.webp',
  'full-mouth-rehabilitation': '/images/medical-services/dental-care/cosmetic-dentistry/smile-designing/smile-design-around-you.webp',
  'tooth-coloured-restorations': '/images/medical-services/dental-care/cosmetic-dentistry/veneers-laminates/smile-with-dental-veneers.webp',
  'tooth-jewellery': '/images/medical-services/dental-care/cosmetic-dentistry/tooth-jewellery/personal-touch.webp',

  // Prosthodontic Care / Tooth Replacement
  'dentures': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/removable-partial-dentures/removable-partial-denture-dental-model.webp',
  'flexible-dentures': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/removable-partial-dentures/removable-partial-denture-dental-model.webp',
  'complete-dentures': '/images/medical-services/dental-care/geriatric-dentistry/dentures/replacing-missing-teeth.webp',
  'fixed-partial-dentures-crowns-bridges': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fixed-partial-dentures-crowns-bridges/natural-look-crowns-and-bridges.webp',
  'cantilever-bridges': '/images/medical-services/dental-care/crowns-bridges/dental-bridge.webp',
  'dental-implants': '/images/medical-services/dental-care/dental-implants/anatomy-of-healthy-teeth-and-tooth-dental-implant.webp',
  'implant-supported-fixed-partial-dentures': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fixed-partial-dentures-crowns-bridges/natural-look-crowns-and-bridges.webp',
  'implant-supported-complete-dentures': '/images/medical-services/dental-care/geriatric-dentistry/dentures/replacing-missing-teeth.webp',
  'full-mouth-rehabilitation-1': '/images/medical-services/dental-care/crowns-bridges/dental-bridge.webp',
  'implant-supported-prosthesis': '/images/medical-services/dental-care/dental-implants/anatomy-of-healthy-teeth-and-tooth-dental-implant.webp',
  'post-and-core': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/metal-post-core/rebuilding-a-tooth.webp',
  'metal-post': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/metal-post-core/rebuilding-a-tooth.webp',
  'fibre-post': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fibre-post-core/restoring-damaged-teeth.webp',
  'fibre-post-and-core': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fibre-post-core/restoring-damaged-teeth.webp',
  'crowns-bridges': '/images/medical-services/dental-care/crowns-bridges/dental-bridge.webp',
  'maxillofacial-prosthesis': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fixed-partial-dentures-crowns-bridges/natural-look-crowns-and-bridges.webp',

  // Periodontal / Gum Care
  'deep-scaling': '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',
  'curettage': '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',
  'scaling-curettage': '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',
  'gingival-curettage': '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',
  'flap-surgery': '/images/medical-services/dental-care/periodontal-gum-care/flap-surgery/advanced-gum-treatment.webp',
  'regenerative-flap-surgery': '/images/medical-services/dental-care/periodontal-gum-care/flap-surgery/advanced-gum-treatment.webp',
  'bone-grafting': '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  'crown-lengthening': '/images/medical-services/dental-care/periodontal-gum-care/crown-lengthening/crown-lengthening.webp',
  'splinting': '/images/medical-services/dental-care/periodontal-gum-care/flap-surgery/advanced-gum-treatment.webp',
  'periodontal-maintenance': '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',

  // Endodontic Care
  'single-visit-root-canal-treatment': '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
  'multiple-visit-root-canal-treatment': '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
  're-root-canal-treatment': '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
  'surgical-extrusion': '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
  'apexification': '/images/medical-services/dental-care/rct/root-canal-treatment.webp',

  // Orthodontic Care
  'jerushaligne': '/images/medical-services/dental-care/jerushaligne/girl.webp',
  'clear-aligners': '/images/medical-services/dental-care/jerushaligne/girl.webp',
  'metal-braces': '/images/medical-services/dental-care/metal-braces/modern-metal-upgrade.webp',
  'ceramic-braces': '/images/medical-services/dental-care/orthodontic-care/ceramic-braces/straighten-your-smile.webp',
  'lingual-braces': '/images/medical-services/dental-care/orthodontic-care/lingual-braces/teeth-without-brackets.webp',
  'self-ligating-braces': '/images/medical-services/dental-care/metal-braces/modern-metal-upgrade.webp',

  // Geriatric Dentistry
  'geriatric-dental-care': '/images/medical-services/dental-care/geriatric-dentistry/geriatric-dental-care/dental-care-for-older-adults.webp',
  'dentures-1': '/images/medical-services/dental-care/geriatric-dentistry/dentures/replacing-missing-teeth.webp',

  // Oral & Maxillofacial Care
  'wisdom-tooth-removal': '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp',
  'tooth-impaction': '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp',
  'tooth-extraction': '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp',
  'oral-surgery': '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp',
  'oral-maxillofacial-consultation': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
  'cyst-tumour-surgery': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
  'tumour-cyst-surgery': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
  'cleft-lip-palate-surgery': '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-and-palate.webp',
  'bone-grafting-maxillofacial': '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  'guided-bone-regeneration': '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  'incisional-biopsy': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/Identifying-the-lesion.webp',
  'excisional-biopsy': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/appropriate-procedure.webp',
  'corrective-jaw-surgery': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
  'intermaxillary-fixation-imf': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',

  // Oral Medicine
  'oral-disease-management': '/images/medical-services/dental-care/oral-medicine/oral-disease-management/oral-disease-management.webp',
  'oral-health-evaluation': '/images/medical-services/dental-care/oral-medicine/oral-disease-management/oral-disease-management.webp',
  'precancerous-lesion-management': '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/precancerous-oral-lesions.webp',

  // TMJ
  'tmj-diagnosis-treatment': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
  'tmj-appliances': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  'soft-splints': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  'hard-splints': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  'night-guards': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  'botox-treatment': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/botox.webp',

  // Community Dentistry
  'oral-cancer-screening': '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
  'oral-health-care': '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
  'dental-health-camps': '/images/events/medical-camp/free-community-medical-camp-group-photo.webp',

  // Radiology
  'cbct-3d': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/panoramic-dental-X-Ray.webp',
  'opg': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/panoramic-dental-X-Ray.webp',
  'cephalo-frontal-view': '/images/medical-services/dental-care/radiology/cephalo-frontal-view/cephalo-frontal-view-safe.webp',
  'towen-s-view': '/images/medical-services/dental-care/radiology/cephalo-frontal-view/frontal-view.webp',
  'water-s-view': '/images/medical-services/dental-care/radiology/cephalo-frontal-view/facial-growth.webp',
  'submentovertex-view': '/images/medical-services/dental-care/radiology/cephalo-frontal-view/jaw-alignment.webp'
};

// Verify all files in heroImageMap exist
let missingFiles = [];
for (const [id, imgPath] of Object.entries(heroImageMap)) {
  const diskPath = path.join(process.cwd(), 'public', imgPath);
  if (!fs.existsSync(diskPath)) {
    missingFiles.push({ id, imgPath });
  }
}

if (missingFiles.length > 0) {
  console.error('Missing files:', missingFiles);
  process.exit(1);
} else {
  console.log(`All ${Object.keys(heroImageMap).length} mapped images exist on disk!`);
}

// Now parse treatments.js and replace the image for each treatment
// Each treatment block looks like:
// {
//   "id": "...",
//   ...
//   "image": "..."
// }

// Let's use a regex matching `{ "id": "...", ... "image": "..." }`
// or parse JSON array directly if treatments.js exports an array literal!

const lines = content.split('\n');
let currentId = null;
let updatedCount = 0;

for (let i = 0; i < lines.length; i++) {
  const idMatch = lines[i].match(/"id":\s*"([^"]+)"/);
  if (idMatch) {
    currentId = idMatch[1];
  }
  
  const imgMatch = lines[i].match(/"image":\s*"([^"]+)"/);
  if (imgMatch && currentId && heroImageMap[currentId]) {
    const newImg = heroImageMap[currentId];
    if (imgMatch[1] !== newImg) {
      lines[i] = lines[i].replace(imgMatch[1], newImg);
      updatedCount++;
    }
  }
}

console.log(`Updated ${updatedCount} image references in treatments.js!`);
fs.writeFileSync(treatmentsFilePath, lines.join('\n'), 'utf8');
console.log('Successfully saved src/data/treatments.js');
