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

const restoredHeroSection = `{/* ══════════════════════════════════════════════════════════════════
          1. UNIQUE ANIMATED HERO BANNER SECTION (Beloved First Desktop + Clean Mobile)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#2E68A8] via-[#5C94CE] to-[#C9E0F6] text-white pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-20 select-none">

        {/* Ambient atmospheric sunburst & soft clouds */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[850px] bg-white/20 rounded-full blur-[140px]" />
          <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] bg-brandSky/25 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -right-48 w-[500px] h-[500px] bg-brandBlue/30 rounded-full blur-[120px]" />
          <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-transparent" />
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            GIANT ARCHITECTURAL BACKDROP TYPOGRAPHY: "JERUSH SPECIALISTS"
            (Restored exactly as requested for Desktop & Tablet!)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="hidden sm:flex absolute top-20 sm:top-24 lg:top-28 inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-4">
          <span className="font-headline font-black text-6xl md:text-8xl lg:text-[120px] xl:text-[150px] uppercase tracking-tight text-white/80 leading-none drop-shadow-sm whitespace-nowrap text-center">
            JERUSH SPECIALISTS
          </span>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            DESKTOP & TABLET VIEW (md+ screens: Original Beloved Composition)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="hidden md:flex flex-col items-center text-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Central Specialist Stage: Arched Frosted Portal + Senior Doctor Team Depth */}
          <div className="relative mt-2 sm:mt-6 mb-4 w-full flex justify-center items-end">

            {/* Background Medical Specialists (Subtle Team Depth) */}
            <div className="flex items-end justify-center absolute inset-x-0 bottom-0 pointer-events-none z-0">
              {/* Left Specialist Silhouette (Dr. Binila Bladbin) */}
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 0.85, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative -mr-16 lg:-mr-24 mb-2 lg:mb-4 scale-90 lg:scale-95 origin-bottom"
              >
                <img
                  src="/images/doctors/dr-binila-portrait.webp"
                  alt="Dr. C. Binila Bladbin"
                  className="h-64 sm:h-72 lg:h-80 w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.35)] filter brightness-95"
                  onError={(e) => { e.target.src = '/images/doctors/binila1.webp'; }}
                />
              </motion.div>

              {/* Right Specialist Silhouette (Dr. Sherine Ponraj) */}
              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 0.85, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative -ml-16 lg:-ml-24 mb-2 lg:mb-4 scale-90 lg:scale-95 origin-bottom"
              >
                <img
                  src="/images/doctors/dr-sherine-ponraj-prosthodontist.webp"
                  alt="Dr. Sherine Ponraj"
                  className="h-64 sm:h-72 lg:h-80 w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.35)] filter brightness-95"
                  onError={(e) => { e.target.src = '/images/doctors/sherine-ponraj-prosthodontist.webp'; }}
                />
              </motion.div>
            </div>

            {/* Central Arched Window Portal Frame (Clean, Zero Pill on chest) */}
            <div className="relative z-10 w-72 sm:w-80 md:w-96 h-84 sm:h-92 md:h-96 rounded-t-full bg-white/20 backdrop-blur-md border border-white/50 shadow-[0_25px_60px_rgba(14,39,82,0.25)] flex items-end justify-center overflow-visible">
              
              {/* Inner Radiant Halo Glow */}
              <div className="absolute top-8 w-56 h-56 bg-brandSky/35 rounded-full blur-2xl pointer-events-none" />

              {/* Top Arched Highlight Rim */}
              <div className="absolute -top-1 inset-x-8 h-1 bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full" />

              {/* Primary Central Doctor Cutout: Dr. A. Bladbin (Prominent & Clean) */}
              <motion.img
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                src="/images/doctors/dr-bladbin-portrait.webp"
                alt="Dr. A. Bladbin - Chairman & Senior Maxillofacial Surgeon"
                className="relative z-10 h-[380px] sm:h-[400px] md:h-[430px] w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] -mb-1 transform-gpu hover:scale-[1.02] transition-transform duration-300"
                onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
              />
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              ANIMATED FLOATING GLASSY CARDS FAN-OUT / ARC (The Beloved 5 Cards)
              ══════════════════════════════════════════════════════════════════ */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.12,
                  delayChildren: 0.25
                }
              }
            }}
            className="w-full relative z-20 mt-4 sm:mt-6 mb-8 max-w-6xl mx-auto"
          >
            <div className="grid grid-cols-5 gap-3 lg:gap-4 items-center">
              {FLOATING_GLASS_CARDS.map((card) => {
                const IconComponent = card.icon;
                return (
                  <motion.div
                    key={card.id}
                    variants={{
                      hidden: { opacity: 0, y: 50, scale: 0.85, rotateX: 15 },
                      show: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        rotateX: 0,
                        transition: {
                          duration: 0.65,
                          ease: [0.16, 1, 0.3, 1]
                        }
                      }
                    }}
                    whileHover={{ y: -10, scale: 1.04, zIndex: 40 }}
                    className={\`bg-white/85 backdrop-blur-xl border border-white/80 shadow-[0_16px_36px_rgba(14,39,82,0.14)] rounded-2xl p-3.5 lg:p-4 text-left transition-all duration-300 transform-gpu cursor-pointer group \${card.tilt}\`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500">
                        {card.category}
                      </span>
                      <div className={\`w-7 h-7 rounded-xl bg-gradient-to-br \${card.accent} text-white flex items-center justify-center shadow-xs\`}>
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <h4 className="font-headline font-bold text-xs lg:text-[13px] text-slate-900 group-hover:text-brandBlue transition-colors leading-snug line-clamp-2">
                      {card.title}
                    </h4>

                    <p className="text-[11px] text-slate-600 font-medium mt-1 truncate">
                      {card.metric}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-100/80 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="text-[10px] font-bold text-brandBlue tracking-tight truncate">
                        {card.badge}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Desktop Headline & Buttons (Positioned below the cards, exactly as originally designed) */}
          <div className="max-w-3xl mx-auto space-y-4">
            <h1
              style={{ lineHeight: 1.4 }}
              className="text-3xl sm:text-4xl md:text-5xl font-headline font-black text-white leading-[1.4] tracking-tight drop-shadow-sm"
            >
              South India's Foremost{' '}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-100 bg-clip-text text-transparent">
                Multi-Specialty Medical Board
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-100 font-normal leading-relaxed max-w-2xl mx-auto">
              Find top specialists, book consultations, and experience world-class clinical care across our 4 regional hospital centres in Tamil Nadu &amp; Dubai.
            </p>

            <div className="pt-2 flex items-center justify-center gap-3.5">
              <button
                onClick={() => handleBookClick(null)}
                className="py-3.5 px-8 rounded-full bg-gradient-to-r from-brandBlue via-[#1860a4] to-brandSky hover:from-brandSky hover:to-brandBlue text-white font-headline font-bold text-sm shadow-xl shadow-brandBlue/30 hover:shadow-brandSky/40 hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Specialist Consultation</span>
              </button>

              <button
                onClick={scrollToDirectory}
                className="py-3.5 px-7 rounded-full bg-white/35 backdrop-blur-md hover:bg-white/50 text-slate-900 border border-white/70 font-headline font-bold text-sm shadow-sm hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Explore Doctors Directory</span>
                <ChevronDown className="w-4 h-4 text-brandBlue" />
              </button>
            </div>
          </div>

        </div>

        {/* ══════════════════════════════════════════════════════════════════
            MOBILE VIEW (< md screens: Clean, compact, natural button widths)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="flex md:hidden flex-col items-center text-center px-4 relative z-10 max-w-lg mx-auto">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold font-headline mb-3 border border-white/30 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            <span>SOUTH INDIA'S PREMIER MEDICAL BOARD</span>
          </div>

          <h1
            style={{ lineHeight: 1.35 }}
            className="text-2xl sm:text-3xl font-headline font-black text-white leading-[1.35] tracking-tight mb-2.5 px-1"
          >
            South India's Foremost{' '}
            <span className="text-sky-200 underline decoration-sky-300 decoration-2 underline-offset-4">
              Multi-Specialty Board
            </span>
          </h1>

          <p className="text-xs text-sky-100 font-normal leading-relaxed max-w-sm mx-auto mb-4 px-2">
            Consult senior surgical directors &amp; 16+ certified specialists across 4 regional hospital centres in Tamil Nadu &amp; Dubai.
          </p>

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

          {/* Clean Doctor Center Stage on Mobile */}
          <div className="relative mt-1 mb-4 w-full flex justify-center">
            <div className="relative w-60 h-76 rounded-t-[100px] bg-gradient-to-b from-white/30 via-white/20 to-white/10 backdrop-blur-md border border-white/40 shadow-xl flex items-end justify-center overflow-hidden">
              <div className="absolute top-4 w-44 h-44 bg-brandSky/40 rounded-full blur-2xl pointer-events-none" />
              <img
                src="/images/doctors/dr-bladbin-portrait.webp"
                alt="Dr. A. Bladbin - Chairman & Senior Maxillofacial Surgeon"
                className="relative z-10 h-[290px] w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
                onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
              />
            </div>
          </div>

          {/* Clean Horizontal Glassy Cards Rail on Mobile */}
          <div className="w-full mt-2 mb-2 overflow-x-auto scrollbar-none pb-2 pt-1 px-1 touch-pan-x flex items-center gap-3 snap-x snap-mandatory">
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

        </div>

      </section>`;

content = content.slice(0, heroStartIdx) + restoredHeroSection.trim() + '\n\n      ' + content.slice(statsStartIdx);
fs.writeFileSync(file, content, 'utf8');
console.log('Restored beloved first desktop view with JERUSH SPECIALISTS watermark successfully!');
