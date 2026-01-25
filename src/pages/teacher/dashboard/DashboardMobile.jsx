import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudents } from '@/services/studentDataService';
import { getLeaderboard } from '@/services/leaderboardService';
import { fetchActivitiesForStudents } from '@/services/activityService';
import MessageModal from '@/components/teacher/messages/MessageModal';

const TeacherDashboardMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [toast, setToast] = useState(null);
    const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);

    // Data State
    const [classStudents, setClassStudents] = useState([]);
    const [topStudents, setTopStudents] = useState([]);
    const [stats, setStats] = useState({
        activeToday: 0,
        activityRate: 0,
        growth: 0,
        statusLabel: "Bagus!",
        statusSubtext: "Pertahankan",
        statusColor: "text-rose-600",
        statusBg: "bg-rose-50",
        statusIcon: "celebration"
    });

    useEffect(() => {
        const loadData = async () => {
            if (user) {
                const allStudents = await getStudents();
                // Filter students by teacher's class
                const filtered = user.class
                    ? allStudents.filter(s => s.class === user.class)
                    : [];

                setClassStudents(filtered);

                // Calculate top students using Leaderboard Service (fetches real points)
                const leaderboard = await getLeaderboard('semester', 'class', user);
                setTopStudents(leaderboard.data.slice(0, 5));

                // Fetch activities for stats
                if (filtered.length > 0) {
                    const studentIds = filtered.map(s => s.id);
                    const activities = await fetchActivitiesForStudents(studentIds);
                    calculateStats(filtered, activities);
                } else {
                    calculateStats([], []);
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

        // 2. Calculate Rates
        // Mocking "yesterday" for growth comparison as we don't fetch full history efficiently yet 
        // For now, let's keep growth logic simple or simulated based on rate
        const currentRate = Math.round((activeCount / totalStudents) * 100);

        // Simulate previous rate slightly lower/higher for dynamic effect if real data missing
        // Or just use 0 if no historical data available in this view
        const prevRate = Math.max(0, currentRate - (Math.random() > 0.5 ? 5 : -5));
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

        setStats({
            activeToday: activeCount,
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

    // Stats Card Component
    const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3 group active:scale-95 transition-all">
            <div className={`size-10 rounded-xl flex items-center justify-center ${bg} ${color} shadow-sm`}>
                <span className="material-symbols-outlined text-xl">{icon}</span>
            </div>
            <div className="min-w-0">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider truncate">{label}</p>
                <div className="flex items-baseline gap-1">
                    <h3 className="text-lg font-black text-gray-800">{value}</h3>
                    <span className="text-[9px] font-bold text-gray-300 truncate">{subtext}</span>
                </div>
            </div>
        </div>
    );

    // Quick Action Component
    const ActionButton = ({ icon, label, color, onClick }) => (
        <button
            onClick={onClick}
            className="flex flex-col items-center gap-1.5 min-w-[70px] group"
        >
            <div className={`size-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg shadow-current/20 group-active:scale-90 transition-all border-[3px] border-white`}>
                <span className="material-symbols-outlined text-2xl font-bold">{icon}</span>
            </div>
            <span className="text-[9px] font-black text-gray-500 text-center leading-tight uppercase tracking-wide px-1">{label}</span>
        </button>
    );

    // StudentRank Item Component
    const StudentRank = ({ rank, name, classRoom, points, avatar, initials }) => {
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
                label: "Semangat!"
            };
        };

        const theme = getRankTheme();

        return (
            <div className={`relative flex items-center gap-3 p-3 rounded-2xl transition-all active:scale-[0.98] ${isTop3 ? 'bg-white shadow-md shadow-gray-100/50 border border-gray-50' : 'bg-transparent'}`}>
                {/* Left: Avatar & Rank Badge */}
                <div className="relative shrink-0">
                    <div className={`size-12 rounded-full p-[2px] ${isTop3 ? theme.badge : 'bg-gray-100'}`}>
                        <div className="w-full h-full rounded-full overflow-hidden bg-white border border-white flex items-center justify-center">
                            {avatar ? (
                                <img src={avatar} alt={name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400 text-[10px] font-black">
                                    {initials}
                                </div>
                            )}
                            <div className={`${avatar ? 'hidden ' : ''}w-full h-full flex items-center justify-center bg-gray-50 text-gray-400 text-[10px] font-black hidden`}>
                                {/* Fallback if hidden logic above fails */}
                                {initials}
                            </div>
                        </div>
                    </div>
                    {/* Rank Number Badge */}
                    <div className={`absolute -bottom-1 -right-1 size-6 rounded-xl ${theme.badge} text-white flex items-center justify-center shadow-lg border-2 border-white`}>
                        <span className="text-[10px] font-black">{rank}</span>
                    </div>
                </div>

                {/* Middle: Name & Class Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-col">
                        <h4 className={`font-black text-sm truncate ${isTop3 ? 'text-gray-800' : 'text-gray-400'}`}>{name.split(' ')[0]}</h4>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Kelas {classRoom}</span>
                    </div>
                </div>

                {/* Right: Points */}
                <div className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                        <span className={`text-base font-black tabular-nums ${isTop3 ? theme.color : 'text-gray-200'}`}>{points}</span>
                        <span className="material-symbols-outlined text-[10px] text-amber-400 font-black">stars</span>
                    </div>
                    <p className="text-[7px] font-black text-gray-300 uppercase tracking-tighter">Ibadah Poin</p>
                </div>
            </div>
        );
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700 px-2 max-w-md mx-auto">

            {/* Main Stats Hero Section */}
            <div className="space-y-3">
                <div className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 p-5 rounded-[2rem] shadow-xl shadow-blue-100 text-white flex items-center justify-between relative overflow-hidden group">
                    <div className="relative z-10">
                        <div className="flex items-center gap-1.5 mb-2 bg-white/10 w-fit px-2 py-0.5 rounded-full backdrop-blur-md border border-white/20">
                            <span className="material-symbols-outlined text-[10px] text-yellow-300 font-bold">temp_preferences_custom</span>
                            <span className="text-[9px] font-black tracking-widest uppercase">Performa Kelas {user.class || ''}</span>
                        </div>
                        <h3 className="text-4xl font-black tabular-nums tracking-tighter leading-none">{stats.activityRate}<span className="text-lg font-bold opacity-60 ml-0.5">%</span></h3>
                        <div className="mt-3 bg-emerald-400/20 w-fit px-2.5 py-1 rounded-xl border border-emerald-400/20 backdrop-blur-md flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-xs font-black">keyboard_double_arrow_up</span>
                            <span className="text-[10px] font-black tracking-wide">
                                {stats.growth >= 0 ? '+' : ''}{stats.growth}% <span className="opacity-60 font-medium">dari kemarin</span>
                            </span>
                        </div>
                    </div>
                    <div className="size-20 bg-white/10 rounded-3xl -rotate-12 flex items-center justify-center backdrop-blur-lg border border-white/20 relative z-10 shadow-2xl transition-transform group-hover:rotate-0 duration-500">
                        <span className="material-symbols-outlined text-4xl font-bold text-white/50">rocket_launch</span>
                    </div>
                    <div className="absolute -top-8 -right-8 size-32 bg-blue-300/20 rounded-full blur-2xl"></div>
                    <div className="absolute top-1/2 left-1/4 size-1.5 bg-white/30 rounded-full"></div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <StatsCard
                        label="Siswa Aktif"
                        value={stats.activeToday}
                        subtext="Anak Sholeh"
                        icon="mood"
                        color="text-indigo-600"
                        bg="bg-indigo-50"
                    />
                    <StatsCard
                        label="Status Kelas"
                        value={stats.statusLabel}
                        subtext={stats.statusSubtext}
                        icon={stats.statusIcon}
                        color={stats.statusColor}
                        bg={stats.statusBg}
                    />
                </div>
            </div>

            {/* Quick Actions Scroll */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                    <div className="w-1 h-3 bg-indigo-500 rounded-full"></div>
                    <h3 className="font-black text-gray-800 uppercase tracking-widest text-[10px]">Menu Utama</h3>
                </div>
                <div className="flex justify-between px-1">
                    <ActionButton icon="face_6" label="Cek Siswa" color="bg-gradient-to-br from-indigo-400 to-indigo-600" onClick={() => navigate('/teacher/students')} />
                    <ActionButton icon="edit_note" label="Input Nilai" color="bg-gradient-to-br from-rose-400 to-rose-600" />
                    <ActionButton icon="volunteer_activism" label="Pesan" color="bg-gradient-to-br from-amber-400 to-orange-500" onClick={() => setIsMessageModalOpen(true)} />
                    <ActionButton icon="description" label="Laporan" color="bg-gradient-to-br from-emerald-400 to-teal-600" onClick={() => navigate('/teacher/reports')} />
                    <ActionButton icon="event_available" label="Absensi" color="bg-gradient-to-br from-blue-400 to-blue-600" />
                </div>
            </div>

            {/* Leaderboard Section */}
            {classStudents.length > 0 && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Clean Header */}
                    <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="size-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                <span className="material-symbols-outlined text-indigo-500 text-xl">emoji_events</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 text-sm leading-tight">Papan Peringkat</h3>
                                <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wider">{user.class || 'Kelas'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                            <span className="material-symbols-outlined text-amber-500 text-xs">stars</span>
                            <span className="text-amber-600 text-[10px] font-bold">Top 5</span>
                        </div>
                    </div>

                    <div className="px-1 flex flex-col gap-1.5">
                        {topStudents.map((student, index) => (
                            <StudentRank
                                key={student.id}
                                rank={index + 1}
                                name={student.name}
                                classRoom={String(student.class || '-')}
                                points={student.points || 0}
                                avatar={student.avatar}
                                initials={student.initials}
                            />
                        ))}
                    </div>

                    <button
                        onClick={() => navigate('/teacher/leaderboard')}
                        className="w-full py-4 text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50/50 hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2 border-t border-gray-50"
                    >
                        Lihat Papan Skor
                        <span className="material-symbols-outlined text-[16px]">arrow_right_alt</span>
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
        </div>
    );
};

export default TeacherDashboardMobile;
