import React, { useState, useEffect, useMemo, useRef, startTransition, memo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaTrophy, FaCrown, FaMedal, FaUsers, FaSchool, FaChevronDown, FaChevronUp, FaShareAlt, FaRocket } from "react-icons/fa";
import StudentHeader from '../../../components/student/header/StudentHeader';
import { useAuth } from '../../../context/auth/AuthContext';
import { formatToTitleCase } from '../../../utils/textUtils';
import ShareLeaderboardCard from '../../../components/student/share/ShareLeaderboardCard';
import SharePreviewModal from '../../../components/student/share/SharePreviewModal';
import { captureElement } from '../../../utils/shareUtils';



import { getLeaderboard, formatLastUpdate } from '../../../services/leaderboardService';
import { getClasses } from '../../../services/studentDataService';
import { motion, AnimatePresence } from 'framer-motion';

// Stable crossfade transition configuration
const simpleFade = {
    duration: 0.3,
    ease: "easeOut"
};

// Helper alias for display
const formatName = formatToTitleCase;

// Extract memoized list item for performance
const LeaderboardItem = memo(({ student, index, scope, rankChange }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{
                duration: 0.2,
                delay: index < 10 ? index * 0.05 : 0
            }}
            className="group relative bg-white rounded-2xl p-4 flex items-center justify-between border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all duration-300 hover:shadow-[0_4px_16px_rgba(59,130,246,0.05)] hover:border-blue-100 overflow-hidden"
            style={{ willChange: 'transform' }}
        >
            {/* Decorative Side Highlight */}
            <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-gradient-to-b from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-l-md"></div>

            <div className="flex items-center gap-4">
                {/* Rank Number + Movement */}
                <div className="flex flex-col items-center w-6">
                    <span className="font-bold text-base text-slate-400">{student.rank}</span>
                    {rankChange !== 0 && (
                        <span className={`text-[9px] font-bold ${rankChange > 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                            {rankChange > 0 ? `▲${rankChange}` : `▼${Math.abs(rankChange)}`}
                        </span>
                    )}
                </div>

                {/* Avatar with Streak Badge */}
                <div className="relative">
                    <div className="size-10 rounded-full p-[2px] bg-gradient-to-tr from-blue-300 via-indigo-400 to-purple-400 shadow-sm shrink-0">
                        <div className="size-full rounded-full border-2 border-white bg-slate-50 overflow-hidden">
                            {student.avatar ? (
                                <img
                                    src={student.avatar}
                                    alt={student.name}
                                    loading="lazy"
                                    className="w-full h-full object-cover"
                                    style={{ objectPosition: 'center 35%', imageRendering: '-webkit-optimize-contrast' }}
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                                    {student.initials || student.name?.substring(0, 2).toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>
                    {student.streak >= 7 && (
                        <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[8px] font-bold px-1 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                            🔥{student.streak}
                        </span>
                    )}
                </div>

                {/* Name & Class */}
                <div>
                    <h4 className="font-semibold text-slate-800 text-[13px]">{formatName(student.name)}</h4>
                    {scope === 'global' && student.class && (
                        <p className="text-[10px] text-slate-400">Kelas {student.class}</p>
                    )}
                </div>
            </div>

            {/* Points */}
            <div className="text-right">
                <span className="text-blue-600 font-bold text-sm block leading-none">{student.points}</span>
                <span className="text-slate-400 text-[10px] font-medium">Poin</span>
            </div>
        </motion.div>
    );
});

LeaderboardItem.displayName = 'LeaderboardItem';

const LeaderboardMobile = () => {
    const navigate = useNavigate();
    const [period, setPeriod] = useState('monthly');
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [scope, setScope] = useState('class'); // 'global' or 'class'
    const [leaderboardData, setLeaderboardData] = useState([]);
    const { user } = useAuth();
    const [currentUser, setCurrentUser] = useState(null);
    const [lastUpdate, setLastUpdate] = useState('');
    const [periodLabel, setPeriodLabel] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showAllClass, setShowAllClass] = useState(false);
    const [isGuruClass, setIsGuruClass] = useState(false);

    // Lazy loading states
    const [hasMore, setHasMore] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Share states
    const [isSharing, setIsSharing] = useState(false);
    const [sharePreview, setSharePreview] = useState({ isOpen: false, dataUrl: null, blob: null, filename: '', shareText: '' });
    const shareCardRef = useRef(null);

    // Share handler — capture image then show preview modal
    const handleShare = async () => {
        if (isSharing || !currentUser) return;
        setIsSharing(true);
        try {
            const firstName = formatToTitleCase(currentUser?.name)?.split(' ')[0] || 'Siswa';
            const shareText = `Alhamdulillah! ${firstName} peringkat #${currentUser.rank} dengan ${currentUser.points} poin di E-Lail! 🏆⭐\n\nSD Plus 3 Al-Muhajirin Purwakarta`;
            const filename = `e-lail-ranking-${firstName.toLowerCase()}.png`;

            const { blob, dataUrl } = await captureElement(shareCardRef);
            setSharePreview({ isOpen: true, dataUrl, blob, filename, shareText });
        } catch (error) {
            console.error('Share failed:', error);
        } finally {
            setIsSharing(false);
        }
    };

    const closeSharePreview = () => {
        setSharePreview({ isOpen: false, dataUrl: null, blob: null, filename: '', shareText: '' });
    };


    // Number of students to load initially
    const INITIAL_LOAD_LIMIT = 10;


    // Effect for fetching initial data (only 10 students for class scope)
    useEffect(() => {
        const loadData = async () => {
            // Reset showAllClass when period or scope changes
            setShowAllClass(false);

            // Only set major loading on first load or if data is empty
            if (leaderboardData.length === 0) {
                setIsLoading(true);
            } else {
                setIsRefreshing(true);
            }

            try {
                const userContext = user ? { ...user, class: user.class || '1 Ar-Rahman' } : { class: '1 Ar-Rahman' };

                // Check if user's class is a guru-level class
                const allClasses = await getClasses();
                const userClassName = (userContext.class || '').toLowerCase().trim();
                const userClass = allClasses.find(c => c.name.toLowerCase().trim() === userClassName);
                const isGuru = userClass?.level === 'guru';
                setIsGuruClass(isGuru);

                // Force class scope for guru users
                const effectiveScope = isGuru ? 'class' : scope;

                // For class scope, initially load only 10 students to reduce database load
                const limit = effectiveScope === 'class' ? INITIAL_LOAD_LIMIT : null;
                const result = await getLeaderboard(period, effectiveScope, userContext, limit, selectedMonth, selectedYear);

                setLeaderboardData(result.data);
                setCurrentUser(result.currentUser);
                setLastUpdate(formatLastUpdate(result.timestamp));
                setPeriodLabel(result.meta?.periodLabel || '');
                setHasMore(result.hasMore || false);
                setTotalCount(result.totalCount || result.data.length);
            } catch (error) {
                console.error("Failed to load leaderboard:", error);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        };

        loadData();
    }, [period, scope, user, selectedMonth, selectedYear]); // Re-fetch when scope/period/user/month changes

    // Function to load all students when "View All" is clicked
    const loadAllStudents = async () => {
        if (!hasMore || isLoadingMore) return;

        setIsLoadingMore(true);
        try {
            const userContext = user ? { ...user, class: user.class || '1 Ar-Rahman' } : { class: '1 Ar-Rahman' };

            // Fetch all students (no limit)
            const result = await getLeaderboard(period, scope, userContext, null, selectedMonth, selectedYear);

            startTransition(() => {
                setLeaderboardData(result.data);
                setHasMore(false);
                setTotalCount(result.totalCount || result.data.length);
                setShowAllClass(true);
            });
        } catch (error) {
            console.error("Failed to load all students:", error);
        } finally {
            setIsLoadingMore(false);
        }
    };

    // Handle toggle view all - if expanding and hasMore, load more data
    const handleToggleViewAll = () => {
        if (!showAllClass && hasMore) {
            // Need to load more data from database
            loadAllStudents();
        } else {
            // Just toggle the UI (data already loaded)
            startTransition(() => {
                setShowAllClass(!showAllClass);
            });
        }
    };

    // Loading state (Full screen only for initial load)
    if (isLoading) {
        return (
            <div className="h-screen bg-[#EEF7FF] flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <div className="size-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-500 font-medium">Memuat leaderboard...</p>
                </motion.div>
            </div>
        );
    }

    // Empty state - no data after loading
    if (leaderboardData.length === 0 && !isLoading) {
        return (
            <div className="h-screen bg-[#EEF7FF] flex items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center bg-white rounded-3xl p-8 shadow-lg max-w-xs"
                >
                    <div className="text-6xl mb-4">📊</div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Belum Ada Data</h2>
                    <p className="text-slate-500 text-sm mb-6">
                        Leaderboard untuk periode ini belum tersedia. Ayo mulai beraktivitas! 🚀
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-blue-500 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-md hover:bg-blue-600 transition-colors"
                    >
                        Muat Ulang
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="h-full bg-[#EEF7FF] font-sans relative overflow-hidden notranslate" translate="no">
            <div className="h-full overflow-y-auto scrollbar-hide scroll-smooth pb-44 overscroll-y-none">
                {/* Smooth Background Gradient Decoration */}
                <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none z-0"></div>

                {/* Header */}
                <div className="relative z-20 border-b border-slate-200/50">
                    <StudentHeader
                        user={user}
                        variant="simple"
                        title={
                            <span className="flex items-center gap-2">
                                Panggung Juara <FaTrophy className="text-yellow-500 text-lg drop-shadow-sm" />
                            </span>
                        }
                        subtitle={period === 'semester' ? "Poin akumulasi semester berjalan ✨" : "Poin kompetisi bulan ini ✨"}
                    />
                </div>

                {/* Scrollable Content */}
                <div className="relative z-10 -mt-1">

                    {/* Main Card Container - Full width top */}
                    <div className="bg-white border-b border-slate-200 shadow-sm overflow-hidden rounded-b-3xl">

                        {/* Filter Section - Professional Compact Layout */}
                        <div className="pt-6 pb-6 space-y-4 bg-gradient-to-b from-white to-slate-50/50">
                            <div className="px-6 relative z-10">
                                <div className="max-w-md mx-auto space-y-5">
                                    
                                    {/* Month Navigation - TOP (Only show if monthly is selected) */}
                                    <AnimatePresence mode="wait">
                                        {period === 'monthly' ? (
                                            <motion.div
                                                key="month-nav"
                                                initial={{ opacity: 0, y: -5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -5 }}
                                                className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-sm flex items-center justify-between"
                                            >
                                                <button 
                                                    onClick={() => {
                                                        if (selectedMonth === 0) {
                                                                setSelectedMonth(11);
                                                                setSelectedYear(prev => prev - 1);
                                                            } else {
                                                                setSelectedMonth(prev => prev - 1);
                                                            }
                                                        }}
                                                    className="size-9 flex items-center justify-center rounded-xl hover:bg-slate-50 text-slate-400 hover:text-blue-500 transition-colors"
                                                >
                                                    <FaArrowLeft className="text-xs" />
                                                </button>
                                                
                                                <div className="text-center px-4">
                                                    <h4 className="text-[13px] font-extrabold text-slate-800 tracking-tight leading-none">
                                                        {new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(selectedYear, selectedMonth))}
                                                    </h4>
                                                    <p className="text-[8px] text-blue-500 font-bold uppercase tracking-[0.1em] mt-2">
                                                        {selectedMonth === new Date().getMonth() && selectedYear === new Date().getFullYear() 
                                                            ? 'Peringkat Bulan Ini' 
                                                            : 'Peringkat Bulan'}
                                                    </p>
                                                </div>

                                                <button 
                                                    onClick={() => {
                                                        if (selectedMonth === 11) {
                                                                setSelectedMonth(0);
                                                                setSelectedYear(prev => prev + 1);
                                                            } else {
                                                                setSelectedMonth(prev => prev + 1);
                                                            }
                                                        }}
                                                    className="size-9 flex items-center justify-center rounded-xl hover:bg-slate-50 text-slate-400 hover:text-blue-500 transition-colors"
                                                >
                                                    <FaArrowLeft className="text-xs rotate-180" />
                                                </button>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="semester-info"
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.98 }}
                                                className="bg-gradient-to-br from-indigo-500 via-blue-600 to-violet-700 rounded-2xl p-4 shadow-md relative overflow-hidden group border border-white/10"
                                            >
                                                {/* Fun Decorations - Smaller & Subtle */}
                                                <div className="absolute -right-2 -bottom-2 text-white/10 text-[4rem] rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                                                    <FaStar />
                                                </div>
                                                <div className="absolute -left-4 -top-4 text-white/5 text-[3rem] -rotate-12 group-hover:-rotate-45 transition-transform duration-1000">
                                                    <FaRocket />
                                                </div>
                                                
                                                <div className="relative z-10 flex flex-col items-center">
                                                    <div className="bg-yellow-400/20 backdrop-blur-sm px-2 py-0.5 rounded-full flex items-center gap-1.5 mb-2 border border-yellow-400/20">
                                                        <FaTrophy className="text-yellow-400 text-[10px]" />
                                                        <span className="text-[9px] font-black text-yellow-100 uppercase tracking-widest">Akumulasi Poin</span>
                                                    </div>
                                                    <h4 className="text-[14px] font-black text-white tracking-wide text-center drop-shadow-sm">
                                                        {periodLabel}
                                                    </h4>
                                                    <p className="text-[10px] text-blue-100 font-bold text-center opacity-80 mt-1">
                                                        Total poin seluruh ibadah semester ini! 🚀
                                                    </p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Period & Scope Row - BELOW */}
                                    <div className={`flex items-center gap-3 ${isGuruClass ? 'justify-center' : 'justify-between'}`}>
                                        {/* Period Toggle */}
                                        <div className="flex p-0.5 bg-slate-100/80 rounded-xl flex-1 max-w-[200px] border border-slate-200/50">
                                            <button
                                                onClick={() => setPeriod('monthly')}
                                                className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all ${period === 'monthly' ? 'bg-white text-blue-600 shadow-sm border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}
                                            >
                                                Bulanan
                                            </button>
                                            <button
                                                onClick={() => setPeriod('semester')}
                                                className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all ${period === 'semester' ? 'bg-white text-blue-600 shadow-sm border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}
                                            >
                                                Semester
                                            </button>
                                        </div>

                                        {/* Scope Toggle */}
                                        {!isGuruClass && (
                                            <div className="flex p-0.5 bg-slate-100/80 rounded-xl border border-slate-200/50">
                                                <button
                                                    onClick={() => startTransition(() => setScope('class'))}
                                                    className={`p-1.5 px-3 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 ${scope === 'class' ? 'bg-blue-600 text-white shadow-sm shadow-blue-200' : 'text-slate-500'}`}
                                                >
                                                    <FaUsers className="text-[10px]" />
                                                    <span>Kelas</span>
                                                </button>
                                                <button
                                                    onClick={() => startTransition(() => setScope('global'))}
                                                    className={`p-1.5 px-3 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 ${scope === 'global' ? 'bg-blue-600 text-white shadow-sm shadow-blue-200' : 'text-slate-500'}`}
                                                >
                                                    <FaSchool className="text-[10px]" />
                                                    <span>Sekolah</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Subtle Refresh Indicator */}
                        <div className="h-0.5 w-full relative">
                            {isRefreshing && (
                                <motion.div
                                    className="absolute inset-0 bg-blue-500"
                                    initial={{ left: "0%", width: "0%", opacity: 0 }}
                                    animate={{
                                        width: ["0%", "100%"],
                                        left: ["0%", "0%"],
                                        opacity: [0, 1, 0]
                                    }}
                                    transition={{
                                        duration: 0.8,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                />
                            )}
                        </div>

                        {/* Podium Section - Reserved Height to prevent CLS */}
                        <div className="min-h-[120px] relative">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`podium-${period}-${scope}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={simpleFade}
                                    className={`bg-gradient-to-b from-slate-50/50 via-slate-50/30 to-white transition-all duration-700 ease-out ${isRefreshing ? 'opacity-40 scale-[0.98] blur-[1px]' : 'opacity-100 scale-100 blur-0'}`}
                                >
                                    <div className="relative pt-16 pb-6 px-4">
                                        <div className="flex items-end justify-center gap-1">
                                            {/* Rank 2 */}
                                            <motion.div
                                                key={`rank-2-${period}-${scope}`}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                transition={{ delay: 0.1 }}
                                                className="flex flex-col items-center w-[28%]"
                                            >
                                                {leaderboardData[1] ? (() => {
                                                    return (
                                                        <>
                                                            <div className="relative mb-4 group">
                                                                <div className="absolute inset-0 bg-slate-300 blur-xl opacity-20 rounded-full scale-110 group-hover:opacity-30 transition-opacity"></div>
                                                                <div className="size-16 rounded-full border-4 border-white shadow-[0_0_0_3px_#cbd5e1] overflow-hidden bg-slate-100 relative z-10">
                                                                    {leaderboardData[1].avatar ? (
                                                                        <img src={leaderboardData[1].avatar} alt={leaderboardData[1].name} className="w-full h-full object-cover" style={{ objectPosition: 'center 35%', imageRendering: '-webkit-optimize-contrast' }} />
                                                                    ) : (
                                                                        <div className="w-full h-full bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center text-white font-bold text-lg">
                                                                            {leaderboardData[1].initials || leaderboardData[1].name?.substring(0, 2).toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="absolute -top-2 -left-2 z-20">
                                                                    <div className="bg-white rounded-full p-1 shadow-sm">
                                                                        <FaMedal className="text-xl text-slate-400 drop-shadow-sm" />
                                                                    </div>
                                                                </div>
                                                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-20">
                                                                    <span className="bg-gradient-to-r from-slate-400 to-slate-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border-2 border-white">#2</span>
                                                                </div>
                                                                {leaderboardData[1].streak >= 7 && (
                                                                    <span className="absolute top-0 -right-2 bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm border border-white z-20 flex items-center gap-0.5">
                                                                        🔥{leaderboardData[1].streak}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <h3 className="font-medium text-slate-600 text-[11px] text-center leading-tight">{formatName(leaderboardData[1].name)}</h3>
                                                            <p className="text-[10px] font-bold text-blue-500 mt-0.5">{leaderboardData[1].points} Pt</p>
                                                        </>
                                                    );
                                                })() : <div className="h-24" />}
                                            </motion.div>

                                            {/* Rank 1 */}
                                            <motion.div
                                                key={`rank-1-${period}-${scope}`}
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="flex flex-col items-center w-[38%] -mt-6"
                                            >
                                                {leaderboardData[0] ? (() => {
                                                    return (
                                                        <>
                                                            <div className="relative mb-4 group">
                                                                <div className="absolute inset-0 bg-yellow-400 blur-2xl opacity-25 rounded-full scale-125 group-hover:opacity-40 transition-opacity animate-pulse-slow"></div>
                                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-20">
                                                                    <FaCrown className="text-5xl text-yellow-400 drop-shadow-[0_2px_3px_rgba(234,179,8,0.3)] animate-float" />
                                                                </div>
                                                                <div className="size-20 rounded-full border-4 border-white shadow-[0_0_0_4px_#facc15] overflow-hidden bg-yellow-50 relative z-10 ring-2 ring-yellow-100 ring-offset-2">
                                                                    {leaderboardData[0].avatar ? (
                                                                        <img src={leaderboardData[0].avatar} alt={leaderboardData[0].name} className="w-full h-full object-cover" style={{ objectPosition: 'center 35%', imageRendering: '-webkit-optimize-contrast' }} />
                                                                    ) : (
                                                                        <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white font-bold text-xl">
                                                                            {leaderboardData[0].initials || leaderboardData[0].name?.substring(0, 2).toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-20">
                                                                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-[12px] font-black px-3 py-0.5 rounded-full shadow-lg border-2 border-white flex items-center gap-1">
                                                                        <span>👑</span> #1
                                                                    </div>
                                                                </div>
                                                                {leaderboardData[0].streak >= 7 && (
                                                                    <span className="absolute top-1 -right-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border-2 border-white z-20 flex items-center gap-0.5">
                                                                        🔥{leaderboardData[0].streak}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <h3 className="font-bold text-slate-800 text-sm text-center leading-tight">{formatName(leaderboardData[0].name)}</h3>
                                                            <div className="bg-blue-50 px-3 py-1 rounded-full mt-1">
                                                                <p className="text-[11px] font-bold text-blue-600">{leaderboardData[0].points} Poin</p>
                                                            </div>
                                                        </>
                                                    );
                                                })() : <div className="h-32" />}
                                            </motion.div>

                                            {/* Rank 3 */}
                                            <motion.div
                                                key={`rank-3-${period}-${scope}`}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                transition={{ delay: 0.2 }}
                                                className="flex flex-col items-center w-[28%]"
                                            >
                                                {leaderboardData[2] ? (() => {
                                                    return (
                                                        <>
                                                            <div className="relative mb-4 group">
                                                                <div className="absolute inset-0 bg-orange-300 blur-xl opacity-20 rounded-full scale-110 group-hover:opacity-30 transition-opacity"></div>
                                                                <div className="size-16 rounded-full border-4 border-white shadow-[0_0_0_3px_#fdba74] overflow-hidden bg-orange-50 relative z-10">
                                                                    {leaderboardData[2].avatar ? (
                                                                        <img src={leaderboardData[2].avatar} alt={leaderboardData[2].name} className="w-full h-full object-cover" style={{ objectPosition: 'center 35%', imageRendering: '-webkit-optimize-contrast' }} />
                                                                    ) : (
                                                                        <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                                                                            {leaderboardData[2].initials || leaderboardData[2].name?.substring(0, 2).toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="absolute -top-2 -right-2 z-20">
                                                                    <div className="bg-white rounded-full p-1 shadow-sm">
                                                                        <FaMedal className="text-xl text-orange-400 drop-shadow-sm" />
                                                                    </div>
                                                                </div>
                                                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-20">
                                                                    <span className="bg-gradient-to-r from-orange-400 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border-2 border-white">#3</span>
                                                                </div>
                                                                {leaderboardData[2].streak >= 7 && (
                                                                    <span className="absolute top-0 -left-2 bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm border border-white z-20 flex items-center gap-0.5">
                                                                        🔥{leaderboardData[2].streak}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <h3 className="font-medium text-slate-600 text-[11px] text-center leading-tight">{formatName(leaderboardData[2].name)}</h3>
                                                            <p className="text-[10px] font-bold text-blue-500 mt-0.5">{leaderboardData[2].points} Pt</p>
                                                        </>
                                                    );
                                                })() : <div className="h-24" />}
                                            </motion.div>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Divider */}
                        <div className="relative flex py-4 items-center px-4">
                            <div className="flex-grow border-t border-slate-100"></div>
                            <span className="flex-shrink-0 mx-3 text-slate-400 text-[11px] font-bold tracking-wide flex items-center gap-1.5">
                                <span>✨</span>
                                {scope === 'class' ? '10 Bintang Kelas' : 'Peringkat Sekolah'}
                                <span className="scale-x-[-1] inline-block">✨</span>
                            </span>
                            <div className="flex-grow border-t border-slate-100"></div>
                        </div>

                        {/* List - Reserved Height to prevent CLS */}
                        <div className={`space-y-1.5 px-7 pb-6 transition-all duration-700 ease-out min-h-[400px] ${isRefreshing ? 'opacity-40 scale-[0.99] blur-[0.5px]' : 'opacity-100 scale-100 blur-0'}`}>
                            <AnimatePresence mode='popLayout'>
                                {leaderboardData.slice(3, showAllClass ? leaderboardData.length : 10).map((student, index) => {
                                    const rankChange = student.previousRank ? student.previousRank - student.rank : 0;
                                    return (
                                        <LeaderboardItem
                                            key={student.id || student.name}
                                            student={student}
                                            index={index}
                                            scope={scope}
                                            rankChange={rankChange}
                                        />
                                    );
                                })}
                            </AnimatePresence>


                            {/* View All Class Students Button - Only show for class scope when there are more students */}
                            {scope === 'class' && (hasMore || totalCount > 10) && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="pt-4"
                                >
                                    <button
                                        onClick={handleToggleViewAll}
                                        disabled={isLoadingMore}
                                        className={`w-full py-3.5 px-4 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border border-blue-200 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 group ${isLoadingMore ? 'opacity-70 cursor-wait' : ''}`}
                                    >
                                        {isLoadingMore ? (
                                            <>
                                                <div className="size-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                                <span className="font-bold text-blue-600 text-[13px]">
                                                    Memuat semua siswa...
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <FaUsers className="text-blue-500 text-sm" />
                                                <span className="font-bold text-blue-600 text-[13px]">
                                                    {showAllClass ? 'Sembunyikan' : `Lihat Semua ${totalCount} Siswa Kelas`}
                                                </span>
                                                {showAllClass ? (
                                                    <FaChevronUp className="text-blue-500 text-xs group-hover:-translate-y-0.5 transition-transform" />
                                                ) : (
                                                    <FaChevronDown className="text-blue-500 text-xs group-hover:translate-y-0.5 transition-transform" />
                                                )}
                                            </>
                                        )}
                                    </button>

                                    {/* Show remaining count when collapsed - Hidden during refreshing to prevent jump */}
                                    {!showAllClass && !isLoadingMore && totalCount > 10 && !isRefreshing && (
                                        <p className="text-center text-slate-400 text-[11px] mt-2">
                                            +{totalCount - 10} siswa lainnya di kelasmu
                                        </p>
                                    )}
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Hidden Share Card (off-screen, for capture) - Render only when sharing is active */}
                {(isSharing || sharePreview.isOpen) && (
                    <ShareLeaderboardCard
                        ref={shareCardRef}
                        currentUser={currentUser}
                        top3={leaderboardData.slice(0, 3)}
                        scope={scope}
                        periodLabel={periodLabel}
                        totalStudents={totalCount}
                    />
                )}

                {/* Share Preview Modal */}
                <SharePreviewModal
                    isOpen={sharePreview.isOpen}
                    onClose={closeSharePreview}
                    imageDataUrl={sharePreview.dataUrl}
                    imageBlob={sharePreview.blob}
                    filename={sharePreview.filename}
                    shareText={sharePreview.shareText}
                />

                {/* Sticky Footer */}
                {createPortal(
                    <AnimatePresence>
                        <motion.div
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="fixed bottom-[110px] left-0 right-0 px-4 z-[9999] flex flex-col items-center gap-2.5 pointer-events-none"
                        >
                            {/* User Info Bar */}
                            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl py-2.5 px-3 flex items-center shadow-lg shadow-blue-400/30 text-white relative overflow-hidden border-2 border-white ring-1 ring-slate-100 w-full max-w-[400px] pointer-events-auto">

                                {/* Background Decoration */}
                                <FaStar className="absolute -right-4 -bottom-2 text-white/10 text-[3rem] rotate-12 pointer-events-none" />

                                {/* Left: Position */}
                                <div className="flex flex-col items-center justify-center pr-4 border-r border-white/60 mr-3 py-1">
                                    <span className="text-[9px] font-bold leading-tight">Posisi</span>
                                    <span className="text-xl font-black leading-none mt-0.5">{currentUser?.rank || '-'}</span>
                                </div>

                                {/* Avatar */}
                                <div className="size-9 rounded-full border-2 border-white overflow-hidden flex-shrink-0 mr-3 bg-blue-300">
                                    {currentUser?.avatar ? (
                                        <img src={currentUser.avatar} alt="Me" className="w-full h-full object-cover" style={{ objectPosition: 'center 35%', imageRendering: '-webkit-optimize-contrast' }} />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-blue-300 to-blue-400 flex items-center justify-center text-white font-bold text-sm">
                                            {currentUser?.initials || currentUser?.name?.substring(0, 2).toUpperCase() || 'S'}
                                        </div>
                                    )}
                                </div>

                                {/* Middle: Info */}
                                <div className="flex-1 min-w-0 z-10">
                                    <h4 className="font-bold text-sm leading-tight truncate">Kamu ({formatToTitleCase(currentUser?.name)?.split(' ')[0] || 'Siswa'})</h4>
                                    <AnimatePresence mode='wait'>
                                        <motion.p
                                            key={currentUser?.points}
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="text-[10px] font-medium opacity-90 truncate mt-0.5"
                                        >
                                            {currentUser?.rank <= 3 ? "Kamu di podium! 👑" : "Kamu hebat! ⭐"}
                                        </motion.p>
                                    </AnimatePresence>
                                </div>

                                {/* Right: Points */}
                                <div className="flex flex-col items-end z-10 pl-2">
                                    <motion.span
                                        key={currentUser?.points}
                                        initial={{ scale: 1.2, color: "#facc15" }}
                                        animate={{ scale: 1, color: "#ffffff" }}
                                        className="text-xl font-black leading-none"
                                    >
                                        {currentUser?.points || 0}
                                    </motion.span>
                                    <span className="text-[9px] font-medium">Poin</span>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>,
                    document.body
                )}
            </div>
        </div>
    );
};

export default LeaderboardMobile;
