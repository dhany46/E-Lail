import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHourglassHalf, FaCheckCircle, FaStar, FaTimesCircle, FaRocket, FaMosque, FaLightbulb as FaLantern, FaSchool, FaCloud, FaSun } from "react-icons/fa";
import StudentHeader from '../../../components/student/header/StudentHeader';
import islamicKidsBg from '../../../assets/images/islamic_kids_dashboard_bg.png';
import { formatToTitleCase } from '../../../utils/textUtils';
import { getActivityDisplayConfig } from '../../../services/activityService.jsx';
import { getActivityConfig as getIconConfig, getColorById } from '../../../utils/worshipConfig';
import RunningText from '../../../components/student/dashboard/RunningText';
import { ConfigRepositorySync, initializeConfig } from '../../../services/storage/repositories/configRepository';
// import NiatPuasaModal from '../../../components/student/dashboard/NiatPuasaModal';
// import PullToRefresh from '../../../components/ui/PullToRefresh'; // Removed as global layout handles P2R

// --- Sub-Components ---

// Total Poin Card - Blue gradient with badge and level progress
const PointsCard = ({ totalPoints, monthlyPoints, semesterLabel, academicYearLabel, monthLabel }) => {
    const [view, setView] = useState('monthly'); // 'monthly' or 'semester'
    const levelThresholds = [0, 100, 300, 600, 1000, 1500];
    const levelNames = ['Pemula', 'Rajin', 'Bintang Ibadah', 'Mujahid', 'Hafidz Cilik', 'Master'];
    const [isAnimating, setIsAnimating] = useState(true);

    const activePoints = view === 'semester' ? totalPoints : monthlyPoints;

    useEffect(() => {
        const timer = setTimeout(() => setIsAnimating(false), 5500);
        return () => clearTimeout(timer);
    }, []);

    let currentLevel = 0;
    for (let i = levelThresholds.length - 1; i >= 0; i--) {
        if (activePoints >= levelThresholds[i]) {
            currentLevel = i;
            break;
        }
    }

    const levelName = levelNames[currentLevel];
    const currentThreshold = levelThresholds[currentLevel];
    const nextThreshold = levelThresholds[Math.min(currentLevel + 1, levelThresholds.length - 1)];
    const pointsInLevel = activePoints - currentThreshold;
    const pointsNeeded = nextThreshold - currentThreshold;
    const progressPercent = pointsNeeded > 0 ? Math.min((pointsInLevel / pointsNeeded) * 100, 100) : 100;

    // --- Points Counting Animation ---
    const [displayPoints, setDisplayPoints] = useState(0);
    useEffect(() => {
        let start = 0;
        const end = activePoints;
        if (start === end) {
            setDisplayPoints(end);
            return;
        }

        let totalDuration = 1000; // 1 second animation
        let startTime = null;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / totalDuration, 1);
            
            // Easing function (outQuart) for smoother finish
            const easedPercentage = 1 - Math.pow(1 - percentage, 4);
            const currentCount = Math.floor(easedPercentage * end);
            
            setDisplayPoints(currentCount);

            if (percentage < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [activePoints]);

    return (
        <div className="bg-emerald-800 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
            {/* Immersive 3D Illustration Background - Fixed Right-Side Cropping */}
            <div className="absolute inset-0 z-0 pointer-events-none select-none">
                <img
                    src={islamicKidsBg}
                    alt="Background"
                    className="w-full h-full object-cover object-right opacity-90 transition-all duration-700"
                />
                {/* Master Gradient Overlay - Ensured clear safe zone for text */}
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-900/50 to-emerald-900/10"></div>
            </div>

            {/* Subtle Floating Sparkles over the Image */}
            <div className="absolute top-1/2 right-12 text-white/40 animate-pulse z-10">✨</div>
            <div className="absolute bottom-1/4 right-35 text-yellow-200/10 animate-bounce z-10" style={{ animationDuration: '3s' }}>⭐</div>




            <div className="relative z-10 flex flex-col h-full">
                {/* View Toggle - Compact Native Style */}
                <div className="flex justify-between items-start mb-2 relative z-10">
                    <div className="flex p-0.5 bg-black/30 backdrop-blur-md rounded-xl border border-white/5 shadow-inner">
                        <button
                            onClick={() => setView('monthly')}
                            className={`px-3 py-1 rounded-lg text-[9px] font-bold transition-all duration-300 ${view === 'monthly' ? 'bg-white text-emerald-900 shadow-md scale-105' : 'text-white/70 hover:text-white'}`}
                        >
                            BULANAN
                        </button>
                        <button
                            onClick={() => setView('semester')}
                            className={`px-3 py-1 rounded-lg text-[9px] font-bold transition-all duration-300 ${view === 'semester' ? 'bg-white text-emerald-900 shadow-md scale-105' : 'text-white/70 hover:text-white'}`}
                        >
                            SEMESTER
                        </button>
                    </div>

                    {/* Academic Year Badge - Compact and Native */}
                    <div className="bg-black/30 backdrop-blur-md px-2 py-1 rounded-xl border border-white/5 shadow-sm flex items-center gap-2">
                        <div className="size-6 rounded-lg bg-white/10 flex items-center justify-center border border-white/10">
                            <span className={`material-symbols-outlined notranslate text-sm text-white/90 ${isAnimating ? 'animate-bounce' : ''}`}>school</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[8px] text-white/50 font-bold leading-none uppercase tracking-tighter">{semesterLabel || 'Semester'}</span>
                            <span className="text-[10px] font-bold text-white leading-none mt-0.5">{academicYearLabel}</span>
                        </div>
                    </div>
                </div>

                {/* Main Content: Points and Label - Compact Native Balance */}
                <div className="mb-3 relative z-10">
                    <p className="text-[10px] text-white/70 font-bold mb-0.5 uppercase tracking-widest drop-shadow-sm">
                        {view === 'semester' ? 'Total Poin Semester' : `Poin Bulan ${monthLabel}`}
                    </p>
                    <h1 className="text-4xl font-black text-white flex items-center gap-2.5 drop-shadow-lg">
                        {displayPoints.toLocaleString()} 
                        <span className={`text-yellow-400 text-3xl drop-shadow-md transition-all duration-500 ${displayPoints === activePoints ? 'scale-110 rotate-12' : 'scale-100 rotate-0'}`}>
                            ★
                        </span>
                    </h1>
                </div>

                {/* Level badge - Compact and Functional */}
                <div className="mb-3.5 relative z-10 w-fit">
                    <div className="inline-flex items-center gap-2 bg-emerald-950/40 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-white/5 shadow-xl group active:scale-95 transition-all">
                        <div className="size-5 flex items-center justify-center bg-white/10 rounded-md border border-white/10">
                            <span className="text-xs filter drop-shadow-sm">🏆</span>
                        </div>
                        <span className="text-[9px] font-black text-white tracking-[0.15em] uppercase">LEVEL: {levelName}</span>
                    </div>
                </div>


                {/* Progress bar to next level - Darker Track for visibility */}
                <div className="relative mt-auto">
                    <div className="bg-black/40 backdrop-blur-sm rounded-full h-3 overflow-hidden border border-white/5 p-[1px] shadow-inner">
                        <div
                            className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_5px_rgba(251,191,36,0.3)]"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                    {/* Star indicator at end */}
                    {progressPercent === 100 && (
                        <div className="absolute -right-1 -top-1.5 text-base animate-bounce drop-shadow-md">⭐</div>
                    )}
                </div>
                <div className="flex justify-between items-center mt-2 px-0.5">
                    <span className="text-[9px] text-white/80 font-bold drop-shadow-sm uppercase tracking-tight">{pointsInLevel} / {pointsNeeded} ke level berikutnya</span>
                    <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded-full border border-white/5 shadow-sm">
                        <span className="text-[9px] text-white font-black">{Math.round(progressPercent)}%</span>
                        <div className="size-1.5 rounded-full bg-yellow-400 animate-pulse shadow-[0_0_4px_rgba(250,204,21,0.6)]"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};



// Menu Cards Component
const MenuCards = ({ stats, activities }) => {
    const navigate = useNavigate();
    const safeStats = stats || { todayCount: 4, targetDaily: 8 };
    const progressPercentage = Math.min((safeStats.todayCount / safeStats.targetDaily) * 100, 100);
    const pendingCount = activities?.filter(a => a.status === 'Menunggu').length || 0;

    const cards = [
        { pill: "INPUT IBADAH", title: "Catat Ibadah", subtitle: "Yuk isi kegiatanmu! \u00A0✨", icon: "📝", path: "/student/input", bg: "bg-gradient-to-br from-blue-500 to-indigo-600", shadow: "shadow-blue-200", iconColor: "text-blue-100" },
        { pill: "TARGET HARIAN", title: "Target Ibadah", subtitle: `${safeStats.todayCount}/${safeStats.targetDaily}`, icon: "🎯", path: "/student/input", bg: "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600", shadow: "shadow-blue-200", iconColor: "text-blue-100", hasProgress: true, progress: progressPercentage },
        { pill: "PAPAN JUARA", title: "Leaderboard", subtitle: "Intip teman rajin! \u00A0🏆", icon: "🏆", path: "/student/leaderboard", bg: "bg-gradient-to-br from-violet-500 to-purple-600", shadow: "shadow-violet-200", iconColor: "text-violet-100" },
        { pill: "RIWAYAT", title: "Riwayat Ibadah", count: pendingCount, subtitle: "Menunggu dinilai \u00A0🧐", icon: "verified", path: "/student/history", bg: "bg-gradient-to-br from-emerald-400 to-green-500", shadow: "shadow-emerald-200", iconColor: "text-emerald-100" }
    ];

    return (
        <div className="mt-6 mb-4">
            <div className="flex items-center gap-2.5 mb-4">
                <div className="size-8 rounded-xl bg-blue-100/50 text-blue-600 flex items-center justify-center">
                    <span className="material-symbols-outlined notranslate text-lg">grid_view</span>
                </div>
                <h3 className="text-[15px] font-bold text-slate-800">Menu Utama</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {cards.map((card, idx) => (
                    <button key={idx} onClick={() => navigate(card.path)} className={`relative text-left w-full h-[120px] rounded-[1.5rem] ${card.bg} overflow-hidden group transition-transform duration-200 active:scale-[0.96] shadow-lg ${card.shadow}`}>
                        <div className={`absolute -bottom-2 -right-2 text-[4rem] opacity-20 rotate-12 group-hover:rotate-0 transition-transform duration-500 ${card.iconColor}`}>
                            {card.icon === "verified" ? <span className="material-symbols-outlined notranslate text-[4rem]">verified</span> : card.icon}
                        </div>
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/10 via-transparent to-black/5 pointer-events-none"></div>
                        <div className="relative z-10 p-3.5 flex flex-col h-full">
                            <div className="flex justify-between items-start">
                                <div className="size-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-sm border border-white/20 text-white">
                                    {card.icon === "verified" ? <span className="material-symbols-outlined notranslate text-lg">verified</span> : <span className="text-lg filter drop-shadow-sm">{card.icon}</span>}
                                </div>
                                <div className="px-2 py-1 rounded-full bg-white/30 backdrop-blur-md border border-white/20 shadow-sm flex items-center justify-center min-h-[18px]">
                                    <span className="text-[7px] font-black text-white uppercase tracking-widest drop-shadow-sm leading-none pt-[1px]">{card.pill}</span>
                                </div>
                            </div>
                            <div className="flex-1 flex items-center justify-between gap-1">
                                <div className="min-w-0 flex-1">
                                    {card.hasProgress ? (
                                        <>
                                            <div className="flex justify-between items-end mb-1.5">
                                                <h4 className="font-extrabold text-[13px] text-white tracking-tight leading-4 drop-shadow-sm line-clamp-1">{card.title}</h4>
                                                <span className="text-xl font-black text-white leading-none drop-shadow-sm">{card.subtitle}</span>
                                            </div>
                                            <div className="bg-blue-900/30 rounded-full h-2 overflow-hidden border border-white/10">
                                                <div className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${card.progress}%` }}></div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <h4 className="font-extrabold text-[13px] text-white tracking-tight leading-4 mb-1 drop-shadow-sm line-clamp-1">{card.title}</h4>
                                            <p className="text-[10px] font-semibold text-white/90 line-clamp-1">{card.subtitle}</p>
                                        </>
                                    )}
                                </div>
                                {card.count !== undefined && <span className="text-4xl font-black text-white leading-none tracking-tight drop-shadow-sm -mb-1 mr-3">{card.count}</span>}
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

// Activity List Component
const ActivityList = ({ activities }) => {
    const navigate = useNavigate();
    const recentActivities = activities?.slice(0, 6) || [];
    const [expandedCards, setExpandedCards] = React.useState({});

    const toggleCardExpansion = (cardId) => {
        setExpandedCards(prev => ({ ...prev, [cardId]: !prev[cardId] }));
    };

    const formatDateIndonesian = (dateStr) => {
        if (!dateStr) return { dayName: '', fullDate: '' };
        let date = dateStr === 'Hari ini' ? new Date() : new Date(dateStr);
        if (isNaN(date.getTime())) return { dayName: dateStr, fullDate: '' };

        const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date);
        const fullDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
        return { dayName, fullDate };
    };

    const getStatusConfig = (status) => {
        if (status === 'Terverifikasi' || status === 'Disetujui') return { icon: <FaCheckCircle className="text-sm" />, color: 'text-emerald-500', bg: 'bg-emerald-50', label: status === 'Disetujui' ? 'Disetujui' : 'Terverifikasi', isPending: false };
        if (status === 'Ditolak') return { icon: <FaTimesCircle className="text-sm" />, color: 'text-red-500', bg: 'bg-red-50', label: 'Ditolak', isPending: false };
        return { icon: <FaHourglassHalf className="text-sm" />, color: 'text-yellow-500', bg: 'bg-yellow-50', label: 'Menunggu', isPending: true };
    };

    const getActivityStyle = (title, category) => getActivityDisplayConfig(category, title);

    const groupedActivities = recentActivities.reduce((groups, activity) => {
        const rawDate = activity.date || 'Hari ini';
        const { dayName, fullDate } = formatDateIndonesian(rawDate);
        const key = `${dayName}, ${fullDate}`;
        if (!groups[key]) groups[key] = { activities: [], dayName, fullDate };
        groups[key].activities.push(activity);
        return groups;
    }, {});

    const fullDateCounts = (activities || []).reduce((acc, curr) => {
        if (curr.status === 'Ditolak') return acc;
        const rawDate = curr.date || 'Hari ini';
        const { dayName, fullDate } = formatDateIndonesian(rawDate);
        const key = `${dayName}, ${fullDate}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    const hasActivities = Object.keys(groupedActivities).length > 0;

    return (
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            {hasActivities ? (
                Object.entries(groupedActivities).map(([key, group], groupIdx) => (
                    <div key={key}>
                        <div className={`px-6 py-3.5 flex items-center justify-between bg-slate-50/60 ${groupIdx > 0 ? 'border-t border-dashed border-slate-200' : ''}`}>
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-blue-500 text-base notranslate">calendar_month</span>
                                <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-bold text-slate-800">{group.dayName},</span>
                                    <span className="text-sm font-medium text-slate-500">{group.fullDate}</span>
                                </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100/50 shadow-sm flex items-center gap-1.5">
                                {fullDateCounts[key] || 0} Aktivitas
                            </span>
                        </div>
                        <div className="px-4 pt-3 pb-4 space-y-3">
                            {group.activities.map((activity, idx) => {
                                const statusConfig = getStatusConfig(activity.status);
                                const cardId = activity.id || `activity-${key}-${idx}`;
                                const isExpanded = expandedCards[cardId];
                                const fallbackStyle = getActivityStyle(activity.title, activity.category);
                                const style = {
                                    bg: activity.bg || fallbackStyle.bg,
                                    color: activity.color || fallbackStyle.color,
                                    icon: activity.icon || fallbackStyle.icon,
                                    categoryBg: activity.category === "Tadarus Al-Qur'an" ? 'bg-emerald-100' : activity.category === "Literasi" ? 'bg-indigo-100' : activity.category === "Kebaikan & Karakter" ? 'bg-rose-100' : (fallbackStyle.categoryBg || activity.categoryBg || fallbackStyle.bg),
                                    categoryColor: activity.category === "Tadarus Al-Qur'an" ? 'text-emerald-600' : activity.category === "Literasi" ? 'text-indigo-600' : activity.category === "Kebaikan & Karakter" ? 'text-rose-600' : (fallbackStyle.categoryColor || activity.categoryColor || fallbackStyle.color)
                                };

                                return (
                                    <div key={cardId} className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden transition-all duration-300 ring-1 ring-slate-100/50">
                                        <div onClick={() => toggleCardExpansion(cardId)} className="p-4 relative cursor-pointer active:bg-slate-50 transition-colors">
                                            <div className="flex items-start gap-4">
                                                {(() => {
                                                    let iconConfig = getIconConfig(activity.originalId);
                                                    if (!iconConfig || !activity.originalId || iconConfig.colorName === 'slate') {
                                                        const lowerTitle = activity.title?.toLowerCase() || '';
                                                        if (lowerTitle.includes("qur'an") || lowerTitle.includes('alquran')) iconConfig = getIconConfig('alquran');
                                                        else if (lowerTitle.includes('buku') || lowerTitle.includes('literasi')) iconConfig = getIconConfig('literasi');
                                                        else if (lowerTitle.includes('hijrati') || lowerTitle.includes('iqro')) iconConfig = getIconConfig('hijrati');
                                                    }
                                                    const IconComponent = iconConfig?.icon || FaStar;
                                                    const colorConfig = getColorById(iconConfig?.colorName || 'blue');
                                                    return (
                                                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${colorConfig?.bg || 'bg-blue-100'}`}>
                                                            <IconComponent className="text-xl text-white" />
                                                        </div>
                                                    );
                                                })()}
                                                <div className="flex-1 min-w-0 pt-0.5">
                                                    <h4 className="text-[13px] font-semibold text-slate-800 line-clamp-2 leading-snug mb-1">
                                                        {activity.title?.toLowerCase() === 'tadarus iqro' ? 'Hijrati' : formatToTitleCase(activity.title)}
                                                    </h4>
                                                    <div className="flex items-center gap-2">
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100 text-[10px] font-medium text-slate-500">
                                                            <span>{(() => {
                                                                const now = new Date();
                                                                const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                                                                if (activity.date === todayStr) return 'Hari ini';
                                                                const activityDate = new Date(activity.date);
                                                                return `${activityDate.toLocaleDateString('id-ID', { weekday: 'short' })}, ${activityDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`;
                                                            })()}</span>
                                                            <span className="size-0.5 bg-slate-300 rounded-full"></span>
                                                            <span>{activity.time}</span>
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-2 shrink-0 pl-1">
                                                    <div className="text-right">
                                                        <div className={`text-xs font-bold mb-0.5 ${activity.status === 'Ditolak' ? 'text-slate-400 line-through decoration-red-500' : (activity.points >= 0 ? 'text-blue-500' : 'text-red-500')}`}>
                                                            {activity.points >= 0 ? '+' : ''}{activity.points}
                                                        </div>
                                                        {activity.status === 'Ditolak' && <div className="text-[10px] font-bold text-red-500">0 Poin</div>}
                                                        <div className={`text-[9px] font-semibold ${statusConfig.isPending ? 'text-yellow-600' : 'text-slate-400'}`}>
                                                            {statusConfig.isPending ? 'Menunggu' : statusConfig.label}
                                                        </div>
                                                    </div>
                                                    <div className={`text-slate-300 transition-transform duration-300 mt-1 ${isExpanded ? 'rotate-180' : ''}`}>
                                                        <span className="material-symbols-outlined text-lg">expand_more</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className={`transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                            <div className="relative flex items-center h-4 overflow-hidden">
                                                <div className="w-full border-t border-dashed border-slate-100"></div>
                                                <div className="absolute -left-2 size-4 bg-[#F8FAFC] rounded-full shadow-[inset_-1px_0_2px_rgba(0,0,0,0.02)]"></div>
                                                <div className="absolute -right-2 size-4 bg-[#F8FAFC] rounded-full shadow-[inset_1px_0_2px_rgba(0,0,0,0.02)]"></div>
                                            </div>
                                            <div className="px-4 pb-4 pt-1 space-y-4">
                                                <div className="flex items-center">
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0">Kategori</span>
                                                    <span className="text-[10px] font-bold text-slate-400 mr-2">:</span>
                                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${style.categoryBg} ${style.categoryColor}`}>{activity.category === "Tadarus Al-Qur'an" ? "Tadarus dan Murajaah" : (activity.category || 'Ibadah')}</span>
                                                </div>
                                                <div className="flex items-start">
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0 pt-px">Keterangan</span>
                                                    <span className="text-[10px] font-bold text-slate-400 mr-2 pt-px">:</span>
                                                    <div className="flex-1">
                                                        {(activity.subtitle || activity.notes) ? <p className="text-[11px] text-slate-700 font-medium leading-relaxed italic">"{activity.subtitle || activity.notes}"</p> : <p className="text-[11px] text-slate-400 font-medium italic">-</p>}
                                                    </div>
                                                </div>
                                                <div className="flex items-center">
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0">Status</span>
                                                    <span className="text-[10px] font-bold text-slate-400 mr-2">:</span>
                                                    <div className="flex items-center gap-2">
                                                        {statusConfig.isPending ? (
                                                            <div className="flex items-center gap-2 animate-pulse">
                                                                <FaHourglassHalf className="text-yellow-600 text-sm" />
                                                                <span className="text-[11px] font-semibold text-yellow-600">{statusConfig.label}</span>
                                                            </div>
                                                        ) : (
                                                            <div className={`flex items-center gap-2 ${statusConfig.color}`}>{statusConfig.icon}<span className="text-[11px] font-semibold">{statusConfig.label}</span></div>
                                                        )}
                                                    </div>
                                                </div>
                                                {activity.verified_by && (
                                                    <div className="flex items-center">
                                                        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0">
                                                            {activity.status === 'Ditolak' ? 'Ditolak Oleh' : 'Verifikator'}
                                                        </span>
                                                        <span className="text-[10px] font-bold text-slate-400 mr-2">:</span>
                                                        <span className="text-[11px] font-semibold text-slate-700">{activity.verified_by}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200 border-none m-4">
                    <span className="material-symbols-outlined text-3xl mb-2 opacity-30 text-gray-400">event_note</span>
                    <p className="text-xs text-gray-400 font-medium">Belum ada aktivitas hari ini</p>
                </div>
            )}
            {hasActivities && (
                <div className="border-t border-slate-50 bg-slate-50/30">
                    <button onClick={() => navigate('/student/history')} className="w-full py-3.5 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-blue-600 active:bg-blue-50/50 transition-all duration-200">
                        Lihat Semua Aktivitas<span className="material-symbols-outlined notranslate text-[18px] opacity-70">chevron_right</span>
                    </button>
                </div>
            )}
        </div>
    );
};

const DashboardMobile = ({ activities, stats, studentInfo }) => {
    // Broadcast: langsung baca sync saat init state (render pertama)
    const [infoMessages, setInfoMessages] = useState(
        () => ConfigRepositorySync.getBroadcastMessages() || []
    );
    const [broadcastSpeed, setBroadcastSpeed] = useState(
        () => ConfigRepositorySync.getBroadcastConfig()?.speed || 30
    );

    // Fallback: jika cache belum ready saat pertama render, tunggu init lalu baca ulang
    useEffect(() => {
        if (infoMessages.length > 0) return; // sudah ada data, skip
        const loadFromDB = async () => {
            await initializeConfig();
            const msgs = ConfigRepositorySync.getBroadcastMessages();
            const config = ConfigRepositorySync.getBroadcastConfig();
            if (msgs?.length) setInfoMessages(msgs);
            if (config?.speed) setBroadcastSpeed(config.speed);
        };
        loadFromDB();
    }, []);

    // Derived notification data from activities prop
    const notificationData = React.useMemo(() => {
        if (!activities) return [];
        return activities.filter(a =>
            a.status === 'Terverifikasi' ||
            a.status === 'Disetujui' ||
            a.status === 'Ditolak'
        );
    }, [activities]);

    return (
        <div className="h-screen bg-[#F8FAFC] font-sans relative overflow-hidden notranslate" translate="no">
            {/* <NiatPuasaModal /> */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none z-0"></div>
            <div className="h-full relative overflow-y-auto scrollbar-hide">
                <div className="min-h-full pb-40">
                    <div className="relative z-50">
                        <StudentHeader user={studentInfo} verifiedActivities={notificationData} variant="dashboard" semesterLabel={stats?.semesterLabel} academicYearLabel={stats?.academicYearLabel} />
                    </div>
                    <div className="relative z-40 mt-1 mb-2">
                        <RunningText messages={infoMessages} speed={broadcastSpeed} />
                    </div>
                    <div className="px-6 space-y-6 relative z-10 pt-4">
                        <PointsCard
                            totalPoints={stats?.totalPoints || 0}
                            monthlyPoints={stats?.monthlyPoints || 0}
                            semesterLabel={stats?.semesterLabel}
                            academicYearLabel={stats?.academicYearLabel}
                            monthLabel={stats?.monthLabel}
                        />
                        <MenuCards stats={stats} activities={activities} />
                        <div className="pb-1">
                            <div className="flex items-center gap-2.5 mb-4">
                                <div className="size-8 rounded-xl bg-blue-100/50 text-blue-600 flex items-center justify-center">
                                    <span className="material-symbols-outlined notranslate text-lg">history</span>
                                </div>
                                <h3 className="text-[15px] font-bold text-slate-800">Aktivitas Terakhir</h3>
                            </div>
                            <ActivityList activities={activities} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardMobile;
