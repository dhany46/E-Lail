import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudents } from '@/services/studentDataService';
import { getLeaderboard } from '@/services/leaderboardService';

const TeacherDashboardDesktop = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [toast, setToast] = useState(null);
    const [topStudents, setTopStudents] = useState([]);
    const [stats, setStats] = useState({
        totalStudents: 0,
        activeToday: 0,
        activityRate: 0
    });

    useEffect(() => {
        const loadData = async () => {
            if (user) {
                const allStudents = await getStudents();
                const filtered = user.class
                    ? allStudents.filter(s => s.class === user.class)
                    : [];

                // Fetch real leaderboard data
                const leaderboard = await getLeaderboard('semester', 'class', user);
                setTopStudents(leaderboard.data.slice(0, 5));

                // Calculate basic stats
                const activeCount = Math.floor(filtered.length * 0.75); // Demo estimate
                setStats({
                    totalStudents: filtered.length,
                    activeToday: activeCount,
                    activityRate: filtered.length > 0 ? Math.round((activeCount / filtered.length) * 100) : 0
                });
            }
        };
        loadData();
    }, [user]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Stats Card Component
    const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
                <div className={`size-12 rounded-xl flex items-center justify-center ${bg} ${color} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                    <span className="material-symbols-outlined text-2xl">{icon}</span>
                </div>
            </div>
            <div>
                <p className="text-sm font-bold text-gray-600 mb-1">{label}</p>
                <h3 className="text-3xl font-black text-gray-800 mb-1 tracking-tight">{value}</h3>
                <p className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                    {subtext}
                </p>
            </div>
            <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full ${bg} opacity-50`}></div>
        </div>
    );

    // Leaderboard Item Component
    const StudentRank = ({ rank, name, classRoom, points, avatar, initials }) => {
        const getRankStyle = () => {
            if (rank === 1) return { bg: "bg-gradient-to-br from-amber-100 to-orange-100", text: "text-amber-700", icon: "👑" };
            if (rank === 2) return { bg: "bg-gradient-to-br from-slate-100 to-gray-100", text: "text-slate-700", icon: "🥈" };
            if (rank === 3) return { bg: "bg-gradient-to-br from-amber-50 to-orange-50", text: "text-amber-800", icon: "🥉" };
            return { bg: "bg-gray-50", text: "text-gray-600", icon: `#${rank}` };
        }

        const rankStyle = getRankStyle();

        return (
            <div className={`flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.02] cursor-pointer ${rank <= 3 ? rankStyle.bg : 'hover:bg-gray-50'}`}>
                <div className={`size-8 flex items-center justify-center font-bold text-lg ${rankStyle.text}`}>
                    {rankStyle.icon}
                </div>

                {/* Avatar Display */}
                <div className="size-10 rounded-xl overflow-hidden bg-white border border-gray-100 flex items-center justify-center shrink-0">
                    {avatar ? (
                        <img src={avatar} alt={name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    ) : null}
                    <div className={`${avatar ? 'hidden ' : ''}w-full h-full flex items-center justify-center bg-blue-50 text-blue-500 text-[10px] font-bold`}>
                        {initials}
                    </div>
                </div>

                <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-gray-800 truncate">{name}</h4>
                    <p className="text-xs text-gray-500 truncate">Kelas {classRoom}</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-sm border border-white/50">
                    <span className="text-xs font-bold text-emerald-600">{points} Poin</span>
                </div>
            </div>
        );
    };

    if (!user) return null;

    return (
        <div className="space-y-6">
            {/* Greeting Section */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Assalamualaikum, {user.gender === 'Perempuan' ? 'Usth.' : 'Ust.'} {user.name.split(' ')[0]}! 👋
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Selamat datang kembali di dashboard guru.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold">
                        <span className="material-symbols-outlined text-lg">school</span>
                        Wali Kelas {user.class}
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatsCard
                    label="Total Siswa"
                    value={stats.totalStudents}
                    subtext="Siswa Terdaftar"
                    icon="groups"
                    color="text-blue-600"
                    bg="bg-blue-100"
                />
                <StatsCard
                    label="Aktifitas Hari Ini"
                    value={stats.activeToday}
                    subtext="Laporan Selesai"
                    icon="task_alt"
                    color="text-amber-600"
                    bg="bg-amber-100"
                />
                <StatsCard
                    label="Rata-rata Kelas"
                    value={`${stats.activityRate}%`}
                    subtext="Keaktifan Siswa"
                    icon="monitoring"
                    color="text-purple-600"
                    bg="bg-purple-100"
                />
                <StatsCard
                    label="Poin Tertinggi"
                    value={topStudents[0]?.points || 0}
                    subtext="Semester Ini"
                    icon="emoji_events"
                    color="text-emerald-600"
                    bg="bg-emerald-100"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 flex flex-col">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="size-20 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
                            <span className="material-symbols-outlined text-5xl">dashboard_customize</span>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">Manajemen Ibadah Siswa</h3>
                            <p className="text-gray-500 max-w-sm mx-auto mt-2">Gunakan menu aksi cepat atau navigasi samping untuk mengelola data siswa, laporan, dan absensi kelas Anda.</p>
                        </div>
                        <div className="flex gap-4 pt-4">
                            <button onClick={() => navigate('/teacher/reports')} className="px-6 py-3 bg-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 hover:scale-105 transition-all">Lihat Laporan</button>
                            <button onClick={() => navigate('/teacher/students')} className="px-6 py-3 bg-white text-gray-700 border border-gray-200 font-bold rounded-2xl hover:bg-gray-50 transition-all">Daftar Siswa</button>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col">
                    <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
                        <div className="flex items-center gap-3 mb-6 bg-amber-50/50 p-3 rounded-xl border border-amber-100/50">
                            <div className="size-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-md shadow-amber-200">
                                <span className="text-xl">🏆</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 leading-none text-lg">Ranking Kelas</h3>
                                <p className="text-[10px] text-gray-500 mt-1 font-medium bg-white/50 inline-block px-1.5 py-0.5 rounded-md">Periode Semester Ini</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {topStudents.map((student, index) => (
                                <StudentRank
                                    key={student.id}
                                    rank={index + 1}
                                    name={student.name}
                                    classRoom={student.class}
                                    points={student.points || 0}
                                    avatar={student.avatar}
                                    initials={student.initials}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default TeacherDashboardDesktop;
