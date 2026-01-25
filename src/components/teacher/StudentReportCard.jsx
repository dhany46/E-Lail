import React, { useState, useEffect } from 'react';
import { FaChevronDown, FaCheck, FaCheckDouble, FaCalendarDay, FaClock, FaStar } from 'react-icons/fa';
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

// Mini Activity Item inside the card - Updated to be even more compact (Chip-like)
const ActivityItem = ({ activity, onVerify, isLast }) => {
    const iconConfig = resolveIconConfig(activity);
    const IconComponent = iconConfig?.icon;
    const colorConfig = getColorById(iconConfig?.colorName || 'blue');
    const isPending = activity.status === 'Menunggu';

    // Smart Date Logic
    const getSmartDateLabel = () => {
        // Get today's date in YYYY-MM-DD format based on local time
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const localDate = new Date(now.getTime() - (offset * 60 * 1000));
        const today = localDate.toISOString().split('T')[0];

        const reportDate = activity.rawDate || activity.date;

        if (reportDate === today) return { label: 'Hari ini', type: 'today' };

        // For other dates: Show Day Name, Date (e.g., Senin, 26 Jan)
        const d = new Date(reportDate);
        return {
            label: d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }),
            type: 'other'
        };
    };

    const dateInfo = getSmartDateLabel();
    const isSalatWajib = activity.category?.toLowerCase() === 'salat wajib' ||
        ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].some(s => activity.title?.includes(s));

    // Priority: Use execution time from subtitle/detail if available for Salat Wajib
    const getExecutionTime = () => {
        if (isSalatWajib && activity.subtitle?.includes('•')) {
            const parts = activity.subtitle.split('•');
            const timePart = parts[parts.length - 1].trim();
            // Basic validation for time format (HH:mm or HH.mm)
            if (/^(\d{1,2})[:.](\d{2})$/.test(timePart)) {
                return timePart;
            }
        }
        return activity.time;
    };

    const executionTime = getExecutionTime();

    return (
        <div className={`p-2.5 rounded-xl border transition-all duration-200 group ${!isLast ? 'mb-2' : ''} ${dateInfo.type === 'today'
            ? 'bg-slate-50/50 border-slate-100/50 hover:bg-white hover:shadow-sm'
            : 'bg-indigo-50/30 border-indigo-100/50 hover:bg-indigo-50/50 hover:shadow-sm'
            }`}>
            <div className="flex items-center gap-2.5">
                {/* Compact Icon */}
                <div className={`size-7 rounded-lg ${colorConfig?.bg || 'bg-blue-500'} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform`}>
                    {IconComponent && <IconComponent className="text-[10px] text-white" />}
                </div>

                {/* Compact Details */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <h5 className="font-semibold text-[11px] text-slate-800 leading-tight truncate">
                                {formatToTitleCase(activity.title)}
                            </h5>
                            <div className="flex items-center gap-2 mt-1 border-t border-slate-100/50 pt-1.5 font-sans">
                                <div className="flex items-center gap-1">
                                    <FaCalendarDay className={`text-[8px] ${dateInfo.type === 'today' ? 'text-blue-400' : 'text-indigo-400'}`} />
                                    <span className={`text-[9px] font-bold ${dateInfo.type === 'today' ? 'text-slate-400' : 'text-indigo-500'}`}>
                                        {dateInfo.label}
                                    </span>
                                </div>
                                <span className="text-slate-200 text-[8px]">|</span>
                                <div className="flex items-center gap-1">
                                    <FaClock className="text-[8px] text-amber-500" />
                                    <span className="text-[9px] text-slate-500 font-bold">
                                        {isSalatWajib ? 'Pukul ' : ''}{executionTime}
                                    </span>
                                </div>
                                <div className="flex items-center gap-0.5 ml-auto bg-blue-50/50 px-1.5 py-0.5 rounded-md border border-blue-100/50">
                                    <FaStar className="text-[8px] text-blue-400" />
                                    <span className="text-blue-600 font-bold text-[10px]">+{activity.points || 0}</span>
                                </div>
                            </div>
                        </div>

                        {/* Status Chip / Verify Button */}
                        <div className="shrink-0 flex items-center">
                            {isPending ? (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onVerify(activity.id);
                                    }}
                                    className="px-3 py-1 rounded-lg bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 border border-emerald-500 shadow-sm shadow-emerald-100 hover:bg-emerald-600 active:scale-[0.95] transition-all"
                                >
                                    <FaCheck className="text-[8px]" />
                                    Setujui
                                </button>
                            ) : (
                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border ${activity.status === 'Ditolak'
                                    ? 'bg-red-50 text-red-600 border-red-100'
                                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                    }`}>
                                    {activity.status === 'Disetujui' ? 'Berhasil' : activity.status}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StudentReportCard = ({
    student,
    activities,
    onVerify,
    onVerifyAll,
    isExpanded,
    onToggle
}) => {
    const [showApproved, setShowApproved] = useState(false);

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
                                <h4 className="font-bold text-[14px] text-slate-800 leading-tight truncate">
                                    {student.name}
                                </h4>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[11px] text-slate-500">NIS: {student.nis}</span>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-[11px] text-slate-500">{activities.length} kegiatan</span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                    {pendingCount > 0 && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[10px] font-bold border border-amber-100">
                                            <span className="size-1.5 bg-amber-500 rounded-full animate-pulse"></span>
                                            {pendingCount} Menunggu
                                        </span>
                                    )}
                                    {approvedCount > 0 && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100">
                                            {approvedCount} Selesai
                                        </span>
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
                                    {pendingActivities.map((activity, index) => (
                                        <ActivityItem
                                            key={activity.id}
                                            activity={activity}
                                            onVerify={onVerify}
                                            isLast={index === pendingActivities.length - 1 && !showApproved}
                                        />
                                    ))}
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
                                    onVerifyAll(pendingActivityIds);
                                }}
                                className="mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-[0.98] transition-all"
                            >
                                <FaCheckDouble className="text-xs" />
                                Setujui Semua ({pendingCount} kegiatan)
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
                                        {approvedActivities.map((activity, index) => (
                                            <ActivityItem
                                                key={activity.id}
                                                activity={activity}
                                                onVerify={onVerify}
                                                isLast={index === approvedActivities.length - 1}
                                            />
                                        ))}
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
