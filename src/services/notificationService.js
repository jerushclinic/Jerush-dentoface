import { apiClient } from './api';
import {
  defaultNotificationItems,
  defaultNotificationSettings
} from '../data/notifications';

export const STORAGE_KEY_NOTIF_ITEMS = 'jerush_popup_notifications_v2';
export const STORAGE_KEY_NOTIF_SETTINGS = 'jerush_popup_settings_v2';
export const NOTIFICATIONS_UPDATE_EVENT = 'jerush_notifications_updated';

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  const s = String(value).trim().toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(s)) return true;
  if (['false', '0', 'no', 'off', ''].includes(s)) return false;
  return fallback;
};

export const normalizeNotificationItem = (row = {}) => ({
  id: row.id,
  category: String(row.category || 'Event').trim(),
  layoutMode: ['portrait-card', 'portrait-poster'].includes(row.layoutMode || row.layout_mode)
    ? row.layoutMode || row.layout_mode
    : 'portrait-card',
  title: String(row.title || '').trim(),
  accentTitle: String(row.accentTitle ?? row.accent_title ?? '').trim(),
  eventDate: String(row.eventDate ?? row.event_date ?? '').trim(),
  venue: String(row.venue || '').trim(),
  description: String(row.description || '').trim(),
  mediaType: ['image', 'video', 'none'].includes(row.mediaType || row.media_type)
    ? row.mediaType || row.media_type
    : 'image',
  mediaUrl: String(row.mediaUrl ?? row.media_url ?? '').trim(),
  ctaText: String(row.ctaText ?? row.cta_text ?? '').trim(),
  ctaLink: String(row.ctaLink ?? row.cta_link ?? '').trim(),
  isActive: toBool(row.isActive !== undefined ? row.isActive : row.is_active, true),
  priority: Number(row.priority) || 1
});

export const normalizeNotificationSettings = (raw = {}) => ({
  enabled: toBool(raw.enabled, defaultNotificationSettings.enabled),
  frequency: ['session', 'daily', 'always'].includes(raw.frequency)
    ? raw.frequency
    : defaultNotificationSettings.frequency,
  delaySeconds: Number.isFinite(Number(raw.delaySeconds ?? raw.delay_seconds))
    ? Number(raw.delaySeconds ?? raw.delay_seconds)
    : defaultNotificationSettings.delaySeconds,
  theme: ['apple-light', 'apple-dark'].includes(raw.theme)
    ? raw.theme
    : defaultNotificationSettings.theme,
  showLauncher: toBool(
    raw.showLauncher !== undefined ? raw.showLauncher : raw.show_launcher,
    defaultNotificationSettings.showLauncher
  )
});

export const notifyPopupUpdate = (detail = null) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATE_EVENT, { detail }));
  }
};

const getLocalData = () => {
  try {
    const rawItems = localStorage.getItem(STORAGE_KEY_NOTIF_ITEMS);
    const rawSettings = localStorage.getItem(STORAGE_KEY_NOTIF_SETTINGS);
    const items = rawItems
      ? JSON.parse(rawItems).map(normalizeNotificationItem)
      : defaultNotificationItems.map(normalizeNotificationItem);
    const settings = rawSettings
      ? normalizeNotificationSettings(JSON.parse(rawSettings))
      : { ...defaultNotificationSettings };
    return { items, settings };
  } catch {
    return {
      items: defaultNotificationItems.map(normalizeNotificationItem),
      settings: { ...defaultNotificationSettings }
    };
  }
};

const saveLocalItems = (items, broadcast = true) => {
  try {
    localStorage.setItem(STORAGE_KEY_NOTIF_ITEMS, JSON.stringify(items));
    if (broadcast) notifyPopupUpdate({ type: 'items', items });
  } catch {
    // ignore storage quota warnings
  }
};

const saveLocalSettings = (settings, broadcast = true) => {
  try {
    localStorage.setItem(STORAGE_KEY_NOTIF_SETTINGS, JSON.stringify(settings));
    if (broadcast) notifyPopupUpdate({ type: 'settings', settings });
  } catch {
    // ignore storage quota warnings
  }
};

const shouldSurfaceApiError = (err) => {
  if (!err) return false;
  if (err.isApiError) return true;
  if (err.status === 401 || err.status === 403 || err.status === 400 || err.status === 405) return true;
  return false;
};

const stripDataUriPrefix = (url = '') => {
  const clean = String(url || '').trim();
  const match = clean.match(/^data:[^;]+;base64,(.*)$/s);
  return match && match[1] ? match[1] : '';
};

const buildNotificationFormData = (clean, mediaBlob, mediaName = 'poster.jpg') => {
  const fd = new FormData();
  Object.entries(clean).forEach(([k, v]) => {
    if (k === 'mediaUrl' && mediaBlob) return;
    if (k === 'isActive') {
      fd.append('isActive', v ? '1' : '0');
      return;
    }
    fd.append(k, String(v ?? ''));
  });
  if (mediaBlob && typeof Blob !== 'undefined' && mediaBlob instanceof Blob) {
    fd.append('image_file', mediaBlob, mediaName);
  }
  return fd;
};

export const notificationService = {
  getAll: async () => {
    try {
      const res = await apiClient.get(`/notifications.php?_t=${Date.now()}`);
      const items = Array.isArray(res?.items) ? res.items.map(normalizeNotificationItem) : [];
      const settings = normalizeNotificationSettings(res?.settings || {});
      saveLocalItems(items, false);
      saveLocalSettings(settings, false);
      return { items, settings };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      return getLocalData();
    }
  },

  updateSettings: async (newSettings) => {
    const clean = normalizeNotificationSettings(newSettings);
    try {
      const res = await apiClient.post('/notifications.php?action=settings', clean);
      const saved = normalizeNotificationSettings(res?.settings || clean);
      saveLocalSettings(saved, true);
      return saved;
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      saveLocalSettings(clean, true);
      return clean;
    }
  },

  createItem: async (payload) => {
    const { mediaBlob, mediaName, ...rest } = payload || {};
    const clean = normalizeNotificationItem(rest);
    const hasBlob = mediaBlob && typeof Blob !== 'undefined' && mediaBlob instanceof Blob;
    const rawB64 = stripDataUriPrefix(clean.mediaUrl);
    try {
      let res;
      if (hasBlob) {
        try {
          res = await apiClient.postForm('/notifications.php', buildNotificationFormData(clean, mediaBlob, mediaName));
        } catch (mpErr) {
          if (rawB64 && [400, 403, 413, 415].includes(mpErr?.status)) {
            res = await apiClient.post('/notifications.php', { ...clean, mediaUrl: '', media_b64: rawB64 });
          } else {
            throw mpErr;
          }
        }
      } else if (rawB64) {
        res = await apiClient.post('/notifications.php', { ...clean, mediaUrl: '', media_b64: rawB64 });
      } else {
        res = await apiClient.post('/notifications.php', clean);
      }
      const item = normalizeNotificationItem(res?.item || clean);
      const local = getLocalData();
      const updated = [item, ...local.items.filter((x) => x.id !== item.id)];
      saveLocalItems(updated, true);
      return item;
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const local = getLocalData();
      const item = { ...clean, id: Date.now() };
      saveLocalItems([item, ...local.items], true);
      return item;
    }
  },

  updateItem: async (id, payload) => {
    const { mediaBlob, mediaName, ...rest } = payload || {};
    const clean = normalizeNotificationItem(rest);
    const hasBlob = mediaBlob && typeof Blob !== 'undefined' && mediaBlob instanceof Blob;
    const rawB64 = stripDataUriPrefix(clean.mediaUrl);
    try {
      let res;
      if (hasBlob) {
        try {
          res = await apiClient.postForm(
            `/notifications.php?action=update&id=${id}`,
            buildNotificationFormData(clean, mediaBlob, mediaName)
          );
        } catch (mpErr) {
          if (rawB64 && [400, 403, 413, 415].includes(mpErr?.status)) {
            res = await apiClient.post(`/notifications.php?action=update&id=${id}`, {
              ...clean,
              mediaUrl: '',
              media_b64: rawB64
            });
          } else {
            throw mpErr;
          }
        }
      } else if (rawB64) {
        res = await apiClient.post(`/notifications.php?action=update&id=${id}`, {
          ...clean,
          mediaUrl: '',
          media_b64: rawB64
        });
      } else {
        res = await apiClient.post(`/notifications.php?action=update&id=${id}`, clean);
      }
      const item = normalizeNotificationItem(res?.item || { ...clean, id });
      const local = getLocalData();
      const updated = local.items.map((x) => (String(x.id) === String(id) ? item : x));
      saveLocalItems(updated, true);
      return item;
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const local = getLocalData();
      const item = { ...clean, id };
      const updated = local.items.map((x) => (String(x.id) === String(id) ? item : x));
      saveLocalItems(updated, true);
      return item;
    }
  },

  deleteItem: async (id) => {
    try {
      await apiClient.post(`/notifications.php?action=delete&id=${id}`, { id });
      const local = getLocalData();
      saveLocalItems(local.items.filter((x) => String(x.id) !== String(id)), true);
      return { success: true };
    } catch (e) {
      if (shouldSurfaceApiError(e)) throw e;
      const local = getLocalData();
      saveLocalItems(local.items.filter((x) => String(x.id) !== String(id)), true);
      return { success: true };
    }
  },

  uploadMediaFile: async (file, kind = 'image', fallbackDataUrl = '') => {
    const formData = new FormData();
    formData.append('image_file', file, file?.name || (kind === 'video' ? 'video.mp4' : 'poster.jpg'));
    const rawB64 = stripDataUriPrefix(fallbackDataUrl);
    try {
      const res = await apiClient.postForm(`/notifications.php?action=upload_media&kind=${kind}`, formData);
      if (res?.url) return res.url;
      throw new Error(res?.message || 'Upload failed');
    } catch (err) {
      if (kind === 'image' && rawB64 && [400, 403, 413, 415].includes(err?.status)) {
        try {
          const b64Res = await apiClient.post('/notifications.php?action=upload_media&kind=image', {
            media_b64: rawB64
          });
          if (b64Res?.url) return b64Res.url;
        } catch {
          // continue to error/fallback handling below
        }
      }
      if (shouldSurfaceApiError(err)) throw err;
      // Offline / Vite dev fallback for small images
      if (kind === 'image' && fallbackDataUrl) {
        return fallbackDataUrl;
      }
      if (kind === 'image' && file.size <= 3 * 1024 * 1024) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Could not read file'));
          reader.readAsDataURL(file);
        });
      }
      throw new Error('Video uploads require PHP backend running on server, or paste a YouTube / MP4 link.');
    }
  }
};
