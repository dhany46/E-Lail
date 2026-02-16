import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHourglassHalf, FaCheckCircle, FaBell, FaStar, FaTimesCircle } from "react-icons/fa";
import StudentHeader from '../../../components/student/header/StudentHeader';
import { formatToTitleCase } from '../../../utils/textUtils';
import { getActivityDisplayConfig } from '../../../services/activityService.jsx';
import { getStudentMessages } from '../../../services/messageService';
import { getActivityConfig as getIconConfig, getColorById } from '../../../utils/worshipConfig';

// --- Sub-Components ---

const HeaderMobile = ({ student, teacherNote, verifiedActivities }) => {
    const navigate = useNavigate();
    const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);
    const notificationRef = React.useRef(null);

    // Close dropdown when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Count new notifications
    const newCount = (teacherNote?.isNew ? 1 : 0) + (verifiedActivities?.length > 0 ? verifiedActivities.length : 0);

    // Track read notifications using localStorage to persist across navigation
    const [lastReadCount, setLastReadCount] = React.useState(() => {
        return parseInt(localStorage.getItem('notification_last_read_count') || '0', 10);
    });

    const [isFading, setIsFading] = React.useState(false); // State for fade animation
    const showBadge = newCount > lastReadCount;

    const handleBellClick = () => {
        setIsNotificationsOpen(!isNotificationsOpen);
    };

    // Effect to handle fade animation when dropdown opens
    React.useEffect(() => {
        if (isNotificationsOpen && showBadge) {
            // Wait a tiny bit for dropdown to mount with opacity-100, then start fade
            const startFadeTimer = setTimeout(() => {
                setIsFading(true);
            }, 500); // 0.5s delay before fading starts so user sees it

            // Mark as read in storage IMMEDIATELY to prevent state loss on navigation
            localStorage.setItem('notification_last_read_count', newCount.toString());

            // Finish "read" process (Visual only) after fade completes
            const markReadTimer = setTimeout(() => {
                setLastReadCount(newCount);
                setIsFading(false);
            }, 2500); // 2.5s total (0.5s delay + 2s fade)

            return () => {
                clearTimeout(startFadeTimer);
                clearTimeout(markReadTimer);
            };
        } else if (!isNotificationsOpen) {
            // If closed early, reset fade state instantly
            setIsFading(false);
        }
    }, [isNotificationsOpen, showBadge, newCount]);

    // Get time-based sub greeting
    const hour = new Date().getHours();
    let subGreeting = 'Semangat beribadah! 💪';

    if (hour >= 3 && hour < 10) {
        subGreeting = 'Sudah sholat Subuh? 🌅';
    } else if (hour >= 10 && hour < 15) {
        subGreeting = 'Jangan lupa Dzuhur ya! ☀️';
    } else if (hour >= 15 && hour < 18) {
        subGreeting = 'Waktunya Ashar! 🌤️';
    } else {
        subGreeting = 'Sudah Isya belum? 🌙';
    }

    return (
        <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="size-12 rounded-full ring-2 ring-teal-400/70 ring-offset-2 ring-offset-blue-50 shrink-0 overflow-hidden">
                    {student?.photo ? (
                        <img
                            src={student.photo}
                            alt="Avatar"
                            className="size-full rounded-full object-cover"
                        />
                    ) : (
                        <div className={`size-full rounded-full bg-gradient-to-br ${student?.color || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white font-bold text-lg`}>
                            {student?.initials || student?.name?.substring(0, 2).toUpperCase() || 'S'}
                        </div>
                    )}
                </div>
                {/* Text Content */}
                <div className="flex flex-col">
                    <p className="text-[10px] text-blue-500 font-semibold tracking-wide mb-0.5">Assalamualaikum 👋</p>
                    <h2 className="text-base font-extrabold text-slate-800 leading-tight">Kakak {student?.name || 'Siswa'}!</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">{subGreeting}</p>
                </div>
            </div>
            <div className="relative" ref={notificationRef}>
                <button
                    onClick={handleBellClick}
                    className="size-10 rounded-full bg-white shadow items-center justify-center transition-all active:scale-90 relative border-none outline-none ring-0 flex"
                >
                    <FaBell className="text-lg text-gray-600" />
                    {showBadge && (
                        <span className={`absolute top-1 right-1 size-2.5 bg-red-500 rounded-full ring-2 ring-white transition-opacity duration-[2000ms] ${isFading ? 'opacity-0' : 'opacity-100'}`}></span>
                    )}
                </button>

                {/* Notification Dropdown */}
                {isNotificationsOpen && (
                    <div className="absolute top-12 right-0 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden transform origin-top-right transition-all">
                        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                Notifikasi <span className="text-xs font-normal text-gray-500">({newCount})</span>
                            </h3>
                        </div>
                        <div className="max-h-[300px] overflow-y-auto scrollbar-hide">
                            {/* Teacher Note Notification */}
                            {teacherNote && (
                                <div className="p-4 border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                                    <div className="flex gap-3">
                                        <div className="size-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                                            <span className="material-symbols-outlined notranslate text-sm">campaign</span>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-800 mb-0.5">Catatan Guru Baru</p>
                                            <p className="text-[10px] text-gray-500 line-clamp-2">{teacherNote.message}</p>
                                            <p className="text-[9px] text-blue-500 font-medium mt-1">Dari {teacherNote.teacherName}</p>
                                        </div>
                                        {teacherNote.isNew && showBadge && (
                                            <div className={`size-2 rounded-full bg-red-500 shrink-0 mt-1 transition-opacity duration-[2000ms] ${isFading ? 'opacity-0' : 'opacity-100'}`}></div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Verified Activities Notifications */}
                            {verifiedActivities?.map((activity, idx) => (
                                <div key={idx} className="p-4 border-b border-gray-50 hover:bg-emerald-50/30 transition-colors">
                                    <div className="flex gap-3">
                                        <div className="size-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                                            <span className="material-symbols-outlined notranslate text-sm">verified</span>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-800 mb-0.5">Ibadah Diverifikasi</p>
                                            <p className="text-[10px] text-gray-500">"{activity.title}" sudah diverifikasi oleh guru.</p>
                                            <div className="flex items-center gap-1 mt-1">
                                                <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">+{activity.points} Poin</span>
                                                <span className="text-[9px] text-gray-400">• {activity.time}</span>
                                            </div>
                                        </div>
                                        {showBadge && (
                                            <div className={`size-2 rounded-full bg-red-500 shrink-0 mt-1 transition-opacity duration-[2000ms] ${isFading ? 'opacity-0' : 'opacity-100'}`}></div>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {(!teacherNote && (!verifiedActivities || verifiedActivities.length === 0)) && (
                                <div className="p-8 text-center">
                                    <span className="text-2xl text-gray-300 block mb-2">notifications_off</span>
                                    <p className="text-xs text-gray-400">Belum ada notifikasi baru</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Total Poin Card - Blue gradient with badge and level progress
const PointsCard = ({ totalPoints, semesterLabel, academicYearLabel }) => {
    const levelThresholds = [0, 100, 300, 600, 1000, 1500];
    const levelNames = ['Pemula', 'Rajin', 'Bintang Ibadah', 'Mujahid', 'Hafidz Cilik', 'Master'];
    const levelBadges = ['🌱', '⭐', '🌟', '🏅', '🏆', '👑'];
    const [isAnimating, setIsAnimating] = useState(true);

    useEffect(() => {
        // 5500ms allows the bounce to finish at the "bottom" (landed) state
        // Cycle is approx 1s, landing is at ~0.5s, 1.5s, ... 5.5s
        const timer = setTimeout(() => setIsAnimating(false), 5500);
        return () => clearTimeout(timer);
    }, []);

    // Calculate current level
    let currentLevel = 0;
    for (let i = levelThresholds.length - 1; i >= 0; i--) {
        if (totalPoints >= levelThresholds[i]) {
            currentLevel = i;
            break;
        }
    }

    const levelName = levelNames[currentLevel];
    const levelBadge = levelBadges[currentLevel];

    // Calculate progress to next level
    const currentThreshold = levelThresholds[currentLevel];
    const nextThreshold = levelThresholds[Math.min(currentLevel + 1, levelThresholds.length - 1)];
    const pointsInLevel = totalPoints - currentThreshold;
    const pointsNeeded = nextThreshold - currentThreshold;
    const progressPercent = pointsNeeded > 0 ? Math.min((pointsInLevel / pointsNeeded) * 100, 100) : 100;

    return (
        <div className="bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
            {/* White glow effects */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-white/30 to-transparent rounded-full -mr-20 -mt-20"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-white/20 to-transparent rounded-full -ml-16 -mb-16"></div>
            <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>

            {/* Decorative Stars with floating animation */}
            <div className="absolute -bottom-4 right-8 text-[5rem] opacity-10 rotate-12 text-yellow-200 pointer-events-none animate-bounce" style={{ animationDuration: '4s' }}>
                ★
            </div>
            <div className="absolute bottom-8 right-16 text-[2rem] opacity-15 -rotate-6 text-yellow-200 pointer-events-none animate-bounce" style={{ animationDuration: '3s', animationDelay: '0.5s' }}>
                ★
            </div>
            <div className="absolute bottom-2 right-24 text-[1.5rem] opacity-10 rotate-3 text-yellow-200 pointer-events-none animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '1s' }}>
                ★
            </div>

            <div className="relative z-10">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs text-blue-100 font-medium mb-1">Total Poin Kamu</p>
                        <h1 className="text-4xl font-black text-white flex items-center gap-2">
                            {totalPoints.toLocaleString()} <span className="text-amber-300 text-3xl">★</span>
                        </h1>
                    </div>
                    {/* Academic Year Badge */}
                    <div className="bg-white/10 backdrop-blur-md px-2 py-1 rounded-xl border border-white/20 shadow-sm flex items-center gap-2">
                        <div className={`size-7 rounded-full bg-white/20 flex items-center justify-center border border-white/10 ${isAnimating ? 'animate-bounce' : ''}`}>
                            <span className="material-symbols-outlined notranslate text-sm text-white">school</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-blue-50 font-bold leading-none">{semesterLabel || 'Semester'}</span>
                            <span className="text-[10px] font-bold text-white leading-none">{academicYearLabel || '-'}</span>
                        </div>
                    </div>
                </div>

                {/* Level badge */}
                <div className="mt-3 mb-3">
                    <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full">
                        <span className="text-sm">🏆</span>
                        <span className="text-xs font-bold text-white">Level: {levelName}</span>
                    </div>
                </div>

                {/* Progress bar to next level */}
                <div className="relative">
                    <div className="bg-blue-900/30 rounded-full h-3.5 overflow-hidden border border-white/10">
                        <div
                            className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 h-full rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                    {/* Star indicator at end */}
                    {progressPercent === 100 && (
                        <div className="absolute -right-1 -top-1.5 text-base animate-bounce">⭐</div>
                    )}
                </div>
                <div className="flex justify-between items-center mt-1.5">
                    <span className="text-[10px] text-blue-100">{pointsInLevel} / {pointsNeeded} ke level berikutnya</span>
                    <span className="text-[10px] text-blue-100 font-bold">{Math.round(progressPercent)}%</span>
                </div>
            </div>
        </div>
    );
};

// Unified Guru Messages Component - Clean simple design matching reference
const GuruMessages = ({ broadcastMessages, personalMessage, note }) => {
    // If no messages at all
    if ((!broadcastMessages || broadcastMessages.length === 0) && !personalMessage && !note) return null;

    const latestBroadcast = broadcastMessages?.[0];

    // Format dates
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'short'
        });
    };

    const personalMsgDate = personalMessage ? formatDate(personalMessage.created_at) : null;

    return (
        <div className="mt-5 mb-4 px-1">
            {/* Section Title - Catatan Guru Style */}
            <div className="flex items-center gap-2.5 mb-3">
                <div className="size-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <span className="material-symbols-outlined notranslate text-lg">chat</span>
                </div>
                <h3 className="text-[15px] font-bold text-slate-800">Catatan Guru</h3>
            </div>

            {/* Main Card Container - Clean White Card */}
            <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
                {/* Broadcast Message - Pengumuman Kelas (Amber/Orange) */}
                {latestBroadcast && (
                    <div className="flex gap-3.5 px-4 py-4 border-b border-slate-100/80">
                        {/* Avatar - Amber/Orange */}
                        <div className="size-11 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="material-symbols-outlined text-white text-lg">campaign</span>
                        </div>
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[14px] font-bold text-slate-800">Pengumuman Kelas</p>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-blue-600 bg-blue-100">
                                        Untuk Kelas
                                    </span>
                                </div>
                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">
                                    {formatDate(latestBroadcast.created_at)}
                                </p>
                            </div>
                            <p className="text-[12px] text-slate-600 leading-relaxed">
                                {latestBroadcast.content} 📖
                            </p>
                        </div>
                    </div>
                )}

                {/* Personal Message - Pesan Untukmu (Indigo/Blue) */}
                {personalMessage && (
                    <div className="flex gap-3.5 px-4 py-4 border-b border-slate-100/80">
                        {/* Avatar - Indigo/Blue */}
                        <div className="size-11 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="material-symbols-outlined text-white text-lg">mail</span>
                        </div>
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[14px] font-bold text-slate-800">Pesan Untukmu</p>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-indigo-600 bg-indigo-100">
                                        Personal
                                    </span>
                                </div>
                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">
                                    {personalMsgDate}
                                </p>
                            </div>
                            <p className="text-[12px] text-slate-600 leading-relaxed">
                                {personalMessage.content} 📖
                            </p>
                        </div>
                    </div>
                )}

                {/* Teacher Note - Style matching reference (Blue Avatar) */}
                {note && (
                    <div className="flex gap-3.5 px-4 py-4">
                        {/* Avatar - Blue Circle with initial */}
                        <div className="size-11 rounded-full bg-blue-500 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="text-white text-sm font-bold">
                                {note.teacherName?.split(' ')[1]?.charAt(0) || note.teacherName?.charAt(0) || 'G'}
                            </span>
                        </div>
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[14px] font-bold text-slate-800">{note.teacherName || 'Guru'}</p>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-blue-600 bg-blue-100">
                                        Wali Kelas
                                    </span>
                                </div>
                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">
                                    {note.date}
                                </p>
                            </div>
                            <p className="text-[12px] text-slate-600 leading-relaxed">
                                {note.message} 📖
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Menu Cards Component
const MenuCards = ({ stats, activities }) => {
    const navigate = useNavigate();

    // Fallback stats if undefined
    const safeStats = stats || { todayCount: 4, targetDaily: 8 }; // Defaulting to 4/8 for demo based on screenshot
    const progressPercentage = Math.min((safeStats.todayCount / safeStats.targetDaily) * 100, 100);

    // Calculate pending verification count
    const pendingCount = activities?.filter(a => a.status === 'Menunggu').length || 0;

    const cards = [
        {
            pill: "INPUT IBADAH",
            title: "Catat Ibadah",
            subtitle: "Yuk isi kegiatanmu! \u00A0✨",
            icon: "📝",
            path: "/student/input",
            bg: "bg-gradient-to-br from-blue-500 to-indigo-600",
            shadow: "shadow-blue-200",
            iconColor: "text-blue-100",
            delay: "0s"
        },
        {
            pill: "TARGET HARIAN",
            title: "Target Ibadah",
            subtitle: `${safeStats.todayCount}/${safeStats.targetDaily}`,
            icon: "🎯",
            path: "/student/input",
            bg: "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600",
            shadow: "shadow-blue-200",
            iconColor: "text-blue-100",
            delay: "0.1s",
            hasProgress: true,
            progress: progressPercentage
        },
        {
            pill: "PAPAN JUARA",
            title: "Leaderboard",
            subtitle: "Intip teman rajin! \u00A0🏆",
            icon: "🏆",
            path: "/student/leaderboard",
            bg: "bg-gradient-to-br from-violet-500 to-purple-600",
            shadow: "shadow-violet-200",
            iconColor: "text-violet-100",
            delay: "0.2s"
        },
        {
            pill: "RIWAYAT",
            title: "Riwayat Ibadah",
            count: pendingCount,
            subtitle: "Menunggu dinilai \u00A0🧐",
            icon: "verified", // Material symbol name
            path: "/student/history",
            bg: "bg-gradient-to-br from-emerald-400 to-green-500",
            shadow: "shadow-emerald-200",
            iconColor: "text-emerald-100",
            delay: "0.3s"
        }
    ];

    return (
        <div className="mt-6 mb-4">
            {/* Section Title */}
            <div className="flex items-center gap-2.5 mb-4">
                <div className="size-8 rounded-xl bg-blue-100/50 text-blue-600 flex items-center justify-center">
                    <span className="material-symbols-outlined notranslate text-lg">grid_view</span>
                </div>
                <h3 className="text-[15px] font-bold text-slate-800">Menu Utama</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {cards.map((card, idx) => (
                    <button
                        key={idx}
                        onClick={() => navigate(card.path)}
                        className={`relative text-left w-full h-[120px] rounded-[1.5rem] ${card.bg} overflow-hidden group
                        transition-transform duration-200 active:scale-[0.96] shadow-lg ${card.shadow}`}
                    >
                        {/* Decorative Large Faded Icon */}
                        <div className={`absolute -bottom-2 -right-2 text-[4rem] opacity-20 rotate-12 group-hover:rotate-0 transition-transform duration-500 ${card.iconColor}`}>
                            {card.icon === "verified" ? <span className="material-symbols-outlined notranslate text-[4rem]">verified</span> : card.icon}
                        </div>

                        {/* Glass Shine */}
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/10 via-transparent to-black/5 pointer-events-none"></div>

                        <div className="relative z-10 p-3.5 flex flex-col h-full">
                            {/* Top Row */}
                            <div className="flex justify-between items-start">
                                <div className="size-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-sm border border-white/20 text-white">
                                    {card.icon === "verified" ? (
                                        <span className="material-symbols-outlined notranslate text-lg">verified</span>
                                    ) : (
                                        <span className="text-lg filter drop-shadow-sm">{card.icon}</span>
                                    )}
                                </div>
                                <div className="px-2 py-1 rounded-full bg-white/30 backdrop-blur-md border border-white/20 shadow-sm flex items-center justify-center min-h-[18px]">
                                    <span className="text-[7px] font-black text-white uppercase tracking-widest drop-shadow-sm leading-none pt-[1px]">{card.pill}</span>
                                </div>
                            </div>

                            {/* Bottom Content */}
                            <div className="flex-1 flex items-center justify-between gap-1">
                                <div className="min-w-0 flex-1">
                                    {card.hasProgress ? (
                                        <>
                                            <div className="flex justify-between items-end mb-1.5">
                                                <h4 className="font-extrabold text-[13px] text-white tracking-tight leading-4 drop-shadow-sm line-clamp-1">
                                                    {card.title}
                                                </h4>
                                                <span className="text-xl font-black text-white leading-none drop-shadow-sm">{card.subtitle}</span>
                                            </div>
                                            <div className="bg-blue-900/30 rounded-full h-2 overflow-hidden border border-white/10">
                                                <div
                                                    className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 h-full rounded-full transition-all duration-700 ease-out"
                                                    style={{ width: `${card.progress}%` }}
                                                ></div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <h4 className="font-extrabold text-[13px] text-white tracking-tight leading-4 mb-1 drop-shadow-sm line-clamp-1">
                                                {card.title}
                                            </h4>
                                            <p className="text-[10px] font-semibold text-white/90 line-clamp-1">{card.subtitle}</p>
                                        </>
                                    )}
                                </div>

                                {/* Right Side Big Count */}
                                {card.count !== undefined && (
                                    <span className="text-4xl font-black text-white leading-none tracking-tight drop-shadow-sm -mb-1 mr-3">{card.count}</span>
                                )}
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
    // Show only last 6 activities
    const recentActivities = activities?.slice(0, 6) || [];
    const [expandedCards, setExpandedCards] = React.useState({});

    const toggleCardExpansion = (cardId) => {
        setExpandedCards(prev => ({
            ...prev,
            [cardId]: !prev[cardId]
        }));
    };

    const formatDateIndonesian = (dateStr) => {
        if (!dateStr) return { dayName: '', fullDate: '' };
        let date;
        if (dateStr === 'Hari ini') {
            date = new Date();
        } else {
            date = new Date(dateStr);
            if (isNaN(date.getTime())) return { dayName: dateStr, fullDate: '' };
        }

        const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date);
        const fullDate = new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);

        return { dayName, fullDate };
    };

    const getStatusConfig = (status) => {
        if (status === 'Terverifikasi' || status === 'Disetujui') {
            return {
                icon: <FaCheckCircle className="text-sm" />,
                color: 'text-emerald-500',
                bg: 'bg-emerald-50',
                label: status === 'Disetujui' ? 'Disetujui' : 'Terverifikasi',
                isPending: false
            };
        }
        if (status === 'Ditolak') {
            return {
                icon: <FaTimesCircle className="text-sm" />,
                color: 'text-red-500',
                bg: 'bg-red-50',
                label: 'Ditolak',
                isPending: false
            };
        }
        return {
            icon: <FaHourglassHalf className="text-sm" />,
            color: 'text-yellow-500', // keeping similar to history
            bg: 'bg-yellow-50',
            label: 'Menunggu',
            isPending: true
        };
    };

    // Use centralized getActivityDisplayConfig from activityService
    // Note: getActivityDisplayConfig takes (category, title) order
    const getActivityStyle = (title, category) => getActivityDisplayConfig(category, title);

    // Group activities by date using a unique key but keeping formatting info
    const groupedActivities = recentActivities.reduce((groups, activity) => {
        const rawDate = activity.date || 'Hari ini';
        const { dayName, fullDate } = formatDateIndonesian(rawDate);
        const key = `${dayName}, ${fullDate}`;
        if (!groups[key]) {
            groups[key] = { activities: [], dayName, fullDate };
        }
        groups[key].activities.push(activity);
        return groups;
    }, {});

    // NEW: Calculate total counts per date from the full activities list (using the same key)
    const fullDateCounts = (activities || []).reduce((acc, curr) => {
        // Skip Ditolak for the count badge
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
                        {/* Date Header - Matching History Page Style */}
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
                        {/* Activities Grid */}
                        <div className="px-4 pt-3 pb-4 space-y-3">
                            {group.activities.map((activity, idx) => {
                                const statusConfig = getStatusConfig(activity.status);
                                const cardId = activity.id || `activity-${key}-${idx}`;
                                const isExpanded = expandedCards[cardId];
                                // Use activity's own styling if available, otherwise use getActivityStyle
                                const fallbackStyle = getActivityStyle(activity.title, activity.category);
                                const style = {
                                    bg: activity.bg || fallbackStyle.bg,
                                    color: activity.color || fallbackStyle.color,
                                    icon: activity.icon || fallbackStyle.icon,
                                    categoryBg: fallbackStyle.categoryBg || activity.categoryBg || fallbackStyle.bg,
                                    categoryColor: fallbackStyle.categoryColor || activity.categoryColor || fallbackStyle.color
                                };

                                return (
                                    <div
                                        key={cardId}
                                        className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden transition-all duration-300 ring-1 ring-slate-100/50"
                                    >
                                        {/* Ticket Stub (Main Header) */}
                                        <div
                                            onClick={() => toggleCardExpansion(cardId)}
                                            className="p-4 relative cursor-pointer active:bg-slate-50 transition-colors"
                                        >
                                            <div className="flex items-start gap-4">
                                                {/* Icon - Using worshipConfig for consistency with History */}
                                                {(() => {
                                                    let iconConfig = getIconConfig(activity.originalId);

                                                    // Fallback: If no config found (legacy data), try to match by title
                                                    // Check if config is missing OR if it returned the default 'slate' fallback
                                                    if (!iconConfig || !activity.originalId || iconConfig.colorName === 'slate') {
                                                        const lowerTitle = activity.title?.toLowerCase() || '';
                                                        const lowerCat = activity.category?.toLowerCase() || '';
                                                        if (lowerTitle.includes("qur'an") || lowerTitle.includes('alquran')) {
                                                            iconConfig = getIconConfig('alquran');
                                                        } else if (lowerTitle.includes('buku') || lowerTitle.includes('literasi')) {
                                                            iconConfig = getIconConfig('literasi');
                                                        } else if (lowerTitle.includes('hijrati') || lowerTitle.includes('iqro')) {
                                                            iconConfig = getIconConfig('hijrati');
                                                        } else if (lowerTitle.includes('prestasi') || lowerCat.includes('prestasi')) {
                                                            iconConfig = getIconConfig('prestasi');
                                                        } else if (lowerTitle.includes('pelanggaran') || lowerCat.includes('pelanggaran')) {
                                                            iconConfig = getIconConfig('pelanggaran');
                                                        }
                                                    }

                                                    const IconComponent = iconConfig?.icon || FaStar;
                                                    const colorConfig = getColorById(iconConfig?.colorName || 'blue');
                                                    return (
                                                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${colorConfig?.bg || 'bg-blue-100'}`}>
                                                            <IconComponent className="text-xl text-white" />
                                                        </div>
                                                    );
                                                })()}

                                                {/* Content */}
                                                <div className="flex-1 min-w-0 pt-0.5">
                                                    <h4 className="text-[13px] font-semibold text-slate-800 line-clamp-2 leading-snug mb-1">
                                                        {activity.title?.toLowerCase() === 'tadarus iqro' ? 'Hijrati' : formatToTitleCase(activity.title)}
                                                    </h4>
                                                    {/* Date Badge - Matching History Page Format */}
                                                    <div className="flex items-center gap-2">
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100 text-[10px] font-medium text-slate-500">
                                                            <span>{(() => {
                                                                const now = new Date();
                                                                const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                                                                if (activity.date === todayStr) {
                                                                    return 'Hari ini';
                                                                }
                                                                const activityDate = new Date(activity.date);
                                                                const dayName = activityDate.toLocaleDateString('id-ID', { weekday: 'short' });
                                                                const dateStr = activityDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
                                                                return `${dayName}, ${dateStr}`;
                                                            })()}</span>
                                                            <span className="size-0.5 bg-slate-300 rounded-full"></span>
                                                            <span>{activity.time}</span>
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Right Side Info & Chevron Wrapper */}
                                                <div className="flex items-start gap-2 shrink-0 pl-1">
                                                    <div className="text-right">
                                                        <div className={`text-xs font-bold mb-0.5 ${activity.status === 'Ditolak' ? 'text-slate-400 line-through decoration-red-500' : (activity.points >= 0 ? 'text-blue-500' : 'text-red-500')}`}>
                                                            {activity.points >= 0 ? '+' : ''}{activity.points}
                                                        </div>
                                                        {activity.status === 'Ditolak' && (
                                                            <div className="text-[10px] font-bold text-red-500">0 Poin</div>
                                                        )}
                                                        <div className={`text-[9px] font-semibold ${statusConfig.isPending ? 'text-yellow-600' : 'text-slate-400'}`}>
                                                            {statusConfig.isPending ? 'Menunggu' : statusConfig.label}
                                                        </div>
                                                    </div>

                                                    {/* Chevron (Flex Item) */}
                                                    <div className={`text-slate-300 transition-transform duration-300 mt-1 ${isExpanded ? 'rotate-180' : ''}`}>
                                                        <span className="material-symbols-outlined text-lg">expand_more</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Expanded Ticket Body */}
                                        <div className={`transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>

                                            {/* Dashed Separator with Cutouts */}
                                            <div className="relative flex items-center h-4 overflow-hidden">
                                                <div className="w-full border-t border-dashed border-slate-100"></div>
                                                {/* Left Cutout */}
                                                <div className="absolute -left-2 size-4 bg-[#F8FAFC] rounded-full shadow-[inset_-1px_0_2px_rgba(0,0,0,0.02)]"></div>
                                                {/* Right Cutout */}
                                                <div className="absolute -right-2 size-4 bg-[#F8FAFC] rounded-full shadow-[inset_1px_0_2px_rgba(0,0,0,0.02)]"></div>
                                            </div>

                                            {/* Detail Content */}
                                            <div className="px-4 pb-4 pt-1 space-y-4">
                                                {/* Kategori */}
                                                <div className="flex items-center">
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0">Kategori</span>
                                                    <span className="text-[10px] font-bold text-slate-400 mr-2">:</span>
                                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${style.categoryBg} ${style.categoryColor}`}>
                                                        {activity.category || 'Ibadah'}
                                                    </span>
                                                </div>

                                                {/* Keterangan */}
                                                <div className="flex items-start">
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0 pt-px">Keterangan</span>
                                                    <span className="text-[10px] font-bold text-slate-400 mr-2 pt-px">:</span>
                                                    <div className="flex-1">
                                                        {(activity.subtitle || activity.notes) ? (
                                                            <p className="text-[11px] text-slate-700 font-medium leading-relaxed italic">
                                                                "{activity.subtitle || activity.notes}"
                                                            </p>
                                                        ) : (
                                                            <p className="text-[11px] text-slate-400 font-medium italic">
                                                                -
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Status */}
                                                <div className="flex items-center">
                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0">Status</span>
                                                    <span className="text-[10px] font-bold text-slate-400 mr-2">:</span>
                                                    <div className="flex items-center gap-2">
                                                        {statusConfig.isPending ? (
                                                            <div className="flex items-center gap-2 animate-pulse">
                                                                <FaHourglassHalf className="text-yellow-600 text-sm" />
                                                                <span className="text-[11px] font-semibold text-yellow-600">
                                                                    {statusConfig.label}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <div className={`flex items-center gap-2 ${statusConfig.color}`}>
                                                                {statusConfig.icon}
                                                                <span className="text-[11px] font-semibold">{statusConfig.label}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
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
                    <button
                        onClick={() => navigate('/student/history')}
                        className="w-full py-3.5 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-blue-600 active:bg-blue-50/50 transition-all duration-200"
                    >
                        Lihat Semua Aktivitas
                        <span className="material-symbols-outlined notranslate text-[18px] opacity-70">chevron_right</span>
                    </button>
                </div>
            )}
        </div>
    );
};

const DashboardMobile = ({ activities, stats, studentInfo, teacherNote }) => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);

    // Filter verified/rejected activities and sort by date/time (Newest first)
    const verifiedActivities = activities
        ?.filter(a => a.status === 'Terverifikasi' || a.status === 'Disetujui' || a.status === 'Ditolak')
        .sort((a, b) => {
            const dateA = new Date(`${a.rawDate}T${a.time}`);
            const dateB = new Date(`${b.rawDate}T${b.time}`);
            return dateB - dateA;
        }) || [];

    // Fetch messages
    useEffect(() => {
        const fetchMessages = async () => {
            // Get student ID
            const studentId = studentInfo?.id || studentInfo?.nis || studentInfo?.student_id;

            // Get class name - need to fetch from classes table if only class_id is available
            let className = studentInfo?.class || studentInfo?.className || studentInfo?.class_name || studentInfo?.kelas;

            // If only class_id exists, fetch the class name from Supabase
            if (!className && studentInfo?.class_id) {
                const { supabase } = await import('../../../lib/supabaseClient');
                const { data: classData } = await supabase
                    .from('classes')
                    .select('name')
                    .eq('id', studentInfo.class_id)
                    .single();
                className = classData?.name;
            }

            if (studentId && className) {
                const msgs = await getStudentMessages(studentId, className);
                setMessages(msgs);
            }
        };
        if (studentInfo) {
            fetchMessages();
        }
    }, [studentInfo]);

    // Separate messages: Broadcast vs Personal
    const broadcastMessages = messages.filter(m => m.target_type === 'class');
    const personalMessages = messages.filter(m => m.target_type === 'student');
    const latestPersonalMessage = personalMessages.length > 0 ? personalMessages[0] : null;

    return (
        <div className="h-screen bg-[#F8FAFC] font-sans relative overflow-hidden notranslate" translate="no">
            {/* Smooth Background Gradient Decoration */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none z-0"></div>

            <div className="h-full relative overflow-y-auto scrollbar-hide">
                <div className="min-h-full pb-40">
                    {/* Header */}
                    <div className="relative z-50">
                        <StudentHeader
                            user={studentInfo}
                            variant="dashboard"
                            teacherNote={teacherNote}
                            verifiedActivities={verifiedActivities}
                        />
                    </div>

                    <div className="px-6 space-y-6 relative z-10 pt-4">
                        {/* 1. Points Card */}
                        <div>
                            <PointsCard
                                totalPoints={stats?.totalPoints || 0}
                                semesterLabel={stats?.semesterLabel}
                                academicYearLabel={stats?.academicYearLabel}
                            />
                        </div>

                        {/* 2. Menu Cards */}
                        <div>
                            <MenuCards stats={stats} activities={activities} />
                        </div>

                        {/* 3. Recent Activity */}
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
