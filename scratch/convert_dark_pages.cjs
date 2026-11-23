const fs = require('fs');

console.log('Starting dark theme conversion...');

// 1. DentalImplantsPage.jsx
try {
  let implants = fs.readFileSync('src/pages/DentalImplantsPage.jsx', 'utf8');
  if (implants.includes('id="procedure" className="bg-slate-950 text-white')) {
    implants = implants.replace(
      'id="procedure" className="bg-slate-950 text-white py-20 px-6 border-y border-slate-900 relative overflow-hidden"',
      'id="procedure" className="bg-slate-50 text-slate-800 py-20 px-6 border-y border-slate-200/80 relative overflow-hidden"'
    );
    implants = implants.replace(
      '<span className="text-[10px] font-bold text-brandSky uppercase tracking-widest bg-brandSky/10 px-3.5 py-1.5 rounded-full border border-brandSky/20">',
      '<span className="text-[10px] font-bold text-brandBlue uppercase tracking-widest bg-brandSky/10 px-3.5 py-1.5 rounded-full border border-brandSky/20">'
    );
    implants = implants.replace(
      'className="font-headline font-black text-2xl sm:text-3xl text-white leading-[1.4]"',
      'className="font-headline font-black text-2xl sm:text-3xl text-slate-900 leading-[1.4]"'
    );
    implants = implants.replace(
      '<span className="bg-gradient-to-r from-brandSky via-sky-300 to-white bg-clip-text text-transparent">\n                Dental Implants Procedure\n              </span>',
      '<span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">\n                Dental Implants Procedure\n              </span>'
    );
    implants = implants.replace(
      'text-slate-400 text-xs sm:text-sm max-w-xl mx-auto',
      'text-slate-600 text-xs sm:text-sm max-w-xl mx-auto'
    );
    implants = implants.replace('h-1 bg-slate-800 -translate-y-1/2', 'h-1 bg-slate-200 -translate-y-1/2');
    implants = implants.replace(
      "'bg-slate-900 text-slate-500 border-slate-800 hover:border-brandSky'",
      "'bg-white text-slate-400 border-slate-200 hover:border-brandSky'"
    );
    implants = implants.replace('border-slate-950 ring-4 ring-brandSky/30', 'border-white ring-4 ring-brandSky/30');
    implants = implants.replace('bg-brandBlue text-white border-slate-900', 'bg-brandBlue text-white border-white');
    implants = implants.replace(
      'border border-slate-800 bg-slate-900/90 p-4 shadow-2xl',
      'border border-slate-200/90 bg-white p-4 shadow-sm'
    );
    implants = implants.replace(
      'bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl',
      'bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm'
    );
    implants = implants.replace(
      'className="font-headline font-black text-xl sm:text-2xl text-white leading-tight"',
      'className="font-headline font-black text-xl sm:text-2xl text-slate-900 leading-tight"'
    );
    implants = implants.replace(
      'text-slate-300 text-xs sm:text-sm leading-relaxed',
      'text-slate-600 text-xs sm:text-sm leading-relaxed'
    );
    implants = implants.replace(
      'bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-xs text-brandSky font-medium',
      'bg-brandSky/10 p-3.5 rounded-xl border border-brandSky/20 text-xs text-brandBlue font-medium'
    );
    implants = implants.replace('border-t border-slate-800 pt-5', 'border-t border-slate-100 pt-5');
    implants = implants.replace(
      "'text-slate-300 border-slate-700 bg-slate-800 hover:bg-slate-750'",
      "'text-slate-700 border-slate-200 bg-slate-100 hover:bg-slate-200'"
    );
    implants = implants.replace(
      "'text-slate-600 border-slate-800 cursor-not-allowed bg-slate-900/20'",
      "'text-slate-300 border-slate-200 cursor-not-allowed bg-slate-50'"
    );
    implants = implants.replace(
      'text-brandSky bg-brandSky/10 px-3.5 py-1 rounded-full border border-brandSky/20',
      'text-brandBlue bg-brandSky/10 px-3.5 py-1 rounded-full border border-brandSky/20'
    );
    implants = implants.replace(
      'text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded border border-emerald-500/20',
      'text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded border border-emerald-200'
    );
    fs.writeFileSync('src/pages/DentalImplantsPage.jsx', implants, 'utf8');
    console.log('1. DentalImplantsPage updated successfully');
  } else {
    console.log('1. DentalImplantsPage target not found');
  }
} catch (e) {
  console.error('Error on DentalImplantsPage:', e);
}

// 2. MetalBracesPage.jsx
try {
  let braces = fs.readFileSync('src/pages/MetalBracesPage.jsx', 'utf8');
  if (braces.includes('id="hardware" className="w-full py-16 lg:py-24 bg-slate-900 text-white')) {
    braces = braces.replace(
      'id="hardware" className="w-full py-16 lg:py-24 bg-slate-900 text-white text-left relative overflow-hidden"',
      'id="hardware" className="w-full py-16 lg:py-24 bg-white text-slate-800 text-left relative overflow-hidden border-t border-slate-200/80"'
    );
    braces = braces.replace(
      'className="font-headline font-black text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.4]"',
      'className="font-headline font-black text-3xl sm:text-4xl lg:text-5xl text-slate-900 leading-[1.4]"'
    );
    braces = braces.replace(
      '<span className="bg-gradient-to-r from-brandSky to-[#198BC8] bg-clip-text text-transparent">\n                Options\n              </span>',
      '<span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">\n                Options\n              </span>'
    );
    braces = braces.replace(
      'text-slate-300 text-base sm:text-lg mt-4 leading-relaxed font-normal',
      'text-slate-600 text-base sm:text-lg mt-4 leading-relaxed font-normal'
    );
    braces = braces.replace(
      'className="rounded-3xl bg-slate-800/80 border border-slate-700/80 overflow-hidden flex flex-col justify-between hover:border-brandSky/60 hover:shadow-[0_12px_40px_rgba(14,165,233,0.18)] transition-all duration-300 group"',
      'className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between hover:border-brandSky/60 hover:shadow-xl transition-all duration-300 group"'
    );
    braces = braces.replace(
      'className="relative h-56 overflow-hidden bg-slate-950"',
      'className="relative h-56 overflow-hidden bg-slate-100"'
    );
    braces = braces.replace(
      '<div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />',
      '<div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />'
    );
    braces = braces.replace(
      'className="font-headline font-bold text-xl text-white group-hover:text-brandSky transition-colors"',
      'className="font-headline font-bold text-xl text-slate-900 group-hover:text-brandBlue transition-colors"'
    );
    braces = braces.replace(
      'text-slate-300 text-sm mt-2 leading-relaxed',
      'text-slate-600 text-sm mt-2 leading-relaxed'
    );
    braces = braces.replace(
      'border-t border-slate-700/60',
      'border-t border-slate-100'
    );
    braces = braces.replace(
      'flex items-center gap-2.5 text-xs text-slate-300',
      'flex items-center gap-2.5 text-xs text-slate-600'
    );
    braces = braces.replace(
      'bg-white/10 hover:bg-brandSky hover:text-slate-900 text-white',
      'bg-slate-100 hover:bg-brandBlue hover:text-white text-slate-700 border border-slate-200'
    );
    fs.writeFileSync('src/pages/MetalBracesPage.jsx', braces, 'utf8');
    console.log('2. MetalBracesPage updated successfully');
  } else {
    console.log('2. MetalBracesPage target not found');
  }
} catch (e) {
  console.error('Error on MetalBracesPage:', e);
}

// 3. RemovablePartialDenturesPage.jsx
try {
  let dentures = fs.readFileSync('src/pages/RemovablePartialDenturesPage.jsx', 'utf8');
  if (dentures.includes('id="procedure" className="bg-slate-900 text-white py-16 lg:py-20 relative overflow-hidden scroll-mt-28"')) {
    dentures = dentures.replace(
      'id="procedure" className="bg-slate-900 text-white py-16 lg:py-20 relative overflow-hidden scroll-mt-28"',
      'id="procedure" className="bg-slate-50 text-slate-800 py-16 lg:py-20 relative overflow-hidden scroll-mt-28 border-y border-slate-200/80"'
    );
    dentures = dentures.replace(
      '<span className="text-xs font-bold text-brandSky uppercase tracking-widest font-headline">',
      '<span className="text-xs font-bold text-brandBlue uppercase tracking-widest font-headline">'
    );
    dentures = dentures.replace(
      'className="text-2xl sm:text-3xl lg:text-4xl font-black font-headline text-white tracking-tight"',
      'className="text-2xl sm:text-3xl lg:text-4xl font-black font-headline text-slate-900 tracking-tight leading-[1.4]" style={{ lineHeight: 1.4 }}'
    );
    dentures = dentures.replace(
      '<span className="bg-gradient-to-r from-brandSky via-sky-300 to-white bg-clip-text text-transparent">\n                Made?\n              </span>',
      '<span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">\n                Made?\n              </span>'
    );
    dentures = dentures.replace(
      'text-slate-300 text-sm sm:text-base leading-relaxed',
      'text-slate-600 text-sm sm:text-base leading-relaxed'
    );
    dentures = dentures.replace(
      '<strong className="text-white">Jerush Dentofacial & Cosmetic Laser Centre</strong>',
      '<strong className="text-slate-900">Jerush Dentofacial & Cosmetic Laser Centre</strong>'
    );
    dentures = dentures.replace(
      'className="rounded-3xl bg-slate-800/80 border border-white/10 overflow-hidden flex flex-col hover:border-brandSky/50 hover:bg-slate-800 transition-all duration-300 group"',
      'className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden flex flex-col hover:border-brandSky/50 hover:shadow-xl transition-all duration-300 group"'
    );
    dentures = dentures.replace(
      'bg-gradient-to-b from-slate-950/90 via-slate-900/80 to-slate-800/50',
      'bg-slate-50'
    );
    dentures = dentures.replace(
      'className="font-headline font-bold text-base text-white group-hover:text-brandSky transition-colors"',
      'className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors"'
    );
    dentures = dentures.replace(
      'text-xs text-slate-300 font-semibold mt-1',
      'text-xs text-brandBlue font-semibold mt-1'
    );
    dentures = dentures.replace(
      'text-xs text-slate-400 leading-relaxed mt-2',
      'text-xs text-slate-600 leading-relaxed mt-2'
    );
    dentures = dentures.replace(
      'pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400',
      'pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500'
    );
    dentures = dentures.replace(
      'mt-10 p-5 rounded-2xl bg-white/5 border border-white/10 max-w-3xl mx-auto text-center backdrop-blur-sm',
      'mt-10 p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm max-w-3xl mx-auto text-center'
    );
    dentures = dentures.replace(
      'text-xs sm:text-sm text-slate-300 font-medium leading-relaxed',
      'text-xs sm:text-sm text-slate-700 font-medium leading-relaxed'
    );
    dentures = dentures.replace(
      '<strong className="text-brandSky font-semibold">Doctor Guidance:</strong>',
      '<strong className="text-brandBlue font-semibold">Doctor Guidance:</strong>'
    );
    fs.writeFileSync('src/pages/RemovablePartialDenturesPage.jsx', dentures, 'utf8');
    console.log('3. RemovablePartialDenturesPage updated successfully');
  } else {
    console.log('3. RemovablePartialDenturesPage target not found');
  }
} catch (e) {
  console.error('Error on RemovablePartialDenturesPage:', e);
}

// 4. MilestonesLegacyPage.jsx
try {
  let milestones = fs.readFileSync('src/pages/MilestonesLegacyPage.jsx', 'utf8');
  if (milestones.includes('className="w-full py-20 bg-slate-905 bg-slate-950 text-white relative overflow-hidden"')) {
    milestones = milestones.replace(
      'className="w-full py-20 bg-slate-905 bg-slate-950 text-white relative overflow-hidden"',
      'className="w-full py-16 lg:py-20 bg-white text-slate-800 relative overflow-hidden border-b border-slate-200/80"'
    );
    milestones = milestones.replace(
      'bg-white/5 border border-white/10 text-brandSky',
      'bg-brandSky/10 border border-brandSky/20 text-brandBlue'
    );
    milestones = milestones.replace(
      '<h1 className="font-headline font-black text-3xl sm:text-5xl text-white leading-tight">\n              A Legacy Built on Trust, Proven Results, and Unbroken Values\n            </h1>',
      '<h1 className="font-headline font-black text-3xl sm:text-5xl text-slate-900 leading-[1.4] tracking-tight" style={{ lineHeight: 1.4 }}>\n              A Legacy Built on Trust, <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">Proven Results</span>, and Unbroken Values\n            </h1>'
    );
    milestones = milestones.replace(
      'text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed',
      'text-slate-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed'
    );
    milestones = milestones.replace(
      'grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-b border-white/10 py-10 max-w-5xl mx-auto',
      'grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 max-w-5xl mx-auto'
    );
    milestones = milestones.replace(
      '{stats.map((stat, i) => (\n              <div key={i} className="space-y-2">',
      '{stats.map((stat, i) => (\n              <div key={i} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 text-center shadow-xs space-y-1.5">'
    );
    milestones = milestones.replace(
      'text-brandSky bg-gradient-to-r from-brandSky to-white bg-clip-text text-transparent',
      'text-brandBlue'
    );
    milestones = milestones.replace(
      'text-slate-400 uppercase tracking-widest leading-none',
      'text-slate-500 uppercase tracking-wider leading-none'
    );
    fs.writeFileSync('src/pages/MilestonesLegacyPage.jsx', milestones, 'utf8');
    console.log('4. MilestonesLegacyPage updated successfully');
  } else {
    console.log('4. MilestonesLegacyPage target not found');
  }
} catch (e) {
  console.error('Error on MilestonesLegacyPage:', e);
}

// 5. JerushalignePage.jsx
try {
  let align = fs.readFileSync('src/pages/JerushalignePage.jsx', 'utf8');
  if (align.includes('className="bg-slate-900 text-white rounded-3xl p-8 lg:p-14 border border-slate-800 shadow-xl relative overflow-hidden"')) {
    align = align.replace(
      'className="bg-slate-900 text-white rounded-3xl p-8 lg:p-14 border border-slate-800 shadow-xl relative overflow-hidden"',
      'className="bg-white text-slate-800 rounded-3xl p-8 lg:p-14 border border-slate-200/90 shadow-lg relative overflow-hidden"'
    );
    align = align.replace(
      'bg-brandSky/10 px-3.5 py-1.5 rounded-full border border-brandSky/20',
      'bg-brandSky/10 px-3.5 py-1.5 rounded-full border border-brandSky/20 text-brandBlue'
    );
    align = align.replace(
      '<h2 className="font-headline font-black text-3xl sm:text-4xl text-white">',
      '<h2 className="font-headline font-black text-3xl sm:text-4xl text-slate-900 leading-[1.4]" style={{ lineHeight: 1.4 }}>'
    );
    align = align.replace(
      'text-slate-300 text-sm sm:text-base leading-relaxed',
      'text-slate-600 text-sm sm:text-base leading-relaxed'
    );
    align = align.replace(
      'className="relative rounded-2xl overflow-hidden bg-black shadow-2xl border border-slate-800"',
      'className="relative rounded-2xl overflow-hidden bg-slate-900 shadow-xl border border-slate-200"'
    );
    fs.writeFileSync('src/pages/JerushalignePage.jsx', align, 'utf8');
    console.log('5. JerushalignePage updated successfully');
  } else {
    console.log('5. JerushalignePage target not found');
  }
} catch (e) {
  console.error('Error on JerushalignePage:', e);
}

// 6. DentalCampsPage.jsx
try {
  let camps = fs.readFileSync('src/pages/DentalCampsPage.jsx', 'utf8');
  if (camps.includes('bg-slate-900 text-white rounded-3xl max-w-4xl')) {
    camps = camps.replace(
      'bg-slate-900 text-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-blue-500/30 animate-in fade-in zoom-in-95 duration-200 relative flex flex-col',
      'bg-white text-slate-800 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/90 animate-in fade-in zoom-in-95 duration-200 relative flex flex-col'
    );
    camps = camps.replace(
      'sticky top-0 bg-slate-900/95 backdrop-blur-md z-20 px-6 py-4 border-b border-slate-800 flex items-center justify-between',
      'sticky top-0 bg-white/95 backdrop-blur-md z-20 px-6 py-4 border-b border-slate-200 flex items-center justify-between'
    );
    camps = camps.replace(
      'font-headline font-black text-lg sm:text-xl text-white pt-1',
      'font-headline font-black text-lg sm:text-xl text-slate-900 pt-1'
    );
    camps = camps.replace(
      'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white',
      'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'
    );
    fs.writeFileSync('src/pages/DentalCampsPage.jsx', camps, 'utf8');
    console.log('6. DentalCampsPage updated successfully');
  } else {
    console.log('6. DentalCampsPage target not found');
  }
} catch (e) {
  console.error('Error on DentalCampsPage:', e);
}

console.log('Finished updating treatment pages.');
