import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaTrophy, FaCrown, FaMedal, FaSearch, FaTimes, FaUsers, FaSchool } from "react-icons/fa";
import { useAuth } from '@/context/auth/AuthContext';
import { formatToTitleCase } from '@/utils/textUtils';
import { getLeaderboard, formatLastUpdate } from '@/services/leaderboardService';
import { motion, AnimatePresence } from 'framer-motion';
import Toast from '@/components/ui/feedback/Toast';

const TeacherLeaderboardMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [period, setPeriod] = useState('semester');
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
                const result = await getLeaderboard(period, 'class', user);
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
    }, [period, user]);

    const formatName = (name) => formatToTitleCase(name);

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
                        <h1 className="text-gray-800 font-bold text-base leading-tight">Papan Peringkat</h1>
                        <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wider">{user?.class || 'Kelas'}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-indigo-50 px-2.5 py-1.5 rounded-xl">
                        <span className="material-symbols-outlined text-indigo-500 text-sm">groups</span>
                        <span className="text-indigo-600 text-xs font-bold">{leaderboardData.length}</span>
                    </div>
                </div>

                {/* Period Tabs */}
                <div className="px-4 pb-3 flex gap-2">
                    <button
                        onClick={() => setPeriod('weekly')}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${period === 'weekly'
                            ? 'bg-indigo-500 text-white shadow-md shadow-indigo-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                    >
                        Mingguan
                    </button>
                    <button
                        onClick={() => setPeriod('semester')}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${period === 'semester'
                            ? 'bg-indigo-500 text-white shadow-md shadow-indigo-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                    >
                        Semester
                    </button>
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
                        {filteredData.map((student, index) => {
                            const rank = student.rank;
                            const isTop3 = rank <= 3;

                            const getRankTheme = () => {
                                if (rank === 1) return {
                                    badge: "bg-gradient-to-br from-yellow-400 to-amber-500",
                                    bg: "bg-amber-50/30",
                                    icon: "rocket_launch",
                                    color: "text-amber-500",
                                    label: "Super Star!"
                                };
                                if (rank === 2) return {
                                    badge: "bg-gradient-to-br from-purple-400 to-indigo-500",
                                    bg: "bg-indigo-50/30",
                                    icon: "auto_awesome",
                                    color: "text-indigo-500",
                                    label: "Hebat!"
                                };
                                if (rank === 3) return {
                                    badge: "bg-gradient-to-br from-emerald-400 to-teal-500",
                                    bg: "bg-emerald-50/30",
                                    icon: "celebration",
                                    color: "text-emerald-500",
                                    label: "Mantap!"
                                };
                                return {
                                    badge: "bg-gray-200",
                                    bg: "bg-transparent",
                                    icon: "face",
                                    color: "text-gray-300",
                                    label: student.class || "Semangat!"
                                };
                            };

                            const theme = getRankTheme();

                            return (
                                <motion.div
                                    key={student.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                    className={`relative flex items-center gap-3 p-3 rounded-2xl transition-all active:scale-[0.98] ${isTop3 ? 'bg-white shadow-md shadow-gray-100/50 border border-gray-50' : 'bg-transparent'}`}
                                >
                                    {/* Avatar with Rank Badge */}
                                    <div className="relative shrink-0">
                                        <div className={`size-12 rounded-full p-[2px] ${isTop3 ? theme.badge : 'bg-gray-100'}`}>
                                            <div className="w-full h-full rounded-full overflow-hidden bg-white border border-white flex items-center justify-center">
                                                {student.avatar ? (
                                                    <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                                                ) : null}
                                                <div className={`${student.avatar ? 'hidden ' : ''}w-full h-full flex items-center justify-center bg-gray-50 text-gray-400 text-[10px] font-black`}>
                                                    {student.initials}
                                                </div>
                                            </div>
                                        </div>
                                        <div className={`absolute -bottom-1 -right-1 size-6 rounded-xl ${theme.badge} text-white flex items-center justify-center shadow-lg border-2 border-white`}>
                                            <span className="text-[10px] font-black">{rank}</span>
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <h4 className={`font-black text-sm truncate ${isTop3 ? 'text-gray-800' : 'text-gray-400'}`}>{formatName(student.name).split(' ')[0]}</h4>
                                            {isTop3 && <span className={`material-symbols-outlined text-[14px] ${theme.color}`}>{theme.icon}</span>}
                                        </div>
                                        <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest leading-none mt-1">
                                            {isTop3 ? theme.label : `Kelas ${student.class || '-'}`}
                                        </p>
                                    </div>

                                    {/* Points */}
                                    <div className="text-right">
                                        <div className="flex items-center justify-end gap-0.5">
                                            <span className={`text-base font-black tabular-nums ${isTop3 ? theme.color : 'text-gray-200'}`}>{student.points}</span>
                                            <span className="material-symbols-outlined text-[10px] text-amber-400 font-black">stars</span>
                                        </div>
                                        <p className="text-[7px] font-black text-gray-300 uppercase tracking-tighter">Ibadah Poin</p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>

                    {filteredData.length === 0 && (
                        <div className="py-20 text-center">
                            <span className="material-symbols-outlined text-4xl text-gray-200 mb-2">person_search</span>
                            <p className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Siswa tidak ditemukan</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Update Info */}
            <div className="fixed bottom-0 left-0 right-0 p-6 pointer-events-none">
                <div className="max-w-md mx-auto bg-white/80 backdrop-blur-md py-3 px-6 rounded-full border border-white/50 shadow-lg text-center">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em]">Update Terakhir: {lastUpdate}</p>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default TeacherLeaderboardMobile;
