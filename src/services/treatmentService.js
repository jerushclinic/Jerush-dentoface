import { apiClient } from "./api";
import { treatments } from "../data/treatments";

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
    return {
      ...remoteItem,
      ...canon,
      id: canon.id,
      title: canon.title,
      subcategory: canon.subcategory || remoteItem.subcategory,
      iconFile: canon.iconFile !== undefined ? canon.iconFile : remoteItem.iconFile,
      image: canon.image || remoteItem.image,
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
    const newTreatment = {
      ...data,
      id: slug
    };
    const updated = [newTreatment, ...list.filter(t => t.id !== slug)];
    saveLocalTreatments(updated);

    try {
      const res = await apiClient.post('/treatments.php', newTreatment);
      return res || newTreatment;
    } catch (e) {
      console.warn("API addTreatment failed, saved to local cache:", e);
      return newTreatment;
    }
  },

  updateTreatment: async (id, data) => {
    const list = getLocalTreatments();
    const updated = list.map(t => String(t.id).toLowerCase() === String(id).toLowerCase() ? { ...t, ...data } : t);
    saveLocalTreatments(updated);

    try {
      const res = await apiClient.put(`/treatments.php?id=${id}`, data);
      return res || { success: true };
    } catch (e) {
      console.warn("API updateTreatment failed, updated in local cache:", e);
      return { success: true };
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
  }
};
