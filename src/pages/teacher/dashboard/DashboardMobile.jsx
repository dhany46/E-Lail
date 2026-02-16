import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudents, getClasses } from '@/services/studentDataService';
import { getLeaderboard } from '@/services/leaderboardService';
import { fetchActivitiesForStudents } from '@/services/activityService';
import MessageModal from '@/components/teacher/messages/MessageModal';
import InputPointsModal from '@/components/teacher/input/InputPointsModal';
import { getStudentsByClassName } from '@/services/studentDataService';
import { formatToTitleCase } from '@/utils/textUtils';
import LeaderboardItem from '@/components/teacher/leaderboard/LeaderboardItem';

const TeacherDashboardMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [toast, setToast] = useState(null);
    const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
    const [isInputPointsModalOpen, setIsInputPointsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Data State
    const [classStudents, setClassStudents] = useState([]);
    const [topStudents, setTopStudents] = useState([]);
    const [stats, setStats] = useState({
        activeToday: 0,
        notActiveToday: 0,
        totalStudents: 0,
        activityRate: 0,
        growth: 0,
        statusLabel: "Bagus!",
        statusSubtext: "Pertahankan",
        statusColor: "text-rose-600",
        statusBg: "bg-rose-50",
        statusIcon: "celebration"
    });
    const [unreportedStudents, setUnreportedStudents] = useState([]);
    const [reportedStudents, setReportedStudents] = useState([]);
    const [isGuruClass, setIsGuruClass] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            if (user) {
                setIsLoading(true);
                try {
                    // Optimized: Fetch all independent data in parallel
                    // 1. Students in class
                    // 2. All classes (for guru check)
                    // 3. Leaderboard
                    const [studentsResult, allClasses, leaderboard] = await Promise.all([
                        getStudentsByClassName(user.class, { limit: 1000 }),
                        getClasses(),
                        getLeaderboard('semester', 'class', user)
                    ]);

                    const { students: filtered } = studentsResult;
                    setClassStudents(filtered);

                    // Detect if this is a guru-level class
                    const userClassName = (user.class || '').toLowerCase().trim();
                    const userClass = allClasses.find(c => c.name.toLowerCase().trim() === userClassName);
                    setIsGuruClass(userClass?.level === 'guru');

                    // Set top students
                    setTopStudents(leaderboard.data.slice(0, 5));

                    // Fetch activities for stats - TODAY & YESTERDAY
                    if (filtered.length > 0) {
                        const studentIds = filtered.map(s => s.id);

                        const now = new Date();
                        const offset = now.getTimezoneOffset();
                        const localToday = new Date(now.getTime() - (offset * 60 * 1000));
                        const localYesterday = new Date(localToday.getTime() - (24 * 60 * 60 * 1000));

                        const todayStr = localToday.toISOString().split('T')[0];
                        const yesterdayStr = localYesterday.toISOString().split('T')[0];

                        const activities = await fetchActivitiesForStudents(studentIds, {
                            dateFrom: yesterdayStr,
                            dateTo: todayStr,
                            limit: 1000
                        });
                        calculateStats(filtered, activities);
                    } else {
                        calculateStats([], []);
                    }
                } catch (error) {
                    console.error('Error loading dashboard data:', error);
                    showToast('Gagal memuat data dashboard', 'error');
                } finally {
                    setIsLoading(false);
                }
            }
        };
        loadData();
    }, [user]);

    const calculateStats = (students, activities) => {
        const totalStudents = students.length || 1;

        // 1. Calculate Active Students Today
        // Get today's date in local YYYY-MM-DD
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const localDate = new Date(now.getTime() - (offset * 60 * 1000));
        const todayStr = localDate.toISOString().split('T')[0];

        // Filter unique student IDs who have at least one activity today
        const activeStudentIds = new Set(
            activities
                .filter(a => {
                    const actDate = a.rawDate || a.date;
                    return actDate === todayStr;
                })
                .map(a => a.studentId)
        );

        const activeCount = activeStudentIds.size;

        // 2. Calculate Active Students Yesterday
        const yesterday = new Date(localDate.getTime() - (24 * 60 * 60 * 1000));
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const yesterdayActiveIds = new Set(
            activities
                .filter(a => (a.rawDate || a.date) === yesterdayStr)
                .map(a => a.studentId)
        );
        const activeCountYesterday = yesterdayActiveIds.size;

        // 3. Calculate Rates & Growth
        const currentRate = Math.round((activeCount / totalStudents) * 100);
        const prevRate = Math.round((activeCountYesterday / totalStudents) * 100);
        const growth = currentRate - prevRate;

        // 3. Determine Class Status
        let statusConfig = {
            label: "Ayo Semangat!",
            subtext: "Tingkatkan lagi",
            color: "text-amber-600",
            bg: "bg-amber-50",
            icon: "sentiment_satisfied"
        };

        if (currentRate >= 80) {
            statusConfig = {
                label: "Luar Biasa!",
                subtext: "Pertahankan",
                color: "text-emerald-600",
                bg: "bg-emerald-50",
                icon: "workspace_premium"
            };
        } else if (currentRate >= 50) {
            statusConfig = {
                label: "Bagus!",
                subtext: "Terus tingkatkan",
                color: "text-indigo-600",
                bg: "bg-indigo-50",
                icon: "celebration"
            };
        }

        // Track unreported student names
        const unreported = students
            .filter(s => !activeStudentIds.has(s.id))
            .map(s => formatToTitleCase(s.name))
            .sort((a, b) => a.localeCompare(b));
        setUnreportedStudents(unreported);

        // Track reported student names
        const reported = students
            .filter(s => activeStudentIds.has(s.id))
            .map(s => formatToTitleCase(s.name))
            .sort((a, b) => a.localeCompare(b));
        setReportedStudents(reported);

        setStats({
            activeToday: activeCount,
            notActiveToday: totalStudents - activeCount,
            totalStudents: totalStudents,
            activityRate: currentRate,
            growth: growth,
            statusLabel: statusConfig.label,
            statusSubtext: statusConfig.subtext,
            statusColor: statusConfig.color,
            statusBg: statusConfig.bg,
            statusIcon: statusConfig.icon
        });
    }

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const shareToWhatsApp = () => {
        const today = new Date();
        const dateStr = today.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        let message = `*Laporan Ibadah Harian*\n`;
        message += `${dateStr}\n`;
        message += `Kelas ${user.class || ''}\n`;
        message += `\n-----------------------------\n`;

        const label = isGuruClass ? 'guru' : 'siswa';

        if (reportedStudents.length > 0) {
            message += `\n*Sudah Melapor (${reportedStudents.length} ${label}):*\n\n`;
            reportedStudents.forEach((name, i) => {
                message += `${i + 1}. ${name}\n`;
            });
        }

        if (unreportedStudents.length > 0) {
            message += `\n*Belum Melapor (${unreportedStudents.length} ${label}):*\n\n`;
            unreportedStudents.forEach((name, i) => {
                message += `${i + 1}. ${name}\n`;
            });
        }

        message += `\n-----------------------------\n`;
        message += `Total: ${stats.activeToday}/${stats.totalStudents} ${label} sudah melapor\n`;
        message += `\n_Ayo segera laporkan ibadah harianmu!_`;

        const encoded = encodeURIComponent(message);
        window.open(`https://wa.me/?text=${encoded}`, '_blank');
    };

    // Stats Card Component - Colorful & Decorated
    const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
        <div className={`${bg} p-4 rounded-2xl ring-1 ring-gray-100/50 shadow-sm relative overflow-hidden`}>
            {/* Decorative circle */}
            <div className={`absolute -top-3 -right-3 size-16 rounded-full ${bg} opacity-50 blur-sm`}></div>
            <div className={`absolute bottom-1 right-2 ${color} opacity-10`}>
                <span className="material-symbols-outlined text-5xl">{icon}</span>
            </div>
            <div className="relative z-10 flex items-center gap-3">
                <div className={`size-10 rounded-xl ${color === 'text-emerald-600' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' : 'bg-gradient-to-br from-amber-400 to-orange-500'} flex items-center justify-center shadow-lg shadow-current/20`}>
                    <span className="material-symbols-outlined text-white text-xl">{icon}</span>
                </div>
                <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">{label}</p>
                    <div className="flex items-baseline gap-1.5">
                        <h3 className={`text-2xl font-black ${color}`}>{value}</h3>
                        <span className="text-[10px] text-gray-400 font-medium">{subtext}</span>
                    </div>
                </div>
            </div>
        </div>
    );

    // Quick Action Component
    const ActionButton = ({ icon, label, color, onClick }) => (
        <button
            onClick={onClick}
            className="flex flex-col items-center gap-1.5 w-full group"
        >
            <div className={`size-12 sm:size-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg shadow-current/20 group-active:scale-90 transition-all border-[3px] border-white`}>
                <span className="material-symbols-outlined text-xl sm:text-2xl font-bold">{icon}</span>
            </div>
            <span className="text-[8px] sm:text-[9px] font-black text-gray-500 text-center leading-tight uppercase tracking-wide px-0.5 line-clamp-2">{label}</span>
        </button>
    );



    if (!user) return null;

    if (isLoading) {
        return (
            <div className="pb-32 pt-4 space-y-6 px-2 max-w-md mx-auto animate-pulse">
                {/* Hero Skeleton */}
                <div className="h-48 bg-slate-200 rounded-2xl w-full relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
                </div>

                {/* Stats Grid Skeleton */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="h-24 bg-slate-100 rounded-2xl"></div>
                    <div className="h-24 bg-slate-100 rounded-2xl"></div>
                </div>

                {/* Menu Skeleton */}
                <div className="bg-white p-4 rounded-2xl ring-1 ring-slate-100 shadow-sm space-y-4">
                    <div className="w-24 h-4 bg-slate-100 rounded-full"></div>
                    <div className="flex justify-between gap-2">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="flex flex-col items-center gap-2">
                                <div className="size-14 bg-slate-100 rounded-2xl"></div>
                                <div className="w-10 h-2 bg-slate-100 rounded-lg"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Leaderboard Skeleton */}
                <div className="bg-white rounded-2xl ring-1 ring-slate-100 shadow-sm p-4 space-y-4">
                    <div className="flex justify-between items-center">
                        <div className="w-32 h-4 bg-slate-100 rounded-full"></div>
                        <div className="w-16 h-6 bg-slate-100 rounded-lg"></div>
                    </div>
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="size-11 bg-slate-100 rounded-full shrink-0"></div>
                            <div className="flex-1 space-y-2">
                                <div className="w-32 h-3 bg-slate-100 rounded-full"></div>
                                <div className="w-20 h-2 bg-slate-100 rounded-full"></div>
                            </div>
                            <div className="size-8 bg-slate-100 rounded-lg"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700 px-2 max-w-md mx-auto">

            {/* Main Stats Hero Section */}
            <div className="space-y-3">
                <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-5 rounded-2xl text-white ring-1 ring-indigo-700/50 shadow-lg shadow-indigo-500/20 relative overflow-hidden">
                    {/* Decorative Elements */}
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

                    <div className="flex items-center justify-between relative z-10">
                        <div>
                            <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider mb-1">
                                Tingkat Keaktifan Kelas {user.class || ''}
                            </p>
                            <h3 className="text-5xl font-bold tabular-nums">
                                {stats.activityRate}<span className="text-xl font-normal opacity-70">%</span>
                            </h3>
                            <div className="flex items-center gap-1.5 mt-2 text-white/80">
                                <span className="material-symbols-outlined text-sm">trending_up</span>
                                <span className="text-xs font-medium">
                                    {stats.growth >= 0 ? '+' : ''}{stats.growth}% dari kemarin
                                </span>
                            </div>
                        </div>
                        <div className="text-white/20 relative">
                            <span className="material-symbols-outlined text-6xl">analytics</span>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <StatsCard
                        label="Sudah Lapor"
                        value={stats.activeToday}
                        subtext={`dari ${stats.totalStudents} siswa`}
                        icon="check_circle"
                        color="text-emerald-600"
                        bg="bg-emerald-50"
                    />
                    <StatsCard
                        label="Belum Lapor"
                        value={stats.notActiveToday}
                        subtext="hari ini"
                        icon="schedule"
                        color="text-amber-600"
                        bg="bg-amber-50"
                    />
                </div>

                {/* WhatsApp Share Button */}
                {stats.notActiveToday > 0 && (
                    <button
                        onClick={shareToWhatsApp}
                        className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-green-500/20 active:scale-[0.98] transition-all ring-1 ring-green-600/20"
                    >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                        <span className="font-bold text-[13px]">Bagikan ke WhatsApp</span>
                        <span className="text-[11px] opacity-80">({stats.notActiveToday} belum lapor)</span>
                    </button>
                )}
            </div>

            {/* Quick Actions - Card Style */}
            <div className="bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-4 rounded-2xl ring-1 ring-indigo-100/50 shadow-sm relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute -top-4 -right-4 size-20 bg-indigo-100/40 rounded-full blur-md"></div>
                <div className="absolute -bottom-3 -left-3 size-14 bg-blue-100/30 rounded-full blur-md"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-1 h-4 bg-gradient-to-b from-indigo-500 to-blue-500 rounded-full"></div>
                        <h3 className="font-black text-gray-800 uppercase tracking-widest text-[10px]">Menu Utama</h3>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                        <ActionButton icon="face_6" label="Cek Siswa" color="bg-gradient-to-br from-indigo-400 to-indigo-600" onClick={() => navigate('/teacher/students')} />
                        <ActionButton icon="edit_note" label="Input Nilai" color="bg-gradient-to-br from-rose-400 to-rose-600" onClick={() => setIsInputPointsModalOpen(true)} />
                        <ActionButton icon="volunteer_activism" label="Pesan" color="bg-gradient-to-br from-amber-400 to-orange-500" onClick={() => setIsMessageModalOpen(true)} />
                        <ActionButton icon="description" label="Laporan" color="bg-gradient-to-br from-emerald-400 to-teal-600" onClick={() => navigate('/teacher/reports')} />
                        <ActionButton icon="event_available" label="Absensi" color="bg-gradient-to-br from-blue-400 to-blue-600" onClick={() => navigate('/teacher/attendance')} />
                    </div>
                </div>
            </div>

            {/* Leaderboard Section */}
            {classStudents.length > 0 && (
                <div className="bg-white rounded-2xl ring-1 ring-gray-100 shadow-sm shadow-gray-100/50 overflow-hidden">
                    {/* Header - Same Style as Menu Utama */}
                    <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-4 bg-indigo-500 rounded-full"></div>
                            <h3 className="font-black text-gray-800 uppercase tracking-widest text-[10px]">Papan Peringkat</h3>
                        </div>
                        <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-100">
                            <span className="text-sm">🏆</span>
                            <span className="text-amber-600 text-[10px] font-bold">Top 5</span>
                        </div>
                    </div>

                    <div className="px-3 pb-2 flex flex-col gap-3">
                        {topStudents.map((student) => (
                            <LeaderboardItem
                                key={student.id}
                                student={student}
                                compact
                            />
                        ))}
                    </div>

                    <button
                        onClick={() => navigate('/teacher/leaderboard')}
                        className="w-full py-3 text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-gradient-to-r from-indigo-50 to-blue-50 hover:from-indigo-100 hover:to-blue-100 transition-all flex items-center justify-center gap-1.5 border-t border-indigo-100/50 rounded-b-2xl"
                    >
                        Lihat Semua Peringkat
                        <span className="material-symbols-outlined text-[14px]">arrow_right_alt</span>
                    </button>
                </div>
            )}

            {classStudents.length === 0 && (
                <div className="bg-white p-8 rounded-3xl border-2 border-dashed border-gray-100 text-center">
                    <span className="material-symbols-outlined text-4xl text-gray-200 mb-2">sentiment_dissatisfied</span>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Kelas ini belum ada siswa</p>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <MessageModal
                isOpen={isMessageModalOpen}
                onClose={() => setIsMessageModalOpen(false)}
            />

            <InputPointsModal
                isOpen={isInputPointsModalOpen}
                onClose={() => setIsInputPointsModalOpen(false)}
            />
        </div>
    );
};

export default TeacherDashboardMobile;
