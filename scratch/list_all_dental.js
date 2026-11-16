import { treatments } from '../src/data/treatments.js';

const dental = treatments.filter(t => t.category === 'dental');
console.log(`Total dental treatments: ${dental.length}`);

for (const t of dental) {
  console.log(`${t.id} | ${t.subcategory} | ${t.title} | ${t.image}`);
}
