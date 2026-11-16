import fs from 'fs';
import path from 'path';
import { treatments } from '../src/data/treatments.js';

const pagesDir = 'src/pages';
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('Page.jsx'));

const results = [];

for (const file of files) {
  const content = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  
  // Find images in the file
  const imgMatches = [...content.matchAll(/src=["'`]((\/images\/[^"'`]+)|(\$\{['"`]?\/images\/[^"'`]+['"`]?\}))["'`]/g)];
  const firstImages = imgMatches.map(m => m[1]).filter(src => !src.includes('logo') && !src.includes('avatar') && !src.includes('icons'));
  
  // Check hero image: usually under Hero section or the first content image
  const heroImg = firstImages.length > 0 ? firstImages[0] : null;
  
  results.push({
    file,
    heroImg,
    allImgs: firstImages.slice(0, 3)
  });
}

console.log(JSON.stringify(results, null, 2));
