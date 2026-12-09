import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import StudentLogin from './pages/student/StudentLogin';
import CollegeLogin from './pages/college/CollegeLogin';
import AdminLogin from './pages/admin/AdminLogin';
import StudentDashboard from './pages/student/StudentDashboard';
import CollegeDashboard from './pages/college/CollegeDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import PublicCertificateVerify from './pages/public/PublicCertificateVerify';
import VerifyCertificateSimple from './pages/public/VerifyCertificateSimple';
import CreateApaarId from './pages/public/CreateApaarId';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Home & Unified Role Gateway */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* Student APAAR / ABC ID Generator Portal */}
          <Route path="/create-apaar" element={<CreateApaarId />} />

          {/* Public Certificate Authenticity Verification */}
          <Route path="/verify-certificate" element={<VerifyCertificateSimple />} />
          <Route path="/verify-certificate/:certificateNo" element={<VerifyCertificateSimple />} />
          <Route path="/verify" element={<PublicCertificateVerify />} />
          <Route path="/verify/:certificateNo" element={<PublicCertificateVerify />} />

          {/* Dedicated Student Portal Routes */}
          <Route path="/student" element={<StudentLogin />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dedicated College / Institution Portal Routes */}
          <Route path="/college" element={<CollegeLogin />} />
          <Route path="/college/login" element={<CollegeLogin />} />
          <Route
            path="/college/dashboard"
            element={
              <ProtectedRoute allowedRoles={['COLLEGE']}>
                <CollegeDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dedicated AICTE Admin Portal Routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
