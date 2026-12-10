import { apiClient } from './api';
import { defaultMarqueeSettings, defaultMarqueeItems } from '../data/marqueeNews';

export const STORAGE_KEY_ITEMS = 'jerush_marquee_items_v2';
export const STORAGE_KEY_SETTINGS = 'jerush_marquee_settings_v2';
export const MARQUEE_UPDATE_EVENT = 'jerush_marquee_updated';

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  const s = String(value).trim().toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(s)) return true;
  if (['false', '0', 'no', 'off', ''].includes(s)) return false;
  return fallback;
};

const normalizeItem = (row = {}) => ({
  id: row.id,
  title: String(row.title || '').trim(),
  badge: String(row.badge || '').trim(),
  badgeColor: row.badgeColor || row.badge_color || 'bg-brandSky text-white',
  link: row.link ? String(row.link).trim() : '',
  linkText: row.linkText || row.link_text || 'Learn More',
  isActive: toBool(row.isActive !== undefined ? row.isActive : row.is_active, true),
  priority: Number(row.priority) || 1,
});

const normalizeSettings = (raw = {}) => ({
  enabled: toBool(raw.enabled, defaultMarqueeSettings.enabled),
  speed: raw.speed || defaultMarqueeSettings.speed,
  pauseOnHover: toBool(
    raw.pauseOnHover !== undefined ? raw.pauseOnHover : raw.pause_on_hover,
    defaultMarqueeSettings.pauseOnHover
  ),
  theme: raw.theme || defaultMarqueeSettings.theme,
  showLiveBadge: toBool(
    raw.showLiveBadge !== undefined ? raw.showLiveBadge : raw.show_live_badge,
    defaultMarqueeSettings.showLiveBadge
  ),
  liveBadgeText:
    raw.liveBadgeText !== undefined
      ? String(raw.liveBadgeText)
      : raw.live_badge_text !== undefined
      ? String(raw.live_badge_text)
      : defaultMarqueeSettings.liveBadgeText,
});

// Helper to notify all active listeners (e.g. Header Marquee component)
export const notifyMarqueeUpdate = (detail = null) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MARQUEE_UPDATE_EVENT, { detail }));
  }
};

// Local Storage cache/fallback helpers (used only when backend PHP API is unavailable in pure frontend dev)
const getLocalItems = () => {
  try {
    const local = localStorage.getItem(STORAGE_KEY_ITEMS);
    if (!local) return [];
    const parsed = JSON.parse(local);
    return Array.isArray(parsed) ? parsed.map(normalizeItem) : [];
  } catch {
    return [];
  }
};

const saveLocalItems = (items, broadcast = true) => {
  try {
    localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
    if (broadcast) notifyMarqueeUpdate({ type: 'items', items });
  } catch (e) {
    console.warn('Quota exceeded or error saving marquee items:', e);
  }
};

const getLocalSettings = () => {
  try {
    const local = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!local) return { ...defaultMarqueeSettings };
    return normalizeSettings({ ...defaultMarqueeSettings, ...JSON.parse(local) });
  } catch {
    return { ...defaultMarqueeSettings };
  }
};

const saveLocalSettings = (settings, broadcast = true) => {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    if (broadcast) notifyMarqueeUpdate({ type: 'settings', settings });
  } catch (e) {
    console.warn('Quota exceeded or error saving marquee settings:', e);
  }
};

// True when fetch returned a real JSON error from PHP (401 auth, 400 validation, 500 DB, 403 WAF)
const shouldSurfaceApiError = (err) => {
  if (!err) return false;
  if (err.isApiError) return true;
  if (err.status === 401 || err.status === 403 || err.status === 400 || err.status === 405) return true;
  return false;
};

export const marqueeService = {
  // Get list of news items (cache-busted against LiteSpeed/browser caching)
  getItems: async () => {
    try {
      const res = await apiClient.get(`/marquee.php?_t=${Date.now()}`);
      const list = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
      const normalized = list.map(normalizeItem);
      saveLocalItems(normalized, false);
      return normalized;
    } catch (e) {
      if (e?.isApiError && e.status >= 400 && e.status < 500) throw e;
      return getLocalItems();
    }
  },

  // Get global marquee bar settings
  getSettings: async () => {
    try {
      const res = await apiClient.get(`/marquee_settings.php?_t=${Date.now()}`);
      const raw = res?.settings && typeof res.settings === 'object' ? res.settings : res;
      const normalized = normalizeSettings(raw);
      saveLocalSettings(normalized, false);
      return normalized;
    } catch (e) {
      if (e?.isApiError && e.status >= 400 && e.status < 500) throw e;
      return getLocalSettings();
    }
  },

  // Add new item (WAF-safe POST)
  addItem: async (itemData) => {
    const payload = {
      title: String(itemData.title || '').trim(),
      badge: String(itemData.badge || '').trim(),
      badgeColor: itemData.badgeColor || 'bg-brandSky text-white',
      link: itemData.link ? String(itemData.link).trim() : '',
      linkText: itemData.linkText ? String(itemData.linkText).trim() : 'Learn More',
      isActive: itemData.isActive !== undefined ? Boolean(itemData.isActive) : true,
      priority: Number(itemData.priority) || 1,
    };

    try {
      const res = await apiClient.post('/marquee.php', payload);
      const created = res?.item
        ? normalizeItem(res.item)
        : normalizeItem({ ...payload, id: res?.id || Date.now() });
      const list = getLocalItems().filter((i) => String(i.id) !== String(created.id));
      list.unshift(created);
      saveLocalItems(list, true);
      return { success: true, item: created, persisted: 'server' };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const list = getLocalItems();
      const created = normalizeItem({ ...payload, id: Date.now() });
      list.unshift(created);
      saveLocalItems(list, true);
      return { success: true, item: created, persisted: 'local' };
    }
  },

  // Update item (WAF-safe POST ?action=update&id=...)
  updateItem: async (id, itemData) => {
    const payload = {
      id,
      title: String(itemData.title || '').trim(),
      badge: String(itemData.badge || '').trim(),
      badgeColor: itemData.badgeColor || 'bg-brandSky text-white',
      link: itemData.link ? String(itemData.link).trim() : '',
      linkText: itemData.linkText ? String(itemData.linkText).trim() : 'Learn More',
      isActive: itemData.isActive !== undefined ? Boolean(itemData.isActive) : true,
      priority: Number(itemData.priority) || 1,
    };

    try {
      const res = await apiClient.post(`/marquee.php?action=update&id=${encodeURIComponent(id)}`, payload);
      const updated = res?.item ? normalizeItem(res.item) : normalizeItem(payload);
      const list = getLocalItems();
      const idx = list.findIndex((i) => String(i.id) === String(id));
      if (idx !== -1) list[idx] = updated;
      else list.unshift(updated);
      saveLocalItems(list, true);
      return { success: true, item: updated, persisted: 'server' };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const list = getLocalItems();
      const idx = list.findIndex((i) => String(i.id) === String(id));
      if (idx !== -1) {
        list[idx] = normalizeItem({ ...list[idx], ...payload });
        saveLocalItems(list, true);
      }
      return { success: true, persisted: 'local' };
    }
  },

  // Toggle Item Active Status (never relies on localStorage having the item first)
  toggleActive: async (id, nextActive) => {
    const body = nextActive !== undefined ? { isActive: Boolean(nextActive) } : {};
    try {
      const res = await apiClient.post(`/marquee.php?action=toggle&id=${encodeURIComponent(id)}`, body);
      const resolvedActive =
        res?.isActive !== undefined
          ? Boolean(res.isActive)
          : res?.item?.isActive !== undefined
          ? Boolean(res.item.isActive)
          : Boolean(nextActive);
      const list = getLocalItems();
      const idx = list.findIndex((i) => String(i.id) === String(id));
      if (idx !== -1) {
        list[idx] = { ...list[idx], isActive: resolvedActive };
        saveLocalItems(list, true);
      } else {
        notifyMarqueeUpdate({ type: 'toggle', id, isActive: resolvedActive });
      }
      return { success: true, isActive: resolvedActive, persisted: 'server' };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const list = getLocalItems();
      const idx = list.findIndex((i) => String(i.id) === String(id));
      if (idx !== -1) {
        list[idx].isActive = nextActive !== undefined ? Boolean(nextActive) : !list[idx].isActive;
        saveLocalItems(list, true);
      }
      return { success: true, persisted: 'local' };
    }
  },

  // Delete item (WAF-safe POST ?action=delete&id=...)
  deleteItem: async (id) => {
    try {
      await apiClient.post(`/marquee.php?action=delete&id=${encodeURIComponent(id)}`, { id });
      const filtered = getLocalItems().filter((i) => String(i.id) !== String(id));
      saveLocalItems(filtered, true);
      return { success: true, persisted: 'server' };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const filtered = getLocalItems().filter((i) => String(i.id) !== String(id));
      saveLocalItems(filtered, true);
      return { success: true, persisted: 'local' };
    }
  },

  // One-click seed of curated starter Jerush announcements into MySQL
  seedDefaults: async () => {
    try {
      const res = await apiClient.post('/marquee.php?action=seed', { items: defaultMarqueeItems });
      const seeded = Array.isArray(res?.items) ? res.items.map(normalizeItem) : defaultMarqueeItems.map(normalizeItem);
      saveLocalItems(seeded, true);
      return { success: true, items: seeded, persisted: 'server' };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const seeded = defaultMarqueeItems.map(normalizeItem);
      saveLocalItems(seeded, true);
      return { success: true, items: seeded, persisted: 'local' };
    }
  },

  // Update global settings (WAF-safe POST instead of PUT)
  updateSettings: async (newSettings) => {
    const payload = normalizeSettings({ ...getLocalSettings(), ...newSettings });
    try {
      const res = await apiClient.post('/marquee_settings.php', payload);
      const saved = res?.settings ? normalizeSettings(res.settings) : payload;
      saveLocalSettings(saved, true);
      return { success: true, settings: saved, persisted: 'server' };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      saveLocalSettings(payload, true);
      return { success: true, settings: payload, persisted: 'local' };
    }
  },
};
