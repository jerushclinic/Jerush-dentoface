import { apiClient } from "./api";

// Determine whether an error represents offline / unreachable API vs real auth/validation/SQL error
const shouldFallbackToLocal = (err) => {
  if (!err) return true;
  if (err.isApiError && [400, 401, 403, 404, 500].includes(err.status)) {
    return false;
  }
  return true;
};

// Normalize image URLs/paths cleanly without substituting any old placeholder images
export const normalizeImageUrl = (url) => {
  if (!url) return '';
  let raw = '';
  if (typeof url === 'object') {
    const nested = url.image_url || url.url || url.cleanPath || '';
    raw = typeof nested === 'string' ? nested : '';
  } else if (typeof url === 'string') {
    raw = url;
  }
  raw = raw.trim();
  if (!raw) return '';

  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('data:') ||
    raw.startsWith('blob:') ||
    raw.startsWith('/')
  ) {
    return raw;
  }

  if (raw.startsWith('uploads/') || raw.startsWith('images/')) {
    return `/${raw}`;
  }

  return raw;
};

// Safely extract clean string URL from either string or upload object
const extractPhotoUrlString = (p) => {
  if (!p) return '';
  if (typeof p === 'string') return p;
  if (typeof p === 'object') return p.image_url || p.url || p.cleanPath || '';
  return String(p);
};

// Normalize event payloads strictly from real database/admin data (zero hardcoded old photos)
const sanitizeEvent = (event) => {
  if (!event) return event;
  const cover = normalizeImageUrl(event.cover_image || '');

  let normalizedPhotos;
  if (Array.isArray(event.photos)) {
    normalizedPhotos = event.photos
      .map((p, idx) => {
        const cleanUrl = normalizeImageUrl(extractPhotoUrlString(p));
        if (!cleanUrl) return null;
        return typeof p === 'object' && p !== null
          ? { ...p, id: p.id ?? idx + 1, image_url: cleanUrl }
          : { id: idx + 1, image_url: cleanUrl };
      })
      .filter(Boolean);
  }

  const rawCount = event.photo_count !== undefined && event.photo_count !== null
    ? Number(event.photo_count)
    : undefined;

  let finalCount = 0;
  if (normalizedPhotos !== undefined) {
    finalCount = normalizedPhotos.length;
  } else if (rawCount !== undefined && !Number.isNaN(rawCount)) {
    finalCount = rawCount;
  }

  return {
    ...event,
    status: event.status || 'published',
    cover_image: cover,
    ...(normalizedPhotos !== undefined ? { photos: normalizedPhotos } : {}),
    photo_count: finalCount
  };
};

const getLocalEvents = () => {
  try {
    const local = localStorage.getItem('jerush_gallery_events');
    if (local !== null) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) {
        return parsed.map(sanitizeEvent);
      }
    }
  } catch (e) {
    // Ignore corrupt localStorage
  }
  return [];
};

const saveLocalEvents = (list) => {
  try {
    localStorage.setItem('jerush_gallery_events', JSON.stringify(list));
  } catch (e) {
    console.warn("localStorage quota exceeded, saving compact cache:", e);
    try {
      const compact = list.map((ev) => ({
        ...ev,
        cover_image: ev.cover_image && ev.cover_image.startsWith('data:') && ev.cover_image.length > 100000 ? '' : ev.cover_image,
        photos: Array.isArray(ev.photos)
          ? ev.photos.filter(p => !String(p.image_url || '').startsWith('data:') || String(p.image_url || '').length <= 100000)
          : undefined
      }));
      localStorage.setItem('jerush_gallery_events', JSON.stringify(compact));
    } catch (innerEx) {
      console.warn("Failed compact localStorage cache:", innerEx);
    }
  }
};

const getLocalShowcase = () => {
  try {
    const local = localStorage.getItem('jerush_general_gallery');
    if (local !== null) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // Ignore corrupt localStorage
  }
  return [];
};

const saveLocalShowcase = (list) => {
  try {
    localStorage.setItem('jerush_general_gallery', JSON.stringify(list));
  } catch (e) {
    console.warn("Failed to persist general showcase to localStorage:", e);
  }
};

export const galleryService = {
  getEvents: async () => {
    try {
      const data = await apiClient.get('/gallery_events.php');
      if (Array.isArray(data)) {
        const prevLocal = getLocalEvents();
        const prevMap = new Map(prevLocal.map(ev => [String(ev.id), ev]));
        const sanitized = data.map(ev => {
          const clean = sanitizeEvent(ev);
          const cached = prevMap.get(String(clean.id));
          if (!Array.isArray(clean.photos) && cached && Array.isArray(cached.photos) && cached.photos.length === clean.photo_count) {
            return { ...clean, photos: cached.photos };
          }
          return clean;
        });
        saveLocalEvents(sanitized);
        return sanitized;
      }
      return [];
    } catch (e) {
      console.warn("API unavailable for getEvents, using local cache:", e);
      return getLocalEvents();
    }
  },

  getEventById: async (id) => {
    try {
      const data = await apiClient.get(`/gallery_events.php?id=${id}`);
      if (data && data.id) {
        const clean = sanitizeEvent(data);
        const list = getLocalEvents();
        const idx = list.findIndex(ev => String(ev.id) === String(clean.id));
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...clean };
          saveLocalEvents(list);
        }
        return clean;
      }
    } catch (e) {
      if (!shouldFallbackToLocal(e) && e.status !== 404) {
        throw e;
      }
      console.warn(`API failed for event id ${id}, trying local cache:`, e);
    }

    const localList = getLocalEvents();
    const event = localList.find(ev => String(ev.id) === String(id));
    if (!event) throw new Error("Event not found");
    return sanitizeEvent(event);
  },

  addEvent: async (data) => {
    const cleanPhotosPayload = (data.photos || []).map(p => {
      if (typeof p === 'string') return p;
      if (typeof p === 'object' && p !== null) {
        return {
          name: p.name || p.title || '',
          url: p.cleanPath || p.url || p.image_url || ''
        };
      }
      return String(p);
    });

    const payload = { ...data, photos: cleanPhotosPayload };

    try {
      const res = await apiClient.post('/gallery_events.php', payload);
      const list = getLocalEvents();
      const savedCover = res?.cover_image !== undefined ? res.cover_image : payload.cover_image;
      const savedPhotos = Array.isArray(res?.photos) ? res.photos : [];

      const newItem = sanitizeEvent({
        ...payload,
        id: res.id || Date.now(),
        cover_image: savedCover,
        photos_initialized: 1,
        photo_count: savedPhotos.length,
        photos: savedPhotos
      });
      list.unshift(newItem);
      saveLocalEvents(list);
      return { ...res, event: newItem };
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      console.warn("API unreachable, performing addEvent in localStorage:", e);
      const list = getLocalEvents();
      const localPhotos = cleanPhotosPayload
        .map((p, idx) => ({ id: Date.now() + idx, image_url: extractPhotoUrlString(p) }))
        .filter(p => p.image_url);
      const newItem = sanitizeEvent({
        ...payload,
        id: Date.now(),
        photos_initialized: 1,
        photo_count: localPhotos.length,
        photos: localPhotos
      });
      list.unshift(newItem);
      saveLocalEvents(list);
      return { success: true, id: newItem.id, offline: true, event: newItem };
    }
  },

  updateEvent: async (id, data) => {
    try {
      const res = await apiClient.put(`/gallery_events.php?id=${id}`, data);
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(id));
      if (idx !== -1) {
        list[idx] = sanitizeEvent({
          ...list[idx],
          ...data,
          photos_initialized: 1,
          ...(res?.cover_image !== undefined ? { cover_image: res.cover_image } : {})
        });
        saveLocalEvents(list);
      }
      return res;
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      console.warn("API unreachable, performing updateEvent in localStorage:", e);
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(id));
      if (idx !== -1) {
        list[idx] = sanitizeEvent({ ...list[idx], ...data, photos_initialized: 1 });
        saveLocalEvents(list);
        return { success: true, offline: true };
      }
      throw new Error("Event not found");
    }
  },

  deleteEvent: async (id) => {
    try {
      await apiClient.delete(`/gallery_events.php?id=${id}`);
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      console.warn("API unreachable, performing deleteEvent in localStorage:", e);
    }
    const list = getLocalEvents();
    const filtered = list.filter(ev => String(ev.id) !== String(id));
    saveLocalEvents(filtered);
    return { success: true };
  },

  addPhotosToEvent: async (eventId, photos) => {
    const items = Array.isArray(photos) ? photos : [];
    const binaryItems = [];
    const jsonItems = [];

    items.forEach((p) => {
      if (!p) return;
      if (typeof File !== 'undefined' && p instanceof File) {
        binaryItems.push({ blob: p, name: p.name || 'photo.jpg', url: '', caption: '' });
      } else if (typeof p === 'object' && p.blob && typeof Blob !== 'undefined' && p.blob instanceof Blob) {
        binaryItems.push({
          blob: p.blob,
          name: p.name || p.title || 'photo.jpg',
          url: p.url || p.cleanPath || p.image_url || '',
          caption: p.caption || ''
        });
      } else if (typeof p === 'string') {
        if (p.trim()) jsonItems.push(p.trim());
      } else if (typeof p === 'object') {
        const cleanUrl = p.cleanPath || p.url || p.image_url || '';
        if (cleanUrl) {
          jsonItems.push({
            name: p.name || p.title || '',
            url: cleanUrl,
            caption: p.caption || ''
          });
        }
      }
    });

    const cleanPhotosPayload = items
      .map(p => {
        if (typeof p === 'string') return p.trim();
        if (typeof p === 'object' && p !== null) {
          const url = p.cleanPath || p.url || p.image_url || '';
          return url ? { name: p.name || p.title || '', url, caption: p.caption || '' } : '';
        }
        return '';
      })
      .filter(Boolean);

    try {
      let insertedAll = [];
      let latestCount = null;

      // 1. Prefer compact binary multipart/form-data for file uploads from the user's computer
      if (binaryItems.length > 0) {
        const formData = new FormData();
        formData.append('event_id', String(eventId));
        binaryItems.forEach((item) => {
          formData.append('photos[]', item.blob, item.name || 'photo.jpg');
          formData.append('captions[]', item.caption || '');
        });

        try {
          const multipartRes = await apiClient.postForm('/gallery_events.php?action=add_photos', formData);
          if (Array.isArray(multipartRes?.photos) && multipartRes.photos.length > 0) {
            insertedAll = [...insertedAll, ...multipartRes.photos];
            if (multipartRes?.photo_count !== undefined && multipartRes?.photo_count !== null) {
              latestCount = Number(multipartRes.photo_count);
            }
          } else if (binaryItems.every(b => Boolean(b.url))) {
            // If server accepted request but saved 0 multipart files (e.g. upload_max_filesize), retry via compact JSON
            binaryItems.forEach((b) => {
              jsonItems.push({ name: b.name, url: b.url, caption: b.caption });
            });
          }
        } catch (mpErr) {
          // Graceful fallback to JSON base64 if server rejects multipart (400/413/415)
          if ([400, 413, 415].includes(mpErr?.status) && binaryItems.every(b => Boolean(b.url))) {
            binaryItems.forEach((b) => {
              jsonItems.push({ name: b.name, url: b.url, caption: b.caption });
            });
          } else {
            throw mpErr;
          }
        }
      }

      // 2. Upload any remaining URL or base64 items via JSON
      if (jsonItems.length > 0) {
        const jsonRes = await apiClient.post('/gallery_events.php?action=add_photos', {
          event_id: eventId,
          photos: jsonItems
        });
        if (Array.isArray(jsonRes?.photos)) {
          insertedAll = [...insertedAll, ...jsonRes.photos];
        }
        if (jsonRes?.photo_count !== undefined && jsonRes?.photo_count !== null) {
          latestCount = Number(jsonRes.photo_count);
        }
      }

      if ((binaryItems.length > 0 || jsonItems.length > 0) && insertedAll.length === 0) {
        const err = new Error('The server did not save the uploaded photos. Please check PHP upload permissions or limits.');
        err.isApiError = true;
        err.status = 500;
        throw err;
      }

      const inserted = insertedAll.length > 0
        ? insertedAll
        : cleanPhotosPayload.map((p, index) => ({ id: Date.now() + index, image_url: extractPhotoUrlString(p) }));

      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1) {
        const currentPhotos = Array.isArray(list[idx].photos) ? list[idx].photos : [];
        const updatedPhotos = [...currentPhotos, ...inserted];
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: updatedPhotos,
          photo_count: latestCount !== null ? latestCount : updatedPhotos.length
        });
        saveLocalEvents(list);
      }

      return {
        success: true,
        photos: inserted,
        photo_count: latestCount !== null ? latestCount : inserted.length
      };
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      console.warn("API unreachable, performing addPhotosToEvent in localStorage:", e);
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1) {
        const currentPhotos = Array.isArray(list[idx].photos) ? list[idx].photos : [];
        const newPhotoObjects = cleanPhotosPayload
          .map((p, index) => ({ id: Date.now() + index, image_url: extractPhotoUrlString(p) }))
          .filter(p => p.image_url);
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: [...currentPhotos, ...newPhotoObjects],
          photo_count: currentPhotos.length + newPhotoObjects.length
        });
        saveLocalEvents(list);
        return { success: true, offline: true, photos: newPhotoObjects };
      }
      throw new Error("Event not found");
    }
  },

  clearAlbumPhotos: async (eventId) => {
    try {
      const res = await apiClient.delete(`/gallery_events.php?action=clear_album_photos&event_id=${eventId}`);
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1) {
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: [],
          photo_count: 0
        });
        saveLocalEvents(list);
      }
      return res;
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1) {
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: [],
          photo_count: 0
        });
        saveLocalEvents(list);
      }
      return { success: true, photo_count: 0, offline: true };
    }
  },

  deletePhotosFromEvent: async (photoIds, eventId) => {
    const ids = (Array.isArray(photoIds) ? photoIds : []).map(id => Number(id)).filter(Boolean);
    if (ids.length === 0) return { success: true, deleted_ids: [] };

    try {
      const res = await apiClient.post('/gallery_events.php?action=delete_photos', {
        event_id: eventId,
        photo_ids: ids
      });

      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1 && Array.isArray(list[idx].photos)) {
        const idSet = new Set(ids.map(String));
        const remaining = list[idx].photos.filter(p => !idSet.has(String(p.id)));
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: remaining,
          photo_count: res?.photo_count !== undefined && res?.photo_count !== null ? Number(res.photo_count) : remaining.length
        });
        saveLocalEvents(list);
      }
      return res;
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        if (e?.status === 400 || e?.status === 404 || e?.status === 405) {
          for (const pid of ids) {
            await galleryService.deletePhotoFromEvent(pid, eventId);
          }
          return { success: true, deleted_ids: ids };
        }
        throw e;
      }
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1 && Array.isArray(list[idx].photos)) {
        const idSet = new Set(ids.map(String));
        const remaining = list[idx].photos.filter(p => !idSet.has(String(p.id)));
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: remaining,
          photo_count: remaining.length
        });
        saveLocalEvents(list);
      }
      return { success: true, deleted_ids: ids, offline: true };
    }
  },

  deletePhotoFromEvent: async (photoId, eventId) => {
    try {
      await apiClient.delete(`/gallery_events.php?action=delete_photo&photo_id=${photoId}`);
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      console.warn("API unreachable, performing deletePhotoFromEvent in localStorage:", e);
    }

    const list = getLocalEvents();
    if (eventId) {
      const idx = list.findIndex(ev => String(ev.id) === String(eventId));
      if (idx !== -1) {
        const currentPhotos = Array.isArray(list[idx].photos) ? list[idx].photos : [];
        const remaining = currentPhotos.filter(p => String(p.id) !== String(photoId));
        list[idx] = sanitizeEvent({
          ...list[idx],
          photos_initialized: 1,
          photos: remaining,
          photo_count: remaining.length
        });
        saveLocalEvents(list);
      }
    } else {
      for (let i = 0; i < list.length; i++) {
        if (Array.isArray(list[i].photos) && list[i].photos.some(p => String(p.id) === String(photoId))) {
          const remaining = list[i].photos.filter(p => String(p.id) !== String(photoId));
          list[i] = sanitizeEvent({
            ...list[i],
            photos_initialized: 1,
            photos: remaining,
            photo_count: remaining.length
          });
          break;
        }
      }
      saveLocalEvents(list);
    }
    return { success: true };
  },

  // General Showcase Gallery Methods (MySQL persisted, zero old placeholders)
  getShowcaseItems: async () => {
    try {
      const data = await apiClient.get('/gallery_events.php?scope=showcase');
      if (Array.isArray(data)) {
        saveLocalShowcase(data);
        return data;
      }
      return [];
    } catch (e) {
      console.warn("API unavailable for showcase items, using local cache:", e);
      return getLocalShowcase();
    }
  },

  addShowcaseItem: async (item) => {
    try {
      let res;
      if (item?.blob && typeof Blob !== 'undefined' && item.blob instanceof Blob) {
        const formData = new FormData();
        formData.append('file', item.blob, item.name || 'showcase.jpg');
        formData.append('caption', item.caption || '');
        formData.append('category', item.category || 'clinic');
        formData.append('type', item.type || 'photo');
        res = await apiClient.postForm('/gallery_events.php?scope=showcase', formData);
      } else {
        res = await apiClient.post('/gallery_events.php?scope=showcase', {
          url: item.url,
          caption: item.caption || '',
          category: item.category || 'clinic',
          type: item.type || 'photo'
        });
      }
      const list = getLocalShowcase();
      const created = res?.item || { ...item, id: Date.now() };
      const next = [created, ...list];
      saveLocalShowcase(next);
      return created;
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      const list = getLocalShowcase();
      const id = Math.max(0, ...list.map(i => Number(i.id) || 0)) + 1;
      const created = { url: item.url, caption: item.caption || '', category: item.category || 'clinic', type: item.type || 'photo', id };
      saveLocalShowcase([created, ...list]);
      return created;
    }
  },

  updateShowcaseItem: async (id, item) => {
    try {
      const res = await apiClient.put(`/gallery_events.php?scope=showcase&id=${id}`, {
        url: item.url,
        caption: item.caption || '',
        category: item.category || 'clinic',
        type: item.type || 'photo'
      });
      const list = getLocalShowcase();
      const updated = res?.item || { ...item, id };
      const next = list.map(i => (String(i.id) === String(id) ? { ...i, ...updated } : i));
      saveLocalShowcase(next);
      return updated;
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      const list = getLocalShowcase();
      const next = list.map(i => (String(i.id) === String(id) ? { ...i, ...item } : i));
      saveLocalShowcase(next);
      return { ...item, id };
    }
  },

  deleteShowcaseItem: async (id) => {
    try {
      await apiClient.delete(`/gallery_events.php?scope=showcase&id=${id}`);
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
    }
    const list = getLocalShowcase();
    const next = list.filter(i => String(i.id) !== String(id));
    saveLocalShowcase(next);
    return { success: true };
  }
};
