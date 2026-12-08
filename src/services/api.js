const API_BASE = '/api';

async function parseApiResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (!res.ok) {
    const errorBody = isJson ? await res.json().catch(() => ({})) : {};
    const err = new Error(errorBody.message || `API request failed (${res.status})`);
    err.status = res.status;
    err.isApiError = isJson;
    throw err;
  }

  if (!isJson) {
    // Non-JSON (e.g. Vite SPA HTML fallback in pure frontend dev without PHP)
    const err = new Error('API endpoint did not return JSON');
    err.status = 502;
    err.isApiError = false;
    throw err;
  }

  const text = await res.text();
  if (!text || !text.trim()) {
    const err = new Error('Empty JSON response from server');
    err.status = 502;
    err.isApiError = true;
    throw err;
  }

  try {
    return JSON.parse(text);
  } catch (parseErr) {
    const err = new Error('Malformed JSON response from server');
    err.status = 502;
    err.isApiError = true;
    throw err;
  }
}

export const apiClient = {
  get: async (url) => {
    const token = localStorage.getItem('jerush_admin_token');
    const headers = {
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['X-Admin-Token'] = token;
    }
    const res = await fetch(`${API_BASE}${url}`, { headers, cache: 'no-store' });
    return parseApiResponse(res);
  },

  post: async (url, data) => {
    const token = localStorage.getItem('jerush_admin_token');
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['X-Admin-Token'] = token;
    }
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers,
      cache: 'no-store',
      body: JSON.stringify(data)
    });
    return parseApiResponse(res);
  },

  postForm: async (url, formData) => {
    const token = localStorage.getItem('jerush_admin_token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['X-Admin-Token'] = token;
    }
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers,
      cache: 'no-store',
      body: formData
    });
    return parseApiResponse(res);
  },

  put: async (url, data) => {
    const token = localStorage.getItem('jerush_admin_token');
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['X-Admin-Token'] = token;
    }
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PUT',
      headers,
      cache: 'no-store',
      body: JSON.stringify(data)
    });
    return parseApiResponse(res);
  },

  delete: async (url) => {
    const token = localStorage.getItem('jerush_admin_token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['X-Admin-Token'] = token;
    }
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'DELETE',
      headers,
      cache: 'no-store'
    });
    return parseApiResponse(res);
  }
};
