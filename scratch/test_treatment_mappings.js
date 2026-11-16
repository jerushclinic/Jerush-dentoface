import { treatments } from '../src/data/treatments.js';

// Let's create a map from treatment id / route to page hero
const pageToHero = {
  'BoneGraftingPage': '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  'BotoxTmjDisordersPage': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/botox-treatment-for-tmj-disorders/botox.webp',
  'CeramicBracesPage': '/images/medical-services/dental-care/orthodontic-care/ceramic-braces/straighten-your-smile.webp',
  'CleftLipPalateSurgeryPage': '/images/medical-services/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/cleft-lip-and-palate.webp',
  'CrownLengtheningPage': '/images/medical-services/dental-care/periodontal-gum-care/crown-lengthening/crown-lengthening.webp',
  'CrownsBridgesPage': '/images/medical-services/dental-care/crowns-bridges/dental-bridge.webp',
  'CystTumourSurgeryPage': '/images/medical-services/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/cryst-and-tumour-surgery.webp',
  'DentalImplantsPage': '/images/medical-services/dental-care/dental-implants/anatomy-of-healthy-teeth-and-tooth-dental-implant.webp',
  'DenturesPage': '/images/medical-services/dental-care/geriatric-dentistry/dentures/replacing-missing-teeth.webp',
  'FibrePostCorePage': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fibre-post-core/restoring-damaged-teeth.webp',
  'FixedPartialDenturesPage': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fixed-partial-dentures-crowns-bridges/natural-look-crowns-and-bridges.webp',
  'FlapSurgeryPage': '/images/medical-services/dental-care/periodontal-gum-care/flap-surgery/advanced-gum-treatment.webp',
  'GeriatricDentalCarePage': '/images/medical-services/dental-care/geriatric-dentistry/geriatric-dental-care/dental-care-for-older-adults.webp',
  'HabitBreakingAppliancesPage': '/images/medical-services/dental-care/kids-dentistry-pedodontics/habit-breaking-appliances/develop-healthier-oral-habits.webp',
  'JerushalignePage': '/images/medical-services/dental-care/jerushaligne/girl.webp',
  'LingualBracesPage': '/images/medical-services/dental-care/orthodontic-care/lingual-braces/teeth-without-brackets.webp',
  'MetalBracesPage': '/images/medical-services/dental-care/metal-braces/modern-metal-upgrade.webp',
  'MetalPostCorePage': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/metal-post-core/rebuilding-a-tooth.webp',
  'NightGuardsPage': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/night-guards/night-guard.webp',
  'OralCancerScreeningPage': '/images/medical-services/dental-care/community-dentistry/oral-cancer-screening/cancer-screening.webp',
  'OralDiseaseManagementPage': '/images/medical-services/dental-care/oral-medicine/oral-disease-management/oral-disease-management.webp',
  'PediatricDentalCarePage': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pediatric-dental-care/pediatric-dental.webp',
  'PedoExtractionsPage': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pedo-extractions/Gentle-pediatric-tooth-extraction.webp',
  'PitFissureSealantsPage': '/images/medical-services/dental-care/kids-dentistry-pedodontics/pit-fissure-sealants/grooves-of-growing-teeth.webp',
  'PrecancerousOralLesionsPage': '/images/medical-services/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/precancerous-oral-lesions.webp',
  'RemovablePartialDenturesPage': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/removable-partial-dentures/removable-partial-denture-dental-model.webp',
  'RootCanalTreatmentPage': '/images/medical-services/dental-care/rct/root-canal-treatment.webp',
  'ScalingCurettagePage': '/images/medical-services/dental-care/periodontal-gum-care/scaling-curettage/healthier-gums-professional-cleaning.webp',
  'SmileDesigningPage': '/images/medical-services/dental-care/cosmetic-dentistry/smile-designing/smile-design-around-you.webp',
  'TmjDiagnosisTreatmentPage': '/images/medical-services/dental-care/temporomandibular-joint-tmj-care/tmj-diagnosis-treatment/jaw-function-examination.webp',
  'ToothJewelleryPage': '/images/medical-services/dental-care/cosmetic-dentistry/tooth-jewellery/personal-touch.webp',
  'VeneersLaminatesPage': '/images/medical-services/dental-care/cosmetic-dentistry/veneers-laminates/smile-with-dental-veneers.webp',
  'WisdomToothRemovalPage': '/images/medical-services/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/relief-from-wisdom-teeth.webp'
};

// Map treatment IDs in treatments.js to page names
const treatmentIdToPage = {
  // Kids
  'pediatric-dental-care': 'PediatricDentalCarePage',
  'pit-fissure-sealants': 'PitFissureSealantsPage',
  'pedo-extractions': 'PedoExtractionsPage',
  'habit-breaking-appliances': 'HabitBreakingAppliancesPage',
  
  // Cosmetic
  'smile-designing': 'SmileDesigningPage',
  'veneers-laminates': 'VeneersLaminatesPage',
  'tooth-jewellery': 'ToothJewelleryPage',
  
  // Prosthodontic
  'dentures': 'RemovablePartialDenturesPage',
  'flexible-dentures': 'RemovablePartialDenturesPage',
  'complete-dentures': 'RemovablePartialDenturesPage',
  'fixed-partial-dentures-crowns-bridges': 'FixedPartialDenturesPage',
  'cantilever-bridges': 'CrownsBridgesPage',
  'dental-implants': 'DentalImplantsPage',
  'implant-supported-fixed-partial-dentures': 'FixedPartialDenturesPage',
  'implant-supported-complete-dentures': 'RemovablePartialDenturesPage',
  'metal-post': 'MetalPostCorePage',
  'fibre-post': 'FibrePostCorePage',
  'crowns-bridges': 'CrownsBridgesPage',
  
  // Periodontal
  'scaling-curettage': 'ScalingCurettagePage',
  'flap-surgery': 'FlapSurgeryPage',
  'bone-grafting': 'BoneGraftingPage',
  'crown-lengthening': 'CrownLengtheningPage',
  
  // Endodontic
  'single-visit-root-canal-treatment': 'RootCanalTreatmentPage',
  'multiple-visit-root-canal-treatment': 'RootCanalTreatmentPage',
  're-root-canal-treatment': 'RootCanalTreatmentPage',
  
  // Orthodontic
  'jerushaligne': 'JerushalignePage',
  'metal-braces': 'MetalBracesPage',
  'ceramic-braces': 'CeramicBracesPage',
  'lingual-braces': 'LingualBracesPage',
  
  // Geriatric
  'geriatric-dental-care': 'GeriatricDentalCarePage',
  'dentures-geriatric': 'DenturesPage',
  
  // Oral & Maxillofacial Care
  'wisdom-tooth-removal': 'WisdomToothRemovalPage',
  'tooth-impaction': 'WisdomToothRemovalPage',
  'cleft-lip-palate-surgery': 'CleftLipPalateSurgeryPage',
  'cleft-lip-palate-correction': 'CleftLipPalateSurgeryPage',
  'cyst-tumour-surgery': 'CystTumourSurgeryPage',
  'tumour-cyst-surgery': 'CystTumourSurgeryPage',
  'bone-grafting-maxillofacial': 'BoneGraftingPage',
  'guided-bone-regeneration': 'BoneGraftingPage',
  
  // Oral Medicine
  'oral-disease-management': 'OralDiseaseManagementPage',
  'precancerous-lesion-management': 'PrecancerousOralLesionsPage',
  
  // TMJ
  'tmj-diagnosis-treatment': 'TmjDiagnosisTreatmentPage',
  'night-guards': 'NightGuardsPage',
  'botox-treatment': 'BotoxTmjDisordersPage',
  
  // Community Dentistry
  'oral-cancer-screening': 'OralCancerScreeningPage'
};

const updatesNeeded = [];
for (const t of treatments) {
  const pageName = treatmentIdToPage[t.id];
  if (pageName && pageToHero[pageName]) {
    const hero = pageToHero[pageName];
    if (t.image !== hero) {
      updatesNeeded.push({
        id: t.id,
        title: t.title,
        subcategory: t.subcategory,
        oldImage: t.image,
        newImage: hero
      });
    }
  }
}

console.log(`Treatments needing image update: ${updatesNeeded.length}`);
console.log(JSON.stringify(updatesNeeded, null, 2));
