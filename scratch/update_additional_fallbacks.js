import fs from 'fs';

const filePath = 'src/data/treatments.js';
let content = fs.readFileSync(filePath, 'utf8');

const additionalMap = {
  'fibre-reinforced-composite-bridges': '/images/medical-services/dental-care/prosthodontic-care-tooth-replacement/fibre-post-core/restoring-damaged-teeth.webp',
  'guided-tissue-regeneration': '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  'tooth-splinting': '/images/medical-services/dental-care/periodontal-gum-care/flap-surgery/advanced-gum-treatment.webp',
  'ridge-augmentation': '/images/medical-services/dental-care/periodontal-gum-care/bone-grafting/dental-foundation-at-jerush.webp',
  'apicoectomy': '/images/medical-services/dental-care/rct/root-canal-treatment.webp'
};

const lines = content.split('\n');
let currentId = null;

for (let i = 0; i < lines.length; i++) {
  const idMatch = lines[i].match(/"id":\s*"([^"]+)"/);
  if (idMatch) {
    currentId = idMatch[1];
  }
  
  const imgMatch = lines[i].match(/"image":\s*"([^"]+)"/);
  if (imgMatch && currentId && additionalMap[currentId]) {
    lines[i] = lines[i].replace(imgMatch[1], additionalMap[currentId]);
  }
}

fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
console.log('Successfully updated 5 remaining fallbacks!');
