import { apiClient } from "./api";
import { treatments } from "../data/treatments";
import {
  HOMEPAGE_TREATMENT_CATEGORIES,
  flattenDefaultHomepageTreatments,
  normalizeHomepageCategory
} from "../data/homepageTreatments";

export const HOMEPAGE_TREATMENTS_STORAGE_KEY = 'jerush_homepage_treatments_v1';
const HOMEPAGE_TREATMENTS_INIT_KEY = 'jerush_homepage_treatments_init_v1';

const CATEGORY_ORDER_INDEX = HOMEPAGE_TREATMENT_CATEGORIES.reduce((acc, c, idx) => {
  acc[c.id] = idx;
  return acc;
}, {});

const shouldFallbackHomeToLocal = (err) => {
  if (!err) return true;
  if (err.isApiError && [400, 401, 403, 404, 500].includes(err.status)) {
    return false;
  }
  return true;
};

export const normalizeTreatmentImage = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('uploads/') || trimmed.startsWith('images/')) {
    return `/${trimmed}`;
  }
  return trimmed;
};

const sanitizeHomepageCard = (item, fallbackOrder = 1) => {
  if (!item || !item.title) return null;
  const title = String(item.title).trim();
  if (!title) return null;
  const slug = String(item.slug || '')
    .trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const category = normalizeHomepageCategory(item.category);
  const isDefaultSeed = Boolean(item._isDefaultSeed) || String(item.id || '').startsWith('default-');
  const rawVis = item.is_visible;
  const isVisible = !(rawVis === false || rawVis === 0 || rawVis === '0' || rawVis === 'false');
  return {
    id: isDefaultSeed ? item.id : Number(item.id) || item.id,
    slug,
    category,
    title,
    subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim() : '',
    image: normalizeTreatmentImage(item.image || ''),
    path: typeof item.path === 'string' && item.path.trim() ? item.path.trim() : `/treatments/${slug}`,
    tag: typeof item.tag === 'string' ? item.tag.trim() : '',
    sort_order: Number(item.sort_order) > 0 ? Number(item.sort_order) : fallbackOrder,
    is_visible: isVisible,
    ...(isDefaultSeed ? { _isDefaultSeed: true } : {})
  };
};

const sortHomepageCards = (list) => {
  return [...list].sort((a, b) => {
    const catDiff = (CATEGORY_ORDER_INDEX[a.category] ?? 99) - (CATEGORY_ORDER_INDEX[b.category] ?? 99);
    if (catDiff !== 0) return catDiff;
    const orderDiff = (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
    if (orderDiff !== 0) return orderDiff;
    return (Number(a.id) || 0) - (Number(b.id) || 0);
  });
};

export const getCachedHomepageTreatments = () => {
  try {
    const raw = localStorage.getItem(HOMEPAGE_TREATMENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return sortHomepageCards(parsed.map((it, i) => sanitizeHomepageCard(it, i + 1)).filter(Boolean));
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return flattenDefaultHomepageTreatments();
};

const isLocalHomepageInitialized = () => {
  try {
    return localStorage.getItem(HOMEPAGE_TREATMENTS_INIT_KEY) === '1';
  } catch {
    return false;
  }
};

const saveCachedHomepageTreatments = (items, initialized = true) => {
  const clean = sortHomepageCards((Array.isArray(items) ? items : []).map((it, i) => sanitizeHomepageCard(it, i + 1)).filter(Boolean));
  try {
    localStorage.setItem(HOMEPAGE_TREATMENTS_STORAGE_KEY, JSON.stringify(clean));
    localStorage.setItem(HOMEPAGE_TREATMENTS_INIT_KEY, initialized ? '1' : '0');
  } catch (e) {
    console.warn('Could not persist homepage treatments cache:', e);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jerush_home_treatments_updated', { detail: clean }));
  }
  return clean;
};

const matchSeededCardId = (seededItems, cardRef) => {
  if (!cardRef || !Array.isArray(seededItems)) return null;
  const cat = normalizeHomepageCategory(cardRef.category);
  const slug = String(cardRef.slug || '').toLowerCase();
  const title = String(cardRef.title || '').toLowerCase().trim();
  const found =
    seededItems.find((it) => it.category === cat && slug && String(it.slug || '').toLowerCase() === slug) ||
    seededItems.find((it) => it.category === cat && title && String(it.title || '').toLowerCase().trim() === title);
  return found ? found.id : null;
};

const buildHomepageFormData = (data) => {
  const fd = new FormData();
  if (data.title !== undefined) fd.append('title', String(data.title).trim());
  if (data.subtitle !== undefined) fd.append('subtitle', String(data.subtitle).trim());
  if (data.category !== undefined) fd.append('category', normalizeHomepageCategory(data.category));
  if (data.slug !== undefined) fd.append('slug', String(data.slug).trim());
  if (data.path !== undefined) fd.append('path', String(data.path).trim());
  if (data.tag !== undefined) fd.append('tag', String(data.tag).trim());
  if (data.is_visible !== undefined) fd.append('is_visible', data.is_visible ? '1' : '0');
  if (data.sort_order !== undefined && Number(data.sort_order) > 0) {
    fd.append('sort_order', String(Number(data.sort_order)));
  }
  if (data.imageName) fd.append('image_name', String(data.imageName));
  if (data.blob && typeof Blob !== 'undefined' && data.blob instanceof Blob) {
    fd.append('image_file', data.blob, data.imageName || 'treatment.jpg');
  } else if (data.image !== undefined) {
    fd.append('image', String(data.image || '').trim());
  }
  return fd;
};

const stripDataUriPrefix = (url = '') => {
  const clean = String(url || '').trim();
  const m = clean.match(/^data:[^;]+;base64,(.*)$/s);
  return m && m[1] ? m[1] : '';
};

const TREATMENTS_STORAGE_KEY = 'jerush_treatments_catalogue_v8';
const TREATMENTS_SIGNATURE_KEY = 'jerush_treatments_catalogue_sig_v8';
const LEGACY_STORAGE_KEYS = [
  'jerush_treatments_catalogue',
  'jerush_treatments_catalogue_v1',
  'jerush_treatments_catalogue_v2',
  'jerush_treatments_catalogue_v3',
  'jerush_treatments_catalogue_v4',
  'jerush_treatments_catalogue_v5',
  'jerush_treatments_catalogue_v6',
  'jerush_treatments_catalogue_v7',
];

function computeCatalogueSignature(list) {
  let hash = 2166136261;
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const str = `${item.id}|${item.title}|${item.subcategory || ''}|${item.image || ''}|${item.desc || ''}`;
    for (let j = 0; j < str.length; j++) {
      hash ^= str.charCodeAt(j);
      hash = Math.imul(hash, 16777619);
    }
  }
  return `${list.length}:${(hash >>> 0).toString(36)}`;
}

const CANONICAL_SIGNATURE = computeCatalogueSignature(treatments);
const CANONICAL_MAP = new Map(treatments.map(t => [t.id, t]));

/**
 * Merges canonical static catalogue entries with API records so newly added
 * local entries and updated imagery/copy are never omitted or overwritten by stale rows.
 */
function mergeWithCanonical(sourceList) {
  const sourceMap = new Map((sourceList || []).filter(Boolean).map(t => [t.id, t]));

  const merged = treatments.map(canon => {
    const remoteItem =
      sourceMap.get(canon.id) ||
      (canon.id === 'single-visit-root-canal-treatment' ? sourceMap.get('root-canal') : null);
    if (!remoteItem) return canon;
    const remoteImg = String(remoteItem.image || '').trim();
    const isLegacySeedImg =
      /^\/images\/medical-services\/[^/]+\.png$/i.test(remoteImg) ||
      remoteImg.includes('/images/treatments/');
    return {
      ...remoteItem,
      ...canon,
      id: canon.id,
      title: remoteItem.title || canon.title,
      desc: remoteItem.desc || canon.desc,
      details: remoteItem.details || canon.details,
      subtitle: remoteItem.subtitle !== undefined ? remoteItem.subtitle : canon.subtitle,
      backDesc: remoteItem.backDesc !== undefined ? remoteItem.backDesc : canon.backDesc,
      benefits: Array.isArray(remoteItem.benefits) && remoteItem.benefits.length > 0 ? remoteItem.benefits : canon.benefits,
      subcategory: canon.subcategory || remoteItem.subcategory,
      iconFile: canon.iconFile !== undefined ? canon.iconFile : remoteItem.iconFile,
      image: (!isLegacySeedImg && remoteImg) ? remoteImg : (canon.image || remoteImg),
    };
  });

  const seenIds = new Set(merged.map(m => m.id));
  for (const item of sourceList || []) {
    if (!item || !item.id) continue;
    if (item.id === 'root-canal' && seenIds.has('single-visit-root-canal-treatment')) continue;
    if (!seenIds.has(item.id)) {
      merged.push(item);
      seenIds.add(item.id);
    }
  }

  return merged;
}

function purgeLegacyCaches() {
  LEGACY_STORAGE_KEYS.forEach(k => {
    try { localStorage.removeItem(k); } catch (e) {}
  });
}

function getLocalTreatments() {
  try {
    // Purge legacy storage keys to ensure clients get updated catalogue & subcategories
    purgeLegacyCaches();

    const savedSig = localStorage.getItem(TREATMENTS_SIGNATURE_KEY);
    const raw = localStorage.getItem(TREATMENTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TREATMENTS_STORAGE_KEY, JSON.stringify(treatments));
      localStorage.setItem(TREATMENTS_SIGNATURE_KEY, CANONICAL_SIGNATURE);
      return treatments;
    }

    const parsed = JSON.parse(raw);
    const parsedIds = new Set(Array.isArray(parsed) ? parsed.map(t => t?.id) : []);
    const hasMissingCanonical = treatments.some(t => !parsedIds.has(t.id));
    const hasMissingSubcategory = Array.isArray(parsed) && parsed.some(t => (t.id === 'single-visit-root-canal-treatment' || t.id === 'root-canal') && !t.subcategory);

    if (!Array.isArray(parsed) || parsed.length < treatments.length || hasMissingSubcategory || hasMissingCanonical || savedSig !== CANONICAL_SIGNATURE) {
      const customExtras = Array.isArray(parsed)
        ? parsed.filter(t => t && t.id && !CANONICAL_MAP.has(t.id) && t.id !== 'root-canal')
        : [];
      const refreshed = customExtras.length > 0 ? [...treatments, ...customExtras] : treatments;
      localStorage.setItem(TREATMENTS_STORAGE_KEY, JSON.stringify(refreshed));
      localStorage.setItem(TREATMENTS_SIGNATURE_KEY, CANONICAL_SIGNATURE);
      return refreshed;
    }
    return parsed;
  } catch (e) {
    return treatments;
  }
}

function saveLocalTreatments(list) {
  try {
    purgeLegacyCaches();
    localStorage.setItem(TREATMENTS_STORAGE_KEY, JSON.stringify(list));
    localStorage.setItem(TREATMENTS_SIGNATURE_KEY, CANONICAL_SIGNATURE);
  } catch (e) {
    console.error("Failed writing treatments to localStorage:", e);
  }
}

export const treatmentService = {
  getTreatments: async () => {
    try {
      const apiData = await apiClient.get('/treatments.php');
      if (Array.isArray(apiData) && apiData.length > 0) {
        const merged = mergeWithCanonical(apiData);
        saveLocalTreatments(merged);
        return merged;
      }
    } catch (e) {
      console.warn("API failed, using local treatments cache:", e);
    }
    return getLocalTreatments();
  },

  getTreatmentsByCategory: async (category) => {
    const all = await treatmentService.getTreatments();
    if (!category || category === 'all') {
      return all;
    }
    return all.filter((t) => t.category === category);
  },

  getTreatmentById: async (id) => {
    // Check canonical & local treatments first so updated static entries and
    // newly added procedures take precedence over stale backend seed rows.
    const list = getLocalTreatments();
    const cleanId = String(id).toLowerCase();
    const treatment = list.find(t => {
      const tid = String(t.id).toLowerCase();
      return tid === cleanId ||
        (cleanId === 'single-visit-root-canal-treatment' && (tid === 'root-canal' || tid === 'single-visit-root-canal-treatment')) ||
        (cleanId === 'root-canal' && (tid === 'single-visit-root-canal-treatment' || tid === 'root-canal')) ||
        (cleanId === 'root-canal-treatment' && (tid === 'single-visit-root-canal-treatment' || tid === 'root-canal')) ||
        (cleanId === 'dental-veneers' && (tid === 'veneers-laminates' || tid === 'veneers-and-laminates' || tid === 'dental-veneers')) ||
        (cleanId === 'veneers-and-laminates' && (tid === 'veneers-laminates' || tid === 'veneers-and-laminates' || tid === 'dental-veneers')) ||
        (cleanId === 'flap-surgery' && (tid === 'gum-surgery' || tid === 'flap-surgery' || tid === 'periodontal-flap-surgery')) ||
        (cleanId === 'metal-post-core' && (tid === 'post-core-metal-post' || tid === 'metal-post-core' || tid === 'post-and-core' || tid === 'metal-post')) ||
        (cleanId === 'post-core-metal-post' && (tid === 'metal-post-core' || tid === 'post-core-metal-post' || tid === 'post-and-core')) ||
        (cleanId === 'bone-tissue-grafting' && (tid === 'bone-tissue-grafting' || tid === 'bone-grafting' || tid === 'gum-grafting')) ||
        (cleanId === 'gum-grafting' && (tid === 'bone-tissue-grafting' || tid === 'bone-grafting' || tid === 'gum-grafting')) ||
        (cleanId === 'bone-grafting' && (tid === 'bone-tissue-grafting' || tid === 'bone-grafting' || tid === 'gum-grafting')) ||
        (cleanId === 'corrective-jaw-surgery' && (tid === 'corrective-jaw-surgery' || tid === 'jaw-surgery')) ||
        (cleanId === 'jaw-surgery' && (tid === 'corrective-jaw-surgery' || tid === 'jaw-surgery')) ||
        (cleanId === 'cleft-lip-palate' && (tid === 'cleft-lip-palate-surgery' || tid === 'cleft-lip-palate')) ||
        (cleanId === 'cleft-lip-palate-surgery' && (tid === 'cleft-lip-palate-surgery' || tid === 'cleft-lip-palate')) ||
        (cleanId === 'precancerous-lesion-management' && (tid === 'precancerous-lesion-management' || tid === 'management-of-precancerous-cervical-lesions-conditions' || tid === 'management-of-precancerous-oral-lesions' || tid === 'management-of-precancerous-oral-lesions-conditions')) ||
        (cleanId === 'management-of-precancerous-cervical-lesions-conditions' && (tid === 'precancerous-lesion-management' || tid === 'management-of-precancerous-cervical-lesions-conditions')) ||
        (cleanId === 'management-of-precancerous-oral-lesions' && (tid === 'precancerous-lesion-management' || tid === 'management-of-precancerous-oral-lesions')) ||
        (cleanId === 'management-of-precancerous-oral-lesions-conditions' && (tid === 'precancerous-lesion-management' || tid === 'management-of-precancerous-oral-lesions-conditions')) ||
        (cleanId === 'surgical-extrusion' && tid === 'surgical-extrusion') ||
        (cleanId === 'apexification' && tid === 'apexification') ||
        (cleanId === 'melasma-treatment' && tid === 'pigmentation-treatment') ||
        (cleanId === 'melasma' && tid === 'pigmentation-treatment') ||
        (cleanId === 'botox' && tid === 'botox-fillers') ||
        (cleanId === 'dermal-fillers' && tid === 'botox-fillers-1') ||
        (cleanId === 'skin-tag-removal' && tid === 'mole-removal-1') ||
        (cleanId === 'scar-revision-surgery' && tid === 'rhinoplasty-1') ||
        (cleanId === 'facial-surgery' && tid === 'facial-surgery-treatment') ||
        (cleanId === 'chemical-peel' && tid === 'chemical-peels') ||
        (cleanId === 'skin-whitening' && tid === 'skin-whitening-treatment') ||
        (cleanId === 'carbon-peel-laser' && tid === 'carbon-peel-laser-treatment') ||
        (cleanId === 'collagen' && tid === 'anti-ageing-facial') ||
        (cleanId === 'wrinkle-treatment' && tid === 'wrinkle-correction') ||
        (cleanId === 'laser-hair-removal' && tid === 'full-body-laser-hair-reduction') ||
        (cleanId === 'facial-laser-hair-removal' && tid === 'facial-hair-reduction') ||
        (cleanId === 'lip-brightening' && tid === 'lip-lightening-laser-therapy') ||
        (cleanId === 'fibre-post-core' && tid === 'fibre-post') ||
        (cleanId === 'fiber-post-core' && tid === 'fibre-post') ||
        (cleanId === 'fiber-post' && tid === 'fibre-post') ||
        (cleanId === 'post-core-fibre-post' && tid === 'fibre-post');
    });
    if (treatment && CANONICAL_MAP.has(treatment.id)) {
      return treatment;
    }

    try {
      const res = await apiClient.get(`/treatments.php?id=${id}`);
      if (res && res.id) return res;
    } catch (e) {
      console.warn(`API failed or bypassed for treatment id ${id}:`, e);
    }

    if (treatment) return treatment;

    // Smart fallback for any new SEO treatment slug:
    const formattedTitle = String(id)
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    return {
      id: id,
      title: formattedTitle,
      category: id.includes('hair') ? 'hair' : id.includes('skin') || id.includes('laser') || id.includes('peel') || id.includes('acne') ? 'cosmetic' : 'dental',
      desc: `Comprehensive clinical ${formattedTitle} procedure at Jerush Dentoface Hospital with state-of-the-art diagnostic and therapeutic technology.`,
      iconName: 'ShieldCheck',
      image: '/images/medical-services/dental_implants.png',
      details: `Our expert team at Jerush Dentoface provides specialized ${formattedTitle} using international medical standards, advanced sterilization, and personalized patient care.`,
      benefits: ['International clinical standards', 'Board-certified specialists', 'State-of-the-art pain-free technology']
    };
  },

  addTreatment: async (data) => {
    const list = getLocalTreatments();
    const slug = data.id || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cleanPayload = { ...data, id: slug };
    delete cleanPayload.blob;
    delete cleanPayload.imageName;

    try {
      let res;
      if (data.blob && typeof Blob !== 'undefined' && data.blob instanceof Blob) {
        const fd = new FormData();
        Object.entries(cleanPayload).forEach(([k, v]) => {
          fd.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v ?? ''));
        });
        fd.append('image_name', data.imageName || `${slug}.jpg`);
        fd.append('image_file', data.blob, data.imageName || `${slug}.jpg`);
        try {
          res = await apiClient.postForm('/treatments.php', fd);
        } catch (mpErr) {
          if ([400, 403, 413, 415].includes(mpErr?.status) && cleanPayload.image) {
            const rawB64 = stripDataUriPrefix(cleanPayload.image);
            res = await apiClient.post(
              '/treatments.php',
              rawB64 ? { ...cleanPayload, image: '', image_b64: rawB64, image_name: data.imageName || `${slug}.jpg` } : cleanPayload
            );
          } else {
            throw mpErr;
          }
        }
      } else {
        res = await apiClient.post('/treatments.php', cleanPayload);
      }

      const finalItem = res?.image ? { ...cleanPayload, image: res.image } : cleanPayload;
      const updated = [finalItem, ...list.filter(t => t.id !== slug)];
      saveLocalTreatments(updated);
      return res ? { ...res, item: finalItem } : finalItem;
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) throw e;
      const updated = [cleanPayload, ...list.filter(t => t.id !== slug)];
      saveLocalTreatments(updated);
      return cleanPayload;
    }
  },

  updateTreatment: async (id, data) => {
    const list = getLocalTreatments();
    const cleanPayload = { ...data };
    delete cleanPayload.blob;
    delete cleanPayload.imageName;

    try {
      let res;
      if (data.blob && typeof Blob !== 'undefined' && data.blob instanceof Blob) {
        const fd = new FormData();
        Object.entries(cleanPayload).forEach(([k, v]) => {
          fd.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v ?? ''));
        });
        fd.append('image_name', data.imageName || `${id}.jpg`);
        fd.append('image_file', data.blob, data.imageName || `${id}.jpg`);
        try {
          res = await apiClient.postForm(`/treatments.php?action=update&id=${encodeURIComponent(id)}`, fd);
        } catch (mpErr) {
          if ([400, 403, 413, 415].includes(mpErr?.status) && cleanPayload.image) {
            const rawB64 = stripDataUriPrefix(cleanPayload.image);
            res = await apiClient.post(
              `/treatments.php?action=update&id=${encodeURIComponent(id)}`,
              rawB64 ? { ...cleanPayload, image: '', image_b64: rawB64, image_name: data.imageName || `${id}.jpg` } : cleanPayload
            );
          } else {
            throw mpErr;
          }
        }
      } else {
        res = await apiClient.post(`/treatments.php?action=update&id=${encodeURIComponent(id)}`, cleanPayload);
      }

      const patched = res?.image ? { ...cleanPayload, image: res.image } : cleanPayload;
      const updated = list.map(t => String(t.id).toLowerCase() === String(id).toLowerCase() ? { ...t, ...patched } : t);
      saveLocalTreatments(updated);
      return res ? { ...res, image: patched.image } : { success: true, image: patched.image };
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) throw e;
      const updated = list.map(t => String(t.id).toLowerCase() === String(id).toLowerCase() ? { ...t, ...cleanPayload } : t);
      saveLocalTreatments(updated);
      return { success: true, offline: true };
    }
  },

  deleteTreatment: async (id) => {
    const list = getLocalTreatments();
    const updated = list.filter(t => String(t.id).toLowerCase() !== String(id).toLowerCase());
    saveLocalTreatments(updated);

    try {
      await apiClient.delete(`/treatments.php?id=${id}`);
    } catch (e) {
      console.warn("API deleteTreatment failed, deleted from local cache:", e);
    }
    return { success: true };
  },

  // =========================================================================
  // HOMEPAGE SHOWCASE ("Advanced Dental & Cosmetic Treatments" carousel)
  // =========================================================================
  getHomepageTreatments: async () => {
    try {
      const res = await apiClient.get(`/treatments.php?scope=homepage&_t=${Date.now()}`);
      if (res && typeof res === 'object' && Array.isArray(res.items)) {
        if (res.initialized) {
          const clean = saveCachedHomepageTreatments(res.items, true);
          return { initialized: true, items: clean };
        }
        // Not yet initialized in DB — show the canonical curated defaults cleanly
        const defaults = flattenDefaultHomepageTreatments();
        return { initialized: false, items: defaults };
      }
    } catch (e) {
      console.warn('API unavailable for homepage treatments, using local cache:', e);
    }
    return {
      initialized: isLocalHomepageInitialized(),
      items: getCachedHomepageTreatments()
    };
  },

  seedHomepageTreatments: async ({ force = false } = {}) => {
    const defaults = flattenDefaultHomepageTreatments();
    const seedPayload = defaults.map(({ slug, category, title, subtitle, image, path, tag, sort_order, is_visible }) => ({
      slug, category, title, subtitle, image, path, tag, sort_order, is_visible: is_visible ? 1 : 0
    }));
    try {
      const res = await apiClient.post('/treatments.php?scope=homepage&action=seed', {
        force: Boolean(force),
        items: seedPayload
      });
      if (res && Array.isArray(res.items)) {
        const clean = saveCachedHomepageTreatments(res.items, true);
        return { success: true, initialized: true, items: clean };
      }
      throw new Error('Server returned an unexpected response while seeding homepage treatments.');
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) {
        throw e;
      }
      const cleanLocal = saveCachedHomepageTreatments(
        defaults.map((item, idx) => ({ ...item, id: idx + 1, _isDefaultSeed: false })),
        true
      );
      return { success: true, initialized: true, offline: true, items: cleanLocal };
    }
  },

  addHomepageTreatment: async (data, { initialized = true } = {}) => {
    const cleanPayload = {
      title: String(data.title || '').trim(),
      subtitle: String(data.subtitle || '').trim(),
      category: normalizeHomepageCategory(data.category),
      slug: String(data.slug || '').trim() || String(data.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      path: String(data.path || '').trim() || `/treatments/${String(data.slug || data.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`,
      tag: String(data.tag || '').trim(),
      image: String(data.image || '').trim(),
      imageName: data.imageName || '',
      is_visible: data.is_visible !== false
    };

    try {
      // Seed defaults first if the DB table has never been initialized so adding 1 card keeps all existing cards
      if (!initialized && !isLocalHomepageInitialized()) {
        await treatmentService.seedHomepageTreatments({ force: false });
      }

      let res;
      if (data.blob && typeof Blob !== 'undefined' && data.blob instanceof Blob) {
        try {
          res = await apiClient.postForm('/treatments.php?scope=homepage', buildHomepageFormData({ ...cleanPayload, blob: data.blob }));
        } catch (mpErr) {
          if ([400, 403, 413, 415].includes(mpErr?.status) && cleanPayload.image) {
            const rawB64 = stripDataUriPrefix(cleanPayload.image);
            res = await apiClient.post(
              '/treatments.php?scope=homepage',
              rawB64
                ? { ...cleanPayload, image: '', image_b64: rawB64, is_visible: cleanPayload.is_visible ? 1 : 0 }
                : { ...cleanPayload, is_visible: cleanPayload.is_visible ? 1 : 0 }
            );
          } else {
            throw mpErr;
          }
        }
      } else {
        res = await apiClient.post('/treatments.php?scope=homepage', { ...cleanPayload, is_visible: cleanPayload.is_visible ? 1 : 0 });
      }

      const created = sanitizeHomepageCard(res?.item || cleanPayload);
      const prev = getCachedHomepageTreatments().filter((it) => !it._isDefaultSeed);
      const next = saveCachedHomepageTreatments([...prev, created], true);
      return { success: true, item: created, items: next };
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) {
        throw e;
      }
      const prev = getCachedHomepageTreatments();
      const maxId = prev.reduce((m, it) => Math.max(m, Number(it.id) || 0), 0);
      const catMaxOrder = prev
        .filter((it) => it.category === cleanPayload.category)
        .reduce((m, it) => Math.max(m, Number(it.sort_order) || 0), 0);
      const created = sanitizeHomepageCard({
        ...cleanPayload,
        id: maxId + 1,
        sort_order: catMaxOrder + 1
      });
      const next = saveCachedHomepageTreatments([...prev, created], true);
      return { success: true, offline: true, item: created, items: next };
    }
  },

  updateHomepageTreatment: async (cardOrId, data) => {
    const isObj = typeof cardOrId === 'object' && cardOrId !== null;
    let targetId = isObj ? cardOrId.id : cardOrId;
    const needsSeed = (isObj && Boolean(cardOrId._isDefaultSeed)) || String(targetId || '').startsWith('default-');

    try {
      let seededList = null;
      if (needsSeed) {
        const seedRes = await treatmentService.seedHomepageTreatments({ force: false });
        seededList = seedRes.items;
        const resolved = matchSeededCardId(seededList, isObj ? cardOrId : data);
        if (!resolved) {
          throw new Error('Could not locate seeded card to update. Please refresh and try again.');
        }
        targetId = resolved;
      }

      const hasBlob = data.blob && typeof Blob !== 'undefined' && data.blob instanceof Blob;
      const jsonBody = { ...data };
      delete jsonBody.blob;
      if (jsonBody.is_visible !== undefined) {
        jsonBody.is_visible = jsonBody.is_visible ? 1 : 0;
      }
      if (jsonBody.category !== undefined) {
        jsonBody.category = normalizeHomepageCategory(jsonBody.category);
      }

      let res;
      if (hasBlob) {
        try {
          res = await apiClient.postForm(`/treatments.php?scope=homepage&action=update&id=${targetId}`, buildHomepageFormData(data));
        } catch (mpErr) {
          if ([400, 403, 413, 415].includes(mpErr?.status) && jsonBody.image) {
            const rawB64 = stripDataUriPrefix(jsonBody.image);
            res = await apiClient.post(
              `/treatments.php?scope=homepage&action=update&id=${targetId}`,
              rawB64 ? { ...jsonBody, image: '', image_b64: rawB64 } : jsonBody
            );
          } else {
            throw mpErr;
          }
        }
      } else {
        res = await apiClient.post(`/treatments.php?scope=homepage&action=update&id=${targetId}`, jsonBody);
      }

      const updated = sanitizeHomepageCard(res?.item || { ...(isObj ? cardOrId : {}), ...jsonBody, id: targetId });
      const baseList = seededList || getCachedHomepageTreatments();
      const next = saveCachedHomepageTreatments(
        baseList.map((it) => (String(it.id) === String(targetId) ? { ...it, ...updated } : it)),
        true
      );
      return { success: true, item: updated, items: next };
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) {
        throw e;
      }
      const prev = getCachedHomepageTreatments();
      const cleanPatch = { ...data };
      delete cleanPatch.blob;
      const next = saveCachedHomepageTreatments(
        prev.map((it) => (String(it.id) === String(targetId) ? sanitizeHomepageCard({ ...it, ...cleanPatch }) : it)),
        true
      );
      return { success: true, offline: true, items: next };
    }
  },

  reorderHomepageTreatments: async (category, orderedCards) => {
    const cleanCat = normalizeHomepageCategory(category);
    const listInput = Array.isArray(orderedCards) ? orderedCards : [];
    const needsSeed = listInput.some((it) => Boolean(it?._isDefaultSeed) || String(it?.id || '').startsWith('default-'));

    try {
      let cardsToOrder = listInput;
      if (needsSeed) {
        const seedRes = await treatmentService.seedHomepageTreatments({ force: false });
        cardsToOrder = listInput
          .map((c) => {
            const realId = matchSeededCardId(seedRes.items, c);
            return realId ? { ...c, id: realId, _isDefaultSeed: false } : null;
          })
          .filter(Boolean);
      }

      const orderedIds = cardsToOrder.map((c) => Number(c.id)).filter(Boolean);
      const res = await apiClient.post('/treatments.php?scope=homepage&action=reorder', {
        category: cleanCat,
        ordered_ids: orderedIds
      });

      if (res && Array.isArray(res.items)) {
        const clean = saveCachedHomepageTreatments(res.items, true);
        return { success: true, items: clean };
      }

      const orderMap = new Map(orderedIds.map((id, idx) => [String(id), idx + 1]));
      const prev = getCachedHomepageTreatments();
      const next = saveCachedHomepageTreatments(
        prev.map((it) => (it.category === cleanCat && orderMap.has(String(it.id)) ? { ...it, sort_order: orderMap.get(String(it.id)) } : it)),
        true
      );
      return { success: true, items: next };
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) {
        throw e;
      }
      const orderMap = new Map(listInput.map((c, idx) => [String(c.id), idx + 1]));
      const prev = getCachedHomepageTreatments();
      const next = saveCachedHomepageTreatments(
        prev.map((it) => (it.category === cleanCat && orderMap.has(String(it.id)) ? { ...it, sort_order: orderMap.get(String(it.id)) } : it)),
        true
      );
      return { success: true, offline: true, items: next };
    }
  },

  deleteHomepageTreatment: async (cardOrId) => {
    const isObj = typeof cardOrId === 'object' && cardOrId !== null;
    let targetId = isObj ? cardOrId.id : cardOrId;
    const needsSeed = (isObj && Boolean(cardOrId._isDefaultSeed)) || String(targetId || '').startsWith('default-');

    try {
      let seededList = null;
      if (needsSeed) {
        const seedRes = await treatmentService.seedHomepageTreatments({ force: false });
        seededList = seedRes.items;
        const resolved = matchSeededCardId(seededList, cardOrId);
        if (!resolved) {
          throw new Error('Could not locate seeded card to delete. Please refresh and try again.');
        }
        targetId = resolved;
      }

      await apiClient.post(`/treatments.php?scope=homepage&action=delete&id=${targetId}`, { id: Number(targetId) });
      const baseList = seededList || getCachedHomepageTreatments();
      const next = saveCachedHomepageTreatments(
        baseList.filter((it) => String(it.id) !== String(targetId)),
        true
      );
      return { success: true, id: targetId, items: next };
    } catch (e) {
      if (!shouldFallbackHomeToLocal(e)) {
        throw e;
      }
      const prev = getCachedHomepageTreatments();
      const next = saveCachedHomepageTreatments(
        prev.filter((it) => String(it.id) !== String(targetId)),
        true
      );
      return { success: true, offline: true, id: targetId, items: next };
    }
  }
};
