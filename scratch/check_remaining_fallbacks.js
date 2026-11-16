import { treatments } from '../src/data/treatments.js';

const dental = treatments.filter(t => t.category === 'dental');
const remainingFallback = dental.filter(t => t.image.includes('dental_implants.png'));

console.log(`Remaining dental treatments with dental_implants.png: ${remainingFallback.length}`);
for (const t of remainingFallback) {
  console.log(`  id: ${t.id} | title: ${t.title} | sub: ${t.subcategory}`);
}
