import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import Background from '../components/ui/common/Background';
import TeacherBottomNavMobile from '../components/teacher/navigation/TeacherBottomNavMobile';
import TeacherHeader from '../components/teacher/header/TeacherHeader';
import { useAuth } from '../context/auth/AuthContext';
// Logo is accessed directly from public folder as /Logo.png

import GlobalPullToRefresh from '../components/ui/GlobalPullToRefresh';
import { useRefresh } from '../context/ui/RefreshContext';

const TeacherLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [photoError, setPhotoError] = useState(false); // Track failed photo load
    const { refreshKey } = useRefresh();

    // Get initials from name (e.g., "Wahyudin, M.Pd" -> "WM")
    const getInitials = (name) => {
        if (!name) return 'GU';
        const cleanName = name.replace(/[.,]/g, ' ').trim();
        const words = cleanName.split(/\s+/).filter(w => w.length > 0);
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const handleLogout = () => {
        navigate('/login');
    };

    // Check if we're on mobile dashboard or other full-container pages
    // Similar to StudentLayout logic to hide global header on dashboard if needed
    // But user asked for "header and menu" like student. 
    // In StudentLayout, header is hidden on dashboard.
    const isDashboard = location.pathname === '/teacher/dashboard';

    return (
        <div className="text-gray-800 font-native antialiased overflow-hidden h-[100dvh] flex relative bg-transparent">
            {/* Background */}
            <Background />

            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar (Desktop) */}
            <aside className={`w-60 h-full bg-white/70 backdrop-blur-md border-r border-white/20 flex flex-col flex-shrink-0 transition-transform duration-300 z-50 fixed inset-y-0 left-0 md:relative md:translate-x-0 -translate-x-full hidden md:flex`}>

                {/* Header */}
                <div className="p-5 flex items-center gap-3 border-b-2 border-gray-200 mb-2">
                    <div className="p-0.5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-200/60 shrink-0">
                        <img
                            src="/logo.webp"
                            alt="Logo"
                            className="size-11 min-w-11 rounded-full ring-2 ring-white object-cover"
                        />
                    </div>
                    <div className="flex flex-col overflow-hidden min-w-0">
                        <h1 className="text-gray-800 text-sm font-bold leading-tight flex items-center gap-1">
                            <span>Jingga Lail</span>
                        </h1>
                        <p className="text-gray-400 text-[10px] font-medium truncate">SD Plus 3 Al-Muhajirin</p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-2 custom-scrollbar">
                    <NavLink
                        to="/teacher/dashboard"
                        className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                            ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 font-bold shadow-sm'
                            : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 font-medium'
                            }`}
                    >
                        {({ isActive }) => (
                            <>
                                <span className={`text-xl transition-transform group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}>
                                    {isActive ? '🏠' : '🏡'}
                                </span>
                                <span className="text-sm">Dashboard</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink
                        to="/teacher/reports"
                        className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                            ? 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-600 font-bold shadow-sm'
                            : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 font-medium'
                            }`}
                    >
                        {({ isActive }) => (
                            <>
                                <span className={`text-xl transition-transform group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}>
                                    {isActive ? '📋' : '📝'}
                                </span>
                                <span className="text-sm">Manajemen Laporan</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink
                        to="/teacher/students"
                        className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                            ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 font-bold shadow-sm'
                            : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 font-medium'
                            }`}
                    >
                        {({ isActive }) => (
                            <>
                                <span className={`text-xl transition-transform group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}>
                                    {isActive ? '👥' : '👤'}
                                </span>
                                <span className="text-sm">Detail Siswa</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink
                        to="/teacher/settings"
                        className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                            ? 'bg-gradient-to-r from-purple-50 to-fuchsia-50 text-purple-600 font-bold shadow-sm'
                            : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 font-medium'
                            }`}
                    >
                        {({ isActive }) => (
                            <>
                                <span className={`text-xl transition-transform group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}>
                                    {isActive ? '⚙️' : '🔧'}
                                </span>
                                <span className="text-sm">Pengaturan</span>
                            </>
                        )}
                    </NavLink>
                </nav>

                {/* User Profile */}
                <div className="px-4 py-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 p-2 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100/50 shadow-sm">
                        <div className="size-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-md ring-2 ring-white overflow-hidden">
                            {user?.photo && !photoError ? (
                                <img
                                    src={user.photo}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                    onError={() => setPhotoError(true)}
                                />
                            ) : (
                                <span>{user?.initials || getInitials(user?.name)}</span>
                            )}
                        </div>
                        <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-bold text-gray-800 truncate">{user?.name || 'Guru'}</span>
                            <span className="text-[10px] text-gray-400 font-medium truncate">{user?.dbRole || 'Pengajar'}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="size-8 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-500 transition-colors"
                            title="Keluar"
                        >
                            <span className="material-symbols-outlined text-base">logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Bottom Navigation for Mobile */}
            <TeacherBottomNavMobile />

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden z-10 relative bg-transparent">

                {/* Header for Mobile (Visible everywhere now with variants) */}
                <TeacherHeader
                    user={user}
                    variant={isDashboard ? 'dashboard' : 'simple'}
                    greeting={(() => {
                        const path = location.pathname;
                        if (path === '/teacher/dashboard') return 'Assalamualaikum 👋';
                        if (path === '/teacher/reports') return 'Bismillah, cek laporan hari ini? 📋';
                        if (path === '/teacher/students') return 'Mari pantau perkembangan siswa 👨‍🎓';
                        if (path === '/teacher/leaderboard') return 'Masya Allah, lihat prestasi siswa! 🏆';
                        if (path === '/teacher/settings') return 'Atur profil & preferensi anda ⚙️';
                        return 'Assalamualaikum 👋';
                    })()}
                />

                <div className={`flex-1 overflow-hidden relative`}>
                    <GlobalPullToRefresh>
                        <div className={`h-full ${isDashboard ? 'overflow-y-auto scrollbar-hide scroll-smooth overscroll-y-auto p-4 md:p-8 pb-24 md:overflow-hidden md:p-0' : 'overflow-y-auto scrollbar-hide scroll-smooth overscroll-y-auto p-4 md:p-8 pb-24'} md:pb-8`}>
                            <div className="w-full max-w-full md:max-w-7xl mx-auto h-full">
                                <div key={`${location.pathname}-${refreshKey}`} className="animate-page-fade-in h-full">
                                    <Outlet />
                                </div>
                            </div>
                        </div>
                    </GlobalPullToRefresh>
                </div>
            </main>
        </div>
    );
};

export default TeacherLayout;
