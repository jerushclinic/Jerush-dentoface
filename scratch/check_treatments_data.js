import { treatments } from '../src/data/treatments.js';

console.log('Total treatments in treatments.js:', treatments.length);

const dental = treatments.filter(t => t.category === 'dental');
console.log('Dental treatments:', dental.length);

dental.forEach(t => {
  console.log(`[${t.subcategory}] id: ${t.id} | title: ${t.title} | image: ${t.image}`);
});
