import fs from 'fs';
import path from 'path';

const base = 'public/images/medical-services/dental-care/prosthodontic-care-tooth-replacement';
const dirs = fs.readdirSync(base);

for (const d of dirs) {
  const p = path.join(base, d);
  if (fs.statSync(p).isDirectory()) {
    const files = fs.readdirSync(p);
    console.log(`[${d}]:`, files);
  }
}
