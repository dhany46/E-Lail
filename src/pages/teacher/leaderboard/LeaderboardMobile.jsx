import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/auth/AuthContext';
import { formatLastUpdate } from '@/services/leaderboardService';
import { getClassLeaderboard } from '@/services/dashboardService';
import { motion, AnimatePresence } from 'framer-motion';
import Toast from '@/components/ui/feedback/Toast';
import LeaderboardItem from '@/components/teacher/leaderboard/LeaderboardItem';

const TeacherLeaderboardMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [lastUpdate, setLastUpdate] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            setIsLoading(true);
            try {
                // Optimized: Use RPC to fetch full class leaderboard
                const result = await getClassLeaderboard(user.class);
                setLeaderboardData(result.data);
                setLastUpdate(formatLastUpdate(result.timestamp));
            } catch (error) {
                console.error("Failed to load leaderboard:", error);
                setToast({ message: "Gagal memuat papan skor", type: "error" });
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [user]);

    // Scroll to top when page loads
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
                <div className="text-center">
                    <div className="size-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Memuat Papan Skor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-32">
            {/* Dashboard Hero Style Header */}
            <div className="px-4 pt-4 mb-6">
                <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-5 rounded-2xl text-white ring-1 ring-indigo-700/50 shadow-lg shadow-indigo-500/20 relative overflow-hidden">
                    {/* Decorative Elements (Exact Match to Dashboard) */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
                    <div className="absolute top-4 right-20 w-2 h-2 bg-white/30 rounded-full"></div>
                    <div className="absolute top-8 right-12 w-1.5 h-1.5 bg-white/20 rounded-full"></div>
                    <div className="absolute bottom-8 right-8 w-3 h-3 bg-white/15 rounded-full"></div>
                    <div className="absolute top-1/2 right-1/3 w-1 h-1 bg-white/25 rounded-full"></div>

                    {/* Wave Pattern */}
                    <div className="absolute bottom-0 left-0 right-0 h-12 opacity-10">
                        <svg viewBox="0 0 400 50" preserveAspectRatio="none" className="w-full h-full">
                            <path d="M0,25 Q50,0 100,25 T200,25 T300,25 T400,25 V50 H0 Z" fill="white" />
                        </svg>
                    </div>

                    {/* Content */}
                    <div className="flex items-center justify-between relative z-10">
                        <div>
                            <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider mb-1">
                                Kelas {user?.class || 'Kelas'}
                            </p>
                            <h3 className="text-2xl font-bold">Papan Peringkat</h3>
                            <div className="flex items-center gap-1.5 mt-2 text-white/80">
                                <span className="material-symbols-outlined text-sm">school</span>
                                <span className="text-xs font-medium">Semester Berjalan</span>
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center bg-white/10 w-14 h-14 rounded-xl backdrop-blur-sm border border-white/10 shadow-sm">
                            <span className="text-xl font-bold text-white">{leaderboardData.length}</span>
                            <span className="text-[8px] font-bold text-white/70 uppercase tracking-wider">Siswa</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="px-4">
                {/* List Items */}
                <div className="space-y-2">
                    <AnimatePresence mode='popLayout'>
                        {leaderboardData.map((student, index) => (
                            <motion.div
                                key={student.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <LeaderboardItem student={student} />
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {leaderboardData.length === 0 && (
                        <div className="py-20 text-center">
                            <span className="material-symbols-outlined text-4xl text-gray-200 mb-2">person_search</span>
                            <p className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Belum ada data</p>
                        </div>
                    )}
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default TeacherLeaderboardMobile;
