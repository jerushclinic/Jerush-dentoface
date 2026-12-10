import { apiClient } from './api';
import { DEFAULT_MILESTONES } from '../data/milestonesData';
import { normalizeImageUrl } from './galleryService';

export const MILESTONES_STORAGE_KEY = 'jerush_milestones_v1';
export const MILESTONES_INIT_KEY = 'jerush_milestones_initialized_v1';
export const MILESTONES_UPDATE_EVENT = 'jerush_milestones_updated';

const toBool = (val, fallback = true) => {
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  const s = String(val).trim().toLowerCase();
  if (['false', '0', 'no', 'off', ''].includes(s)) return false;
  return true;
};

export const sanitizeMilestonePhoto = (p, idx = 0) => {
  if (!p) return null;
  const rawUrl = typeof p === 'string' ? p : p.image_url || p.url || '';
  const imageUrl = normalizeImageUrl(rawUrl);
  if (!imageUrl) return null;
  return {
    id: typeof p === 'object' && p.id ? p.id : Date.now() + idx,
    image_url: imageUrl,
    caption: typeof p === 'object' && typeof p.caption === 'string' ? p.caption.trim() : ''
  };
};

export const normalizeMilestone = (item, idx = 0) => {
  if (!item) return null;
  let photos = [];
  if (Array.isArray(item.photos)) {
    photos = item.photos.map((p, i) => sanitizeMilestonePhoto(p, i)).filter(Boolean);
  } else if (typeof item.photos === 'string') {
    try {
      const parsed = JSON.parse(item.photos);
      if (Array.isArray(parsed)) {
        photos = parsed.map((p, i) => sanitizeMilestonePhoto(p, i)).filter(Boolean);
      }
    } catch {
      photos = [];
    }
  }

  let cover = normalizeImageUrl(item.cover_image || item.image || '');
  if (!cover && photos.length > 0) {
    cover = photos[0].image_url;
  }
  if (cover && photos.length === 0) {
    photos = [{ id: Number(item.id || idx + 1) * 100 + 1, image_url: cover, caption: item.title || '' }];
  }

  return {
    id: item.id ?? idx + 1,
    year: String(item.year || '').trim(),
    title: String(item.title || '').trim(),
    subtitle: String(item.subtitle || '').trim(),
    description: String(item.description || '').trim(),
    cover_image: cover,
    photos,
    photo_count: photos.length,
    sort_order: Number.isFinite(Number(item.sort_order)) ? Number(item.sort_order) : idx + 1,
    is_visible: toBool(item.is_visible, true),
    created_at: item.created_at || null,
    updated_at: item.updated_at || null
  };
};

const notifyMilestonesUpdated = (list = null) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MILESTONES_UPDATE_EVENT, { detail: list }));
  }
};

const getLocalMilestones = () => {
  try {
    const initialized = localStorage.getItem(MILESTONES_INIT_KEY) === '1';
    const raw = localStorage.getItem(MILESTONES_STORAGE_KEY);
    if (!raw) {
      if (!initialized) {
        const seeded = DEFAULT_MILESTONES.map((m, i) => normalizeMilestone(m, i)).filter(Boolean);
        localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(seeded));
        localStorage.setItem(MILESTONES_INIT_KEY, '1');
        return seeded;
      }
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((m, i) => normalizeMilestone(m, i)).filter(Boolean) : [];
  } catch {
    return DEFAULT_MILESTONES.map((m, i) => normalizeMilestone(m, i)).filter(Boolean);
  }
};

const saveLocalMilestones = (list, broadcast = true) => {
  try {
    const normalized = (Array.isArray(list) ? list : [])
      .map((m, i) => normalizeMilestone(m, i))
      .filter(Boolean)
      .sort((a, b) => (a.sort_order - b.sort_order) || (Number(a.id) - Number(b.id)));
    localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(MILESTONES_INIT_KEY, '1');
    if (broadcast) notifyMilestonesUpdated(normalized);
    return normalized;
  } catch (e) {
    console.warn('Could not cache milestones in localStorage:', e);
    return Array.isArray(list) ? list : [];
  }
};

// Fall back to local cache ONLY when API endpoint is offline/not yet deployed (non-JSON / 404 / 502)
const shouldFallbackToLocal = (err) => {
  if (!err) return true;
  if (err.isApiError && [400, 401, 403, 405, 500].includes(err.status)) {
    return false;
  }
  return true;
};

export const milestoneService = {
  getPublicMilestones: async () => {
    try {
      const res = await apiClient.get(`/milestones.php?_t=${Date.now()}`);
      const list = Array.isArray(res) ? res : Array.isArray(res?.milestones) ? res.milestones : [];
      const normalized = list
        .map((m, i) => normalizeMilestone(m, i))
        .filter((m) => m && m.is_visible);
      saveLocalMilestones(list, false);
      return normalized.sort((a, b) => (a.sort_order - b.sort_order) || (Number(a.id) - Number(b.id)));
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      return getLocalMilestones().filter((m) => m.is_visible);
    }
  },

  getAdminMilestones: async () => {
    try {
      const res = await apiClient.get(`/milestones.php?admin=1&_t=${Date.now()}`);
      const list = Array.isArray(res) ? res : Array.isArray(res?.milestones) ? res.milestones : [];
      return saveLocalMilestones(list, false);
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      return getLocalMilestones();
    }
  },

  createMilestone: async (payload) => {
    const cleanPayload = normalizeMilestone({
      ...payload,
      is_visible: payload?.is_visible !== false
    });
    try {
      const res = await apiClient.post('/milestones.php', cleanPayload);
      const created = res?.milestone ? normalizeMilestone(res.milestone) : cleanPayload;
      const current = getLocalMilestones();
      saveLocalMilestones([...current, created], true);
      return created;
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      const current = getLocalMilestones();
      const maxOrder = current.reduce((max, item) => Math.max(max, Number(item.sort_order) || 0), 0);
      const created = normalizeMilestone({
        ...cleanPayload,
        id: Date.now(),
        sort_order: cleanPayload.sort_order > 0 ? cleanPayload.sort_order : maxOrder + 1
      });
      saveLocalMilestones([...current, created], true);
      return created;
    }
  },

  updateMilestone: async (id, payload) => {
    const current = getLocalMilestones();
    const existing = current.find((m) => String(m.id) === String(id)) || {};
    const merged = normalizeMilestone({ ...existing, ...payload, id });
    try {
      const res = await apiClient.post(`/milestones.php?action=update&id=${id}`, merged);
      const updated = res?.milestone ? normalizeMilestone(res.milestone) : merged;
      const nextList = current.some((m) => String(m.id) === String(id))
        ? current.map((m) => (String(m.id) === String(id) ? updated : m))
        : [...current, updated];
      saveLocalMilestones(nextList, true);
      return updated;
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      const nextList = current.map((m) => (String(m.id) === String(id) ? merged : m));
      saveLocalMilestones(nextList, true);
      return merged;
    }
  },

  deleteMilestone: async (id) => {
    try {
      await apiClient.post(`/milestones.php?action=delete&id=${id}`, { id });
      const nextList = getLocalMilestones().filter((m) => String(m.id) !== String(id));
      saveLocalMilestones(nextList, true);
      return true;
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      const nextList = getLocalMilestones().filter((m) => String(m.id) !== String(id));
      saveLocalMilestones(nextList, true);
      return true;
    }
  },

  reorderMilestones: async (orderedList) => {
    const normalized = orderedList.map((m, idx) =>
      normalizeMilestone({ ...m, sort_order: idx + 1 }, idx)
    );
    const items = normalized.map((m) => ({ id: m.id, sort_order: m.sort_order }));
    try {
      await apiClient.post('/milestones.php?action=reorder', { items });
      return saveLocalMilestones(normalized, true);
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      return saveLocalMilestones(normalized, true);
    }
  },

  seedDefaults: async () => {
    try {
      const res = await apiClient.post('/milestones.php?action=seed', {});
      const list = Array.isArray(res?.milestones) ? res.milestones : DEFAULT_MILESTONES;
      return saveLocalMilestones(list, true);
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      return saveLocalMilestones(DEFAULT_MILESTONES, true);
    }
  }
};
