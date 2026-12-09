/**
 * Public Verification API methods.
 */
import api from './client';

export const publicApi = {
  getPublicStats: () => api.get('/api/public/stats/'),
  verifyCertificate: (certificateNo) => api.get(`/api/public/verify/${encodeURIComponent(certificateNo)}/`),
  lookupCertificate: (query) => api.get(`/api/public/verify/?query=${encodeURIComponent(query)}`),
  createApaarId: (data) => api.post('/api/public/apaar/create/', data),
  lookupApaarId: (apaarId) => api.get('/api/public/apaar/lookup/', { params: { apaar_id: apaarId } }),
};

export default publicApi;

