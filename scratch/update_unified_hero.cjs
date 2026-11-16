const fs = require('fs');

const file = 'src/pages/DoctorsPage.jsx';
let content = fs.readFileSync(file, 'utf8');

const heroStart = `{/* ══════════════════════════════════════════════════════════════════
          1. UNIQUE ANIMATED HERO BANNER SECTION`;

const statsStart = `{/* ══════════════════════════════════════════════════════════════════
          2. COUNTER & KEY STATS BAR`;

const heroStartIdx = content.indexOf(heroStart);
const statsStartIdx = content.indexOf(statsStart);

if (heroStartIdx === -1 || statsStartIdx === -1) {
  console.error('Indices not found:', heroStartIdx, statsStartIdx);
  process.exit(1);
}

const newHeroSection = `{/* ══════════════════════════════════════════════════════════════════
          1. UNIQUE ANIMATED HERO BANNER SECTION (Flawless on Mobile, Tablet & Desktop)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#1C4D82] via-[#2A66A4] to-[#6FA3D8] text-white pt-24 sm:pt-28 md:pt-32 lg:pt-36 pb-12 sm:pb-16 select-none">

        {/* Ambient atmospheric glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[850px] bg-white/20 rounded-full blur-[140px]" />
          <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] bg-brandSky/25 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -right-48 w-[500px] h-[500px] bg-brandBlue/30 rounded-full blur-[120px]" />
          <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-transparent" />
        </div>

        {/* Architectural Watermark Typography (Displayed ONLY on 2XL wide screens where it never clips) */}
        <div className="hidden 2xl:flex absolute top-32 inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-8">
          <span className="font-headline font-black text-[130px] uppercase tracking-wider text-white/35 leading-none drop-shadow-sm whitespace-nowrap text-center">
            JERUSH SPECIALISTS
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center text-center">

          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-bold font-headline mb-3 border border-white/30 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            <span>SOUTH INDIA'S PREMIER MEDICAL BOARD</span>
          </div>

          {/* Hero Headline: Crisp white & sky underline across all viewports */}
          <h1
            style={{ lineHeight: 1.35 }}
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-headline font-black text-white leading-[1.35] tracking-tight mb-2.5 max-w-4xl mx-auto px-1"
          >
            South India's Foremost{' '}
            <span className="text-sky-200 underline decoration-sky-300 decoration-2 md:decoration-3 underline-offset-4">
              Multi-Specialty Board
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-sky-100 font-normal leading-relaxed max-w-2xl mx-auto mb-4 sm:mb-5 px-2">
            Consult senior surgical directors &amp; 16+ certified specialists across 4 regional hospital centres in Tamil Nadu &amp; Dubai.
          </p>

          {/* Compact Buttons (Fitted natural width across mobile, tablet, and desktop) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 max-w-md mx-auto mb-6 sm:mb-8 px-1">
            <button
              onClick={() => handleBookClick(null)}
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs sm:text-sm shadow-xl shadow-brandBlue/35 hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Book Specialist Consultation</span>
            </button>

            <button
              onClick={scrollToDirectory}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/40 font-headline font-bold text-xs sm:text-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Explore 16+ Doctors ↓</span>
            </button>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              DOCTOR CENTER STAGE WITH FLANKING FLOATING GLASSY CARDS (Like 2-banner.png!)
              ══════════════════════════════════════════════════════════════════ */}
          <div className="relative w-full max-w-5xl mx-auto flex items-center justify-center pt-2 sm:pt-4">

            {/* Flanking Left Glassy Card 1 (Top Left): 15,000+ Surgeries */}
            <motion.div
              initial={{ opacity: 0, x: -30, y: -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className="hidden md:flex absolute left-2 lg:left-6 xl:left-8 top-6 lg:top-10 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_14px_30px_rgba(14,39,82,0.18)] rounded-2xl p-3 lg:p-3.5 items-center gap-3 max-w-[210px] lg:max-w-[235px] text-left transform-gpu -rotate-2"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0 shadow-xs">
                <HeartPulse className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500 block truncate">Milestone</span>
                <span className="text-xs lg:text-sm font-headline font-extrabold text-slate-900 block leading-tight truncate">15,000+ Surgeries</span>
                <span className="text-[10px] text-brandBlue font-bold block mt-0.5 truncate">• 27+ Yrs Leadership</span>
              </div>
            </motion.div>

            {/* Flanking Left Glassy Card 2 (Bottom Left): CBCT 3D Scans */}
            <motion.div
              initial={{ opacity: 0, x: -30, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className="hidden md:flex absolute left-4 lg:left-10 xl:left-14 bottom-6 lg:bottom-10 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_14px_30px_rgba(14,39,82,0.18)] rounded-2xl p-3 lg:p-3.5 items-center gap-3 max-w-[210px] lg:max-w-[235px] text-left transform-gpu rotate-1"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-brandSky text-white flex items-center justify-center shrink-0 shadow-xs">
                <Activity className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500 block truncate">Diagnostics</span>
                <span className="text-xs lg:text-sm font-headline font-extrabold text-slate-900 block leading-tight truncate">CBCT &amp; 3D Scans</span>
                <span className="text-[10px] text-brandSky font-bold block mt-0.5 truncate">• Sub-mm Precision</span>
              </div>
            </motion.div>

            {/* Flanking Right Glassy Card 1 (Top Right): 16+ Consultants */}
            <motion.div
              initial={{ opacity: 0, x: 30, y: -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className="hidden md:flex absolute right-2 lg:right-6 xl:right-8 top-6 lg:top-10 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_14px_30px_rgba(14,39,82,0.18)] rounded-2xl p-3 lg:p-3.5 items-center gap-3 max-w-[210px] lg:max-w-[235px] text-left transform-gpu rotate-2"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-brandBlue text-white flex items-center justify-center shrink-0 shadow-xs">
                <Users className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500 block truncate">Medical Board</span>
                <span className="text-xs lg:text-sm font-headline font-extrabold text-slate-900 block leading-tight truncate">16+ Consultants</span>
                <span className="text-[10px] text-brandBlue font-bold block mt-0.5 truncate">• Coordinated Care</span>
              </div>
            </motion.div>

            {/* Flanking Right Glassy Card 2 (Bottom Right): 4 Regional Centres */}
            <motion.div
              initial={{ opacity: 0, x: 30, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className="hidden md:flex absolute right-4 lg:right-10 xl:right-14 bottom-6 lg:bottom-10 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_14px_30px_rgba(14,39,82,0.18)] rounded-2xl p-3 lg:p-3.5 items-center gap-3 max-w-[210px] lg:max-w-[235px] text-left transform-gpu -rotate-1"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brandSky to-brandBlue text-white flex items-center justify-center shrink-0 shadow-xs">
                <Building2 className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500 block truncate">Regional Network</span>
                <span className="text-xs lg:text-sm font-headline font-extrabold text-slate-900 block leading-tight truncate">4 Hospital Centres</span>
                <span className="text-[10px] text-brandSky font-bold block mt-0.5 truncate">• Tamil Nadu &amp; Dubai</span>
              </div>
            </motion.div>

            {/* Central Arched Window Portal Frame (Bigger, Clean, Zero Pill Badge across all viewports) */}
            <div className="relative z-10 w-64 sm:w-76 md:w-84 lg:w-96 h-80 sm:h-92 md:h-[400px] lg:h-[430px] rounded-t-full bg-gradient-to-b from-white/30 via-white/20 to-white/10 backdrop-blur-md border border-white/50 shadow-2xl flex items-end justify-center overflow-visible">
              
              {/* Inner Radiant Halo Glow */}
              <div className="absolute top-6 md:top-8 w-52 md:w-64 h-52 md:h-64 bg-brandSky/40 rounded-full blur-3xl pointer-events-none" />

              {/* Top Rim Highlight */}
              <div className="absolute -top-1 inset-x-8 h-1 bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full" />

              {/* Big Central Doctor Cutout: Dr. A. Bladbin (Zero Name Pill) */}
              <motion.img
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                src="/images/doctors/dr-bladbin-portrait.webp"
                alt="Dr. A. Bladbin - Chairman & Senior Maxillofacial Surgeon"
                className="relative z-10 h-[310px] sm:h-[360px] md:h-[410px] lg:h-[440px] w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_45px_rgba(0,0,0,0.55)] -mb-1 transform-gpu hover:scale-[1.02] transition-transform duration-300"
                onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
              />

              {/* Mobile-only micro floating badges (< md screens) */}
              <div className="flex md:hidden absolute -left-3 top-8 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_12px_28px_rgba(14,39,82,0.18)] rounded-2xl p-2.5 items-center gap-2 max-w-[145px] text-left transform-gpu -rotate-3">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0 shadow-xs">
                  <HeartPulse className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-headline font-extrabold text-slate-900 block leading-tight truncate">15,000+</span>
                  <span className="text-[9px] text-brandBlue font-bold block leading-tight truncate">Surgeries Done</span>
                </div>
              </div>

              <div className="flex md:hidden absolute -right-3 bottom-6 z-20 bg-white/92 backdrop-blur-xl border border-white/80 shadow-[0_12px_28px_rgba(14,39,82,0.18)] rounded-2xl p-2.5 items-center gap-2 max-w-[145px] text-left transform-gpu rotate-3">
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

          {/* Mobile-only Horizontal Swipe Rail (< md screens) */}
          <div className="flex md:hidden w-full mt-4 mb-2 overflow-x-auto scrollbar-none pb-2 pt-1 px-1 touch-pan-x items-center gap-3 snap-x snap-mandatory">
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
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0">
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

        </div>
      </section>`;

content = content.slice(0, heroStartIdx) + newHeroSection.trim() + '\n\n      ' + content.slice(statsStartIdx);
fs.writeFileSync(file, content, 'utf8');
console.log('Unified hero banner written successfully to', file);
