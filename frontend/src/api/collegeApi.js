/**
 * College API methods.
 * Strictly calls /api/college/* endpoints.
 */
import api from './client';

export const collegeApi = {
  getDashboard: () => api.get('/api/college/dashboard/'),
  
  getStudents: (params = {}) => api.get('/api/college/students/', { params }),
  
  addStudent: (data) => api.post('/api/college/students/', data),
  
  getStudent: (id) => api.get(`/api/college/students/${id}/`),
  
  updateStudent: (id, data) => api.put(`/api/college/students/${id}/`, data),
  
  resubmitStudent: (id) => api.post(`/api/college/students/${id}/resubmit/`),

  verifyNow: (id) => api.post(`/api/college/students/${id}/verify-now/`),

  verifyPending: () => api.post('/api/college/students/verify-pending/'),

  bulkUpload: (formData) => api.post('/api/college/students/bulk-upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),

  downloadSampleCsv: () => api.get('/api/college/students/sample-csv/', { responseType: 'blob' }),

  exportStudentsCsv: (params = {}) => api.get('/api/college/students/export-csv/', {
    params,
    responseType: 'blob',
  }),
};

export default collegeApi;

