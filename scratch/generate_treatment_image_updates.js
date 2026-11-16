import fs from 'fs';
import path from 'path';
import { treatments } from '../src/data/treatments.js';

// Read all dental pages
const pageFiles = fs.readdirSync('src/pages').filter(f => f.endsWith('Page.jsx'));

// We will inspect each page's Hero section
const pageHeroImages = {};

for (const file of pageFiles) {
  const content = fs.readFileSync(path.join('src/pages', file), 'utf8');
  
  // Search for the hero image in the first section
  // It's typically inside the first <section> or inside the first 600 lines
  const sections = content.split('</section>');
  if (sections.length > 0) {
    const heroSection = sections[0];
    const match = heroSection.match(/src=["'`]((\/images\/[^"'`]+))["'`]/g);
    if (match) {
      const valid = match
        .map(m => m.replace(/src=["'`]/, '').replace(/["'`]/, ''))
        .filter(s => !s.includes('doctor') && !s.includes('avatar') && !s.includes('logo') && !s.includes('banner') && !s.includes('chair'));
      if (valid.length > 0) {
        pageHeroImages[file] = valid[0];
      }
    }
  }
}

console.log('Detected page heroes:', pageHeroImages);
