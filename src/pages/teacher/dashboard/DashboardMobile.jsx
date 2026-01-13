import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudents } from '@/services/studentDataService';

const TeacherDashboardMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [toast, setToast] = useState(null);
    // Data State
    const [classStudents, setClassStudents] = useState([]);
    const [topStudents, setTopStudents] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState({
        activeToday: 0,
        pendingCount: 0,
        activityRate: 0,
        growth: 0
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

                // Calculate top students based on semesterPoints
                const sorted = [...filtered].sort((a, b) => (b.semesterPoints || 0) - (a.semesterPoints || 0)).slice(0, 3);
                setTopStudents(sorted);

                // Generate mock reviews/reports based on these actual students
                const generatedReviews = generateMockReviews(filtered);
                setReviews(generatedReviews);

                // Calculate Stats
                calculateStats(filtered, generatedReviews);
            }
        };
        loadData();
    }, [user]);

    const calculateStats = (students, allReviews) => {
        const today = new Date().toDateString();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        // 1. Audit active students today (unique students who have a review today)
        const activeStudentsToday = new Set(
            allReviews.filter(r => new Date(r.realDate).toDateString() === today).map(r => r.nis)
        );
        const activeCount = activeStudentsToday.size;

        // 2. Audit active students yesterday for growth calc
        const activeStudentsYesterday = new Set(
            allReviews.filter(r => new Date(r.realDate).toDateString() === yesterdayStr).map(r => r.nis)
        );
        const yesterdayCount = activeStudentsYesterday.size;

        // 3. Pending reviews
        const pending = allReviews.filter(r => r.status === 'Menunggu').length;

        // 4. Rate & Growth
        const totalStudents = students.length || 1; // avoid divide by zero
        const currentRate = Math.round((activeCount / totalStudents) * 100);
        const prevRate = Math.round((yesterdayCount / totalStudents) * 100);
        const growth = currentRate - prevRate;

        setStats({
            activeToday: activeCount,
            pendingCount: pending,
            activityRate: currentRate,
            growth: growth
        });
    }

    // Helper to generate mock reviews consistent with class students
    const generateMockReviews = (students) => {
        if (!students || students.length === 0) return [];

        const activities = [
            { activity: "Sholat Subuh", detail: "Berjamaah", type: "sholat" },
            { activity: "Sholat Dhuha", detail: "Di Sekolah", type: "sholat" },
            { activity: "Tilawah Quran", detail: "Juz 30", type: "quran" },
            { activity: "Infaq Harian", detail: "Kencleng Sekolah", type: "infaq" }
        ];

        const mockReviews = [];
        // Generate history for today and yesterday to simulate stats
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        students.forEach(student => {
            // 70% chance a student was active today
            if (Math.random() > 0.3) {
                const act = activities[Math.floor(Math.random() * activities.length)];
                mockReviews.push({
                    id: `${student.id}-today`,
                    name: student.name,
                    nis: student.id,
                    activity: act.activity,
                    detail: act.detail,
                    time: today.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                    realDate: today,
                    status: Math.random() > 0.5 ? "Menunggu" : "Disetujui",
                    type: act.type
                });
            }

            // 60% chance a student was active yesterday
            if (Math.random() > 0.4) {
                const act = activities[Math.floor(Math.random() * activities.length)];
                mockReviews.push({
                    id: `${student.id}-yesterday`,
                    name: student.name,
                    nis: student.id,
                    activity: act.activity,
                    detail: act.detail,
                    time: yesterday.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                    realDate: yesterday,
                    status: "Disetujui", // Old ones mostly approved
                    type: act.type
                });
            }
        });

        return mockReviews.sort((a, b) => b.realDate - a.realDate);
    };

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Stats Card Component
    const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group active:scale-95 transition-all">
            <div className={`size-12 rounded-xl flex items-center justify-center ${bg} ${color} shadow-sm`}>
                <span className="material-symbols-outlined text-2xl">{icon}</span>
            </div>
            <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</p>
                <div className="flex items-baseline gap-1">
                    <h3 className="text-xl font-black text-gray-800">{value}</h3>
                    <span className="text-[10px] font-bold text-gray-400">{subtext}</span>
                </div>
            </div>
        </div>
    );

    // Quick Action Component
    const ActionButton = ({ icon, label, color, onClick }) => (
        <button
            onClick={onClick}
            className="flex flex-col items-center gap-2 min-w-[80px] group"
        >
            <div className={`size-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg shadow-current/20 group-active:scale-90 transition-all`}>
                <span className="material-symbols-outlined text-2xl">{icon}</span>
            </div>
            <span className="text-[10px] font-bold text-gray-600 text-center leading-tight">{label}</span>
        </button>
    );

    // Student Rank Item Component
    const StudentRank = ({ rank, name, classRoom, points }) => {
        const getRankBadge = () => {
            if (rank === 1) return "🥇";
            if (rank === 2) return "🥈";
            if (rank === 3) return "🥉";
            return `#${rank}`;
        };

        return (
            <div className="flex items-center gap-3 p-3 bg-gray-50/50 rounded-xl border border-gray-100">
                <div className={`size-8 rounded-lg flex items-center justify-center font-bold ${rank <= 3 ? 'text-xl' : 'text-xs text-gray-400'}`}>
                    {getRankBadge()}
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-gray-800 truncate">{name}</h4>
                    <p className="text-[10px] text-gray-500">Kelas {classRoom}</p>
                </div>
                <div className="text-right">
                    <span className="text-xs font-black text-emerald-600">{points}</span>
                    <p className="text-[8px] font-bold text-gray-400 uppercase">Poin</p>
                </div>
            </div>
        );
    };

    // Review Card Component
    const ReviewCard = ({ id, name, nis, activity, detail, time, type, status, onAction }) => (
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex justify-between items-start">
                <div className="flex gap-3">
                    <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${type === 'sholat' ? 'bg-emerald-100 text-emerald-600' :
                        type === 'quran' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'
                        }`}>
                        <span className="material-symbols-outlined text-xl">
                            {type === 'sholat' ? 'mosque' : type === 'quran' ? 'menu_book' : 'volunteer_activism'}
                        </span>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-gray-800">{name}</h4>
                        <p className="text-xs text-gray-500">NIS: {nis}</p>
                    </div>
                </div>
                <div className="text-right">
                    <span className="text-[10px] font-black text-gray-400 block uppercase">{time}</span>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold mt-1 ${status === 'Menunggu' ? 'bg-amber-100 text-amber-600' :
                        status === 'Disetujui' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                        }`}>
                        {status}
                    </span>
                </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl">
                <p className="text-xs font-bold text-gray-700">{activity}</p>
                {detail && <p className="text-[10px] text-gray-500 mt-0.5 italic">{detail}</p>}
            </div>

            {status === 'Menunggu' && (
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => onAction(id, 'Ditolak')}
                        className="py-2.5 rounded-xl border-2 border-red-50 text-red-500 font-bold text-xs flex items-center justify-center gap-2 active:bg-red-50 transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">close</span>
                        Tolak
                    </button>
                    <button
                        onClick={() => onAction(id, 'Disetujui')}
                        className="py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-all"
                    >
                        <span className="material-symbols-outlined text-lg">check</span>
                        Setujui
                    </button>
                </div>
            )}
        </div>
    );

    const handleReviewAction = (id, newStatus) => {
        setReviews(prev => {
            const updated = prev.filter(review => review.id !== id);
            // Re-calculate mock stats because state relies on reviews - simplier to just decrement pending for UI
            setStats(s => ({
                ...s,
                pendingCount: newStatus === 'Disetujui' || newStatus === 'Ditolak' ? s.pendingCount - 1 : s.pendingCount
            }));
            return updated;
        });

        const message = newStatus === 'Disetujui' ? 'Laporan disetujui.' : 'Laporan ditolak.';
        const type = newStatus === 'Disetujui' ? 'success' : 'error';
        showToast(message, type);
    };

    if (!user) return null; // Or loading state

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-1">
            {/* Header section removed - handled by Layout */}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-4">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-5 rounded-3xl shadow-xl shadow-blue-200 text-white flex items-center justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-xs font-bold opacity-80 uppercase tracking-widest mb-1">Keaktifan Kelas</p>
                        <h3 className="text-3xl font-black">{stats.activityRate}<span className="text-lg opacity-80 ml-1">%</span></h3>
                        <p className="text-[10px] font-bold mt-2 flex items-center gap-1 bg-white/20 w-fit px-2 py-1 rounded-lg backdrop-blur-sm">
                            <span className="material-symbols-outlined text-xs">
                                {stats.growth >= 0 ? 'trending_up' : 'trending_down'}
                            </span>
                            {stats.growth >= 0 ? '+' : ''}{stats.growth}% dari kemarin
                        </p>
                    </div>
                    <div className="size-20 bg-white/20 rounded-2xl rotate-12 flex items-center justify-center backdrop-blur-sm border border-white/30 relative z-10">
                        <span className="material-symbols-outlined text-4xl">monitoring</span>
                    </div>
                    {/* Decorative Blobs */}
                    <div className="absolute -top-4 -right-4 size-24 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="absolute -bottom-8 -left-8 size-32 bg-blue-400/20 rounded-full blur-3xl"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <StatsCard
                        label="Siswa Setor"
                        value={stats.activeToday}
                        subtext="Hari Ini"
                        icon="assignment_turned_in"
                        color="text-blue-600"
                        bg="bg-blue-50"
                    />
                    <StatsCard
                        label="Verifikasi"
                        value={stats.pendingCount}
                        subtext="Pending"
                        icon="pending_actions"
                        color="text-amber-600"
                        bg="bg-amber-50"
                    />
                </div>
            </div>

            {/* Quick Actions Scroll */}
            <div>
                <div className="flex justify-between items-center mb-4 px-1">
                    <h3 className="font-black text-gray-800 uppercase tracking-tight text-sm">Aksi Cepat</h3>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 px-1 no-scrollbar">
                    <ActionButton icon="person_search" label="Cek Siswa" color="bg-indigo-500" onClick={() => navigate('/teacher/students')} />
                    <ActionButton icon="assignment_add" label="Input Nilai" color="bg-rose-500" />
                    <ActionButton icon="chat_bubble" label="Pesan Ortu" color="bg-amber-500" />
                    <ActionButton icon="description" label="Laporan" color="bg-emerald-500" onClick={() => navigate('/teacher/reports')} />
                    <ActionButton icon="calendar_month" label="Absensi" color="bg-sky-500" />
                </div>
            </div>

            {/* Review Section */}
            <div>
                <div className="flex justify-between items-center mb-4 px-1">
                    <div className="flex items-center gap-2">
                        <h3 className="font-black text-gray-800 uppercase tracking-tight text-sm">Perlu Review</h3>
                        <span className="bg-amber-100 text-amber-600 text-[10px] px-2 py-0.5 rounded-full font-black">
                            {reviews.filter(r => r.status === 'Menunggu').length}
                        </span>
                    </div>
                    <button className="text-[10px] font-black text-emerald-600 uppercase tracking-wider" onClick={() => navigate('/teacher/reports')}>Lihat Semua</button>
                </div>
                <div className="space-y-4">
                    {reviews.filter(r => r.status === 'Menunggu').length > 0 ? (
                        reviews.filter(r => r.status === 'Menunggu').map(review => (
                            <ReviewCard
                                key={review.id}
                                {...review}
                                onAction={handleReviewAction}
                            />
                        ))
                    ) : (
                        <div className="py-10 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                            <span className="material-symbols-outlined text-4xl text-gray-200">check_circle</span>
                            <p className="text-xs font-bold text-gray-400 mt-2">Semua laporan telah direview!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Leaderboard Section */}
            {classStudents.length > 0 && (
                <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="size-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                            <span className="material-symbols-outlined">emoji_events</span>
                        </div>
                        <div>
                            <h3 className="font-black text-gray-800 uppercase tracking-tight text-sm">Top Siswa Kelas</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">Ranking Kelas {String(user.class || '')}</p>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {topStudents.map((student, index) => (
                            <StudentRank
                                key={student.id}
                                rank={index + 1}
                                name={student.name}
                                classRoom={String(student.class || '-')}
                                points={student.semesterPoints || 0}
                            />
                        ))}
                    </div>
                    <button className="w-full mt-6 py-3 rounded-2xl bg-gray-50 text-[10px] font-black text-gray-500 uppercase tracking-widest hover:bg-gray-100 transition-colors">
                        Lihat Papan Skor Lengkap
                    </button>
                </div>
            )}

            {classStudents.length === 0 && (
                <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm text-center">
                    <p className="text-xs text-gray-400 font-bold">Belum ada data siswa untuk kelas ini.</p>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default TeacherDashboardMobile;




