import fs from 'fs';
import path from 'path';

const imagesToCheck = [
  // Kids
  '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  '/images/medical-services/dental-care/kids-dentistry-pedodontics/pit-fissure-sealants/grooves-of-growing-teeth.webp',
  '/images/medical-services/dental-care/kids-dentistry-pedodontics/pedo-extractions/Gentle-pediatric-tooth-extraction.webp',
  '/images/medical-services/dental-care/kids-dentistry-pedodontics/habit-breaking-appliances/develop-healthier-oral-habits.webp',
  '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-and-palate.webp',
  
  // Cosmetic
  '/images/medical-services/dental-care/cosmetic-dentistry/smile-designing/smile-design-around-you.webp',
  '/images/medical-services/dental-care/cosmetic-dentistry/veneers-laminates/smile-with-dental-veneers.webp',
  '/images/medical-services/dental-care/cosmetic-dentistry/tooth-jewellery/personal-touch.webp',
  
  // Prosthodontic
  '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/removable-partial-dentures/removable-partial-denture-dental-model.webp',
  '/images/medical-services/dental-care/geriatric-dentistry/dentures/replacing-missing-teeth.webp',
  '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fixed-partial-dentures-crowns-bridges/natural-look-crowns-and-bridges.webp',
  '/images/medical-services/dental-care/crowns-bridges/dental-bridge.webp',
  '/images/medical-services/dental-care/dental-implants/anatomy-of-healthy-teeth-and-tooth-dental-implant.webp',
  '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/metal-post-core/rebuilding-a-tooth.webp',
  '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fibre-post-core/restoring-damaged-teeth.webp',
  
  // Periodontal
  '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',
  '/images/medical-services/dental-care/periodontal-gum-care/flap-surgery/advanced-gum-treatment.webp',
  '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  '/images/medical-services/dental-care/periodontal-gum-care/crown-lengthening/crown-lengthening.webp',
  
  // Endodontic
  '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
  
  // Orthodontic
  '/images/medical-services/dental-care/jerushaligne/girl.webp',
  '/images/medical-services/dental-care/metal-braces/modern-metal-upgrade.webp',
  '/images/medical-services/dental-care/orthodontic-care/ceramic-braces/straighten-your-smile.webp',
  '/images/medical-services/dental-care/orthodontic-care/lingual-braces/teeth-without-brackets.webp',
  
  // Geriatric
  '/images/medical-services/dental-care/geriatric-dentistry/geriatric-dental-care/dental-care-for-older-adults.webp',
  
  // Oral & Maxillofacial
  '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp',
  '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
  
  // Oral Medicine
  '/images/medical-services/dental-care/oral-medicine/oral-disease-management/oral-disease-management.webp',
  '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/precancerous-oral-lesions.webp',
  
  // TMJ
  '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
  '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/botox.webp',
  
  // Community Dentistry
  '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
  '/images/events/medical-camp/free-community-medical-camp-group-photo.webp'
];

let allExist = true;
for (const img of imagesToCheck) {
  const full = path.join(process.cwd(), 'public', img);
  if (!fs.existsSync(full)) {
    console.error('MISSING:', img);
    allExist = false;
  }
}
if (allExist) {
  console.log(`ALL ${imagesToCheck.length} hero images exist on disk!`);
}
