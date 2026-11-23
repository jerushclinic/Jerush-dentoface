const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk('src/pages').concat(walk('src/components'));
const darkFound = [];

files.forEach(f => {
  // Exclude CTA banner and counter which have dark navy gradients mandated by AGENTS.md
  if (f.includes('TreatmentCtaBanner') || f.includes('DentalAppointmentBanner') || f.includes('Footer')) {
    return;
  }
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.match(/<(section|div)[^>]*(bg-slate-950|bg-slate-900|bg-black)\b/)) {
      // Exclude small absolute badges, modals backdrop, video frames
      if (!line.includes('absolute') && !line.includes('rounded-full') && !line.includes('px-2') && !line.includes('px-3') && !line.includes('w-7 h-7') && !line.includes('fixed inset-0')) {
        darkFound.push({ file: f, line: idx + 1, text: line.trim() });
      }
    }
  });
});

console.log('Remaining dark section/page containers:', darkFound.length);
darkFound.forEach(d => console.log(d.file + ':' + d.line + ' -> ' + d.text.slice(0, 100)));
