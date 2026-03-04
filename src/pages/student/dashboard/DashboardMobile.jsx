import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHourglassHalf, FaCheckCircle, FaStar, FaTimesCircle } from "react-icons/fa";
import StudentHeader from '../../../components/student/header/StudentHeader';
import { formatToTitleCase } from '../../../utils/textUtils';
import { getActivityDisplayConfig } from '../../../services/activityService.jsx';
import { getActivityConfig as getIconConfig, getColorById } from '../../../utils/worshipConfig';
import RunningText from '../../../components/student/dashboard/RunningText';
import { ConfigRepositorySync, initializeConfig } from '../../../services/storage/repositories/configRepository';
import NiatPuasaModal from '../../../components/student/dashboard/NiatPuasaModal';
import PrayerCountdown from '../../../components/student/dashboard/PrayerCountdown';
// import PullToRefresh from '../../../components/ui/PullToRefresh'; // Removed as global layout handles P2R

// --- Sub-Components ---

// Total Poin Card - Blue gradient with badge and level progress
const PointsCard = ({ totalPoints, semesterLabel, academicYearLabel }) => {
    const levelThresholds = [0, 100, 300, 600, 1000, 1500];
    const levelNames = ['Pemula', 'Rajin', 'Bintang Ibadah', 'Mujahid', 'Hafidz Cilik', 'Master'];
    const [isAnimating, setIsAnimating] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsAnimating(false), 5500);
        return () => clearTimeout(timer);
    }, []);

    let currentLevel = 0;
    for (let i = levelThresholds.length - 1; i >= 0; i--) {
        if (totalPoints >= levelThresholds[i]) {
            currentLevel = i;
            break;
        }
    }

    const levelName = levelNames[currentLevel];
    const currentThreshold = levelThresholds[currentLevel];
    const nextThreshold = levelThresholds[Math.min(currentLevel + 1, levelThresholds.length - 1)];
    const pointsInLevel = totalPoints - currentThreshold;
    const pointsNeeded = nextThreshold - currentThreshold;
    const progressPercent = pointsNeeded > 0 ? Math.min((pointsInLevel / pointsNeeded) * 100, 100) : 100;

    return (
        <div className="bg-blue-600 rounded-[28px] p-5 sm:p-6 text-white shadow-xl relative overflow-hidden group">
            {/* Solid Dynamic Base Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 transition-opacity duration-1000 group-hover:opacity-90"></div>

            {/* Glowing Orbs for Fluid Depth */}
            <div className="absolute -top-12 -right-12 w-[220px] h-[220px] bg-gradient-to-bl from-cyan-300/40 to-transparent rounded-full blur-[40px] pointer-events-none"></div>
            <div className="absolute -bottom-16 -left-16 w-[200px] h-[200px] bg-gradient-to-tr from-white/20 to-transparent rounded-full blur-[30px] pointer-events-none"></div>
            <div className="absolute top-1/2 left-[30%] w-[120px] h-[120px] bg-indigo-400/40 rounded-full blur-2xl animate-pulse pointer-events-none" style={{ animationDuration: '5s' }}></div>

            {/* Premium Dotted Pattern Mesh Overlay */}
            <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, white 2px, transparent 0)', backgroundSize: '18px 18px', backgroundPosition: '0 0' }}></div>

            {/* Glossy Diagonal Light Streaks (Glassmorphism highlight) */}
            <div className="absolute -top-10 right-[15%] w-[80px] h-[250px] bg-gradient-to-b from-white/10 to-transparent skew-x-[25deg] blur-md pointer-events-none"></div>
            <div className="absolute top-[20%] -left-10 w-[60px] h-[150px] bg-white/5 -skew-x-[20deg] blur-md pointer-events-none"></div>

            {/* Gamified Sparkles */}
            <div className="absolute top-8 right-12 text-[1.4rem] opacity-60 rotate-[15deg] pointer-events-none animate-pulse" style={{ animationDuration: '2.5s' }}>✨</div>
            <div className="absolute top-[45%] right-4 text-[0.9rem] opacity-40 -rotate-12 pointer-events-none animate-pulse" style={{ animationDuration: '3s', animationDelay: '1s' }}>✦</div>
            <div className="absolute bottom-1/3 left-6 text-[1.2rem] opacity-30 rotate-[40deg] pointer-events-none animate-bounce" style={{ animationDuration: '4s', animationDelay: '0.5s' }}>✦</div>

            {/* Large Thematic Decoration behind the Semester Badge */}
            <div className="absolute top-1 right-2 opacity-[0.14] text-[140px] leading-none pointer-events-none select-none -rotate-[20deg]">
                🌙
            </div>

            <div className="relative z-10">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col justify-center">
                        <p className="text-[12px] text-blue-50 font-bold mb-0.5 tracking-wide">Total Poin Kamu</p>
                        <h1 className="text-[38px] font-black text-white flex items-center gap-1.5 leading-none shrink-0 drop-shadow-md pb-[2px]">
                            {totalPoints.toLocaleString()} <span className="text-amber-300 text-[28px] drop-shadow-md pb-1">★</span>
                        </h1>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md px-2 py-1.5 rounded-[10px] border border-white/20 shadow-sm flex items-center gap-1.5 shrink-0 self-start">
                        <div className={`size-5 rounded-full bg-white/20 flex items-center justify-center border border-white/10 ${isAnimating ? 'animate-bounce' : ''}`}>
                            <span className="material-symbols-outlined notranslate text-[12px] text-white">school</span>
                        </div>
                        <div className="flex flex-col justify-center">
                            <span className="text-[8px] text-white font-extrabold leading-tight">{semesterLabel || 'Semester'}</span>
                            <span className="text-[9px] font-bold text-blue-100 leading-tight">{academicYearLabel || '-'}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-2.5 mb-2">
                    <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        <span className="text-[11px]">🏆</span>
                        <span className="text-[10px] font-bold text-white">Level: {levelName}</span>
                    </div>
                </div>

                <div className="relative">
                    <div className="bg-blue-900/30 rounded-full h-2.5 overflow-hidden border border-white/10">
                        <div
                            className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 h-full rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                    {progressPercent === 100 && (
                        <div className="absolute -right-1 -top-1.5 text-base animate-bounce">⭐</div>
                    )}
                </div>
                <div className="flex justify-between items-center mt-1.5">
                    <span className="text-[9px] text-blue-100">{pointsInLevel} / {pointsNeeded} ke level berikutnya</span>
                    <span className="text-[9px] text-blue-100 font-bold">{Math.round(progressPercent)}%</span>
                </div>

                <PrayerCountdown />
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
            <NiatPuasaModal />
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
                        <PointsCard totalPoints={stats?.totalPoints || 0} semesterLabel={stats?.semesterLabel} academicYearLabel={stats?.academicYearLabel} />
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
