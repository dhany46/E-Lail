import React, { useState, useEffect } from 'react';
import { FaChevronDown, FaCheck, FaCheckDouble, FaCalendarDay, FaClock, FaStar, FaClipboardList, FaTrophy, FaExclamationTriangle, FaTimes } from 'react-icons/fa';
import { getActivityConfig as getIconConfig, getColorById } from '../../utils/worshipConfig';
import { formatToTitleCase } from '../../utils/textUtils';

/**
 * StudentReportCard Component
 * Groups multiple activities under one student card with expandable dropdown
 */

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

import ConfirmModal from '../../components/ui/modals/ConfirmModal';

// Mini Activity Item inside the card - Responsive layout for small screens
const ActivityItem = ({ activity, onVerify, onReject, isLast }) => {
    const iconConfig = resolveIconConfig(activity);
    // Custom override for Prestasi/Pelanggaran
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
    const [isExiting, setIsExiting] = useState(false);

    // Modal State
    const [showRejectModal, setShowRejectModal] = useState(false);

    // Smart Date Logic
    const getSmartDateLabel = () => {
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const localDate = new Date(now.getTime() - (offset * 60 * 1000));
        const today = localDate.toISOString().split('T')[0];

        const reportDate = activity.rawDate || activity.date;

        if (reportDate === today) return { label: 'Hari ini', type: 'today' };

        const d = new Date(reportDate);
        return {
            label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }),
            type: 'other'
        };
    };

    const dateInfo = getSmartDateLabel();
    const isSalatWajib = activity.category?.toLowerCase() === 'salat wajib' ||
        ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].some(s => activity.title?.includes(s));

    // Get execution time from subtitle for salat wajib
    const getExecutionTime = () => {
        if (isSalatWajib && activity.subtitle?.includes('•')) {
            const parts = activity.subtitle.split('•');
            const timePart = parts[parts.length - 1].trim();
            if (/^(\d{1,2})[:.](\d{2})$/.test(timePart)) {
                return timePart;
            }
        }
        return null;
    };

    const executionTime = getExecutionTime();
    const inputTime = activity.time; // Waktu input laporan

    const handleApprove = async (e) => {
        e.stopPropagation();
        setIsApproving(true);

        // Wait for server confirmation (onVerify now returns success status)
        const success = await onVerify(activity.id);

        if (success) {
            // Only animate exit if server confirmed success
            setIsExiting(true);
        } else {
            // Reset button state if failed
            setIsApproving(false);
        }
    };

    const [isRejecting, setIsRejecting] = useState(false);

    const handleRejectClick = (e) => {
        e.stopPropagation();
        setShowRejectModal(true);
    };

    const handleConfirmReject = async () => {
        setShowRejectModal(false);
        setIsRejecting(true);

        const success = await onReject(activity.id);

        if (success) {
            setIsExiting(true);
        } else {
            setIsRejecting(false);
        }
    };

    return (
        <div
            className={`p-3.5 rounded-xl border bg-white border-slate-100 hover:shadow-sm overflow-hidden transition-all ${!isLast ? 'mb-2.5' : ''} ${isExiting
                ? 'animate-slide-out-right'
                : ''
                }`}
            style={isExiting ? { animationFillMode: 'forwards' } : {}}
        >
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

            {/* Header: Icon + Activity Info */}
            <div className="flex items-start gap-3">
                {/* Icon */}
                <div className={`size-10 rounded-xl ${colorConfig?.bg || 'bg-blue-500'} flex items-center justify-center shrink-0 shadow-sm`}>
                    {IconComponent && <IconComponent className="text-base text-white" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Activity Title */}
                    <h5 className="font-bold text-[14px] text-slate-800 leading-snug">
                        {formatToTitleCase(activity.title)}
                    </h5>

                    {/* Subtitle/Description */}
                    {activity.subtitle && (
                        <p className="text-[12px] text-slate-500 mt-1">
                            <span className="font-medium text-slate-400">Ket: </span>
                            {formatToTitleCase(activity.subtitle)}
                        </p>
                    )}

                    {/* Time Info Row */}
                    <div className="flex items-center gap-2 mt-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 rounded-md text-[11px] text-slate-500">
                            <FaCalendarDay className="text-[9px] text-slate-400" />
                            {dateInfo.label}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 rounded-md text-[11px] text-slate-500">
                            <FaClock className="text-[9px] text-slate-400" />
                            {inputTime}
                        </span>
                    </div>
                </div>

                {/* Points Badge */}
                <div className={`shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-lg ${isPelanggaran ? 'bg-red-50' : 'bg-blue-50'}`}>
                    <span className={`font-bold text-[15px] ${isPelanggaran ? 'text-red-500' : 'text-blue-600'}`}>
                        {activity.points > 0 ? '+' : ''}{activity.points || 0}
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase font-medium">Poin</span>
                </div>
            </div>

            {/* Divider + Action Buttons */}
            <div className="mt-3 pt-3 border-t border-dashed border-slate-100 flex justify-end">
                {isPending ? (
                    <div className="flex gap-2.5">
                        <button
                            onClick={handleRejectClick}
                            disabled={isApproving || isRejecting}
                            className={`px-4 py-2 rounded-lg font-semibold text-[12px] flex items-center gap-1.5 transition-all shadow-sm ${isRejecting
                                ? 'bg-red-600 text-white opacity-70'
                                : 'bg-red-500 text-white hover:bg-red-600 active:scale-95'
                                }`}
                        >
                            <FaTimes className="text-[10px]" />
                            <span>{isRejecting ? 'OK' : 'Tolak'}</span>
                        </button>
                        <button
                            onClick={handleApprove}
                            disabled={isApproving || isRejecting}
                            className={`px-4 py-2 rounded-lg font-semibold text-[12px] flex items-center gap-1.5 transition-all shadow-sm ${isApproving
                                ? 'bg-emerald-600 text-white opacity-70'
                                : 'bg-emerald-500 text-white hover:bg-emerald-600 active:scale-95'
                                }`}
                        >
                            <FaCheck className="text-[10px]" />
                            <span>{isApproving ? 'OK' : 'Setujui'}</span>
                        </button>
                    </div>
                ) : (
                    <span className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold ${activity.status === 'Ditolak'
                        ? 'bg-red-50 text-red-500'
                        : 'bg-emerald-50 text-emerald-500'
                        }`}>
                        {activity.status === 'Disetujui' ? '✓ Disetujui' : activity.status}
                    </span>
                )}
            </div>
        </div>
    );
};

const StudentReportCard = ({
    student,
    activities,
    onVerify,
    onReject,
    onVerifyAll,
    isExpanded,
    onToggle
}) => {
    const [showApproved, setShowApproved] = useState(false);
    const [isApprovingAll, setIsApprovingAll] = useState(false);

    // Reset history toggle when card is collapsed
    useEffect(() => {
        if (!isExpanded) {
            setShowApproved(false);
        }
    }, [isExpanded]);

    // Split activities
    const pendingActivities = activities.filter(a => a.status === 'Menunggu');
    const approvedActivities = activities.filter(a => a.status === 'Disetujui' || a.status === 'Ditolak');

    // Calculate stats
    const pendingCount = pendingActivities.length;
    const approvedCount = approvedActivities.length;
    const totalPoints = activities
        .filter(a => a.status === 'Disetujui')
        .reduce((sum, a) => sum + (a.points || 0), 0);

    // Get pending activity IDs for batch verify
    const pendingActivityIds = pendingActivities.map(a => a.id);

    // Helper: Format date for separator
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

    // Render activities with date separators
    const renderActivitiesWithSeparators = (activityList) => {
        let lastDate = null;
        return activityList.map((activity, index) => {
            const actDate = activity.rawDate || activity.date;
            const showSeparator = actDate !== lastDate;
            lastDate = actDate;

            return (
                <React.Fragment key={activity.id}>
                    {showSeparator && (
                        <div className="flex items-center gap-2 py-2 first:pt-0">
                            <div className="h-px flex-1 bg-slate-100"></div>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                                {formatDateSeparator(actDate)}
                            </span>
                            <div className="h-px flex-1 bg-slate-100"></div>
                        </div>
                    )}
                    <ActivityItem
                        activity={activity}
                        onVerify={onVerify}
                        onReject={onReject}
                        isLast={index === activityList.length - 1}
                    />
                </React.Fragment>
            );
        });
    };

    return (
        <div className="mb-3">
            <div
                className={`bg-white rounded-2xl transition-all duration-300 border shadow-sm overflow-hidden ${isExpanded ? 'ring-1 ring-blue-100 border-blue-200 shadow-md' : 'border-slate-200'
                    }`}
            >
                {/* Header - Always Visible */}
                <div
                    className="p-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                    onClick={onToggle}
                >
                    <div className="flex items-center justify-between">
                        {/* Left: Avatar + Info */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            {/* Avatar */}
                            <div className="size-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden shadow-md">
                                {student.avatar ? (
                                    <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
                                ) : (
                                    student.name?.substring(0, 2).toUpperCase() || 'S'
                                )}
                            </div>

                            {/* Name & Stats */}
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-[15px] text-slate-800 leading-tight truncate">
                                    {student.name}
                                </h4>
                                <div className="flex items-center gap-2 mt-1.5">
                                    {/* Total Kegiatan */}
                                    <span className="text-[12px] text-slate-400">
                                        {activities.length} kegiatan
                                    </span>
                                    {pendingCount > 0 && (
                                        <>
                                            <span className="text-slate-300">•</span>
                                            <span className="inline-flex items-center gap-1 text-[12px] text-amber-500 font-medium">
                                                <span className="size-1.5 bg-amber-400 rounded-full animate-pulse"></span>
                                                {pendingCount} menunggu
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right: Points + Chevron */}
                        <div className="flex items-center gap-3 shrink-0 pl-2">
                            <div className="text-right">
                                <p className="text-blue-600 font-bold text-sm">+{totalPoints}</p>
                                <p className="text-[9px] text-slate-400 uppercase tracking-wide">Poin</p>
                            </div>
                            <FaChevronDown
                                className={`text-slate-300 text-base transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''
                                    }`}
                            />
                        </div>
                    </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                    <div className="px-4 pb-4 animate-fadeIn">
                        {/* Divider */}
                        <div className="border-t border-dashed border-slate-200 mb-3"></div>

                        {/* Pending Activities Section with Internal Scroll (Rule #4) */}
                        {pendingCount > 0 ? (
                            <div className="max-height-container overflow-y-auto max-h-[300px] pr-1 custom-scrollbar">
                                <div className="space-y-0">
                                    {renderActivitiesWithSeparators(pendingActivities)}
                                </div>
                            </div>
                        ) : !showApproved && (
                            <div className="py-4 text-center">
                                <p className="text-xs text-slate-400 font-medium italic">Semua laporan sudah terverifikasi ✨</p>
                            </div>
                        )}

                        {/* Batch Verify Button */}
                        {pendingCount > 1 && onVerifyAll && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsApprovingAll(true);
                                    // Trigger animation then call onVerifyAll
                                    setTimeout(() => {
                                        onVerifyAll(pendingActivityIds);
                                        setIsApprovingAll(false);
                                    }, 600);
                                }}
                                disabled={isApprovingAll}
                                className={`mt-3 w-full py-2.5 rounded-xl font-bold text-[11px] flex items-center justify-center gap-2 transition-all duration-500 ${isApprovingAll
                                    ? 'bg-gradient-to-r from-emerald-600 to-green-500 text-white scale-[1.02] shadow-xl shadow-emerald-300 animate-pulse'
                                    : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-200 active:scale-[0.98]'
                                    }`}
                            >
                                <FaCheckDouble className={`text-sm transition-all duration-300 ${isApprovingAll ? 'animate-bounce scale-110' : ''}`} />
                                {isApprovingAll ? 'Menyetujui...' : `Setujui Semua (${pendingCount} kegiatan)`}
                            </button>
                        )}

                        {/* Approved Activities Toggle */}
                        {approvedCount > 0 && (
                            <div className="mt-4">
                                <button
                                    onClick={() => setShowApproved(!showApproved)}
                                    className="w-full py-2 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
                                >
                                    <div className="h-px flex-1 bg-slate-100"></div>
                                    <span>{showApproved ? 'Sembunyikan' : 'Lihat'} {approvedCount} Riwayat</span>
                                    <FaChevronDown className={`transition-transform duration-300 ${showApproved ? 'rotate-180' : ''}`} />
                                    <div className="h-px flex-1 bg-slate-100"></div>
                                </button>

                                {showApproved && (
                                    <div className="mt-3 max-h-[250px] overflow-y-auto pr-1 custom-scrollbar space-y-0 animate-fadeIn">
                                        {renderActivitiesWithSeparators(approvedActivities)}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentReportCard;
