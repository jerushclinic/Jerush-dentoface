const fs = require('fs');

const file = 'src/pages/DoctorsPage.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Update Hero Mobile Section in content
const mobileHeroTarget = `<div className="flex lg:hidden flex-col items-center text-center px-4 relative z-10 max-w-lg mx-auto">`;
const mobileHeroEnd = `<div className="hidden lg:flex flex-col items-center text-center max-w-7xl mx-auto px-6 lg:px-8 relative z-10">`;

const startIdx = content.indexOf(mobileHeroTarget);
const endIdx = content.indexOf(mobileHeroEnd);

if (startIdx !== -1 && endIdx !== -1) {
  const newMobileHero = `<div className="flex lg:hidden flex-col items-center text-center px-3 relative z-10 max-w-lg mx-auto">
          
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold font-headline mb-3 border border-white/30 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            <span>SOUTH INDIA'S PREMIER MEDICAL BOARD</span>
          </div>

          {/* Headline: High contrast, crisp white & sky accent */}
          <h1
            style={{ lineHeight: 1.35 }}
            className="text-2xl sm:text-3xl font-headline font-black text-white leading-[1.35] tracking-tight mb-2 px-1"
          >
            South India's Foremost{' '}
            <span className="text-sky-200 underline decoration-sky-300 decoration-2 underline-offset-4">
              Multi-Specialty Board
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs text-sky-100 font-normal leading-relaxed max-w-sm mx-auto mb-3.5 px-2">
            Consult senior surgical directors &amp; 16+ certified specialists across 4 regional hospital centres in Tamil Nadu &amp; Dubai.
          </p>

          {/* Compact Buttons (Natural Width - Not Stretched) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-sm mx-auto mb-5 px-1">
            <button
              onClick={() => handleBookClick(null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs shadow-md shadow-brandBlue/30 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Book Consultation</span>
            </button>

            <button
              onClick={scrollToDirectory}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/40 font-headline font-bold text-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Explore Doctors ↓</span>
            </button>
          </div>

          {/* Bigger Doctor Center Stage with Floating Glassy Badges & NO Name Pill */}
          <div className="relative mt-2 mb-4 w-full flex justify-center items-center">
            
            {/* The Bigger Arch Shape Frame */}
            <div className="relative w-64 sm:w-76 h-80 sm:h-88 rounded-t-full bg-gradient-to-b from-white/30 via-white/20 to-white/10 backdrop-blur-md border border-white/50 shadow-2xl flex items-end justify-center overflow-visible">
              
              {/* Inner Radiant Halo Glow */}
              <div className="absolute top-6 w-52 h-52 bg-brandSky/40 rounded-full blur-3xl pointer-events-none" />

              {/* Bigger Doctor Cutout (No Name Pill Overlay) */}
              <img
                src="/images/doctors/dr-bladbin-portrait.webp"
                alt="Dr. A. Bladbin - Chairman & Senior Maxillofacial Surgeon"
                className="relative z-10 h-[310px] sm:h-[350px] w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_45px_rgba(0,0,0,0.55)] -mb-1"
                onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
              />

              {/* Floating Glassy Badge 1 (Top Left, Flanking Arch) */}
              <div className="absolute -left-3 sm:-left-6 top-8 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_12px_28px_rgba(14,39,82,0.18)] rounded-2xl p-2.5 flex items-center gap-2 max-w-[150px] text-left transform-gpu -rotate-3">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0 shadow-xs">
                  <HeartPulse className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-headline font-extrabold text-slate-900 block leading-tight truncate">15,000+</span>
                  <span className="text-[9px] text-brandBlue font-bold block leading-tight truncate">Surgeries Done</span>
                </div>
              </div>

              {/* Floating Glassy Badge 2 (Bottom Right, Flanking Arch) */}
              <div className="absolute -right-3 sm:-right-6 bottom-6 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_12px_28px_rgba(14,39,82,0.18)] rounded-2xl p-2.5 flex items-center gap-2 max-w-[150px] text-left transform-gpu rotate-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brandSky to-sky-400 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Activity className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-headline font-extrabold text-slate-900 block leading-tight truncate">3D CBCT Scans</span>
                  <span className="text-[9px] text-brandSky font-bold block leading-tight truncate">Sub-mm Precision</span>
                </div>
              </div>

            </div>

          </div>

          {/* Clean Horizontal Glassy Cards Rail on Mobile (No truncated 2x2 boxes) */}
          <div className="w-full mt-4 mb-2 overflow-x-auto scrollbar-none pb-2 pt-1 px-1 touch-pan-x flex items-center gap-3 snap-x snap-mandatory">
            {FLOATING_GLASS_CARDS.map((card) => {
              const IconComponent = card.icon;
              return (
                <div
                  key={card.id}
                  className="shrink-0 w-[210px] snap-center bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_10px_24px_rgba(14,39,82,0.12)] rounded-2xl p-3.5 text-left active:scale-[0.98] transition-transform"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500">
                      {card.category}
                    </span>
                    <div className={\`w-6 h-6 rounded-lg bg-gradient-to-br \${card.accent} text-white flex items-center justify-center shrink-0\`}>
                      <IconComponent className="w-3 h-3" />
                    </div>
                  </div>
                  <h4 className="font-headline font-bold text-xs text-slate-900 leading-snug line-clamp-1">
                    {card.title}
                  </h4>
                  <p className="text-[11px] text-slate-600 font-medium mt-0.5 truncate">
                    {card.metric}
                  </p>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[10px] font-bold text-brandBlue truncate">
                      {card.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>\n\n        `;
  
  content = content.slice(0, startIdx) + newMobileHero + content.slice(endIdx);
  console.log('Mobile Hero updated successfully!');
} else {
  console.error('Mobile Hero indices not found:', startIdx, endIdx);
}

// 2. Fix doctor cards top padding so name does NOT kiss the border
content = content.replace(
  'className="bg-white rounded-[24px] sm:rounded-[28px] p-4.5 sm:p-5 border border-slate-200/90 hover:border-brandSky/60 shadow-[0_4px_20px_rgba(26,75,140,0.06)] hover:shadow-[0_16px_36px_rgba(26,75,140,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"',
  'className="bg-white rounded-[24px] sm:rounded-[28px] pt-7 px-5 pb-5 sm:pt-8 sm:px-6 sm:pb-6 border border-slate-200/90 hover:border-brandSky/60 shadow-[0_4px_20px_rgba(26,75,140,0.06)] hover:shadow-[0_16px_36px_rgba(26,75,140,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"'
);

// Add top margin to name wrapper as well
content = content.replace(
  '<div className="mb-2.5">\n                      <h3 \n                        onClick={() => setSelectedDoctor(doc)}',
  '<div className="mb-3 pt-0.5">\n                      <h3 \n                        onClick={() => setSelectedDoctor(doc)}'
);

fs.writeFileSync(file, content, 'utf8');
console.log('DoctorsPage.jsx updated with all requested refinements!');
