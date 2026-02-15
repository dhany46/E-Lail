import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/auth/AuthContext';
import { getLeaderboard, formatLastUpdate } from '@/services/leaderboardService';
import { motion, AnimatePresence } from 'framer-motion';
import Toast from '@/components/ui/feedback/Toast';
import LeaderboardItem from '@/components/teacher/leaderboard/LeaderboardItem';

const TeacherLeaderboardMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [lastUpdate, setLastUpdate] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState(null);

    // Filtered data based on search query
    const filteredData = useMemo(() => {
        if (!searchQuery.trim()) return leaderboardData;
        return leaderboardData.filter(student =>
            student.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [leaderboardData, searchQuery]);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            setIsLoading(true);
            try {
                // Teachers always see their own class's leaderboard
                // Period is hardcoded to 'semester' as weekly filter is removed
                const result = await getLeaderboard('semester', 'class', user);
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
            {/* Clean Header */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
                <div className="px-4 py-3 flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="size-9 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-600 active:scale-95 transition-all"
                    >
                        <span className="material-symbols-outlined text-xl">arrow_back</span>
                    </button>
                    <div className="flex-1">
                        <h1 className="text-gray-800 font-bold text-lg leading-tight">Papan Peringkat</h1>
                        <div className="flex items-center gap-1.5 text-gray-500 text-[11px] font-medium mt-0.5">
                            <span>{user?.class || 'Kelas'}</span>
                            <span className="size-1 rounded-full bg-gray-300"></span>
                            <span className="text-indigo-500 font-bold">Semester Berjalan</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
                        <span className="material-symbols-outlined text-indigo-500 text-sm">groups</span>
                        <span className="text-indigo-600 text-xs font-bold">{leaderboardData.length}</span>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="px-4 pt-4">
                {/* Search Box */}
                <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100 mb-4 flex items-center gap-3">
                    <span className="material-symbols-outlined text-gray-400 text-xl">search</span>
                    <input
                        type="text"
                        placeholder="Cari siswa..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-gray-700 placeholder:text-gray-300"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="size-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                    )}
                </div>

                {/* Results Count */}
                {searchQuery && (
                    <p className="text-xs text-gray-400 font-medium mb-3 px-1">
                        {filteredData.length} siswa ditemukan
                    </p>
                )}

                {/* List Items */}
                <div className="space-y-2">
                    <AnimatePresence mode='popLayout'>
                        {filteredData.map((student, index) => (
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

                    {filteredData.length === 0 && (
                        <div className="py-20 text-center">
                            <span className="material-symbols-outlined text-4xl text-gray-200 mb-2">person_search</span>
                            <p className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Siswa tidak ditemukan</p>
                        </div>
                    )}
                </div>
            </div>


            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default TeacherLeaderboardMobile;
