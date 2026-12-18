import { apiClient } from "./api";

// Shared Technology Gallery Unit Tabs (4 tabs: All + 3 clinical units)
export const TECHNOLOGY_UNITS = [
  { id: 'all', label: 'All Units', shortLabel: 'All' },
  { id: 'dental-unit', label: 'Dental Unit', shortLabel: 'Dental Unit' },
  { id: 'cosmetic-unit', label: 'Cosmetic Unit', shortLabel: 'Cosmetic Unit' },
  { id: 'body-contouring-unit', label: 'Body Contouring Unit', shortLabel: 'Body Contouring Unit' }
];

export const SELECTABLE_TECHNOLOGY_UNITS = TECHNOLOGY_UNITS.filter((u) => u.id !== 'all');

export const normalizeTechnologyUnit = (raw) => {
  const val = String(raw || '').toLowerCase().trim();
  if (val === 'cosmetic' || val === 'cosmetic-unit' || val.includes('cosmetic') || val.includes('skin') || val.includes('laser')) {
    return 'cosmetic-unit';
  }
  if (val === 'body' || val === 'body-contouring' || val === 'body-contouring-unit' || val.includes('body') || val.includes('contour')) {
    return 'body-contouring-unit';
  }
  return 'dental-unit';
};

export const getTechnologyUnitLabel = (unitId) => {
  const clean = normalizeTechnologyUnit(unitId);
  return SELECTABLE_TECHNOLOGY_UNITS.find((u) => u.id === clean)?.label || 'Dental Unit';
};

const TECH_STORAGE_KEY = 'jerush_technology_gallery';

const sanitizeTechPhoto = (item) => {
  if (!item) return null;
  const cleanUrl = normalizeImageUrl(item.image_url || item.url || '');
  if (!cleanUrl) return null;
  return {
    ...item,
    id: item.id,
    image_url: cleanUrl,
    unit: normalizeTechnologyUnit(item.unit || item.category),
    caption: typeof item.caption === 'string' ? item.caption.trim() : '',
    is_home_cover: item.is_home_cover === true || Number(item.is_home_cover) === 1
  };
};

const getLocalTechPhotos = () => {
  try {
    const raw = localStorage.getItem(TECH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(sanitizeTechPhoto).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const saveLocalTechPhotos = (list) => {
  try {
    const clean = (Array.isArray(list) ? list : []).map(sanitizeTechPhoto).filter(Boolean);
    localStorage.setItem(TECH_STORAGE_KEY, JSON.stringify(clean));
  } catch (e) {
    console.warn('localStorage quota exceeded saving technology gallery cache:', e);
  }
};

const notifyTechGalleryUpdated = (list) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jerush_tech_gallery_updated', { detail: list }));
  }
};

// Generate clean SEO-friendly URL slug from an event object or title
export const toEventSlug = (titleOrEvent, fallbackId = '') => {
  const title = typeof titleOrEvent === 'object' && titleOrEvent !== null
    ? (titleOrEvent.title || '')
    : String(titleOrEvent || '');
  const id = typeof titleOrEvent === 'object' && titleOrEvent !== null
    ? (titleOrEvent.id ?? fallbackId)
    : fallbackId;
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || (id ? `event-${id}` : 'event');
};

// Determine whether an error represents offline / unreachable API vs real auth/validation/SQL error
const shouldFallbackToLocal = (err) => {
  if (!err) return true;
  if (err.isApiError && [400, 401, 403, 404, 500].includes(err.status)) {
    return false;
  }
  return true;
};

export const buildUploadChunks = (binaryItems, maxCount = 3, maxBytes = 1200000) => {
  const chunks = [];
  let current = [];
  let currentBytes = 0;

  for (const item of binaryItems) {
    const size = Number(item?.blob?.size || 0);
    if (current.length > 0 && (current.length >= maxCount || currentBytes + size > maxBytes)) {
      chunks.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(item);
    currentBytes += size;
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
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

  const normalizedStatus = String(event.status || 'published').trim().toLowerCase() === 'draft'
    ? 'draft'
    : 'published';

  return {
    ...event,
    status: normalizedStatus,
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
  getEvents: async ({ includeDrafts = false } = {}) => {
    const cacheBust = `_t=${Date.now()}`;
    const query = includeDrafts ? `?admin=1&${cacheBust}` : `?${cacheBust}`;
    try {
      const data = await apiClient.get(`/gallery_events.php${query}`);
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
        if (includeDrafts) {
          saveLocalEvents(sanitized);
          return sanitized;
        }
        return sanitized.filter(ev => ev.status !== 'draft');
      }
      return [];
    } catch (e) {
      console.warn("API unavailable for getEvents, using local cache:", e);
      const local = getLocalEvents();
      return includeDrafts ? local : local.filter(ev => ev.status !== 'draft');
    }
  },

  getAdminEvents: async () => {
    return galleryService.getEvents({ includeDrafts: true });
  },

  getEventById: async (id, { includeDrafts = false } = {}) => {
    const cacheBust = `_t=${Date.now()}`;
    const adminPart = includeDrafts ? '&admin=1' : '';
    try {
      const data = await apiClient.get(`/gallery_events.php?id=${id}${adminPart}&${cacheBust}`);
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
      if (e?.status === 404 && !includeDrafts) {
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
    const normalizedPayload = {
      ...data,
      status: String(data?.status || 'published').trim().toLowerCase() === 'draft' ? 'draft' : 'published'
    };
    try {
      let res;
      try {
        // Prefer POST ?action=update_event (never blocked by shared-hosting firewalls/WAFs)
        res = await apiClient.post(`/gallery_events.php?action=update_event&id=${id}`, normalizedPayload);
      } catch (postErr) {
        if (postErr?.status === 400 || postErr?.status === 404 || postErr?.status === 405) {
          res = await apiClient.put(`/gallery_events.php?id=${id}`, normalizedPayload);
        } else {
          throw postErr;
        }
      }
      const list = getLocalEvents();
      const idx = list.findIndex(ev => String(ev.id) === String(id));
      if (idx !== -1) {
        list[idx] = sanitizeEvent({
          ...list[idx],
          ...normalizedPayload,
          photos_initialized: 1,
          ...(res?.cover_image !== undefined ? { cover_image: res.cover_image } : {}),
          ...(res?.status !== undefined ? { status: res.status } : {})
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
        list[idx] = sanitizeEvent({ ...list[idx], ...normalizedPayload, photos_initialized: 1 });
        saveLocalEvents(list);
        return { success: true, offline: true };
      }
      throw new Error("Event not found");
    }
  },

  deleteEvent: async (id) => {
    try {
      try {
        await apiClient.post(`/gallery_events.php?action=delete_event&id=${id}`, { id });
      } catch (postErr) {
        if (postErr?.status === 400 || postErr?.status === 404 || postErr?.status === 405) {
          await apiClient.delete(`/gallery_events.php?id=${id}`);
        } else {
          throw postErr;
        }
      }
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
          url: p.fallbackDataUrl || p.url || p.cleanPath || p.image_url || '',
          caption: p.caption || ''
        });
      } else if (typeof p === 'string') {
        if (p.trim()) jsonItems.push(p.trim());
      } else if (typeof p === 'object') {
        const cleanUrl = p.fallbackDataUrl || p.cleanPath || p.url || p.image_url || '';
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
          const url = p.fallbackDataUrl || p.cleanPath || p.url || p.image_url || '';
          return url ? { name: p.name || p.title || '', url, caption: p.caption || '' } : '';
        }
        return '';
      })
      .filter(Boolean);

    try {
      let insertedAll = [];
      let latestCount = null;

      const sendEventMultipartChunk = async (chunk) => {
        const formData = new FormData();
        formData.append('event_id', String(eventId));
        chunk.forEach((item) => {
          formData.append('photos[]', item.blob, item.name || 'photo.jpg');
          formData.append('captions[]', item.caption || '');
        });
        const multipartRes = await apiClient.postForm('/gallery_events.php?action=add_photos', formData);
        if (Array.isArray(multipartRes?.photos) && multipartRes.photos.length > 0) {
          insertedAll = [...insertedAll, ...multipartRes.photos];
          if (multipartRes?.photo_count !== undefined && multipartRes?.photo_count !== null) {
            latestCount = Number(multipartRes.photo_count);
          }
          return true;
        }
        return false;
      };

      // 1. Prefer size-aware binary multipart/form-data batches
      if (binaryItems.length > 0) {
        const chunks = buildUploadChunks(binaryItems, 3, 1200000);
        for (const chunk of chunks) {
          try {
            const ok = await sendEventMultipartChunk(chunk);
            if (!ok) {
              if (chunk.length > 1) {
                for (const singleItem of chunk) {
                  const singleOk = await sendEventMultipartChunk([singleItem]);
                  if (!singleOk && singleItem.url) {
                    jsonItems.push({ name: singleItem.name, url: singleItem.url, caption: singleItem.caption });
                  }
                }
              } else if (chunk[0].url) {
                jsonItems.push({ name: chunk[0].name, url: chunk[0].url, caption: chunk[0].caption });
              }
            }
          } catch (mpErr) {
            if (chunk.length > 1 && [400, 413, 415, 500, 502, 503, 504].includes(mpErr?.status)) {
              for (const singleItem of chunk) {
                try {
                  const singleOk = await sendEventMultipartChunk([singleItem]);
                  if (!singleOk && singleItem.url) {
                    jsonItems.push({ name: singleItem.name, url: singleItem.url, caption: singleItem.caption });
                  }
                } catch (singleErr) {
                  if ([400, 413, 415].includes(singleErr?.status) && singleItem.url) {
                    jsonItems.push({ name: singleItem.name, url: singleItem.url, caption: singleItem.caption });
                  } else {
                    throw singleErr;
                  }
                }
              }
            } else if ([400, 413, 415].includes(mpErr?.status) && chunk.every(b => Boolean(b.url))) {
              chunk.forEach((b) => {
                jsonItems.push({ name: b.name, url: b.url, caption: b.caption });
              });
            } else {
              throw mpErr;
            }
          }
        }
      }

      // 2. Upload any remaining URL or fallback base64 items via JSON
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
      let res;
      try {
        res = await apiClient.post(`/gallery_events.php?action=clear_album_photos&event_id=${eventId}`, {
          event_id: eventId
        });
      } catch (postErr) {
        if (postErr?.status === 400 || postErr?.status === 404 || postErr?.status === 405) {
          res = await apiClient.delete(`/gallery_events.php?action=clear_album_photos&event_id=${eventId}`);
        } else {
          throw postErr;
        }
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
      try {
        await apiClient.post(`/gallery_events.php?action=delete_photo&photo_id=${photoId}`, {
          photo_id: photoId,
          event_id: eventId
        });
      } catch (postErr) {
        if (postErr?.status === 400 || postErr?.status === 404 || postErr?.status === 405) {
          await apiClient.delete(`/gallery_events.php?action=delete_photo&photo_id=${photoId}`);
        } else {
          throw postErr;
        }
      }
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

  // Advanced Technologies Gallery Methods (MySQL persisted under /uploads/technologies/, zero placeholder photos)
  getTechnologyPhotos: async () => {
    try {
      const data = await apiClient.get(`/gallery_events.php?scope=technologies&_t=${Date.now()}`);
      if (Array.isArray(data)) {
        const clean = data.map(sanitizeTechPhoto).filter(Boolean);
        saveLocalTechPhotos(clean);
        return clean;
      }
      return [];
    } catch (e) {
      console.warn('API unavailable for technology photos, using local cache:', e);
      return getLocalTechPhotos();
    }
  },

  addTechnologyPhotos: async (items, unit = 'dental-unit', onProgress) => {
    const cleanUnit = normalizeTechnologyUnit(unit);
    const listInput = Array.isArray(items) ? items : [items];
    const validItems = listInput.filter((it) => it && (it.blob || it.url || it.image_url));
    if (validItems.length === 0) return { success: true, items: [] };

    const binaryItems = validItems.filter((it) => it.blob && typeof Blob !== 'undefined' && it.blob instanceof Blob);
    const jsonItems = validItems.filter((it) => !(it.blob && typeof Blob !== 'undefined' && it.blob instanceof Blob));

    const insertedAll = [];
    let processedCount = 0;

    try {
      // 1. Upload binary files in size-aware reliable batches via multipart/form-data
      const chunks = buildUploadChunks(binaryItems, 3, 1200000);
      const sendTechMultipartChunk = async (chunk) => {
        const formData = new FormData();
        formData.append('unit', cleanUnit);
        const captions = [];
        chunk.forEach((it, idx) => {
          formData.append('photos[]', it.blob, it.name || `tech_${Date.now()}_${idx}.jpg`);
          captions.push(it.caption || '');
        });
        formData.append('captions', JSON.stringify(captions));

        const res = await apiClient.postForm('/gallery_events.php?scope=technologies', formData);
        const returned = Array.isArray(res?.items) ? res.items : (res?.item ? [res.item] : []);
        insertedAll.push(...returned.map(sanitizeTechPhoto).filter(Boolean));
      };

      for (const chunk of chunks) {
        try {
          await sendTechMultipartChunk(chunk);
        } catch (mpErr) {
          if (chunk.length > 1 && [400, 413, 415, 500, 502, 503, 504].includes(mpErr?.status)) {
            for (const singleItem of chunk) {
              await sendTechMultipartChunk([singleItem]);
            }
          } else {
            throw mpErr;
          }
        }
        processedCount += chunk.length;
        if (typeof onProgress === 'function') {
          onProgress(processedCount, validItems.length);
        }
      }

      // 2. Upload any URL / base64 items via JSON
      if (jsonItems.length > 0) {
        const res = await apiClient.post('/gallery_events.php?scope=technologies', {
          unit: cleanUnit,
          photos: jsonItems.map((it) => ({
            url: it.image_url || it.url,
            name: it.name || '',
            caption: it.caption || '',
            unit: it.unit ? normalizeTechnologyUnit(it.unit) : cleanUnit
          }))
        });
        const returned = Array.isArray(res?.items) ? res.items : (res?.item ? [res.item] : []);
        insertedAll.push(...returned.map(sanitizeTechPhoto).filter(Boolean));
        processedCount += jsonItems.length;
        if (typeof onProgress === 'function') {
          onProgress(processedCount, validItems.length);
        }
      }

      if (insertedAll.length === 0) {
        const err = new Error('The server did not save the uploaded photo(s). Please check upload permissions.');
        err.isApiError = true;
        err.status = 500;
        throw err;
      }

      const prev = getLocalTechPhotos();
      const next = [...insertedAll.reverse(), ...prev];
      saveLocalTechPhotos(next);
      notifyTechGalleryUpdated(next);
      return { success: true, items: insertedAll };
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      // Offline dev-only local fallback when PHP server is unreachable
      const prev = getLocalTechPhotos();
      let maxId = prev.reduce((m, it) => Math.max(m, Number(it.id) || 0), 0);
      const localCreated = validItems
        .map((it) =>
          sanitizeTechPhoto({
            id: ++maxId,
            image_url: it.image_url || it.url,
            unit: cleanUnit,
            caption: it.caption || '',
            is_home_cover: false
          })
        )
        .filter(Boolean);
      const next = [...localCreated.reverse(), ...prev];
      saveLocalTechPhotos(next);
      notifyTechGalleryUpdated(next);
      if (typeof onProgress === 'function') onProgress(validItems.length, validItems.length);
      return { success: true, offline: true, items: localCreated };
    }
  },

  updateTechnologyPhoto: async (id, data) => {
    const hasCoverFlag = Boolean(data) && Object.prototype.hasOwnProperty.call(data, 'is_home_cover');
    const payload = {
      unit: normalizeTechnologyUnit(data.unit),
      caption: typeof data.caption === 'string' ? data.caption.trim() : '',
      ...(hasCoverFlag ? { is_home_cover: data.is_home_cover ? 1 : 0 } : {}),
      ...(data.image_url || data.url ? { image_url: data.image_url || data.url } : {})
    };

    const mergeUpdated = (list, updatedItem) => {
      const targetUnit = normalizeTechnologyUnit(updatedItem.unit);
      const isPinned = updatedItem.is_home_cover === true || Number(updatedItem.is_home_cover) === 1;
      return list.map((it) => {
        if (String(it.id) === String(id)) {
          const movedUnit = normalizeTechnologyUnit(it.unit) !== targetUnit;
          const nextCover = hasCoverFlag || Object.prototype.hasOwnProperty.call(updatedItem, 'is_home_cover')
            ? isPinned
            : (movedUnit ? false : Boolean(it.is_home_cover));
          return { ...it, ...updatedItem, unit: targetUnit, is_home_cover: nextCover };
        }
        if (isPinned && normalizeTechnologyUnit(it.unit) === targetUnit) {
          return { ...it, is_home_cover: false };
        }
        return it;
      });
    };

    try {
      let res;
      try {
        res = await apiClient.post(`/gallery_events.php?scope=technologies&action=update&id=${id}`, payload);
      } catch (postErr) {
        if (postErr?.status === 401 || postErr?.status === 403) throw postErr;
        res = await apiClient.put(`/gallery_events.php?scope=technologies&id=${id}`, payload);
      }
      const updated = sanitizeTechPhoto(res?.item || { ...payload, id });
      const prev = getLocalTechPhotos();
      const next = mergeUpdated(prev, updated || { ...payload, id });
      saveLocalTechPhotos(next);
      notifyTechGalleryUpdated(next);
      return updated;
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      const prev = getLocalTechPhotos();
      const next = mergeUpdated(prev, { id, ...payload });
      saveLocalTechPhotos(next);
      notifyTechGalleryUpdated(next);
      return { id, ...payload, ...(hasCoverFlag ? { is_home_cover: Boolean(data.is_home_cover) } : {}) };
    }
  },

  setTechnologyHomeCover: async (id, { unit, active = true } = {}) => {
    const wantCover = Boolean(active);
    const applyToCache = (list, resolvedUnit, resolvedFlag) => {
      const cleanUnit = resolvedUnit ? normalizeTechnologyUnit(resolvedUnit) : null;
      const targetRow = list.find((it) => String(it.id) === String(id));
      const unitToUpdate = cleanUnit || (targetRow ? normalizeTechnologyUnit(targetRow.unit) : null);
      if (!unitToUpdate) return list;
      return list.map((it) => {
        if (normalizeTechnologyUnit(it.unit) !== unitToUpdate) return it;
        return {
          ...it,
          is_home_cover: resolvedFlag && String(it.id) === String(id)
        };
      });
    };

    try {
      const res = await apiClient.post(`/gallery_events.php?scope=technologies&action=set_home_cover&id=${id}`, {
        id: Number(id),
        is_home_cover: wantCover ? 1 : 0
      });
      const updatedItem = res?.item ? sanitizeTechPhoto(res.item) : null;
      const resolvedUnit = updatedItem?.unit || unit;
      const resolvedFlag = updatedItem ? updatedItem.is_home_cover : wantCover;
      const prev = getLocalTechPhotos();
      const next = applyToCache(prev, resolvedUnit, resolvedFlag);
      saveLocalTechPhotos(next);
      notifyTechGalleryUpdated(next);
      return {
        success: true,
        item: updatedItem || { id, unit: resolvedUnit ? normalizeTechnologyUnit(resolvedUnit) : 'dental-unit', is_home_cover: resolvedFlag }
      };
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
      const prev = getLocalTechPhotos();
      const next = applyToCache(prev, unit, wantCover);
      saveLocalTechPhotos(next);
      notifyTechGalleryUpdated(next);
      return { success: true, offline: true, item: { id, unit: unit ? normalizeTechnologyUnit(unit) : 'dental-unit', is_home_cover: wantCover } };
    }
  },

  deleteTechnologyPhoto: async (id) => {
    try {
      try {
        await apiClient.post(`/gallery_events.php?scope=technologies&action=delete&id=${id}`, { id });
      } catch (postErr) {
        if (postErr?.status === 400 || postErr?.status === 404 || postErr?.status === 405) {
          await apiClient.delete(`/gallery_events.php?scope=technologies&id=${id}`);
        } else {
          throw postErr;
        }
      }
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
    }
    const prev = getLocalTechPhotos();
    const next = prev.filter((it) => String(it.id) !== String(id));
    saveLocalTechPhotos(next);
    notifyTechGalleryUpdated(next);
    return { success: true };
  },

  deleteTechnologyPhotos: async (ids) => {
    const cleanIds = (Array.isArray(ids) ? ids : []).map((v) => Number(v)).filter(Boolean);
    if (cleanIds.length === 0) return { success: true, deleted_ids: [] };
    try {
      await apiClient.post('/gallery_events.php?scope=technologies&action=bulk_delete', { ids: cleanIds });
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
    }
    const idSet = new Set(cleanIds.map(String));
    const prev = getLocalTechPhotos();
    const next = prev.filter((it) => !idSet.has(String(it.id)));
    saveLocalTechPhotos(next);
    notifyTechGalleryUpdated(next);
    return { success: true, deleted_ids: cleanIds };
  },

  clearTechnologyPhotos: async (unit = 'all') => {
    const unitParam = unit && unit !== 'all' ? normalizeTechnologyUnit(unit) : 'all';
    try {
      await apiClient.post(`/gallery_events.php?scope=technologies&action=clear_all&unit=${unitParam}`, { unit: unitParam });
    } catch (e) {
      if (!shouldFallbackToLocal(e)) {
        throw e;
      }
    }
    const prev = getLocalTechPhotos();
    const next = unitParam === 'all' ? [] : prev.filter((it) => it.unit !== unitParam);
    saveLocalTechPhotos(next);
    notifyTechGalleryUpdated(next);
    return { success: true };
  },

  // General Showcase Gallery Methods (legacy reference)
  getShowcaseItems: async () => {
    try {
      const data = await apiClient.get(`/gallery_events.php?scope=showcase&_t=${Date.now()}`);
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

export const resolveEventFallbackCover = (eventOrTitle) => {
  const raw = typeof eventOrTitle === 'string'
    ? eventOrTitle
    : `${eventOrTitle?.title || ''} ${eventOrTitle?.slug || ''}`;
  const t = raw.toLowerCase();

  if (/\b(x-?mas|christmas|joyful)\b/.test(t)) {
    return '/images/events/x-mas-24/joyful-xmas-24-banner.webp';
  }
  if (/\b(estrella|bethlehem)\b/.test(t)) {
    return '/images/events/estrella-25/estrella-25-christmas-banner.webp';
  }
  if (/\b(crescita|anniversary)\b/.test(t)) {
    return '/images/events/crescita-23/crescita-23-anniversary-banner.webp';
  }
  if (/\b(jerushaligne|aligner|technology\s*units?)\b/.test(t)) {
    return '/images/events/jerushaligne-opening-event/jerushaligne-opening-banner.webp';
  }
  if (/\b(bladbin|birthday|chairman)\b/.test(t)) {
    return '/images/events/dr-bladbin-birthday/jerush-all-team-thuckalay.webp';
  }
  if (/\bonam\b/.test(t)) {
    return '/images/events/onam-2025/jerush-family-group-shoot.webp';
  }
  if (/\b(camp|medical)\b/.test(t)) {
    return '/images/events/medical-camp/free-community-medical-camp-group-photo.webp';
  }
  return '/images/events/jerushaligne-opening-event/jerushaligne-opening-banner.webp';
};

const TECH_EQUIPMENT_BY_STEM = {
  'cryolipolysis-body-contouring-machine': '/images/equipments/body/cryolipolysis-body-contouring-machine.webp',
  'cryolipolysis-rf-console-system': '/images/equipments/body/cryolipolysis-rf-console-system.webp',
  'cryolipolysis-rf-console': '/images/equipments/body/cryolipolysis-rf-Console.webp',
  'pico-laser-machine-full-view': '/images/equipments/cosmetic/pico-laser-machine-full-view.webp',
  'pico-laser-machine': '/images/equipments/cosmetic/pico-laser-machine.webp',
  'rf-cautery-long-view': '/images/equipments/cosmetic/rf-cautery-long-view.webp',
  'rosch-rf-cautery-machine': '/images/equipments/cosmetic/rosch-rf-cautery-machine.webp',
  'advance-dental-chair': '/images/equipments/dental/advance-dental-chair.webp',
  'cbct-room': '/images/equipments/dental/cbct-room.webp',
  'cerec-primemill-dental-milling-machine': '/images/equipments/dental/cerec-primemill-dental-milling-machine.webp',
  'clear-aligner-manufacturing-unit': '/images/equipments/dental/clear-aligner-manufacturing-unit.webp',
  'creec-left-close-view': '/images/equipments/dental/creec-left-close-view.webp',
  'creec-teeth-manufacturing-machine': '/images/equipments/dental/creec-teeth-manufacturing-machine.webp',
  'dental-chair': '/images/equipments/dental/dental-chair.webp',
  'dental-clinic-unit': '/images/equipments/dental/dental-clinic-unit.webp',
  'dental-milling-unit': '/images/equipments/dental/dental-milling-unit.webp',
  'dental-sintering-unit': '/images/equipments/dental/dental-sintering-unit.webp',
  'fujifilm-drypix-touchscreen-control-panel': '/images/equipments/dental/fujifilm-dryPix-touchscreen-control-panel.webp',
  'fujifilm-frypix-edge-printer': '/images/equipments/dental/fujifilm-fryPix-edge-printer.webp',
  'glazing-unit-close-view': '/images/equipments/dental/glazing-unit-close-view.webp',
  'metal-zirconia-milling-unit': '/images/equipments/dental/metal-zirconia-milling-unit.webp',
  'mini-ray-back-view': '/images/equipments/dental/mini-ray-back-view.webp',
  'mini-ray-digital-control-panel': '/images/equipments/dental/mini-ray-digital-control-panel.webp',
  'mini-x-ray-device': '/images/equipments/dental/mini-x-ray-device.webp',
  'modern-dental-clinic-operatory': '/images/equipments/dental/modern-dental-clinic-operatory.webp',
  'modern-dental-space': '/images/equipments/dental/modern-dental-space.webp',
  'pediatric-dental-department-room': '/images/equipments/dental/pediatric-dental-department-room.webp',
  'x-ray-device-on-countertop': '/images/equipments/dental/x-Ray-device-on-countertop.webp',
  'zirconia-gazing-unit': '/images/equipments/dental/zirconia-gazing-unit.webp',
  'zirconia-milling-control-panel': '/images/equipments/dental/zirconia-milling-control-panel.webp',
  'zirconia-milling-machine': '/images/equipments/dental/zirconia-milling-machine.webp'
};

export const resolveTechnologyFallbackImage = (photoOrUrl) => {
  const raw = typeof photoOrUrl === 'string'
    ? photoOrUrl
    : (photoOrUrl?.image_url || photoOrUrl?.url || '');
  const clean = String(raw || '').split('?')[0].split('#')[0];
  const base = clean.split('/').pop() || '';
  const noExt = base.replace(/\.[^.]+$/, '');
  const stem = noExt.replace(/_\d{6,}(?:_[a-f0-9]+)?$/i, '').toLowerCase();
  if (stem && TECH_EQUIPMENT_BY_STEM[stem]) {
    return TECH_EQUIPMENT_BY_STEM[stem];
  }
  const unit = String(photoOrUrl?.unit || '').toLowerCase();
  if (unit.includes('cosmetic')) return TECH_EQUIPMENT_BY_STEM['pico-laser-machine'];
  if (unit.includes('body')) return TECH_EQUIPMENT_BY_STEM['cryolipolysis-body-contouring-machine'];
  return TECH_EQUIPMENT_BY_STEM['cbct-room'];
};
