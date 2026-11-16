import fs from 'fs';
import path from 'path';
import { treatments } from '../src/data/treatments.js';

const appRoutesContent = fs.readFileSync('src/routes/AppRoutes.jsx', 'utf8');

// Map component imports
const importMatches = [...appRoutesContent.matchAll(/import\s+(\w+)\s+from\s+['"]\.\.\/pages\/(\w+\.jsx)['"]/g)];
const componentToFile = {};
for (const match of importMatches) {
  componentToFile[match[1]] = match[2];
}

// Map routes to components
const routeMatches = [...appRoutesContent.matchAll(/<Route\s+path=["']([^"']+)["']\s+element=\{<(\w+)\s*\/>\}/g)];
const routeToComponent = {};
for (const match of routeMatches) {
  routeToComponent[match[1]] = match[2];
}

console.log(`Total imports: ${Object.keys(componentToFile).length}`);
console.log(`Total route-element pairs: ${Object.keys(routeToComponent).length}`);

// For each page file, find its hero image (first image inside Hero section)
function getHeroImageForPage(fileName) {
  const filePath = path.join('src/pages', fileName);
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Look for the hero section image
  // Usually in the first 500 lines or after PageBreadcrumbHero
  const imgMatches = [...content.matchAll(/src=["'`]((\/images\/medical-services\/[^"'`]+)|(\/images\/dental-[^"'`]+))["'`]/g)];
  if (imgMatches.length > 0) {
    return imgMatches[0][1];
  }
  
  // Broader search for any /images/
  const anyImg = [...content.matchAll(/src=["'`]((\/images\/[^"'`]+))["'`]/g)]
    .map(m => m[1])
    .filter(src => !src.includes('doctor') && !src.includes('avatar') && !src.includes('logo') && !src.includes('banner'));
  return anyImg[0] || null;
}

const pageHeroMap = {};
for (const [comp, file] of Object.entries(componentToFile)) {
  const hero = getHeroImageForPage(file);
  pageHeroMap[comp] = { file, hero };
}

// Now compare with treatments in treatments.js
const updates = [];
for (const t of treatments) {
  // Let's find if there is a route or page for this treatment
  // Check common routes
  const possiblePaths = [
    `/dental-care/${t.category}/${t.id}`,
    `/dental-care/${t.subcategory ? t.subcategory.toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''}/${t.id}`,
    `/treatments/${t.id}`,
    `/${t.id}`
  ];
  
  // Also search AppRoutes for t.id
  let matchedComp = null;
  let matchedRoute = null;
  
  for (const [route, comp] of Object.entries(routeToComponent)) {
    if (route.includes(t.id)) {
      matchedComp = comp;
      matchedRoute = route;
      break;
    }
  }

  // Also check direct name similarity if not found by route
  if (!matchedComp) {
    const slug = t.id.replace(/-/g, '').toLowerCase();
    for (const [comp, file] of Object.entries(componentToFile)) {
      if (comp.toLowerCase().replace(/page$/, '') === slug) {
        matchedComp = comp;
        break;
      }
    }
  }

  if (matchedComp && pageHeroMap[matchedComp]?.hero) {
    const heroImg = pageHeroMap[matchedComp].hero;
    updates.push({
      id: t.id,
      title: t.title,
      currentImage: t.image,
      newHeroImage: heroImg,
      pageComponent: matchedComp,
      pageFile: pageHeroMap[matchedComp].file,
      matchedRoute
    });
  }
}

console.log(`Found ${updates.length} treatment matches with hero images!`);
console.log(JSON.stringify(updates, null, 2));
