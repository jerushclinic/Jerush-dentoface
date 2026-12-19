import { apiClient } from './api';

export const mailerService = {
  getSettings: async () => {
    return await apiClient.get('/mailer_settings.php');
  },

  saveSettings: async (settings) => {
    return await apiClient.post('/mailer_settings.php?action=save', settings);
  },

  sendTestEmail: async (mailbox = 'enquiry') => {
    return await apiClient.post('/mailer_settings.php?action=test', { mailbox });
  }
};
