import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/auth/AuthContext';

const SettingsMobile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-1">
            {/* Header */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4">
                    <div className="size-20 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-2 ring-blue-100">
                        <img
                            src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=3b82f6&color=fff`}
                            alt={user.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-gray-800 tracking-tight">{user.name}</h1>
                        <p className="text-sm font-bold text-blue-600">{user.role}</p>
                        <p className="text-xs text-gray-400 mt-1 font-medium">{user.email}</p>
                    </div>
                </div>
            </div>

            {/* Menu Sections */}
            <div className="space-y-4">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                        <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Akun & Keamanan</h3>
                    </div>
                    <div>
                        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">person</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Edit Profil</h4>
                                    <p className="text-[10px] text-gray-500">Ubah nama dan foto profil</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                        <hr className="border-gray-50" />
                        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">lock</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Ganti Password</h4>
                                    <p className="text-[10px] text-gray-500">Perbarui kata sandi akun</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                        <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Lainnya</h3>
                    </div>
                    <div>
                        <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">help</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Bantuan</h4>
                                    <p className="text-[10px] text-gray-500">Pusat bantuan dan panduan</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                        <hr className="border-gray-50" />
                        <button
                            onClick={handleLogout}
                            className="w-full p-4 flex items-center justify-between hover:bg-red-50/50 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center group-active:scale-95 transition-transform shadow-sm shadow-red-100">
                                    <span className="material-symbols-outlined">logout</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-red-600">Keluar Akun</h4>
                                    <p className="text-[10px] text-red-400">Logout dari aplikasi</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-red-200">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="text-center py-6">
                <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">E-Lail v1.0.0</p>
            </div>
        </div>
    );
};

export default SettingsMobile;
