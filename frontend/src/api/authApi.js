/**
 * Authentication API methods.
 */
import api from './client';

export const authApi = {
  // College
  collegeRegister: (data) => api.post('/api/auth/college/register/', data),
  collegeLogin: (credentials) => api.post('/api/auth/college/login/', credentials),
  collegeReapply: (data) => api.post('/api/auth/college/reapply/', data),

  // AICTE Admin
  adminLogin: (credentials) => api.post('/api/auth/admin/login/', credentials),

  // Student OTP
  studentSendOtp: (apaarId) => api.post('/api/auth/student/send-otp/', { apaar_id: apaarId }),
  studentVerifyOtp: (apaarId, otp) => api.post('/api/auth/student/verify-otp/', { apaar_id: apaarId, otp }),

  // Current User Profile
  getCurrentUser: () => api.get('/api/auth/me/'),
};

export default authApi;

