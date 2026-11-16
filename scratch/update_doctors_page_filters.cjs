const fs = require('fs');

const file = 'src/pages/DoctorsPage.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Update FLOATING_GLASS_CARDS (Remove 16+ doctor count, replace Multi-Specialty with Dental, Hair & Skin)
const oldCard2 = `  {
    id: 'specialists',
    category: 'Multi-Specialty Board',
    title: '16+ Certified Consultants',
    metric: 'Coordinated Care',
    badge: 'Personalised Plans',
    icon: Users,
    accent: 'from-blue-500 to-brandBlue',
    tilt: 'rotate-[-2deg] lg:translate-y-2'
  },`;

const newCard2 = `  {
    id: 'specialists',
    category: 'Specialist Faculty',
    title: 'Dental, Hair & Skin Board',
    metric: 'Coordinated Clinical Care',
    badge: 'Personalised Plans',
    icon: Users,
    accent: 'from-blue-500 to-brandBlue',
    tilt: 'rotate-[-2deg] lg:translate-y-2'
  },`;

content = content.replace(oldCard2, newCard2);

// 2. Add Regional Centres data, Doctor-to-Centres mapping, and update SPECIALTY_CATEGORIES
const oldCategories = `// Specialty Categories for Filtering
const SPECIALTY_CATEGORIES = [
  { id: 'all', label: 'All Specialists' },
  { id: 'omfs', label: 'Oral & Maxillofacial' },
  { id: 'prostho', label: 'Prosthodontics & Implants' },
  { id: 'ortho', label: 'Orthodontics (Braces & Aligners)' },
  { id: 'endo', label: 'Endodontics (Root Canal)' },
  { id: 'cosmetic', label: 'Cosmetic Laser & Cosmetology' },
  { id: 'pediatric', label: 'Pediatric Dentistry' },
  { id: 'perio', label: 'Periodontics & Gum Care' }
];`;

const newCentresAndCategories = `// 4 Regional Hospital Centres for Location Filtering
const REGIONAL_CENTRES = [
  { id: 'all', label: 'All Centres', shortLabel: 'All Centres' },
  { id: 'thuckalay', label: 'Thuckalay - Kanyakumari (HQ)', shortLabel: 'Thuckalay (HQ)', city: 'Thuckalay' },
  { id: 'trichy', label: 'Trichy Centre', shortLabel: 'Trichy', city: 'Trichy' },
  { id: 'chennai', label: 'Chennai Centre', shortLabel: 'Chennai', city: 'Chennai' },
  { id: 'dubai', label: 'Dubai (UAE)', shortLabel: 'Dubai', city: 'Dubai' }
];

// Doctor to Regional Hospital Centres Mapping
const DOCTOR_CENTRES = {
  // Dr. A. Bladbin (Chairman & Chief Maxillofacial Surgeon - All Centres, HQ Thuckalay)
  1: ['thuckalay', 'trichy', 'chennai', 'dubai'],
  // Dr. C. Binila Bladbin (Director & Oral Surgeon - Thuckalay HQ, Chennai, Dubai)
  2: ['thuckalay', 'chennai', 'dubai'],
  // Dr. Sherine Ponraj (Prosthodontist - Thuckalay & Trichy)
  3: ['thuckalay', 'trichy'],
  // Dr. S. Brindha (Prosthodontist & Implantologist - Thuckalay & Trichy)
  4: ['thuckalay', 'trichy'],
  // Dr. U. Nivedan (Dental Surgeon & Cosmetologist - Thuckalay & Chennai)
  5: ['thuckalay', 'chennai'],
  // Dr. V. Jasmin Shamili (Endodontist - Thuckalay & Chennai)
  6: ['thuckalay', 'chennai'],
  // Dr. C. J. Aishwarya (Dental Surgeon - Thuckalay HQ)
  7: ['thuckalay'],
  // Dr. L. V. Saru Padma (Aesthetic Medicine Specialist - Chennai & Thuckalay)
  8: ['thuckalay', 'chennai'],
  // Dr. S. Geetha Priya (Dental Surgeon & Regenerative Cosmetologist - Thuckalay & Trichy)
  9: ['thuckalay', 'trichy'],
  // Dr. T. Ameega Jolly (Cosmetologist - Thuckalay HQ)
  10: ['thuckalay'],
  // Dr. S. Abiram Prasaanth (Dental Surgeon & Implantologist - Thuckalay & Trichy)
  11: ['thuckalay', 'trichy'],
  // Dr. A. Vijayalakshmi (Cosmetologist - Thuckalay HQ)
  12: ['thuckalay'],
  // Dr. R. Ranisha (Cosmetologist - Thuckalay HQ)
  13: ['thuckalay'],
  // Dr. Priyadharshini (Dental Surgeon - Thuckalay HQ)
  14: ['thuckalay'],
  // Dr. P. G. Suryambika (Dental Surgeon - Thuckalay HQ)
  15: ['thuckalay'],
  // Dr. C. Monicka (Radiologist & Implantologist - Chennai Clinic Lead)
  16: ['chennai'],
  // Dr. E. S. Jincy (Resident Dental Surgeon - Jerush Dubai)
  17: ['dubai']
};

const getDoctorCentreBadge = (doc, currentActiveCentre) => {
  if (currentActiveCentre === 'trichy') return 'Trichy Centre';
  if (currentActiveCentre === 'chennai') return 'Chennai Centre';
  if (currentActiveCentre === 'dubai') return 'Dubai Centre';
  if (currentActiveCentre === 'thuckalay') return 'Thuckalay - Kanyakumari (HQ)';
  
  if (doc.id === 1) return 'All Centres (HQ Thuckalay)';
  if (doc.id === 2) return 'HQ Thuckalay & Chennai';
  if (doc.id === 17) return 'Dubai Centre';
  if (doc.id === 16) return 'Chennai Centre';
  if (doc.id === 8 || doc.id === 5) return 'Chennai & Thuckalay';
  if (doc.id === 3 || doc.id === 4 || doc.id === 9 || doc.id === 11) return 'Thuckalay & Trichy';
  return 'Thuckalay - Kanyakumari';
};

// Specialty Categories for Filtering (Dental / Hair / Skin / Body focus)
const SPECIALTY_CATEGORIES = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'dental', label: 'Dental Care & Surgery' },
  { id: 'hair', label: 'Hair Restoration & Trichology' },
  { id: 'skin', label: 'Skin Aesthetics & Laser' },
  { id: 'body', label: 'Body Contouring & Cosmetology' },
  { id: 'omfs', label: 'Oral & Maxillofacial' },
  { id: 'prostho', label: 'Implants & Prosthodontics' },
  { id: 'endo', label: 'Endodontics (Root Canal)' }
];`;

content = content.replace(oldCategories, newCentresAndCategories);

// 3. Add activeCentre state to DoctorsPage component
content = content.replace(
  "  const [activeCategory, setActiveCategory] = useState('all');",
  "  const [activeCategory, setActiveCategory] = useState('all');\n  const [activeCentre, setActiveCentre] = useState('all');"
);

// 4. Update filteredDoctors useMemo to include centre filter and new categories
const oldUseMemo = `  // Filter doctors based on category and search query
  const filteredDoctors = useMemo(() => {
    return doctorsList.filter((doc) => {
      // Category match
      let matchesCategory = true;
      if (activeCategory !== 'all') {
        const role = (doc.role || '').toLowerCase();
        const specialties = (doc.specialties || []).map(s => s.toLowerCase()).join(' ');
        const bio = (doc.bio || '').toLowerCase();
        const combined = \`\${role} \${specialties} \${bio}\`;

        if (activeCategory === 'omfs') {
          matchesCategory = combined.includes('maxillofacial') || combined.includes('oral surgeon') || combined.includes('omfs');
        } else if (activeCategory === 'prostho') {
          matchesCategory = combined.includes('prostho') || combined.includes('implant') || combined.includes('crown') || combined.includes('bridge') || combined.includes('denture');
        } else if (activeCategory === 'ortho') {
          matchesCategory = combined.includes('ortho') || combined.includes('braces') || combined.includes('aligner');
        } else if (activeCategory === 'endo') {
          matchesCategory = combined.includes('endo') || combined.includes('root canal') || combined.includes('operative');
        } else if (activeCategory === 'cosmetic') {
          matchesCategory = combined.includes('cosmeto') || combined.includes('aesthetic') || combined.includes('laser') || combined.includes('trichology') || combined.includes('skin');
        } else if (activeCategory === 'pediatric') {
          matchesCategory = combined.includes('pediatric') || combined.includes('pedo') || combined.includes('kids') || combined.includes('children');
        } else if (activeCategory === 'perio') {
          matchesCategory = combined.includes('perio') || combined.includes('gum');
        }
      }

      // Search match
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query ||
        (doc.name || '').toLowerCase().includes(query) ||
        (doc.role || '').toLowerCase().includes(query) ||
        (doc.qualification || '').toLowerCase().includes(query) ||
        (Array.isArray(doc.specialties) && doc.specialties.some(spec => spec.toLowerCase().includes(query))) ||
        (doc.bio || '').toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [doctorsList, activeCategory, searchQuery]);`;

const newUseMemo = `  // Filter doctors based on regional centre, category, and search query
  const filteredDoctors = useMemo(() => {
    return doctorsList.filter((doc) => {
      // 1. Regional Hospital Centre match
      let matchesCentre = true;
      if (activeCentre !== 'all') {
        const docCentres = DOCTOR_CENTRES[doc.id] || ['thuckalay'];
        matchesCentre = docCentres.includes(activeCentre);
      }

      // 2. Discipline / Category match
      let matchesCategory = true;
      if (activeCategory !== 'all') {
        const role = (doc.role || '').toLowerCase();
        const specialties = (doc.specialties || []).map(s => s.toLowerCase()).join(' ');
        const bio = (doc.bio || '').toLowerCase();
        const combined = \`\${role} \${specialties} \${bio}\`;

        if (activeCategory === 'dental') {
          matchesCategory = combined.includes('dent') || combined.includes('oral') || combined.includes('implant') || combined.includes('endo') || combined.includes('prostho') || combined.includes('maxillofacial');
        } else if (activeCategory === 'hair') {
          matchesCategory = combined.includes('hair') || combined.includes('trichology') || combined.includes('transplant');
        } else if (activeCategory === 'skin') {
          matchesCategory = combined.includes('skin') || combined.includes('laser') || combined.includes('aesthetic') || combined.includes('cosmeto') || combined.includes('dermat');
        } else if (activeCategory === 'body') {
          matchesCategory = combined.includes('body') || combined.includes('slimming') || combined.includes('cosmeto') || combined.includes('aesthetic') || combined.includes('dimple');
        } else if (activeCategory === 'omfs') {
          matchesCategory = combined.includes('maxillofacial') || combined.includes('oral surgeon') || combined.includes('omfs');
        } else if (activeCategory === 'prostho') {
          matchesCategory = combined.includes('prostho') || combined.includes('implant') || combined.includes('crown') || combined.includes('bridge') || combined.includes('denture');
        } else if (activeCategory === 'endo') {
          matchesCategory = combined.includes('endo') || combined.includes('root canal') || combined.includes('operative');
        }
      }

      // 3. Search text match
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query ||
        (doc.name || '').toLowerCase().includes(query) ||
        (doc.role || '').toLowerCase().includes(query) ||
        (doc.qualification || '').toLowerCase().includes(query) ||
        (Array.isArray(doc.specialties) && doc.specialties.some(spec => spec.toLowerCase().includes(query))) ||
        (doc.bio || '').toLowerCase().includes(query);

      return matchesCentre && matchesCategory && matchesSearch;
    });
  }, [doctorsList, activeCentre, activeCategory, searchQuery]);`;

content = content.replace(oldUseMemo, newUseMemo);

// 5. Update Desktop Hero Headline & Subtitle
const oldDesktopHeadline = `            <h1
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
            </p>`;

const newDesktopHeadline = `            <h1
              style={{ lineHeight: 1.4 }}
              className="text-3xl sm:text-4xl md:text-5xl font-headline font-black text-white leading-[1.4] tracking-tight drop-shadow-sm"
            >
              South India's Foremost{' '}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-100 bg-clip-text text-transparent">
                Dental, Hair, Skin &amp; Body Specialists
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-100 font-normal leading-relaxed max-w-2xl mx-auto">
              Find senior specialists in advanced dentistry, hair restoration, clinical skin aesthetics &amp; body contouring across our 4 regional hospital centres in Tamil Nadu &amp; Dubai.
            </p>`;

content = content.replace(oldDesktopHeadline, newDesktopHeadline);

// 6. Update Mobile Hero Badge, Headline, Subtitle and Buttons
const oldMobileHeroText = `          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold font-headline mb-3 border border-white/30 shadow-xs">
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
          </p>`;

const newMobileHeroText = `          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold font-headline mb-3 border border-white/30 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            <span>SOUTH INDIA'S PREMIER DENTAL, HAIR &amp; SKIN BOARD</span>
          </div>

          <h1
            style={{ lineHeight: 1.35 }}
            className="text-2xl sm:text-3xl font-headline font-black text-white leading-[1.35] tracking-tight mb-2.5 px-1"
          >
            South India's Foremost{' '}
            <span className="text-sky-200 underline decoration-sky-300 decoration-2 underline-offset-4">
              Dental, Hair, Skin &amp; Body Board
            </span>
          </h1>

          <p className="text-xs text-sky-100 font-normal leading-relaxed max-w-sm mx-auto mb-4 px-2">
            Consult senior surgical directors &amp; dedicated specialists in dental, hair, skin &amp; body care across our 4 regional hospital centres in Tamil Nadu &amp; Dubai.
          </p>`;

content = content.replace(oldMobileHeroText, newMobileHeroText);

// 7. Update Section 2: Counter Bar (Remove 16+ Senior Specialists, replace with 15,000+ Surgeries Performed)
const oldCounterBar = `          <div className="p-1 sm:p-2">
            <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              16+
            </div>
            <div className="text-brandSky text-[11px] sm:text-sm font-bold uppercase tracking-wider mt-1">
              Senior Specialists
            </div>
          </div>`;

const newCounterBar = `          <div className="p-1 sm:p-2">
            <div className="font-headline font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              15,000+
            </div>
            <div className="text-brandSky text-[11px] sm:text-sm font-bold uppercase tracking-wider mt-1">
              Surgeries Performed
            </div>
          </div>`;

content = content.replace(oldCounterBar, newCounterBar);

// 8. Update Section 3: Doctors Directory Header and Two-Tier Filter Controls
const oldDirectoryHeaderAndFilters = `        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-3.5 py-1.5 rounded-full">
            Specialist Directory
          </span>
          <h2
            style={{ lineHeight: 1.4 }}
            className="text-2xl sm:text-4xl font-headline font-black text-slate-900 leading-[1.4] tracking-tight mt-2.5"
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
                      className={\`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-all cursor-pointer \${isActive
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
        </div>`;

const newDirectoryHeaderAndFilters = `        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-3.5 py-1.5 rounded-full">
            Specialist Directory
          </span>
          <h2
            style={{ lineHeight: 1.4 }}
            className="text-2xl sm:text-4xl font-headline font-black text-slate-900 leading-[1.4] tracking-tight mt-2.5"
          >
            Your Trusted{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Dental, Hair, Skin &amp; Body Specialists
            </span>
          </h2>
          <p className="text-slate-600 text-xs sm:text-base font-normal mt-2">
            Dedicated specialists delivering personalised dental surgery, hair restoration, clinical skin aesthetics &amp; body contouring across Tamil Nadu &amp; Dubai.
          </p>
        </div>

        {/* Filter & Search Bar Container (Two-Tier Location & Discipline Filter) */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs mb-8 sm:mb-10 space-y-4">
          
          {/* TIER 1: Regional Hospital Centre Filter (Thuckalay-Kanyakumari, Trichy, Chennai, Dubai) */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-brandBlue/10 text-brandBlue flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-brandBlue" />
              </div>
              <span className="text-xs font-headline font-bold text-slate-800 uppercase tracking-wider">
                Select Centre:
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 lg:pb-0 touch-pan-x w-full lg:w-auto">
              {REGIONAL_CENTRES.map((centre) => {
                const isActive = activeCentre === centre.id;
                return (
                  <button
                    key={centre.id}
                    onClick={() => setActiveCentre(centre.id)}
                    className={\`shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs font-headline font-bold transition-all cursor-pointer flex items-center gap-1.5 \${
                      isActive
                        ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-md shadow-brandBlue/30 scale-102 ring-2 ring-brandSky/30'
                        : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200/60'
                    }\`}
                  >
                    <span>{centre.label}</span>
                    {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TIER 2: Specialty Category Badges & Search Box */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">

            {/* Left: Discipline / Category Badges */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto overflow-hidden">
              <span className="text-xs font-headline font-bold text-slate-700 whitespace-nowrap shrink-0">
                Discipline:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0 touch-pan-x w-full">
                {SPECIALTY_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={\`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-all cursor-pointer \${
                        isActive
                          ? 'bg-brandBlue text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200/60'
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
                placeholder="Search specialists..."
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
          {(activeCentre !== 'all' || activeCategory !== 'all' || searchQuery) && (
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>Showing <strong>{filteredDoctors.length}</strong> specialists</span>
                {activeCentre !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brandSky/15 text-brandBlue font-bold text-[11px]">
                    <MapPin className="w-3 h-3" />
                    {REGIONAL_CENTRES.find(c => c.id === activeCentre)?.label}
                  </span>
                )}
                {activeCategory !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px]">
                    {SPECIALTY_CATEGORIES.find(c => c.id === activeCategory)?.label}
                  </span>
                )}
              </div>
              <button
                onClick={() => { setActiveCentre('all'); setActiveCategory('all'); setSearchQuery(''); }}
                className="text-brandBlue hover:text-brandSky font-bold text-xs cursor-pointer hover:underline"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>`;

content = content.replace(oldDirectoryHeaderAndFilters, newDirectoryHeaderAndFilters);

// 9. Update Doctor Card Regional Centre Tag (Line 701)
const oldCardTag = `                      {/* Regional Centre Tag on bottom right */}
                      <div className="absolute bottom-2.5 right-2.5 z-10 bg-slate-900/80 backdrop-blur-md text-white font-semibold text-[10px] px-2 py-0.5 rounded-full shadow-xs">
                        {doc.id === 17 ? 'Dubai Centre' : 'Thuckalay Centre'}
                      </div>`;

const newCardTag = `                      {/* Regional Centre Tag on bottom right */}
                      <div className="absolute bottom-2.5 right-2.5 z-10 bg-slate-900/85 backdrop-blur-md text-white font-semibold text-[10px] px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5 text-brandSky shrink-0" />
                        <span>{getDoctorCentreBadge(doc, activeCentre)}</span>
                      </div>`;

content = content.replace(oldCardTag, newCardTag);

// 10. Update Section 4: Clicking a centre cards activates that centre filter and scrolls up to directory
const oldSection4Cards = `          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                name: 'Thuckalay Centre',
                tag: 'Main Hospital & Surgical HQ',
                address: 'Near Old Bus Stand, Thuckalay, Kanyakumari Dist',
                phone: '+91 94891 60000',
                doctor: 'Dr. A. Bladbin & Team'
              },
              {
                name: 'Trichy Centre',
                tag: 'Advanced Dental & Facial Wing',
                address: 'Thillai Nagar Main Road, Tiruchirappalli',
                phone: '+91 94891 60000',
                doctor: 'Senior Implantologists'
              },
              {
                name: 'Chennai Centre',
                tag: 'Laser & Cosmetology Centre',
                address: 'Anna Nagar West, Chennai',
                phone: '+91 94891 60000',
                doctor: 'Aesthetic Surgeons'
              },
              {
                name: 'Fujairah / Dubai (UAE)',
                tag: 'International Specialist Wing',
                address: 'Hamad Bin Abdulla Rd, Fujairah, UAE',
                phone: '+971 9 222 4111',
                doctor: 'Dr. E. S. Jincy & Visiting Faculty'
              }
            ].map((loc, i) => (
              <div
                key={i}
                className="bg-slate-50 hover:bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 hover:border-brandSky/40 hover:shadow-md transition-all group"
              >`;

const newSection4Cards = `          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                id: 'thuckalay',
                name: 'Thuckalay Centre',
                tag: 'Main Hospital & Surgical HQ',
                address: 'Near Old Bus Stand, Thuckalay, Kanyakumari Dist',
                phone: '+91 94891 60000',
                doctor: 'Dr. A. Bladbin & Senior Team'
              },
              {
                id: 'trichy',
                name: 'Trichy Centre',
                tag: 'Advanced Dental & Facial Wing',
                address: 'Thillai Nagar Main Road, Tiruchirappalli',
                phone: '+91 94891 60000',
                doctor: 'Senior Implantologists & Surgeons'
              },
              {
                id: 'chennai',
                name: 'Chennai Centre',
                tag: 'Laser & Cosmetology Centre',
                address: 'Anna Nagar West, Chennai',
                phone: '+91 94891 60000',
                doctor: 'Aesthetic & Laser Surgeons'
              },
              {
                id: 'dubai',
                name: 'Dubai (UAE) Centre',
                tag: 'International Specialist Wing',
                address: 'Hamad Bin Abdulla Rd, Fujairah / Dubai, UAE',
                phone: '+971 9 222 4111',
                doctor: 'Dr. E. S. Jincy & Visiting Faculty'
              }
            ].map((loc, i) => (
              <div
                key={i}
                onClick={() => {
                  setActiveCentre(loc.id);
                  scrollToDirectory();
                }}
                className="bg-slate-50 hover:bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 hover:border-brandSky/40 hover:shadow-md transition-all group cursor-pointer"
              >`;

content = content.replace(oldSection4Cards, newSection4Cards);

// 11. Empty state button resets both activeCentre and activeCategory
content = content.replace(
  "onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}",
  "onClick={() => { setActiveCentre('all'); setActiveCategory('all'); setSearchQuery(''); }}"
);

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully updated DoctorsPage with Location Filter, Dental/Hair/Skin/Body Content, and removed Doctor Counts!');
