import React, { useState, useEffect, useRef } from 'react';

import { useNavigate } from 'react-router-dom';
import { fetchActivities, saveActivity, deleteActivity, getActivityDisplayConfig, fetchActivityStats } from '../../../services/activityService';
import { useAuth } from '../../../context/auth/AuthContext';
import { useToast } from '../../../context/ui/ToastContext';
import { getAppConfig } from '../../../utils/constants';
import { formatToTitleCase } from '../../../utils/textUtils';
import { getActivityConfig as getIconConfig, getColorById } from '../../../utils/worshipConfig';
import StudentHeader from '../../../components/student/header/StudentHeader';
import {
    AchievementPopup,
    CalendarPicker,
    EditActivityModal,
    HeroStats
} from '../../../components/student/history';
import {
    FaStar,
    FaCheckCircle,
    FaTimesCircle,
    FaHourglassHalf,
    FaTrophy,
    FaCalendarAlt,
    FaChevronDown,
    FaChevronLeft,
    FaChevronRight,
    FaTimes,
    FaPen,
    FaExclamationTriangle,
    FaTrash
} from "react-icons/fa";















import ConfirmModal from '../../../components/ui/modals/ConfirmModal';
import { getStudentMessages } from '../../../services/messageService';

// Unified Guru Messages Component
const GuruMessages = ({ broadcastMessages, personalMessage, note }) => {
    if ((!broadcastMessages || broadcastMessages.length === 0) && !personalMessage && !note) return null;

    const latestBroadcast = broadcastMessages?.[0];
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };
    const personalMsgDate = personalMessage ? formatDate(personalMessage.created_at) : null;

    return (
        <div className="mt-5 mb-4 px-1">
            <div className="flex items-center gap-2.5 mb-3">
                <div className="size-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <span className="material-symbols-outlined notranslate text-lg">chat</span>
                </div>
                <h3 className="text-[15px] font-bold text-slate-800">Catatan Guru</h3>
            </div>
            <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
                {latestBroadcast && (
                    <div className="flex gap-3.5 px-4 py-4 border-b border-slate-100/80">
                        <div className="size-11 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="material-symbols-outlined text-white text-lg">campaign</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[14px] font-bold text-slate-800">Pengumuman Kelas</p>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-blue-600 bg-blue-100">Untuk Kelas</span>
                                </div>
                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">{formatDate(latestBroadcast.created_at)}</p>
                            </div>
                            <p className="text-[12px] text-slate-600 leading-relaxed">{latestBroadcast.content} 📖</p>
                        </div>
                    </div>
                )}
                {personalMessage && (
                    <div className="flex gap-3.5 px-4 py-4 border-b border-slate-100/80">
                        <div className="size-11 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="material-symbols-outlined text-white text-lg">mail</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[14px] font-bold text-slate-800">Pesan Untukmu</p>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-indigo-600 bg-indigo-100">Personal</span>
                                </div>
                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">{personalMsgDate}</p>
                            </div>
                            <p className="text-[12px] text-slate-600 leading-relaxed">{personalMessage.content} 📖</p>
                        </div>
                    </div>
                )}
                {note && (
                    <div className="flex gap-3.5 px-4 py-4">
                        <div className="size-11 rounded-full bg-blue-500 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="text-white text-sm font-bold">{note.teacherName?.split(' ')[1]?.charAt(0) || note.teacherName?.charAt(0) || 'G'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[14px] font-bold text-slate-800">{note.teacherName || 'Guru'}</p>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-blue-600 bg-blue-100">Wali Kelas</span>
                                </div>
                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">{note.date}</p>
                            </div>
                            <p className="text-[12px] text-slate-600 leading-relaxed">{note.message} 📖</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const HistoryMobile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const toast = useToast();

    // Load activities for current student only
    const [activities, setActivities] = useState([]);

    const [filter, setFilter] = useState("Semua");
    const [stats, setStats] = useState({ totalPoints: 0, todayPoints: 0 });
    const [showPopup, setShowPopup] = useState(false);
    const [expandedCards, setExpandedCards] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(8);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [dateFilter, setDateFilter] = useState('');
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);
    const [deletingActivityId, setDeletingActivityId] = useState(null);
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, activityId: null });
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        const fetchMessages = async () => {
            const studentId = user?.id || user?.nis || user?.student_id;
            let className = user?.class || user?.className || user?.class_name || user?.kelas;

            if (!className && user?.class_id) {
                const { supabase } = await import('../../../lib/supabaseClient');
                const { data: classData } = await supabase.from('classes').select('name').eq('id', user.class_id).single();
                className = classData?.name;
            }

            if (studentId && className) {
                const msgs = await getStudentMessages(studentId, className);
                setMessages(msgs);
            }
        };
        fetchMessages();
    }, [user]);

    const broadcastMessages = messages.filter(m => m.target_type === 'class');
    const personalMessages = messages.filter(m => m.target_type === 'student');
    const latestPersonalMessage = personalMessages.length > 0 ? personalMessages[0] : null;

    const filterOptions = [
        { id: "Semua", label: "Semua", icon: "✨", color: "text-blue-600", bg: "bg-blue-50" },
        { id: "Wajib", label: "Ibadah Wajib", icon: "🕌", color: "text-blue-600", bg: "bg-blue-50" },
        { id: "Amalan Sunnah", label: "Amalan Sunnah", icon: "⭐", color: "text-amber-600", bg: "bg-amber-50" },
        { id: "Tadarus Al-Qur'an", label: "Tadarus", icon: "📖", color: "text-amber-600", bg: "bg-amber-50" },
        { id: "Literasi", label: "Literasi", icon: "📚", color: "text-indigo-600", bg: "bg-indigo-50" },
        { id: "Kebaikan & Karakter", label: "Kebaikan & Karakter", icon: "❤️", color: "text-pink-600", bg: "bg-pink-50" },
        { id: "Prestasi", label: "Prestasi", icon: "🏆", color: "text-emerald-600", bg: "bg-emerald-50" },
        { id: "Pelanggaran", label: "Pelanggaran", icon: "⚠️", color: "text-rose-600", bg: "bg-rose-50" }
    ];

    // Calculate today's progress - use stats.todayCount from ALL activities (not paginated)
    const todayActivitiesCount = stats.todayCount || 0;
    const dailyTarget = getAppConfig().dailyTarget;
    const progressPercent = Math.min((todayActivitiesCount / dailyTarget) * 100, 100);

    // Toggle card expansion
    const toggleCardExpansion = (cardId) => {
        setExpandedCards(prev => ({
            ...prev,
            [cardId]: !prev[cardId]
        }));
    };

    // Handle saving edited activity
    const handleSaveEdit = async (activityId, formData) => {
        try {
            const success = await saveActivity(activityId, formData);
            if (success) {
                // Reload activities to reflect changes - refetch current page
                loadActivitiesPage(currentPage, filter, dateFilter);
                toast.success("Laporan berhasil diperbarui! ✨");
            }
            return success;
        } catch (error) {
            console.error("Update failed:", error);
            toast.error("Gagal memperbarui laporan.");
            return false;
        }
    };

    // Open Delete Modal
    const handleDeleteClick = (activityId) => {
        setDeleteModal({ isOpen: true, activityId });
    };

    // Handle Confirm Delete
    const handleConfirmDelete = async () => {
        const activityId = deleteModal.activityId;
        setDeleteModal({ isOpen: false, activityId: null }); // Close modal first

        if (!activityId) return;

        setDeletingActivityId(activityId);
        try {
            const success = await deleteActivity(activityId);
            if (success) {
                // Remove activity from local state
                setActivities(prev => prev.filter(a => a.id !== activityId));
                toast.success("Kegiatan berhasil dihapus! 🗑️");
            } else {
                toast.error("Gagal menghapus kegiatan.");
            }
        } catch (error) {
            console.error("Delete failed:", error);
            toast.error("Gagal menghapus kegiatan.");
        } finally {
            setDeletingActivityId(null);
        }
    };

    // State for pagination
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const abortControllerRef = useRef(null);

    // Load activities from Supabase with pagination
    // Load activities from Supabase with pagination
    const loadActivitiesPage = async (page = 1, categoryFilter = filter, date = dateFilter) => {
        if (!user?.id && !user?.nis) return;

        // Cancel previous request if exists
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        // Create new controller
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        setIsLoading(true);
        try {
            const offset = (page - 1) * itemsPerPage;
            const result = await fetchActivities(user.id || user.nis, {
                limit: itemsPerPage,
                offset: offset,
                category: categoryFilter !== 'Semua' ? categoryFilter : null,
                dateFilter: date || null,
                signal // Pass signal to service (implied support or future proofing)
            });

            if (!signal.aborted) {
                setActivities(result.activities);
                setTotalCount(result.totalCount);
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error("Failed to load activities:", error);
            }
        } finally {
            if (!signal.aborted) {
                setIsLoading(false);
            }
        }
    };

    // Initial load
    useEffect(() => {
        loadActivitiesPage(1, filter, dateFilter);
    }, [user]);

    // Handle page change - fetch new data from server
    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        loadActivitiesPage(newPage, filter, dateFilter);
    };

    // Handle filter change - reset to page 1 and fetch
    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
        setCurrentPage(1);
        loadActivitiesPage(1, newFilter, dateFilter);
    };

    // Handle date filter change
    const handleDateFilterChange = (newDate) => {
        setDateFilter(newDate);
        setCurrentPage(1);
        loadActivitiesPage(1, filter, newDate);
    };

    const [notificationData, setNotificationData] = useState([]);

    // Calculate stats (fetch all for stats separately - lighter query)
    // Calculate stats (fetch all for stats separately - lighter query)
    useEffect(() => {
        const controller = new AbortController();

        const loadStats = async () => {
            if (!user?.id && !user?.nis) return;

            try {
                // 1. Fetch Stats (Counts & Points) - Optimized
                const statsData = await fetchActivityStats(user.id || user.nis);

                if (controller.signal.aborted) return;
                setStats(statsData);

                // 2. Fetch recent activities for Notifications (Limit 20 instead of 1000)
                const recentData = await fetchActivities(user.id || user.nis, { limit: 20, offset: 0 });

                if (controller.signal.aborted) return;

                const notifs = (recentData.activities || [])
                    .filter(a => a.status === 'Terverifikasi' || a.status === 'Disetujui' || a.status === 'Ditolak');
                // Already sorted by fetchActivities

                setNotificationData(notifs);

            } catch (err) {
                console.error("Error loading stats:", err);
            }
        };

        loadStats();

        return () => controller.abort();
    }, [user]);


    // Check for achievement (uses stats.todayCount which is calculated from ALL activities)
    useEffect(() => {
        if (stats.todayCount === undefined || stats.todayCount === 0) return;

        // Use Local Date (en-CA gives YYYY-MM-DD) to match storage keys
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;

        // Get current daily target from config
        const currentDailyTarget = getAppConfig().dailyTarget;

        const achievementKey = `daily_achievement_${today}_${currentDailyTarget}`;
        const hasShownAchievement = localStorage.getItem(achievementKey);

        // Show popup when daily target is reached
        if (stats.todayCount >= currentDailyTarget && !hasShownAchievement) {
            // Small delay to ensure UI is ready
            const timer = setTimeout(() => {
                setShowPopup(true);
                localStorage.setItem(achievementKey, 'true');
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [stats.todayCount]);

    // Pagination logic - now using server-side count
    const totalPages = Math.ceil(totalCount / itemsPerPage);

    // Group activities by date (activities are already paginated from server)
    const groupedActivities = activities.reduce((groups, activity) => {
        const date = activity.rawDate;
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(activity);
        return groups;
    }, {});

    const getStatusConfig = (status) => {
        if (status === 'Terverifikasi' || status === 'Disetujui') {
            return {
                icon: <FaCheckCircle className="text-base" />,
                color: 'text-emerald-500',
                bg: 'bg-emerald-50',
                label: 'Terverifikasi'
            };
        } else if (status === 'Ditolak') {
            return {
                icon: <FaTimesCircle className="text-base" />,
                color: 'text-red-500',
                bg: 'bg-red-50',
                label: 'Ditolak'
            };
        }
        return {
            color: 'text-yellow-600',
            label: 'Menunggu',
            isPending: true
        };
    };

    // Use centralized getActivityDisplayConfig from activityService
    const getActivityConfig = getActivityDisplayConfig;

    // Helper to safely format date
    const formatDateFull = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            // Check if valid
            if (isNaN(date.getTime())) return dateStr;

            return date.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch (e) {
            return dateStr;
        }
    };

    // Calculate total counts per date from the current page activities
    const dateCounts = activities.reduce((acc, curr) => {
        const date = curr.rawDate;
        acc[date] = (acc[date] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="h-screen bg-[#F8FAFC] font-sans relative touch-manipulation overflow-hidden notranslate" translate="no">
            {/* Modal Konfirmasi Hapus */}
            <ConfirmModal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, activityId: null })}
                onConfirm={handleConfirmDelete}
                title="Hapus Kegiatan?"
                message="Laporan ini akan dihapus permanen. Kamu harus mengisi ulang jika ingin melaporkannya kembali."
                confirmText="Hapus"
                cancelText="Batal"
                type="danger"
            />

            {/* Main Scrollable Content */}
            <div className="h-full relative overflow-hidden">


                <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none z-0"></div>

                <div className="h-full relative overflow-y-auto scrollbar-hide">
                    <div className="min-h-full pb-32">
                        {/* Header - Only title */}
                        {/* Header - Sticky with Standardized Design */}
                        <div className="relative">
                            <StudentHeader
                                user={user}
                                verifiedActivities={notificationData}
                                variant="simple"
                                title="Riwayat Ibadahku ✨"
                                subtitle="Lihat semua kebaikanmu! 🤲"
                            />
                        </div>

                        <div className="space-y-5 relative z-10 px-6 mt-6">
                            {/* Daily Target Progress Card - Clean & Theme Aligned */}
                            <div>
                                <div className="bg-gradient-to-r from-blue-500 via-blue-500 to-sky-400 rounded-3xl p-5 shadow-lg shadow-blue-200/40 text-white relative overflow-hidden">
                                    {/* Background Decorations - Enhanced */}
                                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                                    <div className="absolute bottom-0 left-0 w-28 h-28 bg-sky-300/15 rounded-full -ml-10 -mb-10"></div>
                                    <div className="absolute top-1/2 right-4 w-16 h-16 bg-white/5 rounded-full"></div>
                                    {/* Floating stars decoration */}
                                    <div className="absolute top-3 right-16 text-white/20 text-xl">✦</div>
                                    <div className="absolute top-8 right-8 text-white/15 text-sm">✦</div>
                                    <div className="absolute bottom-4 right-24 text-white/10 text-2xl">✦</div>
                                    {/* Decorative lines */}
                                    <div className="absolute top-0 left-1/3 w-px h-full bg-gradient-to-b from-white/0 via-white/10 to-white/0"></div>

                                    <div className="relative z-10">
                                        {/* Header Row */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="size-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/20">
                                                    <span className="text-xl">🚀</span>
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-bold text-white">
                                                        Misi Ibadah Harianmu
                                                        <span className="block text-[10px] font-normal text-blue-100 opacity-90 mt-0.5">
                                                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                        </span>
                                                    </h3>
                                                    <p className="text-[11px] font-medium text-blue-100 mt-1.5 hidden">
                                                        Kumpulkan 8 Kebaikan! ✨
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-baseline justify-end gap-0.5">
                                                    <span className="text-2xl font-bold">{todayActivitiesCount}</span>
                                                    <span className="text-sm font-medium opacity-80">/ {dailyTarget}</span>
                                                </div>
                                                <span className="text-[10px] font-medium bg-white/20 px-2 py-0.5 rounded-md inline-block mt-1">
                                                    {progressPercent === 100 ? 'Sempurna! 🌟' : 'Semangat! 🔥'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Progress Bar - Clean Fun Version */}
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
                                    </div>
                                </div>
                            </div>

                            {/* Hero Stats (Bintangku & Ibadahku) */}
                            <div>
                                <HeroStats stats={{ pendingCount: stats.pendingCount, monthCount: stats.monthCount, targetDaily: dailyTarget }} />
                            </div>

                            {/* Guru Messages Section */}
                            <GuruMessages broadcastMessages={broadcastMessages} personalMessage={latestPersonalMessage} note={null} />

                            {/* Title for Activity History */}
                            <div className="mt-6 mb-4 px-1">
                                <div className="flex items-center gap-2.5 mb-3">
                                    <div className="size-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                        <span className="material-symbols-outlined notranslate text-lg">history</span>
                                    </div>
                                    <h3 className="text-[15px] font-bold text-slate-800">Riwayat Aktivitas</h3>
                                </div>
                            </div>

                            {/* Riwayat Container */}
                            <div id="riwayat-list-top" className="bg-white rounded-[1.5rem] border border-slate-100 shadow-[0_2px_15px_rgba(0,0,0,0.03)] mb-8 scroll-mt-4">
                                {/* Integrated Filter Header */}
                                <div className="border-b border-slate-50 bg-slate-50/30 p-3 pt-4 rounded-t-[1.5rem]">
                                    <div className="flex gap-2">
                                        {/* Date Filter Pill */}
                                        <div className="relative shrink-0">
                                            <button
                                                onClick={() => {
                                                    setIsFilterOpen(false);
                                                    setIsCalendarOpen(true);
                                                }}
                                                className={`h-11 px-4 rounded-2xl flex items-center gap-2.5 transition-all active:scale-95 border relative group ${dateFilter
                                                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                                    : 'bg-white border-slate-100 text-slate-500 hover:border-blue-200'}`}
                                            >
                                                <FaCalendarAlt className={`text-xs ${dateFilter ? 'text-white' : 'text-blue-500'}`} />
                                                <span className={`text-[11px] font-black uppercase tracking-tight ${dateFilter ? 'text-white' : 'text-slate-600'}`}>
                                                    {dateFilter ? new Date(dateFilter).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : 'Tanggal'}
                                                </span>
                                            </button>

                                            {dateFilter && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDateFilterChange('');
                                                    }}
                                                    className="absolute -top-1 -right-1 size-5 bg-white text-rose-500 rounded-full flex items-center justify-center shadow-md border border-rose-100 transition-transform active:scale-125 z-[60]"
                                                >
                                                    <FaTimes className="text-[8px] font-bold" />
                                                </button>
                                            )}
                                        </div>

                                        {/* Category Filter Pill */}
                                        <div className="flex-1 relative">
                                            <button
                                                onClick={() => setIsFilterOpen(!isFilterOpen)}
                                                className={`w-full h-11 px-4 rounded-2xl flex items-center justify-between transition-all active:scale-[0.98] border outline-none group ${isFilterOpen || filter !== 'Semua'
                                                    ? 'bg-white border-blue-200 shadow-sm'
                                                    : 'bg-white border-slate-100 hover:border-blue-200'}`}
                                            >
                                                <div className="flex items-center gap-2.5 truncate">
                                                    <span className="text-sm">
                                                        {filterOptions.find(opt => opt.id === filter)?.icon}
                                                    </span>
                                                    <span className={`text-[11px] font-black truncate uppercase tracking-wider ${filterOptions.find(opt => opt.id === filter)?.color || 'text-slate-700'}`}>
                                                        {filter === 'Semua' ? 'Semua Ibadah' : filterOptions.find(opt => opt.id === filter)?.label}
                                                    </span>
                                                </div>
                                                <div className={`size-6 rounded-full flex items-center justify-center transition-all ${isFilterOpen ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-400'}`}>
                                                    <FaChevronDown className={`text-[8px] transition-transform duration-300 ${isFilterOpen ? 'rotate-180' : ''}`} />
                                                </div>
                                            </button>

                                            {/* Category Dropdown - Positioned inside/relative to header */}
                                            {isFilterOpen && (
                                                <>
                                                    <div className="fixed inset-0 z-[80]" onClick={() => setIsFilterOpen(false)}></div>
                                                    <div className="absolute top-[calc(100%+6px)] left-0 right-0 bg-white border border-slate-100 shadow-[0_15px_30px_rgba(0,0,0,0.12)] rounded-[1.25rem] z-[100] transition-all duration-300 overflow-hidden animate-pop-up max-h-[300px] overflow-y-auto scrollbar-hide mb-10">
                                                        <div className="p-1.5 grid grid-cols-1 gap-0.5">
                                                            {filterOptions.map((opt) => (
                                                                <button
                                                                    key={opt.id}
                                                                    onClick={() => {
                                                                        handleFilterChange(opt.id);
                                                                        setIsFilterOpen(false);
                                                                    }}
                                                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all border outline-none ${filter === opt.id
                                                                        ? `${opt.bg} ${opt.color} border-current ring-1 ring-current/10 font-bold translate-x-1`
                                                                        : 'border-transparent hover:bg-slate-50 text-slate-500 font-medium'
                                                                        }`}
                                                                >
                                                                    <div className={`size-6 rounded-md ${opt.bg} flex items-center justify-center text-sm shadow-sm`}>
                                                                        {opt.icon}
                                                                    </div>
                                                                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wide">{opt.label}</span>
                                                                    {filter === opt.id && <div className="size-1 rounded-full bg-current ml-auto animate-pulse"></div>}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>


                                {/* Activity List */}
                                <div className="pb-6">
                                    {Object.keys(groupedActivities).length === 0 ? (
                                        <div className="text-center py-20 px-6">
                                            <div className="size-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100 animate-pulse">
                                                <FaCalendarAlt className="text-4xl text-blue-300" />
                                            </div>
                                            <h3 className="text-base font-bold text-slate-800 mb-2">Belum ada kegiatan</h3>
                                            <p className="text-xs text-slate-500 max-w-[200px] mx-auto leading-relaxed">
                                                {dateFilter
                                                    ? "Tidak ada catatan ibadah pada tanggal yang dipilih."
                                                    : "Yuk, isi ibadah harianmu untuk mulai melihat riwayat kebaikanmu disini!"}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-0">
                                            {Object.entries(groupedActivities).map(([date, dateActivities], index) => {
                                                const totalCountForDate = dateCounts[date] || 0;

                                                return (
                                                    <div key={date}>
                                                        {/* Date Header - Date left, Badge right */}
                                                        <div className={`px-6 py-3 flex items-center justify-between ${index > 0 ? 'border-t border-dashed border-slate-100' : ''}`}>
                                                            <div className="flex items-center gap-2">
                                                                <span className="material-symbols-outlined text-blue-500 text-base notranslate">calendar_month</span>
                                                                <div className="flex items-center gap-1.5">
                                                                    <span className="text-[13px] font-bold text-slate-800">{formatDateFull(date).split(',')[0]},</span>
                                                                    <span className="text-[13px] font-medium text-slate-500">{formatDateFull(date).split(',').slice(1).join(',').trim()}</span>
                                                                </div>
                                                            </div>
                                                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100/50 shadow-sm">
                                                                {stats.dailyCounts?.[date] || totalCountForDate} Aktivitas
                                                            </span>
                                                        </div>

                                                        {/* Activities for this date */}
                                                        <div className="px-4 pt-1 pb-4 space-y-3">
                                                            {dateActivities.map((activity) => {
                                                                const statusConfig = getStatusConfig(activity.status);
                                                                const activityConfig = getActivityConfig(activity.category, activity.title);
                                                                const isExpanded = expandedCards[activity.id];
                                                                const isRejected = activity.status === 'Ditolak';
                                                                const displayPoints = isRejected ? 0 : activity.points;

                                                                return (
                                                                    <div
                                                                        key={activity.id}
                                                                        className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden transition-all duration-300 ring-1 ring-slate-100/50"
                                                                    >
                                                                        {/* Ticket Stub (Main Header) */}
                                                                        <div
                                                                            onClick={() => toggleCardExpansion(activity.id)}
                                                                            className="p-4 relative cursor-pointer active:bg-slate-50 transition-colors"
                                                                        >
                                                                            <div className="flex items-start gap-4">
                                                                                {/* Icon Box - Activity Based Color from worshipConfig */}
                                                                                {(() => {
                                                                                    let iconConfig = getIconConfig(activity.originalId);

                                                                                    // Fallback: If no config found (legacy data), try to match by title
                                                                                    if (!iconConfig || !activity.originalId || iconConfig.colorName === 'slate') {
                                                                                        const lowerTitle = activity.title?.toLowerCase() || '';
                                                                                        if (lowerTitle.includes("qur'an") || lowerTitle.includes('alquran')) {
                                                                                            iconConfig = getIconConfig('alquran');
                                                                                        } else if (lowerTitle.includes('buku') || lowerTitle.includes('literasi')) {
                                                                                            iconConfig = getIconConfig('literasi');
                                                                                        } else if (lowerTitle.includes('hijrati') || lowerTitle.includes('iqro')) {
                                                                                            iconConfig = getIconConfig('hijrati');
                                                                                        }
                                                                                    }

                                                                                    const IconComponent = iconConfig?.icon || FaStar;
                                                                                    const colorConfig = getColorById(iconConfig?.colorName || 'blue');

                                                                                    // Custom override for Prestasi/Pelanggaran
                                                                                    const isPrestasi = activity.type === 'Prestasi' || activity.title === 'Prestasi' || activity.category === 'Prestasi';
                                                                                    const isPelanggaran = activity.type === 'Pelanggaran' || activity.title === 'Pelanggaran' || activity.category === 'Pelanggaran';

                                                                                    let FinalIcon = IconComponent;
                                                                                    let finalBg = colorConfig?.bg || 'bg-blue-100';

                                                                                    if (isPrestasi) {
                                                                                        FinalIcon = FaTrophy;
                                                                                        finalBg = 'bg-blue-500';
                                                                                    } else if (isPelanggaran) {
                                                                                        FinalIcon = FaExclamationTriangle;
                                                                                        finalBg = 'bg-red-500';
                                                                                    }

                                                                                    return (
                                                                                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${finalBg}`}>
                                                                                            <FinalIcon className="text-xl text-white" />
                                                                                        </div>
                                                                                    );
                                                                                })()}

                                                                                {/* Content */}
                                                                                <div className="flex-1 min-w-0 pt-0.5">
                                                                                    <h4 className="text-[13px] font-semibold text-slate-800 line-clamp-2 leading-snug mb-1">
                                                                                        {activity.title?.toLowerCase() === 'tadarus iqro' ? 'Hijrati' : formatToTitleCase(activity.title)}
                                                                                    </h4>
                                                                                    {/* Date Badge */}
                                                                                    <div className="flex items-center gap-2">
                                                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100 text-[10px] font-medium text-slate-500">
                                                                                            <span>{(() => {
                                                                                                const now = new Date();
                                                                                                const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                                                                                                if (activity.rawDate === todayStr) {
                                                                                                    return 'Hari ini';
                                                                                                }
                                                                                                const activityDate = new Date(activity.rawDate);
                                                                                                const dayName = activityDate.toLocaleDateString('id-ID', { weekday: 'short' });
                                                                                                const dateStr = activityDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
                                                                                                return `${dayName}, ${dateStr}`;
                                                                                            })()}</span>
                                                                                            <span className="size-0.5 bg-slate-300 rounded-full"></span>
                                                                                            <span>{activity.time || '00:00'}</span>
                                                                                        </span>
                                                                                    </div>
                                                                                </div>

                                                                                {/* Right Side - Points & Chevron */}
                                                                                <div className="flex items-start gap-2 shrink-0 pl-1">
                                                                                    <div className="text-right">
                                                                                        <div className={`text-xs font-bold mb-0.5 ${isRejected ? 'text-slate-400 line-through decoration-red-500' : (displayPoints >= 0 ? 'text-blue-500' : 'text-red-500')}`}>
                                                                                            {isRejected ? activity.points : (displayPoints >= 0 ? '+' : '') + displayPoints}
                                                                                        </div>
                                                                                        {isRejected && (
                                                                                            <div className="text-[10px] font-bold text-red-500">0 Poin</div>
                                                                                        )}
                                                                                        <div className={`text-[9px] font-semibold ${statusConfig.isPending ? 'text-yellow-600' : 'text-slate-400'}`}>
                                                                                            {statusConfig.isPending ? 'Menunggu' : statusConfig.label}
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className={`text-slate-300 transition-transform duration-300 mt-1 ${isExpanded ? 'rotate-180' : ''}`}>
                                                                                        <FaChevronDown className="text-lg" />
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        {/* Expanded Ticket Body */}
                                                                        <div className={`transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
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
                                                                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${activity.category === "Tadarus Al-Qur'an" ? 'bg-emerald-100 text-emerald-600' : activity.category === "Literasi" ? 'bg-indigo-100 text-indigo-600' : activity.category === "Kebaikan & Karakter" ? 'bg-rose-100 text-rose-600' : (activityConfig.bg || activity.categoryBg || 'bg-blue-100')} ${activity.category === "Tadarus Al-Qur'an" || activity.category === "Literasi" || activity.category === "Kebaikan & Karakter" ? '' : (activityConfig.color || activity.categoryColor || 'text-blue-600')}`}>
                                                                                        {activity.category === "Tadarus Al-Qur'an" ? "Tadarus dan Murajaah" : activity.category}
                                                                                    </span>
                                                                                </div>

                                                                                {/* Keterangan */}
                                                                                <div className="flex items-start">
                                                                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0 pt-px">Keterangan</span>
                                                                                    <span className="text-[10px] font-bold text-slate-400 mr-2 pt-px">:</span>
                                                                                    <div className="flex-1">
                                                                                        {(() => {
                                                                                            const rawNote = activity.subtitle || activity.notes;
                                                                                            if (!rawNote) {
                                                                                                return (
                                                                                                    <p className="text-[11px] text-slate-400 font-medium italic">-</p>
                                                                                                );
                                                                                            }
                                                                                            // EYD formatting for Prestasi/Pelanggaran notes
                                                                                            const isPrestasi = activity.category === 'Prestasi' || activity.type === 'Prestasi';
                                                                                            const isPelanggaran = activity.category === 'Pelanggaran' || activity.type === 'Pelanggaran';
                                                                                            let displayNote = rawNote;
                                                                                            if (isPrestasi || isPelanggaran) {
                                                                                                // EYD: Capitalize first letter and ensure ends with period
                                                                                                displayNote = rawNote.trim();
                                                                                                displayNote = displayNote.charAt(0).toUpperCase() + displayNote.slice(1);
                                                                                                if (!/[.!?]$/.test(displayNote)) {
                                                                                                    displayNote += '.';
                                                                                                }
                                                                                            }
                                                                                            return (
                                                                                                <p className="text-[11px] text-slate-700 font-medium leading-relaxed italic">
                                                                                                    "{displayNote}"
                                                                                                </p>
                                                                                            );
                                                                                        })()}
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

                                                                                {/* Edit/Delete/Verified Buttons */}
                                                                                <div className="mt-4 pt-3 border-t border-slate-100">
                                                                                    {statusConfig.isPending ? (
                                                                                        <div className="flex gap-2">
                                                                                            <button
                                                                                                onClick={(e) => {
                                                                                                    e.stopPropagation();
                                                                                                    setEditingActivity(activity);
                                                                                                }}
                                                                                                className="flex-1 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center gap-2 transition-all hover:bg-blue-100 active:scale-[0.98] border border-blue-100"
                                                                                            >
                                                                                                <FaPen className="text-xs" />
                                                                                                <span>Edit</span>
                                                                                            </button>
                                                                                            <button
                                                                                                onClick={(e) => {
                                                                                                    e.stopPropagation();
                                                                                                    handleDeleteClick(activity.id);
                                                                                                }}
                                                                                                disabled={deletingActivityId === activity.id}
                                                                                                className="py-2.5 px-4 rounded-xl bg-red-50 text-red-500 font-bold text-xs flex items-center justify-center gap-2 transition-all hover:bg-red-100 active:scale-[0.98] border border-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                            >
                                                                                                <FaTrash className="text-xs" />
                                                                                                <span>{deletingActivityId === activity.id ? 'Menghapus...' : 'Hapus'}</span>
                                                                                            </button>
                                                                                        </div>
                                                                                    ) : isRejected ? (
                                                                                        <>
                                                                                            <button
                                                                                                disabled
                                                                                                className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed border border-red-100 opacity-80"
                                                                                            >
                                                                                                <FaTimesCircle className="text-xs" />
                                                                                                <span>Laporan Ditolak</span>
                                                                                            </button>
                                                                                            {activity.verified_by && (
                                                                                                <p className="text-[10px] text-slate-400 text-center mt-2 font-medium">
                                                                                                    Ditolak oleh {activity.verified_by}
                                                                                                </p>
                                                                                            )}
                                                                                        </>
                                                                                    ) : (
                                                                                        <>
                                                                                            <button
                                                                                                disabled
                                                                                                className="w-full py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed border border-blue-100"
                                                                                            >
                                                                                                <FaCheckCircle className="text-xs" />
                                                                                                <span>Sudah Diverifikasi</span>
                                                                                            </button>
                                                                                            {activity.verified_by && (
                                                                                                <p className="text-[10px] text-slate-400 text-center mt-2 font-medium">
                                                                                                    Diverifikasi oleh {activity.verified_by}
                                                                                                </p>
                                                                                            )}
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {totalPages > 1 && (
                                        <div className="flex flex-col items-center mt-6 mb-4 pt-6 border-t border-slate-50 mx-6">
                                            <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
                                                <button
                                                    onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                                                    disabled={currentPage === 1}
                                                    className="size-9 flex items-center justify-center rounded-xl text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 active:scale-95 transition-all"
                                                >
                                                    <FaChevronLeft className="text-sm" />
                                                </button>

                                                <div className="flex items-center gap-1">
                                                    {(() => {
                                                        const range = [];
                                                        const delta = 1;
                                                        for (let i = 1; i <= totalPages; i++) {
                                                            if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
                                                                range.push(i);
                                                            } else if ((i === currentPage - delta - 1 && i > 1) || (i === currentPage + delta + 1 && i < totalPages)) {
                                                                range.push('...');
                                                            }
                                                        }
                                                        const uniqueRange = [...new Set(range)];
                                                        return uniqueRange.map((page, idx) => (
                                                            <React.Fragment key={idx}>
                                                                {page === '...' ? (
                                                                    <span className="w-8 flex justify-center text-xs text-slate-400 font-bold tracking-widest select-none">...</span>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => handlePageChange(page)}
                                                                        className={`size-9 flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-300 ${currentPage === page
                                                                            ? 'bg-gradient-to-tr from-blue-500 to-sky-500 text-white shadow-lg shadow-blue-200 scale-110 z-10'
                                                                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                                                                            }`}
                                                                    >
                                                                        {page}
                                                                    </button>
                                                                )}
                                                            </React.Fragment>
                                                        ));
                                                    })()}
                                                </div>

                                                <button
                                                    onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                                                    disabled={currentPage === totalPages}
                                                    className="size-9 flex items-center justify-center rounded-xl text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 active:scale-95 transition-all"
                                                >
                                                    <FaChevronRight className="text-sm" />
                                                </button>
                                            </div>

                                            <p className="text-[10px] text-slate-400 font-medium mt-3 bg-slate-50/50 px-3 py-1 rounded-full border border-slate-100/50">
                                                Halaman {currentPage} dari {totalPages}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Achievement Popup */}
                {showPopup && (
                    <AchievementPopup
                        onClose={() => setShowPopup(false)}
                        title="Target Tercapai! 🎯"
                        message="Masya Allah! Kamu hebat sekali sudah menyelesaikan 8 ibadah wajib hari ini."
                        points="+50 XP"
                    />
                )}

                {/* Calendar Picker Modal */}
                <CalendarPicker
                    isOpen={isCalendarOpen}
                    onClose={() => setIsCalendarOpen(false)}
                    selectedDate={dateFilter}
                    onDateSelect={(date) => {
                        handleDateFilterChange(date);
                    }}
                />

                {/* Edit Activity Modal */}
                <EditActivityModal
                    isOpen={!!editingActivity}
                    onClose={() => setEditingActivity(null)}
                    activity={editingActivity}
                    onSave={handleSaveEdit}
                />
            </div>
        </div>
    );
};

export default HistoryMobile;





