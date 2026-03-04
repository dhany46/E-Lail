import React, { useState, useEffect, useMemo } from 'react';
import { FaChevronDown, FaCheck, FaCheckDouble, FaCalendarDay, FaClock, FaTrophy, FaExclamationTriangle, FaTimes, FaSpinner, FaCalendarAlt, FaHistory } from 'react-icons/fa';
import { getActivityConfig as getIconConfig, getColorById } from '../../utils/worshipConfig';
import { formatToTitleCase } from '../../utils/textUtils';
import ConfirmModal from '../../components/ui/modals/ConfirmModal';
import CalendarPicker from '../student/history/CalendarPicker';

// Helper to get relative time in Indonesian
const getRelativeTime = (timestamp) => {
    if (!timestamp) return null;
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) return 'Sekarang';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} hari yang lalu`;

    return past.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

// Resolve icon config with fallback logic
const resolveIconConfig = (activity) => {
    let iconConfig = getIconConfig(activity.originalId);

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

    return iconConfig;
};

// Mini Activity Item inside the card - Responsive layout for small screens
const ActivityItem = ({ activity, onVerify, onReject, isLast, isSyncing }) => {
    const iconConfig = resolveIconConfig(activity);
    const isPrestasi = activity.type === 'Prestasi' || activity.title === 'Prestasi';
    const isPelanggaran = activity.type === 'Pelanggaran' || activity.title === 'Pelanggaran';

    let IconComponent = iconConfig?.icon;
    let colorConfig = getColorById(iconConfig?.colorName || 'blue');

    if (isPrestasi) {
        IconComponent = FaTrophy;
        colorConfig = { bg: 'bg-blue-500', text: 'text-blue-600', softBg: 'bg-blue-50' };
    } else if (isPelanggaran) {
        IconComponent = FaExclamationTriangle;
        colorConfig = { bg: 'bg-red-500', text: 'text-red-600', softBg: 'bg-red-50' };
    }

    const isPending = activity.status === 'Menunggu';
    const [isApproving, setIsApproving] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

    const formatSmartDate = (dateStr) => {
        if (!dateStr) return { label: '-', type: 'none' };
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const localDate = new Date(now.getTime() - (offset * 60 * 1000));
        const today = localDate.toISOString().split('T')[0];

        const targetDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;

        if (targetDate === today) return { label: 'Hari ini', type: 'today' };
        const d = new Date(targetDate);
        return {
            label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }),
            type: 'other'
        };
    };

    const worshipDateInfo = formatSmartDate(activity.rawDate || activity.date);
    const submissionDateInfo = formatSmartDate(activity.timestamp);
    const relativeTime = getRelativeTime(activity.timestamp);

    const handleApprove = (e) => {
        e.stopPropagation();
        setIsApproving(true);
        setIsExiting(true);
        setTimeout(() => onVerify(activity.id), 400);
    };

    const handleRejectClick = (e) => {
        e.stopPropagation();
        setShowRejectModal(true);
    };

    const handleConfirmReject = () => {
        setShowRejectModal(false);
        setIsRejecting(true);
        if (isPending) {
            setIsExiting(true);
        }
        setTimeout(() => onReject(activity.id, activity.status), isPending ? 400 : 0);
    };

    return (
        <div
            style={{
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: isExiting ? 0 : 1,
                transform: isExiting ? 'translateX(20px) scale(0.97)' : 'translateX(0) scale(1)',
                maxHeight: isExiting ? '0px' : '400px',
                marginBottom: isExiting ? '0px' : undefined,
                overflow: 'hidden',
            }}
        >
            <div className={`p-3 rounded-xl border bg-white border-slate-100/70 overflow-hidden transition-all ${!isLast ? 'mb-2' : ''}`}>
                <ConfirmModal
                    isOpen={showRejectModal}
                    onClose={() => setShowRejectModal(false)}
                    onConfirm={handleConfirmReject}
                    title="Tolak Laporan?"
                    message="Apakah Anda yakin ingin menolak laporan ini? Poin tidak akan diberikan kepada siswa."
                    confirmText="Tolak Laporan"
                    cancelText="Batal"
                    type="danger"
                />

                <div className="flex items-center gap-3.5">
                    <div className={`size-10 rounded-xl ${colorConfig?.bg || 'bg-blue-500'} flex items-center justify-center shrink-0 border border-black/5 shadow-sm`}>
                        {IconComponent && <IconComponent className="text-[15px] text-white" />}
                    </div>

                    <div className="flex-1 min-w-0">
                        <h5 className="font-bold text-[14px] text-slate-700 leading-snug">
                            {formatToTitleCase(activity.title)}
                        </h5>
                        {activity.subtitle && (
                            <p className="text-[12px] text-slate-500 mt-0.5 leading-snug truncate">
                                {formatToTitleCase(activity.subtitle)}
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-50 flex items-end justify-between gap-x-2">
                    <div className="space-y-1 min-w-0 shrink-0">
                        <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider">
                            <span className="text-slate-400">Kegiatan:</span>
                            <span className="text-amber-600/90">{worshipDateInfo.label}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium whitespace-nowrap">
                            <span>Dikirim: {submissionDateInfo.label}</span>
                            <span className="size-0.5 rounded-full bg-slate-200" />
                            <FaClock className="text-[8px] opacity-60" />
                            <span>{activity.time}</span>
                        </div>
                    </div>

                    {isPending ? (
                        <div className="flex gap-1.5 shrink-0">
                            <button
                                onClick={handleRejectClick}
                                disabled={isApproving || isRejecting}
                                className={`px-2 py-1 rounded-lg font-bold text-[10px] transition-all flex items-center gap-1 ${isRejecting ? 'bg-red-50 text-red-500' : 'bg-red-50/40 text-red-600 hover:bg-red-500 hover:text-white border border-red-100/30'}`}
                            >
                                <FaTimes className="text-[9px]" />
                                <span>Tolak</span>
                            </button>
                            <button
                                onClick={handleApprove}
                                disabled={isApproving || isRejecting}
                                className={`px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1 transition-all shadow-sm ${isApproving ? 'bg-emerald-600 text-white' : 'bg-emerald-500 text-white hover:bg-emerald-600 active:scale-95'}`}
                            >
                                {isApproving ? <FaSpinner className="animate-spin" /> : <FaCheck className="text-[9px]" />}
                                <span>Setujui</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 shrink-0">
                            {activity.status === 'Disetujui' && (
                                <button
                                    onClick={handleRejectClick}
                                    disabled={isRejecting || isSyncing}
                                    className="px-2 py-1 rounded-lg font-bold text-[10px] transition-all flex items-center gap-1 bg-red-50/40 text-red-600 hover:bg-red-500 hover:text-white border border-red-100/30"
                                    title="Batalkan Verifikasi (Tolak)"
                                >
                                    <FaTimes className="text-[9px]" />
                                    <span>Tolak</span>
                                </button>
                            )}
                            <span className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 border ${activity.status === 'Ditolak' ? 'bg-red-50 text-red-600 border-red-100/30' : 'bg-emerald-50 text-emerald-600 border-emerald-100/30'}`}>
                                {activity.status === 'Disetujui' ? <FaCheckDouble className="text-[9px]" /> : <FaTimes className="text-[9px]" />}
                                {activity.status === 'Disetujui' ? 'TERVERIFIKASI' : activity.status.toUpperCase()}
                                {isSyncing && <FaSpinner className="animate-spin ml-1" />}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

import { fetchActivitiesForStudents } from '../../services/activityService';

const StudentReportCard = ({
    student,
    activities: initialActivities,
    onVerify,
    onReject,
    onVerifyAll,
    isExpanded,
    onToggle,
    filterStatus,
    processingIds = new Set()
}) => {
    const [localActivities, setLocalActivities] = useState([]);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [showApproved, setShowApproved] = useState(false);
    const [showAllActivities, setShowAllActivities] = useState(false);
    const [isApprovingAll, setIsApprovingAll] = useState(false);
    const [selectedFilterDate, setSelectedFilterDate] = useState(null);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    // Sync initialActivities if they change (e.g. from a fresh fetch in parent)
    useEffect(() => {
        if (initialActivities?.length > 0) {
            setLocalActivities(initialActivities);
        }
    }, [initialActivities]);

    // Lazy load activities when expanded
    useEffect(() => {
        const loadDetails = async () => {
            if (isExpanded && localActivities.length === 0 && !isLoadingDetails) {
                setIsLoadingDetails(true);
                try {
                    const data = await fetchActivitiesForStudents([student.id], { limit: 1000 });
                    setLocalActivities(data);
                } catch (error) {
                    console.error("Failed to fetch student activities:", error);
                } finally {
                    setIsLoadingDetails(false);
                }
            }
        };
        loadDetails();
    }, [isExpanded, student.id, localActivities.length]);

    useEffect(() => {
        if (!isExpanded) {
            setShowApproved(false);
            setShowAllActivities(false);
            setSelectedFilterDate(null);
        }
    }, [isExpanded]);

    // Internal actions to keep local state in sync
    const handleLocalVerify = async (id) => {
        const success = await onVerify(id);
        if (success) {
            setLocalActivities(prev => prev.map(a => a.id === id ? { ...a, status: 'Disetujui' } : a));
        }
    };

    const handleLocalReject = async (id, currentStatus) => {
        const success = await onReject(id, currentStatus);
        if (success) {
            setLocalActivities(prev => prev.map(a => a.id === id ? { ...a, status: 'Ditolak' } : a));
        }
    };

    const handleLocalVerifyAll = async (ids) => {
        await onVerifyAll(ids);
        setLocalActivities(prev => prev.map(a => ids.includes(a.id) ? { ...a, status: 'Disetujui' } : a));
    };

    const pendingActivities = localActivities.filter(a => a.status === 'Menunggu');
    const approvedActivities = localActivities.filter(a => a.status === 'Disetujui' || a.status === 'Ditolak');
    const pendingCount = pendingActivities.length;
    const approvedCount = approvedActivities.length;

    const oldestPendingTimestamp = pendingActivities.length > 0
        ? Math.min(...pendingActivities.map(a => new Date(a.timestamp).getTime()))
        : (student.latestPendingTimestamp ? new Date(student.latestPendingTimestamp).getTime() : null);
    const headerRelativeTime = getRelativeTime(oldestPendingTimestamp);

    const pendingActivityIds = pendingActivities.map(a => a.id);

    // Apply date filter to approved activities
    const displayApprovedActivities = useMemo(() => {
        if (!selectedFilterDate) return approvedActivities;
        return approvedActivities.filter(a => {
            const actDate = a.rawDate || (a.date ? (a.date.includes('T') ? a.date.split('T')[0] : a.date) : null);
            return actDate === selectedFilterDate;
        });
    }, [approvedActivities, selectedFilterDate]);

    const displayPendingActivities = useMemo(() => {
        return pendingActivities;
    }, [pendingActivities]);

    const formatDateSeparator = (dateStr) => {
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const localDate = new Date(now.getTime() - (offset * 60 * 1000));
        const today = localDate.toISOString().split('T')[0];
        const yesterday = new Date(localDate);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (dateStr === today) return 'Hari Ini';
        if (dateStr === yesterdayStr) return 'Kemarin';
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    const renderActivitiesWithSeparators = (activityList) => {
        let lastDate = null;
        return activityList.map((activity, index) => {
            const actDate = activity.rawDate || activity.date;
            const showSeparator = actDate !== lastDate;
            lastDate = actDate;

            return (
                <React.Fragment key={activity.id}>
                    {showSeparator && (
                        <div className="flex items-center gap-3 py-2.5 first:pt-0">
                            <span className="text-[10px] font-bold text-slate-400 capitalize bg-slate-50/80 border border-slate-100/50 px-2 py-0.5 rounded-lg">
                                {formatDateSeparator(actDate)}
                            </span>
                            <div className="h-px flex-1 bg-slate-100/80" />
                        </div>
                    )}
                    <ActivityItem
                        activity={activity}
                        onVerify={handleLocalVerify}
                        onReject={handleLocalReject}
                        isLast={index === activityList.length - 1}
                        isSyncing={processingIds.has(activity.id)}
                    />
                </React.Fragment>
            );
        });
    };

    return (
        <div className="mb-0">
            <div className={`bg-white rounded-xl transition-all duration-300 border ${isExpanded ? 'border-blue-200 shadow-md shadow-blue-500/5 ring-2 ring-blue-50' : 'border-slate-100/80 shadow-sm hover:shadow-md'}`}>
                <div className="px-3.5 py-3 cursor-pointer active:scale-[0.99] transition-transform" onClick={onToggle}>
                    <div className="flex items-center gap-3">
                        {/* Avatar - Soft Square */}
                        <div className="shrink-0">
                            <div className="size-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm overflow-hidden border border-slate-200/50 shadow-sm">
                                {student.avatar ? (
                                    <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
                                ) : (
                                    student.name?.substring(0, 2).toUpperCase() || 'S'
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center gap-2">
                                <h4 className="font-bold text-sm text-slate-700 leading-snug truncate">
                                    {student.name}
                                </h4>
                                <div className="flex items-center gap-2 shrink-0">
                                    {filterStatus === 'pending' && (pendingCount > 0 || (localActivities.length === 0 && student.pendingCount > 0)) && headerRelativeTime && (
                                        <div className="flex items-center gap-1 text-amber-600/70 bg-amber-50/40 px-1.5 py-0.5 rounded-md border border-amber-100/20">
                                            <FaClock className="text-[7px]" />
                                            <span className="text-[8px] font-bold uppercase tracking-wider whitespace-nowrap">
                                                {headerRelativeTime}
                                            </span>
                                        </div>
                                    )}
                                    <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180 text-blue-500' : 'text-slate-300'}`}>
                                        <FaChevronDown className="text-[9px]" />
                                    </div>
                                </div>
                            </div>
                            <span className="text-[11px] font-semibold mt-0.5 block">
                                {filterStatus === 'pending' ? (
                                    (pendingCount > 0 || (localActivities.length === 0 && student.pendingCount > 0))
                                        ? <span className="text-amber-600/90 font-bold">{pendingCount > 0 ? pendingCount : student.pendingCount} Laporan Menunggu</span>
                                        : <span className="text-slate-400 italic">Selesai Diverifikasi ✨</span>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <span className="text-slate-400">{student.totalPoints || 0} Poin Semester</span>
                                        <span className="size-1 rounded-full bg-slate-200" />
                                        <span className="text-slate-400">{approvedCount > 0 ? approvedCount : (student.approvedCount || 0)} Riwayat</span>
                                    </div>
                                )}
                            </span>
                        </div>
                    </div>
                </div>

                {isExpanded && (
                    <div className="px-3.5 pb-3.5 animate-slideDown">
                        <div className="h-px bg-slate-100 mb-2.5 mx-1" />
                        {/* Conditional Rendering based on Filter Status */}
                        {isLoadingDetails ? (
                            <div className="py-8 flex flex-col items-center justify-center gap-3 text-slate-400">
                                <FaSpinner className="animate-spin text-xl text-blue-500" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">
                                    {filterStatus === 'pending' ? 'Memuat Laporan...' : 'Memuat Riwayat...'}
                                </span>
                            </div>
                        ) : (
                            <>
                                {/* PENDING SECTION - Only show if in pending tab */}
                                {filterStatus === 'pending' && (
                                    <>
                                        {pendingCount > 0 ? (
                                            <div className="max-height-container overflow-y-auto max-h-[400px] pr-1.5 custom-scrollbar">
                                                <div className="space-y-3">
                                                    {renderActivitiesWithSeparators(showAllActivities ? displayPendingActivities : displayPendingActivities.slice(0, 5))}
                                                </div>
                                                {pendingCount > 5 && !showAllActivities && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setShowAllActivities(true);
                                                        }}
                                                        className="mt-3 w-full py-2 flex items-center justify-center gap-2 text-[11px] font-bold text-blue-500 hover:text-blue-600 transition-colors bg-blue-50/50 rounded-lg hover:bg-blue-50"
                                                    >
                                                        <span>Lihat Semua Kegiatan ({pendingCount})</span>
                                                        <FaChevronDown className="text-[8px]" />
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="py-6 text-center">
                                                <p className="text-[11px] text-slate-400 font-medium font-inter">Semua laporan sudah terverifikasi ✨</p>
                                            </div>
                                        )}

                                        {pendingCount > 1 && onVerifyAll && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setIsApprovingAll(true);
                                                    setTimeout(() => {
                                                        onVerifyAll(pendingActivityIds);
                                                        setIsApprovingAll(false);
                                                    }, 600);
                                                }}
                                                disabled={isApprovingAll}
                                                className={`mt-3 w-full py-2.5 rounded-xl font-bold text-[11.5px] tracking-wide flex items-center justify-center gap-2.5 transition-all shadow-md active:scale-[0.98] ${isApprovingAll ? 'bg-emerald-700 text-white shadow-none' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'}`}
                                            >
                                                {isApprovingAll ? (
                                                    <FaSpinner className="animate-spin text-[11px]" />
                                                ) : (
                                                    <FaCheckDouble className="text-[11px]" />
                                                )}
                                                <span>{isApprovingAll ? 'Memproses Laporan...' : `SETUJUI SEMUA (${pendingCount})`}</span>
                                            </button>
                                        )}
                                    </>
                                )}

                                {/* HISTORY SECTION - Only show if in approved/riwayat tab */}
                                {filterStatus === 'approved' && (
                                    <div className="animate-fadeIn">
                                        <div className="flex items-center justify-between mb-3 px-1">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                <FaHistory className="text-[9px]" />
                                                Riwayat Kegiatan
                                            </p>

                                            <div className="flex items-center gap-2">
                                                {selectedFilterDate && (
                                                    <button
                                                        onClick={() => setSelectedFilterDate(null)}
                                                        className="text-[10px] font-bold text-red-500 hover:text-red-600 flex items-center gap-1 bg-red-50 px-2 py-0.5 rounded-full transition-colors"
                                                    >
                                                        <FaTimes className="text-[8px]" />
                                                        <span>Reset</span>
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setIsCalendarOpen(true)}
                                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all text-[10px] font-bold ${selectedFilterDate ? 'bg-blue-500 text-white border-blue-500' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'}`}
                                                >
                                                    <FaCalendarAlt className="text-[10px]" />
                                                    <span>{selectedFilterDate ? formatDateSeparator(selectedFilterDate) : 'Filter Tanggal'}</span>
                                                </button>
                                            </div>
                                        </div>

                                        <CalendarPicker
                                            isOpen={isCalendarOpen}
                                            onClose={() => setIsCalendarOpen(false)}
                                            selectedDate={selectedFilterDate}
                                            onDateSelect={(date) => setSelectedFilterDate(date)}
                                        />

                                        {displayApprovedActivities.length > 0 ? (
                                            <div className="space-y-2">
                                                <div className="overflow-y-auto max-h-[400px] pr-1.5 custom-scrollbar space-y-2">
                                                    {renderActivitiesWithSeparators(showApproved ? displayApprovedActivities : displayApprovedActivities.slice(0, 10))}
                                                </div>
                                                {displayApprovedActivities.length > 10 && !showApproved && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setShowApproved(true);
                                                        }}
                                                        className="mt-2 w-full py-1.5 flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 rounded-lg"
                                                    >
                                                        <span>Lihat {displayApprovedActivities.length} Riwayat</span>
                                                        <FaChevronDown className="text-[8px]" />
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="py-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                                                <p className="text-[11px] text-slate-400 font-medium">
                                                    {selectedFilterDate
                                                        ? `Tidak ada kegiatan pada tanggal ${formatDateSeparator(selectedFilterDate)}`
                                                        : 'Belum ada riwayat ibadah disetujui'
                                                    }
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentReportCard;
