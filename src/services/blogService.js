import { apiClient } from "./api";
import { blogs } from "../data/blogs";

const handlePublicReadError = (err, label) => {
  if (err?.isApiError) {
    throw err;
  }
  console.warn(`API offline/unavailable for ${label}, using starter catalogue:`, err);
};

export const blogService = {
  getBlogs: async (options = {}) => {
    const query = options?.status ? `?status=${encodeURIComponent(options.status)}` : '';
    try {
      const data = await apiClient.get(`/blogs.php${query}`);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      handlePublicReadError(e, 'getBlogs');
      return options?.status
        ? blogs.filter((b) => (b.status || 'published') === options.status)
        : blogs;
    }
  },

  getBlogBySlug: async (slug) => {
    const cleanSlug = encodeURIComponent(String(slug || '').trim());
    try {
      return await apiClient.get(`/blogs.php?slug=${cleanSlug}`);
    } catch (e) {
      handlePublicReadError(e, `getBlogBySlug(${slug})`);
      const blog = blogs.find((b) => b.slug === slug);
      if (!blog) throw new Error("Blog article not found.");
      return blog;
    }
  },

  getRecentBlogs: async (limit = 3) => {
    try {
      const data = await apiClient.get(`/blogs.php?status=published&limit=${Number(limit) || 3}`);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      handlePublicReadError(e, 'getRecentBlogs');
      return blogs.filter((b) => b.status === 'published' || !b.status).slice(0, limit);
    }
  },

  getRelatedBlogs: async (currentSlug, category, limit = 3) => {
    try {
      let all = [];
      try {
        all = await apiClient.get('/blogs.php?status=published');
      } catch (e) {
        if (e?.isApiError) throw e;
        all = blogs;
      }
      if (!Array.isArray(all)) all = [];
      const filtered = all.filter((b) => b.category === category && b.slug !== currentSlug);
      if (filtered.length < limit) {
        const others = all.filter((b) => b.slug !== currentSlug && b.category !== category);
        return [...filtered, ...others].slice(0, limit);
      }
      return filtered.slice(0, limit);
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  uploadBlogImage: async (blobOrFile, dataUrl = '', fileName = 'blog-photo.webp') => {
    if (blobOrFile instanceof Blob || blobOrFile instanceof File) {
      const formData = new FormData();
      formData.append('image', blobOrFile, fileName);
      try {
        return await apiClient.postForm('/blogs.php?action=upload_image', formData);
      } catch (err) {
        if (err?.isApiError) throw err;
        // Offline / pure frontend Vite dev fallback (compressed data URL)
        return { success: true, url: dataUrl };
      }
    }
    if (dataUrl) {
      try {
        return await apiClient.post('/blogs.php?action=upload_image', { dataUrl });
      } catch (err) {
        if (err?.isApiError) throw err;
        return { success: true, url: dataUrl };
      }
    }
    throw new Error('No image selected.');
  },

  addBlog: async (data) => {
    return apiClient.post('/blogs.php', data);
  },

  updateBlog: async (slug, data) => {
    return apiClient.put(`/blogs.php?slug=${encodeURIComponent(String(slug || '').trim())}`, data);
  },

  deleteBlog: async (slug) => {
    return apiClient.delete(`/blogs.php?slug=${encodeURIComponent(String(slug || '').trim())}`);
  }
};
