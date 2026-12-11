import { apiClient } from './api';
import { DEFAULT_MILESTONES } from '../data/milestonesData';
import { normalizeImageUrl, buildUploadChunks } from './galleryService';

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

  // Ensure strictly unique photo IDs across the array so deletes and React keys never collide
  const usedIds = new Set();
  let maxId = 0;
  photos.forEach((p) => {
    const n = Number(p.id);
    if (Number.isFinite(n) && n > maxId) maxId = n;
  });
  let fallbackId = maxId + 1;
  photos = photos.map((p) => {
    let pid = p.id;
    if (pid === undefined || pid === null || pid === '' || usedIds.has(String(pid))) {
      while (usedIds.has(String(fallbackId))) fallbackId += 1;
      pid = fallbackId++;
    }
    usedIds.add(String(pid));
    return { ...p, id: pid };
  });

  let cover = normalizeImageUrl(item.cover_image || item.image || '');
  if (!cover && photos.length > 0) {
    cover = photos[0].image_url;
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
  const normalized = (Array.isArray(list) ? list : [])
    .map((m, i) => normalizeMilestone(m, i))
    .filter(Boolean)
    .sort((a, b) => (a.sort_order - b.sort_order) || (Number(a.id) - Number(b.id)));
  try {
    localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(MILESTONES_INIT_KEY, '1');
  } catch (e) {
    console.warn('localStorage quota exceeded saving milestones, compacting cache:', e);
    try {
      const compact = normalized.map((m) => ({
        ...m,
        cover_image: String(m.cover_image || '').startsWith('data:') && String(m.cover_image).length > 100000 ? '' : m.cover_image,
        photos: Array.isArray(m.photos)
          ? m.photos.filter((p) => !String(p.image_url || '').startsWith('data:') || String(p.image_url || '').length <= 100000)
          : []
      }));
      localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(compact));
      localStorage.setItem(MILESTONES_INIT_KEY, '1');
    } catch (innerEx) {
      console.warn('Could not cache compact milestones in localStorage:', innerEx);
    }
  }
  if (broadcast) notifyMilestonesUpdated(normalized);
  return normalized;
};

// Fall back to local cache ONLY when API endpoint is offline/not yet deployed (non-JSON / 404 / 502)
const shouldFallbackToLocal = (err) => {
  if (!err) return true;
  if (err.isApiError && [400, 401, 403, 405, 500].includes(err.status)) {
    return false;
  }
  return true;
};

// Detect when the server is running an older milestones.php without ?action=upload_photos / delete_photos / clear_photos
const isUnsupportedMilestoneActionError = (err) => {
  if (!err || !err.isApiError) return false;
  if ([404, 405].includes(err.status)) return true;
  if (err.status === 400 && /year and title are required/i.test(String(err.message || ''))) {
    return true;
  }
  return false;
};

const resolveMilestoneBaseForFallback = async (milestoneId, milestoneSnapshot = null) => {
  if (milestoneSnapshot && milestoneSnapshot.year && milestoneSnapshot.title) {
    return normalizeMilestone({ ...milestoneSnapshot, id: milestoneId });
  }
  try {
    const serverList = await milestoneService.getAdminMilestones();
    const matched = (serverList || []).find((m) => String(m.id) === String(milestoneId));
    if (matched && matched.year && matched.title) {
      return matched;
    }
  } catch {
    // Ignore and inspect localStorage cache
  }
  const local = getLocalMilestones().find((m) => String(m.id) === String(milestoneId));
  if (local && local.year && local.title) {
    return local;
  }
  return null;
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

  createMilestone: async (payload, onProgress = null) => {
    const rawPhotos = Array.isArray(payload?.photos) ? payload.photos : [];
    const hasBinaryOrMany = rawPhotos.some((p) => p && typeof p === 'object' && p.blob) || rawPhotos.length > 3;
    const initialCover = payload?.cover_blob ? '' : normalizeImageUrl(payload?.cover_image || '');
    const createBody = {
      year: String(payload?.year || '').trim(),
      title: String(payload?.title || '').trim(),
      subtitle: String(payload?.subtitle || '').trim(),
      description: String(payload?.description || '').trim(),
      cover_image: initialCover,
      photos: hasBinaryOrMany ? [] : rawPhotos.map((p, idx) => sanitizeMilestonePhoto(p, idx)).filter(Boolean),
      sort_order: payload?.sort_order ? Number(payload.sort_order) : undefined,
      is_visible: payload?.is_visible !== false
    };

    try {
      const res = await apiClient.post('/milestones.php', createBody);
      let created = res?.milestone ? normalizeMilestone(res.milestone) : normalizeMilestone(createBody);

      if (payload?.cover_blob && created?.id) {
        const fd = new FormData();
        fd.append('year', createBody.year);
        fd.append('title', createBody.title);
        fd.append('cover_image', payload.cover_blob, payload.cover_name || 'cover.jpg');
        const updRes = await apiClient.postForm(`/milestones.php?action=update&id=${created.id}`, fd);
        if (updRes?.milestone) {
          created = normalizeMilestone(updRes.milestone);
        }
      }

      if (hasBinaryOrMany && rawPhotos.length > 0 && created?.id) {
        const upRes = await milestoneService.uploadMilestonePhotos(created.id, rawPhotos, onProgress);
        if (upRes?.milestone) {
          created = normalizeMilestone(upRes.milestone);
        }
        const coverMarkedIdx = rawPhotos.findIndex((p) => p && p.isCover);
        if (coverMarkedIdx >= 0 && upRes?.addedByInputIdx) {
          const uploadedTarget = upRes.addedByInputIdx[coverMarkedIdx];
          if (uploadedTarget?.image_url) {
            created = await milestoneService.updateMilestone(created.id, { cover_image: uploadedTarget.image_url });
          }
        }
      }

      const current = getLocalMilestones();
      const withoutDup = current.filter((m) => String(m.id) !== String(created.id));
      saveLocalMilestones([...withoutDup, created], true);
      return created;
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      const current = getLocalMilestones();
      const maxOrder = current.reduce((max, item) => Math.max(max, Number(item.sort_order) || 0), 0);
      const created = normalizeMilestone({
        ...createBody,
        photos: rawPhotos.map((p, idx) => sanitizeMilestonePhoto(p, idx)).filter(Boolean),
        id: Date.now(),
        sort_order: createBody.sort_order > 0 ? createBody.sort_order : maxOrder + 1
      });
      saveLocalMilestones([...current, created], true);
      return created;
    }
  },

  updateMilestone: async (id, payload) => {
    const current = getLocalMilestones();
    const existing = current.find((m) => String(m.id) === String(id)) || {};

    try {
      let res;
      if (payload?.cover_blob && typeof Blob !== 'undefined' && payload.cover_blob instanceof Blob) {
        const fd = new FormData();
        if (payload.year !== undefined) fd.append('year', String(payload.year));
        if (payload.title !== undefined) fd.append('title', String(payload.title));
        if (payload.subtitle !== undefined) fd.append('subtitle', String(payload.subtitle));
        if (payload.description !== undefined) fd.append('description', String(payload.description));
        if (payload.sort_order !== undefined) fd.append('sort_order', String(payload.sort_order));
        if (payload.is_visible !== undefined) fd.append('is_visible', payload.is_visible ? '1' : '0');
        fd.append('cover_image', payload.cover_blob, payload.cover_name || 'cover.jpg');
        if (Array.isArray(payload.photos)) {
          fd.append('photos', JSON.stringify(payload.photos));
        }
        res = await apiClient.postForm(`/milestones.php?action=update&id=${id}`, fd);
      } else {
        const apiBody = {};
        if (payload?.year !== undefined) apiBody.year = String(payload.year).trim();
        if (payload?.title !== undefined) apiBody.title = String(payload.title).trim();
        if (payload?.subtitle !== undefined) apiBody.subtitle = String(payload.subtitle).trim();
        if (payload?.description !== undefined) apiBody.description = String(payload.description).trim();
        if (payload?.sort_order !== undefined) apiBody.sort_order = Number(payload.sort_order);
        if (payload?.is_visible !== undefined) apiBody.is_visible = Boolean(payload.is_visible);
        if (payload?.keep_existing_cover) {
          apiBody.keep_existing_cover = true;
        } else if (payload?.cover_image !== undefined) {
          apiBody.cover_image = normalizeImageUrl(payload.cover_image);
        }
        if (Array.isArray(payload?.photos)) {
          apiBody.photos = payload.photos;
        }
        res = await apiClient.post(`/milestones.php?action=update&id=${id}`, apiBody);
      }

      const updated = res?.milestone
        ? normalizeMilestone(res.milestone)
        : normalizeMilestone({ ...existing, ...payload, id });
      const nextList = current.some((m) => String(m.id) === String(id))
        ? current.map((m) => (String(m.id) === String(id) ? updated : m))
        : [...current, updated];
      saveLocalMilestones(nextList, true);
      return updated;
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      const merged = normalizeMilestone({ ...existing, ...payload, id });
      const nextList = current.map((m) => (String(m.id) === String(id) ? merged : m));
      saveLocalMilestones(nextList, true);
      return merged;
    }
  },

  uploadMilestonePhotos: async (milestoneId, items, onProgress = null, milestoneSnapshot = null) => {
    const listInput = Array.isArray(items) ? items : [];
    const indexedItems = listInput.map((item, idx) => ({ item, idx })).filter(({ item }) => Boolean(item));
    const binaryEntries = [];
    const jsonEntries = [];

    indexedItems.forEach(({ item, idx }) => {
      if (typeof File !== 'undefined' && item instanceof File) {
        binaryEntries.push({ idx, blob: item, name: item.name || 'photo.jpg', url: '', caption: '' });
      } else if (typeof item === 'object' && item.blob && typeof Blob !== 'undefined' && item.blob instanceof Blob) {
        binaryEntries.push({
          idx,
          blob: item.blob,
          name: item.name || 'photo.jpg',
          url: item.fallbackDataUrl || item.image_url || item.url || '',
          caption: item.caption || ''
        });
      } else if (typeof item === 'string') {
        const clean = normalizeImageUrl(item);
        if (clean) jsonEntries.push({ idx, url: clean, caption: '', name: '' });
      } else if (typeof item === 'object') {
        const clean = normalizeImageUrl(item.fallbackDataUrl || item.image_url || item.url || '');
        if (clean) jsonEntries.push({ idx, url: clean, caption: item.caption || '', name: item.name || '' });
      }
    });

    const totalCount = binaryEntries.length + jsonEntries.length;
    if (totalCount === 0) {
      return { success: true, added: [], addedByInputIdx: {}, milestone: null };
    }

    const addedByInputIdx = {};
    const addedAll = [];
    let latestMilestone = null;
    let processedCount = 0;

    // Fallback for servers running older milestones.php: upload in compact batches of 3 via ?action=update
    const uploadViaLegacyUpdateBatches = async () => {
      const base = await resolveMilestoneBaseForFallback(milestoneId, milestoneSnapshot);
      if (!base) {
        const err = new Error('Please upload api/milestones.php or verify Year and Title are saved.');
        err.isApiError = true;
        err.status = 400;
        throw err;
      }
      let accumulated = Array.isArray(base.photos) ? [...base.photos] : [];
      let cover = base.cover_image || '';
      const legacyBatchSize = 3;

      for (let i = 0; i < indexedItems.length; i += legacyBatchSize) {
        const slice = indexedItems.slice(i, i + legacyBatchSize);
        const startCount = accumulated.length;
        const preparedSlice = slice.map(({ item, idx: origIdx }, offset) => {
          const rawUrl = typeof item === 'string'
            ? item
            : (item.fallbackDataUrl || item.image_url || item.url || '');
          return {
            id: Date.now() + origIdx + offset * 1000,
            image_url: rawUrl,
            caption: typeof item === 'object' && item?.caption ? item.caption : '',
            name: typeof item === 'object' && item?.name ? item.name : `photo_${origIdx}`
          };
        }).filter((entry) => Boolean(entry.image_url));

        const nextPhotos = [...accumulated, ...preparedSlice];
        const updated = await milestoneService.updateMilestone(milestoneId, {
          year: base.year,
          title: base.title,
          subtitle: base.subtitle || '',
          description: base.description || '',
          cover_image: cover || preparedSlice[0]?.image_url || '',
          sort_order: base.sort_order,
          is_visible: base.is_visible !== false,
          photos: nextPhotos
        });

        latestMilestone = updated;
        accumulated = Array.isArray(updated?.photos) ? updated.photos : nextPhotos;
        cover = updated?.cover_image || cover;

        const newlyReturned = accumulated.slice(startCount);
        slice.forEach(({ idx: origIdx }, pos) => {
          if (newlyReturned[pos]) {
            addedByInputIdx[origIdx] = newlyReturned[pos];
            addedAll.push(newlyReturned[pos]);
          }
        });

        processedCount += slice.length;
        if (typeof onProgress === 'function') {
          onProgress(Math.min(processedCount, totalCount), totalCount);
        }
      }

      return { success: true, added: addedAll, addedByInputIdx, milestone: latestMilestone };
    };

    const sendMultipartChunk = async (chunk) => {
      const fd = new FormData();
      fd.append('milestone_id', String(milestoneId));
      const captions = [];
      chunk.forEach((entry, pos) => {
        fd.append('photos[]', entry.blob, entry.name || `photo_${pos}.jpg`);
        captions.push(entry.caption || '');
      });
      fd.append('captions', JSON.stringify(captions));

      const res = await apiClient.postForm(`/milestones.php?action=upload_photos&id=${milestoneId}`, fd);
      const returned = Array.isArray(res?.added) ? res.added : [];
      if (returned.length === 0) {
        const emptyErr = new Error('Server did not save this batch of photos.');
        emptyErr.status = 500;
        emptyErr.isApiError = true;
        throw emptyErr;
      }
      returned.forEach((saved, pos) => {
        const originalIdx = chunk[pos]?.idx;
        if (originalIdx !== undefined) {
          addedByInputIdx[originalIdx] = saved;
        }
        addedAll.push(saved);
      });
      if (res?.milestone) {
        latestMilestone = normalizeMilestone(res.milestone);
      }
    };

    try {
      const binaryChunks = buildUploadChunks(binaryEntries, 3, 1200000);
      for (const chunk of binaryChunks) {
        try {
          await sendMultipartChunk(chunk);
        } catch (chunkErr) {
          if (isUnsupportedMilestoneActionError(chunkErr)) {
            return await uploadViaLegacyUpdateBatches();
          }
          // Retry single files one-by-one if a multi-file batch hit server/WAF/size limits
          if (chunk.length > 1 && shouldFallbackToLocal(chunkErr) === false && [400, 413, 415, 500, 502, 503, 504].includes(chunkErr?.status)) {
            for (const singleEntry of chunk) {
              try {
                await sendMultipartChunk([singleEntry]);
              } catch (singleErr) {
                if (isUnsupportedMilestoneActionError(singleErr)) {
                  return await uploadViaLegacyUpdateBatches();
                }
                if ([400, 413, 415].includes(singleErr?.status) && singleEntry.url) {
                  jsonEntries.push(singleEntry);
                } else {
                  throw singleErr;
                }
              }
            }
          } else if (chunk.length === 1 && [400, 413, 415].includes(chunkErr?.status) && chunk[0].url) {
            jsonEntries.push(chunk[0]);
          } else {
            throw chunkErr;
          }
        }
        processedCount += chunk.length;
        if (typeof onProgress === 'function') {
          onProgress(processedCount, totalCount);
        }
      }

      for (let i = 0; i < jsonEntries.length; i += 10) {
        const slice = jsonEntries.slice(i, i + 10);
        let res;
        try {
          res = await apiClient.post(`/milestones.php?action=upload_photos&id=${milestoneId}`, {
            id: milestoneId,
            photos: slice.map((entry) => ({ url: entry.url, caption: entry.caption, name: entry.name }))
          });
        } catch (jsonErr) {
          if (isUnsupportedMilestoneActionError(jsonErr)) {
            return await uploadViaLegacyUpdateBatches();
          }
          throw jsonErr;
        }
        const returned = Array.isArray(res?.added) ? res.added : [];
        returned.forEach((saved, pos) => {
          const originalIdx = slice[pos]?.idx;
          if (originalIdx !== undefined) {
            addedByInputIdx[originalIdx] = saved;
          }
          addedAll.push(saved);
        });
        if (res?.milestone) {
          latestMilestone = normalizeMilestone(res.milestone);
        }
        processedCount += slice.length;
        if (typeof onProgress === 'function') {
          onProgress(Math.min(processedCount, totalCount), totalCount);
        }
      }

      if (latestMilestone) {
        const current = getLocalMilestones();
        const nextList = current.some((m) => String(m.id) === String(milestoneId))
          ? current.map((m) => (String(m.id) === String(milestoneId) ? latestMilestone : m))
          : [...current, latestMilestone];
        saveLocalMilestones(nextList, true);
      }

      return { success: true, added: addedAll, addedByInputIdx, milestone: latestMilestone };
    } catch (err) {
      if (!shouldFallbackToLocal(err)) throw err;
      const current = getLocalMilestones();
      const existing = current.find((m) => String(m.id) === String(milestoneId));
      if (!existing) throw err;
      const localAdded = indexedItems.map(({ item, idx }) => {
        const url = typeof item === 'string'
          ? normalizeImageUrl(item)
          : normalizeImageUrl(item.fallbackDataUrl || item.image_url || item.url || '');
        const entry = { id: Date.now() + idx, image_url: url, caption: item?.caption || '' };
        addedByInputIdx[idx] = entry;
        return entry;
      }).filter((e) => e.image_url);
      const updated = normalizeMilestone({
        ...existing,
        photos: [...(existing.photos || []), ...localAdded]
      });
      saveLocalMilestones(current.map((m) => (String(m.id) === String(milestoneId) ? updated : m)), true);
      if (typeof onProgress === 'function') onProgress(totalCount, totalCount);
      return { success: true, offline: true, added: localAdded, addedByInputIdx, milestone: updated };
    }
  },

  deleteMilestonePhotos: async (milestoneId, photoIds, milestoneSnapshot = null) => {
    const cleanIds = Array.from(new Set((Array.isArray(photoIds) ? photoIds : []).map(String).filter(Boolean)));
    if (cleanIds.length === 0) return { success: true, deleted_ids: [] };
    try {
      const res = await apiClient.post(`/milestones.php?action=delete_photos&id=${milestoneId}`, {
        id: milestoneId,
        photo_ids: cleanIds
      });
      const updated = res?.milestone ? normalizeMilestone(res.milestone) : null;
      if (updated) {
        const current = getLocalMilestones();
        saveLocalMilestones(current.map((m) => (String(m.id) === String(milestoneId) ? updated : m)), true);
      }
      return { success: true, deleted_ids: cleanIds, milestone: updated };
    } catch (err) {
      if (isUnsupportedMilestoneActionError(err)) {
        const base = await resolveMilestoneBaseForFallback(milestoneId, milestoneSnapshot);
        if (base) {
          const idSet = new Set(cleanIds);
          const sourcePhotos = Array.isArray(base.photos) ? base.photos : [];
          const remaining = sourcePhotos.filter((p) => !idSet.has(String(p.id)));
          const coverWasDeleted = sourcePhotos.some(
            (p) => idSet.has(String(p.id)) && normalizeImageUrl(p.image_url) === normalizeImageUrl(base.cover_image)
          );
          const nextCover = remaining.length === 0
            ? ''
            : coverWasDeleted
              ? (remaining[0]?.image_url || '')
              : (base.cover_image || '');
          const updated = await milestoneService.updateMilestone(milestoneId, {
            year: base.year,
            title: base.title,
            subtitle: base.subtitle || '',
            description: base.description || '',
            cover_image: nextCover,
            photos: remaining,
            sort_order: base.sort_order,
            is_visible: base.is_visible !== false
          });
          return { success: true, deleted_ids: cleanIds, milestone: updated };
        }
      }
      if (!shouldFallbackToLocal(err)) throw err;
      const idSet = new Set(cleanIds);
      const current = getLocalMilestones();
      const nextList = current.map((m) => {
        if (String(m.id) !== String(milestoneId)) return m;
        const remaining = (m.photos || []).filter((p) => !idSet.has(String(p.id)));
        const coverRemoved = (m.photos || []).some((p) => idSet.has(String(p.id)) && p.image_url === m.cover_image);
        return normalizeMilestone({
          ...m,
          photos: remaining,
          cover_image: coverRemoved ? (remaining[0]?.image_url || '') : m.cover_image
        });
      });
      saveLocalMilestones(nextList, true);
      return { success: true, offline: true, deleted_ids: cleanIds };
    }
  },

  clearMilestonePhotos: async (milestoneId, { clearCover = true, milestoneSnapshot = null } = {}) => {
    try {
      const res = await apiClient.post(`/milestones.php?action=clear_photos&id=${milestoneId}`, {
        id: milestoneId,
        clear_cover: clearCover
      });
      const updated = res?.milestone ? normalizeMilestone(res.milestone) : null;
      if (updated) {
        const current = getLocalMilestones();
        saveLocalMilestones(current.map((m) => (String(m.id) === String(milestoneId) ? updated : m)), true);
      }
      return { success: true, cleared_count: res?.cleared_count ?? 0, milestone: updated };
    } catch (err) {
      if (isUnsupportedMilestoneActionError(err)) {
        const base = await resolveMilestoneBaseForFallback(milestoneId, milestoneSnapshot);
        if (base) {
          const updated = await milestoneService.updateMilestone(milestoneId, {
            year: base.year,
            title: base.title,
            subtitle: base.subtitle || '',
            description: base.description || '',
            // Pass empty cover when clearing all on older backend so old cover-to-photo auto-fill doesn't re-add 1 item
            cover_image: '',
            photos: [],
            sort_order: base.sort_order,
            is_visible: base.is_visible !== false
          });
          return { success: true, cleared_count: (base.photos || []).length, milestone: updated };
        }
      }
      if (!shouldFallbackToLocal(err)) throw err;
      const current = getLocalMilestones();
      const nextList = current.map((m) => {
        if (String(m.id) !== String(milestoneId)) return m;
        return normalizeMilestone({
          ...m,
          photos: [],
          cover_image: clearCover ? '' : m.cover_image
        });
      });
      saveLocalMilestones(nextList, true);
      return { success: true, offline: true, cleared_count: 0 };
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
