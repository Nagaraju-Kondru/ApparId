/**
 * Student API methods.
 * Strictly calls /api/student/* endpoints.
 */
import api from './client';

export const studentApi = {
  getProfile: () => api.get('/api/student/profile/'),
  getTimeline: () => api.get('/api/student/status-timeline/'),
  downloadCertificate: () =>
    api.get('/api/student/certificate/', {
      responseType: 'blob',
    }),
};

export default studentApi;

