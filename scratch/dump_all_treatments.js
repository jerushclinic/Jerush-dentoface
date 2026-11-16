import { treatments } from '../src/data/treatments.js';

console.log(treatments.map((t, i) => `${i}: id="${t.id}", sub="${t.subcategory}", title="${t.title}", img="${t.image}"`).join('\n'));
