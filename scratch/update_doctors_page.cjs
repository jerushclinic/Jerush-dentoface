const fs = require('fs');

const file = 'src/pages/DoctorsPage.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Replace the root div to include overflow-x-hidden
content = content.replace(
  '<div className="w-full bg-slate-50 font-body text-left relative pt-0 pb-20 min-h-screen">',
  '<div className="w-full bg-slate-50 font-body text-left relative pt-0 pb-20 min-h-screen overflow-x-hidden">'
);

// 2. Define the new Hero Section
const newHero = `      {/* ══════════════════════════════════════════════════════════════════
          1. UNIQUE ANIMATED HERO BANNER SECTION (Mobile-First + Desktop Arc)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#1B4B82] via-[#2A65A3] to-[#6FA3D8] text-white pt-24 sm:pt-36 lg:pt-40 pb-12 sm:pb-20 select-none">

        {/* Ambient atmospheric sunburst & soft clouds */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[850px] bg-white/20 rounded-full blur-[140px]" />
          <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] bg-brandSky/25 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -right-48 w-[500px] h-[500px] bg-brandBlue/30 rounded-full blur-[120px]" />
          
          {/* Subtle horizontal cloud texture */}
          <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-transparent" />
        </div>

        {/* Giant Architectural Backdrop Typography (Desktop Only: lg+) */}
        <div className="hidden lg:flex absolute top-28 lg:top-32 inset-x-0 justify-center pointer-events-none select-none z-0 overflow-hidden px-4">
          <span className="font-headline font-black text-7xl md:text-9xl lg:text-[135px] xl:text-[160px] uppercase tracking-tight text-white/80 leading-none drop-shadow-sm whitespace-nowrap text-center">
            JERUSH SPECIALISTS
          </span>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            MOBILE HERO VIEW (< lg screens: Clean, compact, ultra-legible)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="flex lg:hidden flex-col items-center text-center px-4 relative z-10 max-w-lg mx-auto">
          
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold font-headline mb-3 border border-white/30 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            <span>SOUTH INDIA'S PREMIER MEDICAL BOARD</span>
          </div>

          {/* Headline: High contrast, crisp white & sky accent */}
          <h1
            style={{ lineHeight: 1.35 }}
            className="text-2xl sm:text-3xl font-headline font-black text-white leading-[1.35] tracking-tight mb-2.5 px-1"
          >
            South India's Foremost{' '}
            <span className="text-sky-200 underline decoration-sky-300 decoration-2 underline-offset-4">
              Multi-Specialty Board
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-sky-100 font-normal leading-relaxed max-w-sm mx-auto mb-4 px-2">
            Consult senior surgical directors &amp; 16+ certified specialists across 4 regional hospital centres in Tamil Nadu &amp; Dubai.
          </p>

          {/* CTAs on Mobile */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full max-w-xs mx-auto mb-5 px-1">
            <button
              onClick={() => handleBookClick(null)}
              className="w-full py-3 px-6 rounded-full bg-gradient-to-r from-brandBlue via-[#1860a4] to-brandSky text-white font-headline font-bold text-xs shadow-lg shadow-brandBlue/30 hover:scale-102 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Book Specialist Consultation</span>
            </button>

            <button
              onClick={scrollToDirectory}
              className="w-full py-2.5 px-6 rounded-full bg-white/25 backdrop-blur-md hover:bg-white/35 text-white border border-white/40 font-headline font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Explore 16+ Doctors ↓</span>
            </button>
          </div>

          {/* Compact Framed Doctor Cutout on Mobile */}
          <div className="relative mt-1 mb-4 w-full flex justify-center">
            <div className="relative w-52 h-64 rounded-t-[100px] bg-gradient-to-b from-white/30 via-white/20 to-white/10 backdrop-blur-md border border-white/40 shadow-xl flex items-end justify-center overflow-hidden">
              <div className="absolute top-4 w-40 h-40 bg-brandSky/40 rounded-full blur-2xl pointer-events-none" />
              <img
                src="/images/doctors/dr-bladbin-portrait.webp"
                alt="Dr. A. Bladbin - Chairman & Senior Maxillofacial Surgeon"
                className="relative z-10 h-[255px] w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
                onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
              />
              <div className="absolute bottom-2.5 z-20 bg-slate-900/90 backdrop-blur-md text-white px-3 py-1 rounded-full border border-white/20 shadow-md flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brandSky animate-pulse" />
                <span className="text-[11px] font-headline font-bold">Dr. A. Bladbin</span>
                <span className="text-[9px] text-slate-300 font-medium">• Chairman &amp; OMFS</span>
              </div>
            </div>
          </div>

          {/* Sleek 2x2 Trust Metrics Grid on Mobile */}
          <div className="grid grid-cols-2 gap-2 w-full max-w-sm mx-auto text-left">
            {FLOATING_GLASS_CARDS.slice(0, 4).map((card) => {
              const IconComponent = card.icon;
              return (
                <div key={card.id} className="bg-white/92 backdrop-blur-md rounded-xl p-2.5 border border-white/80 shadow-xs flex items-center gap-2">
                  <div className={\`w-7 h-7 rounded-lg bg-gradient-to-br \${card.accent} text-white flex items-center justify-center shrink-0\`}>
                    <IconComponent className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block truncate">{card.category}</span>
                    <span className="text-xs font-bold font-headline text-slate-900 block truncate">{card.title}</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* ══════════════════════════════════════════════════════════════════
            DESKTOP HERO VIEW (lg+ screens: Grand Animated Fan-Out Arc)
            ══════════════════════════════════════════════════════════════════ */}
        <div className="hidden lg:flex flex-col items-center text-center max-w-7xl mx-auto px-6 lg:px-8 relative z-10">

          {/* Central Specialist Stage */}
          <div className="relative mt-8 mb-4 w-full flex justify-center items-end">

            {/* Background Medical Specialists (Subtle Team Depth) */}
            <div className="flex items-end justify-center absolute inset-x-0 bottom-0 pointer-events-none z-0">
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 0.85, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative -mr-24 mb-4 scale-95 origin-bottom"
              >
                <img
                  src="/images/doctors/dr-binila-portrait.webp"
                  alt="Dr. C. Binila Bladbin"
                  className="h-80 w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.35)] filter brightness-95"
                  onError={(e) => { e.target.src = '/images/doctors/binila1.webp'; }}
                />
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 0.85, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative -ml-24 mb-4 scale-95 origin-bottom"
              >
                <img
                  src="/images/doctors/dr-sherine-ponraj-prosthodontist.webp"
                  alt="Dr. Sherine Ponraj"
                  className="h-80 w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.35)] filter brightness-95"
                  onError={(e) => { e.target.src = '/images/doctors/sherine-ponraj-prosthodontist.webp'; }}
                />
              </motion.div>
            </div>

            {/* Central Arched Window Portal Frame */}
            <div className="relative z-10 w-80 md:w-96 h-88 sm:h-96 rounded-t-full bg-white/20 backdrop-blur-md border border-white/50 shadow-[0_25px_60px_rgba(14,39,82,0.25)] flex items-end justify-center overflow-visible">
              <div className="absolute top-8 w-56 h-56 bg-brandSky/35 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -top-1 inset-x-8 h-1 bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full" />

              <motion.img
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                src="/images/doctors/dr-bladbin-portrait.webp"
                alt="Dr. A. Bladbin - Chairman & Senior Maxillofacial Surgeon"
                className="relative z-10 h-[400px] md:h-[430px] w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] -mb-1 transform-gpu hover:scale-[1.02] transition-transform duration-300"
                onError={(e) => { e.target.src = '/images/doctors/bladbin1.webp'; }}
              />

              <div className="absolute bottom-4 z-20 bg-slate-900/85 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full border border-white/20 shadow-lg flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brandSky animate-pulse" />
                <span className="text-xs font-headline font-bold">Dr. A. Bladbin</span>
                <span className="text-[10px] text-slate-300 font-medium hidden sm:inline">• Chairman &amp; OMFS</span>
              </div>
            </div>
          </div>

          {/* Desktop Animated Fan-Out Arc (5 Cards) */}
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
            className="w-full relative z-20 mt-6 mb-10 max-w-6xl mx-auto grid grid-cols-5 gap-4 items-center"
          >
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
                  className={\`bg-white/85 backdrop-blur-xl border border-white/80 shadow-[0_16px_36px_rgba(14,39,82,0.14)] rounded-2xl p-4 text-left transition-all duration-300 transform-gpu cursor-pointer group \${card.tilt}\`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-500">
                      {card.category}
                    </span>
                    <div className={\`w-7 h-7 rounded-xl bg-gradient-to-br \${card.accent} text-white flex items-center justify-center shadow-xs\`}>
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <h4 className="font-headline font-bold text-[13px] text-slate-900 group-hover:text-brandBlue transition-colors leading-snug line-clamp-2">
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
          </motion.div>

          {/* Desktop Headline & Buttons */}
          <div className="max-w-3xl mx-auto space-y-4">
            <h1
              style={{ lineHeight: 1.4 }}
              className="text-4xl md:text-5xl font-headline font-black text-white leading-[1.4] tracking-tight drop-shadow-sm"
            >
              South India's Foremost{' '}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-100 bg-clip-text text-transparent">
                Multi-Specialty Medical Board
              </span>
            </h1>

            <p className="text-base text-slate-100 font-normal leading-relaxed max-w-2xl mx-auto">
              Find top specialists, book consultations, and experience world-class clinical care across our 4 regional hospital centres in Tamil Nadu &amp; Dubai.
            </p>

            <div className="pt-3 flex items-center justify-center gap-3.5">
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
      </section>`;

// Replace from section 1 start to section 2 start
const heroStartIdx = content.indexOf('{/* ══════════════════════════════════════════════════════════════════\n          1. UNIQUE ANIMATED HERO BANNER SECTION');
const statsStartIdx = content.indexOf('{/* ══════════════════════════════════════════════════════════════════\n          2. COUNTER & KEY STATS BAR');

if (heroStartIdx !== -1 && statsStartIdx !== -1) {
  content = content.slice(0, heroStartIdx) + newHero.trim() + '\n\n      ' + content.slice(statsStartIdx);
  console.log('Successfully replaced Hero Section');
} else {
  console.error('Could not find Hero Section indices:', heroStartIdx, statsStartIdx);
}

// 3. Define the new Doctors Directory & Cards Grid Section
const newDoctorsSection = `{/* ══════════════════════════════════════════════════════════════════
          3. DOCTORS DIRECTORY & SEARCH BAR (Matching 2-doctors-section.png)
          ══════════════════════════════════════════════════════════════════ */}
      <section id="specialists-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20">

        {/* Section Header: Two-Color Convention & 1.40 Line-Height */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 px-2">
          <h2
            style={{ lineHeight: 1.4 }}
            className="text-2xl sm:text-4xl font-headline font-black text-slate-900 leading-[1.4] tracking-tight"
          >
            Your Trusted{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Medical Specialists
            </span>
          </h2>
          <p className="text-slate-600 text-xs sm:text-base font-normal mt-2">
            Dedicated specialists delivering personalised, advanced healthcare for every patient across Tamil Nadu &amp; Dubai.
          </p>
        </div>

        {/* Filter & Search Bar Container (Clean, no negative margins, no viewport clipping) */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs mb-8 sm:mb-10 space-y-3 sm:space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">

            {/* Left: Category Badges */}
            <div className="flex flex-col gap-2 w-full lg:w-auto overflow-hidden">
              <span className="text-xs font-headline font-bold text-slate-700 whitespace-nowrap">
                Doctors Category:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap scrollbar-none pb-1 touch-pan-x w-full">
                {SPECIALTY_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={\`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-all cursor-pointer \${
                        isActive
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-xs shadow-brandBlue/30 scale-102'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/60'
                      }\`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Search Box */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search doctors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-full text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-brandSky text-xs transition-colors shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

          </div>

          {/* Active Filter Tags Status */}
          {(activeCategory !== 'all' || searchQuery) && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>
                Showing <strong>{filteredDoctors.length}</strong> matching specialists
              </span>
              <button
                onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                className="text-brandBlue hover:text-brandSky font-bold text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            DOCTOR CARDS GRID (Clean, balanced framing like 2-doctors-section.png)
            ══════════════════════════════════════════════════════════════════ */}
        {loading ? (
          <div className="py-24 flex justify-center items-center">
            <div className="w-10 h-10 border-4 border-brandBlue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {filteredDoctors.map((doc, idx) => {
              return (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: (idx % 3) * 0.08 }}
                  className="bg-white rounded-[24px] sm:rounded-[28px] p-4.5 sm:p-5 border border-slate-200/90 hover:border-brandSky/60 shadow-[0_4px_20px_rgba(26,75,140,0.06)] hover:shadow-[0_16px_36px_rgba(26,75,140,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Top Header: Doctor Name & Specialty */}
                    <div className="mb-2.5">
                      <h3 
                        onClick={() => setSelectedDoctor(doc)}
                        className="font-headline font-extrabold text-[18px] sm:text-[19px] text-slate-900 group-hover:text-brandBlue transition-colors tracking-tight line-clamp-1 cursor-pointer"
                      >
                        {doc.name}
                      </h3>
                      <p className="text-xs sm:text-[13px] font-semibold text-brandBlue tracking-wide line-clamp-1 mt-0.5">
                        {doc.role}
                      </p>
                    </div>

                    {/* Photo Container: Soft pale sky gradient frame with transparent cutout image */}
                    <div 
                      onClick={() => setSelectedDoctor(doc)}
                      className="bg-gradient-to-b from-[#E8F3FC] via-[#F2F7FD] to-[#FFFFFF] rounded-2xl overflow-hidden h-64 sm:h-72 flex items-end justify-center relative mt-2 mb-3.5 border border-[#D5E7F5] cursor-pointer group-hover:border-brandSky/50 transition-colors shadow-inner"
                    >
                      {/* Ambient background glow */}
                      <div className="absolute inset-0 bg-gradient-to-t from-brandBlue/10 to-transparent pointer-events-none" />

                      {/* Transparent Doctor Cutout Image (Framed properly: 94% height) */}
                      <img
                        src={getDoctorCutout(doc)}
                        alt={doc.name}
                        className="h-[94%] w-auto max-w-full object-contain object-bottom group-hover:scale-105 transition-transform duration-500 ease-out filter drop-shadow-[0_10px_20px_rgba(14,39,82,0.14)]"
                        loading="lazy"
                        onError={(e) => {
                          if (doc.image && e.target.src !== doc.image) {
                            e.target.src = doc.image;
                          }
                        }}
                      />

                      {/* Experience Pill on bottom left */}
                      <div className="absolute bottom-2.5 left-2.5 z-10 bg-white/95 backdrop-blur-md text-slate-700 font-headline font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-xs">
                        {doc.experience || '20+ Yrs Exp'}
                      </div>

                      {/* Regional Centre Tag on bottom right */}
                      <div className="absolute bottom-2.5 right-2.5 z-10 bg-slate-900/80 backdrop-blur-md text-white font-semibold text-[10px] px-2 py-0.5 rounded-full shadow-xs">
                        {doc.id === 17 ? 'Dubai Centre' : 'Thuckalay Centre'}
                      </div>
                    </div>

                    {/* Bio / Clinical Expertise summary */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                      <strong className="text-slate-800 font-bold">Bio: </strong>
                      {doc.bio || \`\${doc.name} is an experienced medical specialist dedicated to providing advanced clinical care and personalised treatments with precision.\`}
                    </p>
                  </div>

                  {/* Card Action Buttons: Two Rounded Pills Side by Side */}
                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                    {/* View Details Pill Button */}
                    <button
                      onClick={() => setSelectedDoctor(doc)}
                      className="w-full py-2.5 px-3 rounded-full border border-brandBlue text-brandBlue hover:bg-brandBlue/5 font-headline font-bold text-xs flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View Details</span>
                    </button>

                    {/* Book Appointment Pill Button */}
                    <button
                      onClick={() => handleBookClick(doc)}
                      className="w-full py-2.5 px-3 rounded-full bg-gradient-to-r from-brandBlue to-brandSky hover:from-brandSky hover:to-brandBlue text-white font-headline font-bold text-xs shadow-sm shadow-brandBlue/20 hover:shadow-md hover:scale-[1.02] flex items-center justify-center transition-all cursor-pointer gap-1 whitespace-nowrap"
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Book Appt</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Empty Search Result */}
        {filteredDoctors.length === 0 && !loading && (
          <div className="text-center py-16 sm:py-20 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 max-w-lg mx-auto">
            <Stethoscope className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-slate-800 font-headline font-bold text-base sm:text-lg">No specialists found</h3>
            <p className="text-slate-500 text-xs mt-1 mb-4">
              We couldn't find any doctors matching your search query "\${searchQuery}".
            </p>
            <button
              onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
              className="py-2 px-5 rounded-full bg-brandBlue text-white text-xs font-headline font-bold"
            >
              Show All Specialists
            </button>
          </div>
        )}

      </section>`;

// Replace from section 3 start to section 4 start
const section3StartIdx = content.indexOf('{/* ══════════════════════════════════════════════════════════════════\n          3. DOCTORS DIRECTORY & SEARCH BAR');
const section4StartIdx = content.indexOf('{/* ══════════════════════════════════════════════════════════════════\n          4. 4 REGIONAL CENTRES');

if (section3StartIdx !== -1 && section4StartIdx !== -1) {
  content = content.slice(0, section3StartIdx) + newDoctorsSection.trim() + '\n\n      ' + content.slice(section4StartIdx);
  console.log('Successfully replaced Doctors Directory Section');
} else {
  console.error('Could not find Section 3/4 indices:', section3StartIdx, section4StartIdx);
}

fs.writeFileSync(file, content, 'utf8');
console.log('Updated', file, 'successfully!');
