import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ui/ToastContext';
import { AuthProvider, useAuth } from './context/auth/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/login';
import Dashboard from './pages/admin/dashboard';
import ManageStudents from './pages/admin/students';
import ManageTeachers from './pages/admin/teachers';
import ManageClasses from './pages/admin/classes';
import Activities from './pages/admin/activities';
import Settings from './pages/admin/settings';
import WorshipPoints from './pages/admin/worship-points';
import AdminNotifications from './pages/admin/notifications';
import './index.css';
import { initializeConfig } from './services/storage/repositories/configRepository';

import StudentLayout from './layouts/StudentLayout';
import StudentDashboard from './pages/student/dashboard';
import StudentHistory from './pages/student/history';
import StudentInput from './pages/student/input';
import StudentProfile from './pages/student/profile';
import StudentLeaderboard from './pages/student/leaderboard';
import TeacherLayout from './layouts/TeacherLayout';
import TeacherDashboard from '@/pages/teacher/dashboard';
import TeacherReports from '@/pages/teacher/reports';
import TeacherStudentDetail from '@/pages/teacher/students';
import TeacherSettings from '@/pages/teacher/settings';
import TeacherLeaderboard from '@/pages/teacher/leaderboard';
import PagePlaceholder from './components/ui/common/PagePlaceholder';
import PwaLoading from './components/ui/common/PwaLoading';
import InstallPromptBanner from './components/ui/common/InstallPromptBanner';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null; // Or a loading spinner

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  const userRole = user.role?.toLowerCase();
  const normalizedAllowedRoles = allowedRoles?.map(r => r.toLowerCase());

  if (normalizedAllowedRoles && !normalizedAllowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on role if trying to access unauthorized route
    if (userRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (userRole === 'guru') return <Navigate to="/teacher/dashboard" replace />;
    if (userRole === 'siswa' || userRole === 'student') return <Navigate to="/student/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};




function App() {
  // Initialize config from database on app start
  useEffect(() => {
    initializeConfig().catch(err => {
      console.error('[App] Failed to initialize config:', err);
    });
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <InstallPromptBanner />
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin']}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="students" element={<ManageStudents />} />
              <Route path="teachers" element={<ManageTeachers />} />

              <Route path="classes" element={<ManageClasses />} />
              <Route path="activities" element={<Activities />} />
              <Route path="settings" element={<Settings />} />
              <Route path="worship-points" element={<WorshipPoints />} />
              <Route path="notifications" element={<AdminNotifications />} />
            </Route>

            {/* Student Routes */}
            <Route path="/student" element={<ProtectedRoute allowedRoles={['Siswa']}><StudentLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/student/dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="input" element={<StudentInput />} />
              <Route path="history" element={<StudentHistory />} />
              <Route path="leaderboard" element={<StudentLeaderboard />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="progress" element={<PagePlaceholder title="Misi Harian" />} />
              <Route path="pending" element={<PagePlaceholder title="Menunggu Verifikasi" />} />
              <Route path="notes" element={<PagePlaceholder title="Catatan Guru" />} />
              <Route path="help" element={<PagePlaceholder title="Bantuan" />} />
              <Route path="about" element={<PagePlaceholder title="Tentang Aplikasi" />} />
            </Route>

            {/* Teacher Routes */}
            <Route path="/teacher" element={<ProtectedRoute allowedRoles={['Guru']}><TeacherLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/teacher/dashboard" replace />} />
              <Route path="dashboard" element={<TeacherDashboard />} />
              <Route path="reports" element={<TeacherReports />} />
              <Route path="students" element={<TeacherStudentDetail />} />
              <Route path="leaderboard" element={<TeacherLeaderboard />} />
              <Route path="settings" element={<TeacherSettings />} />
              <Route path="attendance" element={<PagePlaceholder title="Absensi" />} />
              <Route path="edit-profile" element={<PagePlaceholder title="Edit Profil" />} />
              <Route path="change-email" element={<PagePlaceholder title="Ganti Email" />} />
              <Route path="help" element={<PagePlaceholder title="Bantuan" />} />
            </Route>

            {/* Default Redirect */}
            {/* Default Redirect to Login */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
