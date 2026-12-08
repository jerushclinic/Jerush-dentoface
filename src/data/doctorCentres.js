// Shared Regional Hospital Centres configuration & helpers for Admin & Public Doctors

export const REGIONAL_CENTRES = [
  { id: 'all', label: 'All Locations', shortLabel: 'All Locations' },
  { id: 'thuckalay', label: 'Thuckalay - Kanyakumari', shortLabel: 'Thuckalay (HQ)', compact: 'Thuckalay', sublabel: 'Kanyakumari HQ' },
  { id: 'chennai', label: 'Chennai', shortLabel: 'Chennai Centre', compact: 'Chennai', sublabel: 'Tamil Nadu' },
  { id: 'trichy', label: 'Trichy', shortLabel: 'Trichy Centre', compact: 'Trichy', sublabel: 'Tamil Nadu' },
  { id: 'dubai', label: 'Dubai', shortLabel: 'Dubai Centre', compact: 'Dubai', sublabel: 'UAE' }
];

export const SELECTABLE_CENTRES = REGIONAL_CENTRES.filter((c) => c.id !== 'all');
export const ALL_CENTRE_IDS = SELECTABLE_CENTRES.map((c) => c.id);
const VALID_CENTRE_SET = new Set(ALL_CENTRE_IDS);

export const CENTRE_SHORT_LABELS = {
  thuckalay: 'Thuckalay (HQ)',
  chennai: 'Chennai Centre',
  trichy: 'Trichy Centre',
  dubai: 'Dubai Centre'
};

export const CENTRE_COMPACT_NAMES = {
  thuckalay: 'Thuckalay',
  chennai: 'Chennai',
  trichy: 'Trichy',
  dubai: 'Dubai'
};

export const CENTRE_BADGE_STYLES = {
  thuckalay: 'bg-blue-50 text-brandBlue border-blue-200/80 dark:bg-blue-950/40 dark:text-sky-300 dark:border-blue-800/60',
  chennai: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  trichy: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  dubai: 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800/60'
};

// Legacy ID defaults (used only when an existing DB record has no explicit centres saved yet)
const LEGACY_DOCTOR_CENTRES_BY_ID = {
  1: ['thuckalay', 'chennai', 'trichy', 'dubai'],
  2: ['thuckalay', 'chennai', 'trichy', 'dubai'],
  3: ['thuckalay'],
  4: ['chennai'],
  5: ['chennai'],
  6: ['thuckalay'],
  7: ['thuckalay'],
  8: ['chennai'],
  9: ['trichy'],
  10: ['thuckalay'],
  11: ['chennai'],
  12: ['thuckalay'],
  13: ['thuckalay'],
  14: ['thuckalay'],
  15: ['thuckalay'],
  16: ['chennai'],
  17: ['dubai']
};

const LEGACY_NAME_CENTRE_RULES = [
  { match: (n) => n.includes('BLADBIN') && !n.includes('BINILA'), centres: ['thuckalay', 'chennai', 'trichy', 'dubai'] },
  { match: (n) => n.includes('BINILA'), centres: ['thuckalay', 'chennai', 'trichy', 'dubai'] },
  { match: (n) => n.includes('SHERINE'), centres: ['thuckalay'] },
  { match: (n) => n.includes('JASMIN'), centres: ['thuckalay'] },
  { match: (n) => n.includes('BRINDHA'), centres: ['chennai'] },
  { match: (n) => n.includes('NIVEDAN') || n.includes('NIVETHAN') || n.includes('NIVEDHAN'), centres: ['chennai'] },
  { match: (n) => n.includes('SARU') || n.includes('SAARU'), centres: ['chennai'] },
  { match: (n) => n.includes('GEETHA'), centres: ['trichy'] },
  { match: (n) => n.includes('ABIRAM'), centres: ['chennai'] },
  { match: (n) => n.includes('NERANJANA') || n.includes('NIRANJANA'), centres: ['chennai'] },
  { match: (n) => n.includes('MONICKA'), centres: ['chennai'] },
  { match: (n) => n.includes('JINCY'), centres: ['dubai'] }
];

// Normalize any centre input (array, JSON string, comma string, or free text) into ordered valid IDs
export const parseCentresInput = (raw) => {
  if (!raw) return [];

  let items = [];
  if (Array.isArray(raw)) {
    items = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        items = [trimmed];
      }
    } else {
      items = trimmed.split(/[,|&/]+/);
    }
  }

  const found = new Set();
  for (const item of items) {
    const val = String(item || '').toLowerCase().trim();
    if (!val) continue;
    if (val === 'all' || val.includes('all 4') || val.includes('all regional')) {
      ALL_CENTRE_IDS.forEach((id) => found.add(id));
      continue;
    }
    if (VALID_CENTRE_SET.has(val)) {
      found.add(val);
      continue;
    }
    if (val.includes('thuckalay') || val.includes('thuckaly') || val.includes('kanyakumari') || val.includes('hq')) {
      found.add('thuckalay');
    }
    if (val.includes('chennai') || val.includes('adyar')) {
      found.add('chennai');
    }
    if (val.includes('trichy') || val.includes('tiruchirappalli')) {
      found.add('trichy');
    }
    if (val.includes('dubai') || val.includes('uae')) {
      found.add('dubai');
    }
  }

  // Return in canonical centre order
  return ALL_CENTRE_IDS.filter((id) => found.has(id));
};

// Resolve doctor's centres: explicit Admin/DB selection ALWAYS takes priority over legacy fallbacks
export const resolveDoctorCentres = (doc) => {
  if (!doc) return ['thuckalay'];

  // 1. Explicit `centres` array/JSON saved via Admin Doctors
  const explicit = parseCentresInput(doc.centres);
  if (explicit.length > 0) return explicit;

  // 2. Single centre / branch / location string if present
  const fromBranch = parseCentresInput(doc.centre || doc.branch || doc.location);
  if (fromBranch.length > 0) return fromBranch;

  // 3. Legacy fallbacks for existing DB rows before Admin explicitly sets their centre
  const name = (doc.name || '').toUpperCase();
  const matchedRule = LEGACY_NAME_CENTRE_RULES.find((rule) => rule.match(name));
  if (matchedRule) return [...matchedRule.centres];

  if (doc.id && LEGACY_DOCTOR_CENTRES_BY_ID[doc.id]) {
    return [...LEGACY_DOCTOR_CENTRES_BY_ID[doc.id]];
  }

  return ['thuckalay'];
};

// Format human-readable centre label for badges & profile modals
export const formatDoctorCentreLabel = (docOrCentres, currentActiveCentre = 'all') => {
  if (currentActiveCentre && CENTRE_SHORT_LABELS[currentActiveCentre]) {
    return CENTRE_SHORT_LABELS[currentActiveCentre];
  }

  const centres = Array.isArray(docOrCentres)
    ? parseCentresInput(docOrCentres)
    : resolveDoctorCentres(docOrCentres);

  if (centres.length === 0) return CENTRE_SHORT_LABELS.thuckalay;
  if (centres.length === ALL_CENTRE_IDS.length) return 'All 4 Regional Centres';
  if (centres.length === 1) return CENTRE_SHORT_LABELS[centres[0]] || CENTRE_SHORT_LABELS.thuckalay;

  const names = centres.map((c) => CENTRE_COMPACT_NAMES[c] || c);
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
};
