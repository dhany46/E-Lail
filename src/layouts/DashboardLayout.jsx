import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
// Logo is accessed directly from public folder as /Logo.png
import Background from '@/components/ui/common/Background';
import { useAuth } from '@/context/auth/AuthContext';
import AdminBottomNavMobile from '@/components/admin/navigation/AdminBottomNavMobile';
import AdminHeaderMobile from '@/components/admin/header/AdminHeaderMobile';
import AdminHeaderDesktop from '@/components/admin/header/AdminHeaderDesktop';
import useIsMobile from '@/hooks/useIsMobile';
import { X, LogOut, ChevronRight } from 'lucide-react';

const NavItems = [
    { icon: 'dashboard', label: 'Dashboard', to: '/admin/dashboard', description: 'Analisis Dashboard & Performa Strategis' },
    { icon: 'group', label: 'Siswa', to: '/admin/students', description: 'Manajemen Pusat Data & Portofolio Siswa' },
    { icon: 'person', label: 'Guru', to: '/admin/teachers', description: 'Manajemen Data Pengajar & Otoritas Wali Kelas' },
    { icon: 'school', label: 'Kelas', to: '/admin/classes', description: 'Organisasi Akademik & Tata Kelola Kelas' },
    { icon: 'history', label: 'Log Aktivitas', to: '/admin/activities', description: 'Monitoring Kontinuitas & Audit Rekapitulasi' },
    { icon: 'settings', label: 'Pengaturan', to: '/admin/settings', description: 'Konfigurasi Protokol & Parameterisasi Sistem' },
];

const SidebarItem = ({ icon, label, to, active, onClick }) => {
    return (
        <Link
            to={to}
            onClick={onClick}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${active
                ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
        >
            <span className="material-symbols-outlined text-2xl notranslate" translate="no" style={{ fontVariationSettings: active ? "'FILL' 1, 'wght' 400" : "'FILL' 0, 'wght' 400" }}>{icon}</span>
            <span className="text-sm font-bold">{label}</span>
        </Link>
    );
};

import GlobalPullToRefresh from '../components/ui/GlobalPullToRefresh';
import { useRefresh } from '../context/ui/RefreshContext';

const DashboardLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const isMobile = useIsMobile();
    const { refreshKey } = useRefresh();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const currentNavItem = NavItems.find(item => item.to === location.pathname) ||
        NavItems.find(item => location.pathname.startsWith(item.to));

    // Determine if we should show a back button (e.g., on Worship Points page which is a sub-page of settings)
    const isWorshipPoints = location.pathname === '/admin/worship-points';
    const isClassPromotion = location.pathname === '/admin/class-promotion';

    const handleClassPromotionBack = () => {
        const exitEvent = new CustomEvent('class-promotion-request-exit', { cancelable: true });
        window.dispatchEvent(exitEvent);
        if (!exitEvent.defaultPrevented) navigate('/admin/classes');
    };

    return (
        <div className="bg-slate-50 h-[100dvh] flex overflow-hidden font-sans">
            <Background />


            {/* Desktop Sidebar */}
            {!isMobile && (
                <aside className="w-72 h-full bg-white border-r border-slate-100 flex flex-col shrink-0 z-50">
                    <div className="p-8 pb-4 flex items-center gap-3">
                        <div
                            className="bg-center bg-no-repeat bg-cover bg-white rounded-2xl size-12 shrink-0 shadow-sm border border-slate-100"
                            style={{ backgroundImage: 'url(/logo.webp)' }}
                        ></div>
                        <div className="flex flex-col overflow-hidden">
                            <h1 className="text-slate-800 text-lg font-black leading-tight truncate tracking-tight">Lail Online</h1>
                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Admin Panel</p>
                        </div>
                    </div>

                    <nav className="flex-1 overflow-y-auto px-6 py-6 space-y-2">
                        {NavItems.map((item) => (
                            <SidebarItem
                                key={item.to}
                                icon={item.icon}
                                label={item.label}
                                to={item.to}
                                active={location.pathname === item.to}
                            />
                        ))}
                    </nav>

                    {/* Admin Profile & Logout */}
                    <div className="p-6 border-t border-slate-50">
                        <div className="bg-slate-50 rounded-3xl p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
                                    AS
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-xs font-bold text-slate-800 truncate">Admin Sekolah</span>
                                    <span className="text-[10px] font-medium text-slate-500">Super Admin</span>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="size-8 flex items-center justify-center rounded-xl bg-white text-slate-400 hover:text-red-500 transition-all border border-slate-100 shadow-sm active:scale-90"
                            >
                                <span className="material-symbols-outlined text-lg">logout</span>
                            </button>
                        </div>
                    </div>
                </aside>
            )}

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
                {/* Desktop Header - Only on Desktop */}
                {!isMobile && (
                    <AdminHeaderDesktop
                        currentNavItemLabel={currentNavItem?.label}
                        subtitle={currentNavItem?.description}
                        user={user}
                    />
                )}

                {/* Mobile Header Box */}
                {isMobile && !isWorshipPoints && !isClassPromotion && (
                    <div className="bg-gradient-to-b from-blue-100/95 via-blue-50/95 to-white/95 backdrop-blur-xl z-30 border-b border-slate-200 px-5 pt-4 pb-1 shrink-0">
                        <AdminHeaderMobile
                            subtitle={currentNavItem?.description}
                            showBell={true}
                        />
                    </div>
                )}

                {/* Special Case Header for sub-pages that need Back button */}
                {isMobile && isWorshipPoints && (
                    <div className="bg-gradient-to-b from-blue-100/95 via-blue-50/95 to-white/95 backdrop-blur-xl z-30 border-b border-slate-200 px-5 pt-4 pb-1 shrink-0">
                        <AdminHeaderMobile
                            subtitle="Atur bobot poin kegiatan"
                            onBack={() => navigate('/admin/settings')}
                        />
                    </div>
                )}

                {isMobile && isClassPromotion && (
                    <div className="bg-gradient-to-b from-blue-100/95 via-blue-50/95 to-white/95 backdrop-blur-xl z-30 border-b border-slate-200 px-5 pt-4 pb-1 shrink-0">
                        <AdminHeaderMobile
                            subtitle="Atur kenaikan kelas dan wali kelas"
                            onBack={handleClassPromotionBack}
                        />
                    </div>
                )}

                {/* Content Outlet */}
                <div className={`flex-1 overflow-hidden relative`}>
                    <GlobalPullToRefresh>
                        <div className={`h-full overflow-y-auto ${isMobile ? `${isClassPromotion ? 'pb-4' : 'pb-24'} pt-2` : 'p-10'}`}>
                            <div className="w-full max-w-7xl mx-auto">
                                <Outlet key={`${location.pathname}-${refreshKey}`} />
                            </div>
                        </div>
                    </GlobalPullToRefresh>
                </div>

                {/* Mobile Bottom Navigation */}
                {!isClassPromotion && <AdminBottomNavMobile />}
            </main>
        </div>
    );
};

export default DashboardLayout;
