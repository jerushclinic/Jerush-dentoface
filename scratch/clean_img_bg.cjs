const fs = require('fs');

const filesToClean = [
  'src/pages/CrownsBridgesPage.jsx',
  'src/pages/CystTumourSurgeryPage.jsx',
  'src/pages/DenturesPage.jsx',
  'src/pages/GeriatricDentalCarePage.jsx',
  'src/pages/MetalBracesPage.jsx',
  'src/pages/CleftLipPalateSurgeryPage.jsx'
];

filesToClean.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    // Replace dark image placeholders with light
    content = content.replace(/bg-slate-900 group-hover:border-amber-400/g, 'bg-slate-100 group-hover:border-amber-400');
    content = content.replace(/bg-slate-900 group-hover:border-emerald-500/g, 'bg-slate-100 group-hover:border-emerald-500');
    content = content.replace(/overflow-hidden bg-slate-950 group-hover:scale/g, 'overflow-hidden bg-slate-100 group-hover:scale');
    content = content.replace(/aspect-\[16\/10\] w-full bg-slate-900 overflow-hidden/g, 'aspect-[16/10] w-full bg-slate-100 overflow-hidden');
    content = content.replace(/overflow-hidden bg-slate-900 shrink-0/g, 'overflow-hidden bg-slate-100 shrink-0');
    content = content.replace(/aspect-square w-full overflow-hidden bg-slate-900 border-b/g, 'aspect-square w-full overflow-hidden bg-slate-100 border-b');
    content = content.replace(/rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200\/90 shadow-2xl bg-slate-950/g, 'rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl bg-slate-100');
    content = content.replace(/rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200\/90 shadow-xl bg-slate-950/g, 'rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-100');
    fs.writeFileSync(f, content, 'utf8');
    console.log('Cleaned image backgrounds in:', f);
  }
});
