import React, { useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ui/ToastContext';
import { AuthProvider, useAuth } from './context/auth/AuthContext';
import { RefreshProvider } from './context/ui/RefreshContext';
import { initializeConfig } from './services/storage/repositories/configRepository';
import './index.css';

// Eagerly load critical components
import PwaLoading from './components/ui/common/PwaLoading';
import InstallPromptBanner from './components/ui/common/InstallPromptBanner';
import DesktopGate from './components/ui/common/DesktopGate';
import UpdatePopup from './components/ui/common/UpdatePopup';


// Helper: retry dynamic import — fixes chunk load errors after Vercel redeployment
const lazyWithRetry = (importFn) => {
  return React.lazy(() =>
    importFn().catch(() => {
      // Chunk failed to load (stale deployment), force reload once
      const hasReloaded = sessionStorage.getItem('chunk_reload');
      if (!hasReloaded) {
        sessionStorage.setItem('chunk_reload', 'true');
        window.location.reload();
        return { default: () => null }; // placeholder while reloading
      }
      sessionStorage.removeItem('chunk_reload');
      return importFn(); // retry once more, will throw if still fails
    })
  );
};

// Lazy load layouts and pages
const DashboardLayout = lazyWithRetry(() => import('./layouts/DashboardLayout'));
const StudentLayout = lazyWithRetry(() => import('./layouts/StudentLayout'));
const TeacherLayout = lazyWithRetry(() => import('./layouts/TeacherLayout'));

// Auth
const Login = lazyWithRetry(() => import('./pages/login'));

// Admin Pages
const Dashboard = lazyWithRetry(() => import('./pages/admin/dashboard'));
const ManageStudents = lazyWithRetry(() => import('./pages/admin/students'));
const ManageTeachers = lazyWithRetry(() => import('./pages/admin/teachers'));
const ManageClasses = lazyWithRetry(() => import('./pages/admin/classes'));
const ClassPromotion = lazyWithRetry(() => import('./pages/admin/class-promotion'));
const Activities = lazyWithRetry(() => import('./pages/admin/activities'));
const Settings = lazyWithRetry(() => import('./pages/admin/settings'));
const WorshipPoints = lazyWithRetry(() => import('./pages/admin/worship-points'));
const AdminNotifications = lazyWithRetry(() => import('./pages/admin/notifications'));

// Student Pages
const StudentDashboard = lazyWithRetry(() => import('./pages/student/dashboard'));
const StudentHistory = lazyWithRetry(() => import('./pages/student/history'));
const StudentInput = lazyWithRetry(() => import('./pages/student/input'));
const StudentProfile = lazyWithRetry(() => import('./pages/student/profile'));
const StudentLeaderboard = lazyWithRetry(() => import('./pages/student/leaderboard'));

// Teacher Pages
const TeacherDashboard = lazyWithRetry(() => import('@/pages/teacher/dashboard'));
const TeacherReports = lazyWithRetry(() => import('@/pages/teacher/reports'));
const TeacherStudentDetail = lazyWithRetry(() => import('@/pages/teacher/students'));
const TeacherSettings = lazyWithRetry(() => import('@/pages/teacher/settings'));
const TeacherLeaderboard = lazyWithRetry(() => import('@/pages/teacher/leaderboard'));

// Common Pages
const PagePlaceholder = lazyWithRetry(() => import('./components/ui/common/PagePlaceholder'));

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
    <DesktopGate>
      <AuthProvider>
        <RefreshProvider>
          <ToastProvider>
            <InstallPromptBanner />
            <UpdatePopup />

            <Router>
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
                    <Route path="class-promotion" element={<ClassPromotion />} />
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
    </DesktopGate>
  );
}

export default App;
