import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const imagesDir = path.join(publicDir, 'images');
const outPath = path.join(publicDir, 'api', 'images-stem-manifest.json');

const IMAGE_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif']);

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTS.has(ext)) {
        results.push(full);
      }
    }
  }
  return results;
}

const allFiles = walkFiles(imagesDir);
const stems = {};
const scopedStems = {
  events: {},
  milestones: {},
  technologies: {},
  treatments: {}
};
const milestoneFolders = {};
const eventBanners = {
  'x-mas-24': 'images/events/x-mas-24/joyful-xmas-24-banner.webp',
  'estrella-25': 'images/events/estrella-25/estrella-25-christmas-banner.webp',
  'crescita-23': 'images/events/crescita-23/crescita-23-anniversary-banner.webp',
  'jerushaligne-opening-event': 'images/events/jerushaligne-opening-event/jerushaligne-opening-banner.webp',
  'dr-bladbin-birthday': 'images/events/dr-bladbin-birthday/jerush-all-team-thuckalay.webp',
  'onam-2025': 'images/events/onam-2025/jerush-family-group-shoot.webp',
  'medical-camp': 'images/events/medical-camp/free-community-medical-camp-group-photo.webp'
};

// Sort so priority folders populate global `stems` cleanly
const sortedFiles = [...allFiles].sort((a, b) => a.localeCompare(b));

for (const abs of sortedFiles) {
  const relFromPublic = path.relative(publicDir, abs).replace(/\\/g, '/');
  const stem = path.basename(abs, path.extname(abs)).toLowerCase();

  if (!stems[stem]) {
    stems[stem] = relFromPublic;
  }

  if (relFromPublic.startsWith('images/events/')) {
    if (!scopedStems.events[stem]) scopedStems.events[stem] = relFromPublic;
  } else if (relFromPublic.startsWith('images/milestones-legacy/')) {
    if (!scopedStems.milestones[stem]) scopedStems.milestones[stem] = relFromPublic;
    const parts = relFromPublic.split('/');
    if (parts.length >= 4) {
      const folder = parts[2];
      if (!milestoneFolders[folder]) milestoneFolders[folder] = [];
      milestoneFolders[folder].push(relFromPublic);
    }
  } else if (relFromPublic.startsWith('images/equipments/')) {
    if (!scopedStems.technologies[stem]) scopedStems.technologies[stem] = relFromPublic;
  } else if (relFromPublic.startsWith('images/medical-services/home-showcase/')) {
    if (!scopedStems.treatments[stem]) scopedStems.treatments[stem] = relFromPublic;
  }
}

// Known stem alias(es) where upload name differs slightly from bundled file name
if (scopedStems.treatments['3d-dental-imaging'] && !scopedStems.treatments['cbct-scan']) {
  scopedStems.treatments['cbct-scan'] = scopedStems.treatments['3d-dental-imaging'];
}
if (!stems['cbct-scan'] && stems['3d-dental-imaging']) {
  stems['cbct-scan'] = stems['3d-dental-imaging'];
}

for (const folder of Object.keys(milestoneFolders)) {
  milestoneFolders[folder].sort((a, b) => a.localeCompare(b));
}

const manifest = {
  generatedAt: new Date().toISOString(),
  totalImages: allFiles.length,
  scopedStems,
  stems,
  milestoneFolders,
  eventBanners
};

fs.writeFileSync(outPath, JSON.stringify(manifest), 'utf8');
console.log(
  `[generate-media-manifest] Indexed ${allFiles.length} images (` +
  `events:${Object.keys(scopedStems.events).length}, ` +
  `milestones:${Object.keys(scopedStems.milestones).length}, ` +
  `tech:${Object.keys(scopedStems.technologies).length}, ` +
  `treatments:${Object.keys(scopedStems.treatments).length}) -> public/api/images-stem-manifest.json`
);
