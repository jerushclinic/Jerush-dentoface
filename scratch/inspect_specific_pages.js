import fs from 'fs';
import path from 'path';

const files = [
  'CeramicBracesPage.jsx',
  'CystTumourSurgeryPage.jsx',
  'DentalCampsPage.jsx',
  'LingualBracesPage.jsx',
  'MetalPostCorePage.jsx',
  'OralPathologyPage.jsx',
  'SmileDesigningPage.jsx',
  'ToothJewelleryPage.jsx',
  'VeneersLaminatesPage.jsx',
  'WisdomToothRemovalPage.jsx'
];

for (const file of files) {
  const content = fs.readFileSync(path.join('src/pages', file), 'utf8');
  // Find all /images/ matches
  const matches = [...content.matchAll(/["'`](\/images\/[^"'`]+)["'`]/g)]
    .map(m => m[1])
    .filter(s => !s.includes('doctor') && !s.includes('avatar') && !s.includes('logo'));
  
  console.log(`=== ${file} ===`);
  console.log(matches.slice(0, 5));
}
