import { apiClient } from './api';

export const enquiryService = {
  /**
   * Submit any patient enquiry / appointment / consultation / medical tourism form
   * to the Hostinger PHP backend (`/api/enquiries.php` -> `enquiry@jerushdentoface.com`).
   */
  submitEnquiry: async (payload) => {
    const cleanPayload = {
      ...payload,
      sourcePage:
        payload?.sourcePage ||
        (typeof window !== 'undefined' ? window.location.pathname : '/')
    };
    return await apiClient.post('/enquiries.php', cleanPayload);
  },

  /** Admin-only: fetch logged patient enquiries */
  getEnquiries: async () => {
    return await apiClient.get('/enquiries.php');
  },

  /** Admin-only: delete a patient enquiry record */
  deleteEnquiry: async (id) => {
    return await apiClient.delete(`/enquiries.php?id=${encodeURIComponent(id)}`);
  }
};
