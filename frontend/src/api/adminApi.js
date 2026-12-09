/**
 * AICTE Admin API methods.
 * Strictly calls /api/admin/* endpoints.
 */
import api from './client';

export const adminApi = {
  getDashboard: () => api.get('/api/admin/dashboard/'),
  
  getChartStudentsByState: (params = {}) => api.get('/api/admin/charts/students-by-state/', { params }),
  
  getChartVerificationStatus: (params = {}) => api.get('/api/admin/charts/verification-status/', { params }),
  
  getColleges: (params = {}) => api.get('/api/admin/colleges/', { params }),

  getCollegeDetail: (id) => api.get(`/api/admin/colleges/${id}/detail/`),
  
  approveCollege: (id) => api.post(`/api/admin/colleges/${id}/approve/`),
  
  rejectCollege: (id, reason = '') => api.post(`/api/admin/colleges/${id}/reject/`, { reason }),
  
  getStudents: (params = {}) => api.get('/api/admin/students/', { params }),

  getStudentDetail: (id) => api.get(`/api/admin/students/${id}/`),

  verifyStudentNow: (id) => api.post(`/api/admin/students/${id}/verify-now/`),
  
  exportReportCsv: (params = {}) =>
    api.get('/api/admin/reports/export/', {
      params,
      responseType: 'blob',
    }),
    
  getAuditLogs: (params = {}) => api.get('/api/admin/audit-logs/', { params }),
};

export default adminApi;

