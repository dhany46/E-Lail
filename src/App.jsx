import React, { useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ui/ToastContext';
import { AuthProvider, useAuth } from './context/auth/AuthContext';
import { RefreshProvider } from './context/ui/RefreshContext';
import { initializeConfig } from './services/storage/repositories/configRepository';
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import './index.css';

// Eagerly load critical components
import PwaLoading from './components/ui/common/PwaLoading';
import InstallPromptBanner from './components/ui/common/InstallPromptBanner';

// Lazy load layouts and pages
const DashboardLayout = React.lazy(() => import('./layouts/DashboardLayout'));
const StudentLayout = React.lazy(() => import('./layouts/StudentLayout'));
const TeacherLayout = React.lazy(() => import('./layouts/TeacherLayout'));

// Auth
const Login = React.lazy(() => import('./pages/login'));

// Admin Pages
const Dashboard = React.lazy(() => import('./pages/admin/dashboard'));
const ManageStudents = React.lazy(() => import('./pages/admin/students'));
const ManageTeachers = React.lazy(() => import('./pages/admin/teachers'));
const ManageClasses = React.lazy(() => import('./pages/admin/classes'));
const Activities = React.lazy(() => import('./pages/admin/activities'));
const Settings = React.lazy(() => import('./pages/admin/settings'));
const WorshipPoints = React.lazy(() => import('./pages/admin/worship-points'));
const AdminNotifications = React.lazy(() => import('./pages/admin/notifications'));

// Student Pages
const StudentDashboard = React.lazy(() => import('./pages/student/dashboard'));
const StudentHistory = React.lazy(() => import('./pages/student/history'));
const StudentInput = React.lazy(() => import('./pages/student/input'));
const StudentProfile = React.lazy(() => import('./pages/student/profile'));
const StudentLeaderboard = React.lazy(() => import('./pages/student/leaderboard'));

// Teacher Pages
const TeacherDashboard = React.lazy(() => import('@/pages/teacher/dashboard'));
const TeacherReports = React.lazy(() => import('@/pages/teacher/reports'));
const TeacherStudentDetail = React.lazy(() => import('@/pages/teacher/students'));
const TeacherSettings = React.lazy(() => import('@/pages/teacher/settings'));
const TeacherLeaderboard = React.lazy(() => import('@/pages/teacher/leaderboard'));

// Common Pages
const PagePlaceholder = React.lazy(() => import('./components/ui/common/PagePlaceholder'));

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
      <RefreshProvider>
        <ToastProvider>
          <InstallPromptBanner />
          <Router>
            <Analytics debug={false} />
            <SpeedInsights debug={false} />
            <Suspense fallback={<PwaLoading />}>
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
            </Suspense>
          </Router>
        </ToastProvider>
      </RefreshProvider>
    </AuthProvider>
  );
}

export default App;
