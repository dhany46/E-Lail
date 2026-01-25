import React, { useState } from 'react';
import { FaStar, FaChevronDown, FaPen, FaCheckCircle, FaHourglassHalf, FaCheck } from 'react-icons/fa';
import { getActivityConfig as getIconConfig, getColorById } from '../../../utils/worshipConfig';
import { formatToTitleCase } from '../../../utils/textUtils';

/**
 * Shared ActivityCard Component
 * Used in DashboardMobile, HistoryMobile, and ReportsMobile for consistent display
 */

// Status configuration helper
const getStatusConfig = (status) => {
    switch (status) {
        case 'Menunggu':
            return { label: 'Menunggu', color: 'text-yellow-600', isPending: true };
        case 'Terverifikasi':
        case 'Disetujui':
            return { label: 'Terverifikasi', color: 'text-emerald-600', isPending: false };
        case 'Ditolak':
            return { label: 'Ditolak', color: 'text-red-600', isPending: false };
        default:
            return { label: status || 'Menunggu', color: 'text-slate-500', isPending: true };
    }
};

// Resolve icon config with fallback logic for legacy data
const resolveIconConfig = (activity) => {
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

    return iconConfig;
};

// Resolve display title with legacy mapping
const resolveDisplayTitle = (title) => {
    if (title?.toLowerCase() === 'tadarus iqro') {
        return 'Hijrati';
    }
    return formatToTitleCase(title);
};

// Format date for display
const formatDateDisplay = (rawDate, time) => {
    const today = new Date().toISOString().split('T')[0];
    const dateLabel = rawDate === today
        ? 'Hari ini'
        : new Date(rawDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

    return { dateLabel, time };
};

/**
 * ActivityCard Component
 */
const ActivityCard = ({
    activity,
    expandable = true,
    showEditButton = false,
    onEdit,
    variant = 'full',
    teacherMode = false,
    studentInfo = null,
    onVerify
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const statusConfig = getStatusConfig(activity.status);
    const iconConfig = resolveIconConfig(activity);
    const displayTitle = resolveDisplayTitle(activity.title);
    const { dateLabel, time } = formatDateDisplay(activity.rawDate || activity.date, activity.time);

    const IconComponent = iconConfig?.icon || FaStar;
    const colorConfig = getColorById(iconConfig?.colorName || 'blue');

    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <div className="mb-4">
            <div
                className={`bg-white rounded-2xl p-4 transition-all duration-300 border border-slate-200 shadow-sm ${isExpanded ? 'ring-1 ring-blue-100 border-blue-200' : ''}`}
            >
                {/* Teacher Mode: Collapsible Card Layout */}
                {teacherMode && studentInfo ? (
                    <div>
                        {/* Collapsed Header - Always Visible */}
                        <div
                            className="flex justify-between items-center cursor-pointer"
                            onClick={toggleExpand}
                        >
                            <div className="flex gap-3 items-center flex-1 min-w-0">
                                {/* Avatar */}
                                <div className="size-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0 overflow-hidden shadow-sm">
                                    {studentInfo.avatar ? (
                                        <img src={studentInfo.avatar} alt={studentInfo.name} className="w-full h-full object-cover" />
                                    ) : (
                                        studentInfo.name?.substring(0, 2).toUpperCase() || 'S'
                                    )}
                                </div>

                                {/* Name + Activity Title (Compact) */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-bold text-[13px] text-slate-800 leading-tight truncate">{studentInfo.name}</h4>
                                        <span className="text-[10px] text-slate-400 shrink-0">• {time}</span>
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <div className={`size-4 rounded ${colorConfig?.bg || 'bg-blue-500'} flex items-center justify-center shrink-0`}>
                                            <IconComponent className="text-[8px] text-white" />
                                        </div>
                                        <p className="text-[11px] text-slate-600 truncate">{displayTitle}</p>
                                        <span className="text-blue-600 font-bold text-[10px] shrink-0">+{activity.points || 0}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side: Status + Chevron */}
                            <div className="flex items-center gap-2 shrink-0 pl-2">
                                {statusConfig.isPending ? (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[9px] font-bold border border-amber-100">Menunggu</span>
                                ) : activity.status === 'Ditolak' ? (
                                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[9px] font-bold border border-red-100">Ditolak</span>
                                ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[9px] font-bold border border-emerald-100">Disetujui</span>
                                )}
                                <FaChevronDown className={`text-slate-300 text-sm transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                            </div>
                        </div>

                        {/* Expanded Content */}
                        {isExpanded && (
                            <div className="mt-3 pt-3 border-t border-dashed border-slate-100 space-y-3 animate-fadeIn">
                                {/* Activity Detail Card */}
                                <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100">
                                    <div className="flex items-start gap-3">
                                        {/* Activity Icon */}
                                        <div className={`size-9 rounded-lg ${colorConfig?.bg || 'bg-blue-500'} flex items-center justify-center shrink-0 shadow-sm`}>
                                            <IconComponent className="text-lg text-white" />
                                        </div>

                                        {/* Activity Details */}
                                        <div className="flex-1 min-w-0">
                                            <h5 className="font-semibold text-[12px] text-slate-800 leading-tight mb-0.5">{displayTitle}</h5>
                                            {(activity.subtitle || activity.notes) && (
                                                <p className="text-[10px] text-slate-500 italic">{activity.subtitle || activity.notes}</p>
                                            )}
                                            <div className="flex items-center gap-2 mt-1.5">
                                                {activity.category && (
                                                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${colorConfig?.bg || 'bg-blue-500'} text-white uppercase tracking-wide`}>
                                                        {activity.category}
                                                    </span>
                                                )}
                                                <span className="text-[10px] text-slate-400">NIS: {studentInfo.nis}</span>
                                            </div>
                                        </div>

                                        {/* Points */}
                                        <span className="text-blue-600 font-bold text-sm shrink-0">+{activity.points || 0}</span>
                                    </div>
                                </div>

                                {/* Action Button (only if pending) */}
                                {statusConfig.isPending && onVerify && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onVerify(activity.id);
                                        }}
                                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-[0.98] transition-all"
                                    >
                                        <FaCheck className="text-xs" />
                                        Setujui Laporan
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    /* Student Mode: Original Layout */
                    <>
                        {/* Header Section */}
                        <div
                            className={`flex items-start gap-3.5 ${expandable ? 'cursor-pointer' : ''}`}
                            onClick={toggleExpand}
                        >
                            {/* Icon Box */}
                            <div className={`size-10 rounded-xl ${colorConfig?.bg || 'bg-blue-100'} flex items-center justify-center shrink-0`}>
                                <IconComponent className="text-xl text-white" />
                            </div>

                            {/* Main Info */}
                            <div className="flex-1 min-w-0 pt-0.5">
                                <div className="flex justify-between items-start">
                                    <div className="pr-2">
                                        <h4 className="font-semibold text-slate-800 text-[13px] leading-snug mb-1">
                                            {displayTitle}
                                        </h4>
                                        <div className="flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100 text-[10px] font-medium text-slate-500">
                                                <span>{dateLabel}</span>
                                                <span className="size-0.5 bg-slate-300 rounded-full"></span>
                                                <span>{time}</span>
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end shrink-0 pl-1">
                                        {activity.points > 0 && (
                                            <span className="text-blue-500 font-bold text-xs mb-0.5">+{activity.points}</span>
                                        )}
                                        <span className={`text-[9px] font-semibold ${statusConfig.isPending ? 'text-yellow-600' : statusConfig.color}`}>
                                            {statusConfig.label}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Chevron */}
                            {expandable && (
                                <FaChevronDown className={`text-slate-300 text-lg transition-transform duration-300 pt-1 ${isExpanded ? 'rotate-180' : ''}`} />
                            )}
                        </div>

                        {/* Expanded Content - Student Mode */}
                        {expandable && isExpanded && variant === 'full' && (
                            <div className="mt-4 pt-4 border-t border-dashed border-slate-200 animate-fadeIn relative">
                                {/* Decorative Circles */}
                                <div className="absolute -left-6 top-[-9px] w-5 h-5 bg-white rounded-full border border-slate-100"></div>
                                <div className="absolute -right-6 top-[-9px] w-5 h-5 bg-white rounded-full border border-slate-100"></div>

                                <div className="space-y-4 px-1">
                                    {/* Kategori */}
                                    <div className="flex items-center">
                                        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 w-[78px] shrink-0">Kategori</span>
                                        <span className="text-[10px] font-bold text-slate-400 mr-2">:</span>
                                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${colorConfig?.bg || 'bg-blue-100'} text-white`}>
                                            {activity.category}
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
                                                <p className="text-[11px] text-slate-400 font-medium italic">-</p>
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
                                                    <span className="text-[11px] font-semibold text-yellow-600">{statusConfig.label}</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                                                    <span className="material-symbols-outlined notranslate text-base text-slate-400">calendar_month</span>
                                                    <span>{statusConfig.label}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Edit Button */}
                                    {showEditButton && (
                                        <div className="mt-4 pt-3 border-t border-slate-100">
                                            {statusConfig.isPending ? (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onEdit?.(activity);
                                                    }}
                                                    className="w-full py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center gap-2 transition-all hover:bg-blue-100 active:scale-[0.98] border border-blue-100"
                                                >
                                                    <FaPen className="text-xs" />
                                                    <span>Edit Laporan</span>
                                                </button>
                                            ) : (
                                                <button
                                                    disabled
                                                    className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200"
                                                >
                                                    <FaCheckCircle className="text-xs" />
                                                    <span>Sudah Diverifikasi</span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ActivityCard;
