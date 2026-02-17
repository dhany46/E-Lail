import React from 'react';
import { formatToTitleCase } from '@/utils/textUtils';

/**
 * Shared LeaderboardItem component used across Teacher Dashboard and Leaderboard pages.
 * Provides consistent visual styling for student ranking items.
 *
 * @param {Object} props
 * @param {Object} props.student - Student data object ({ id, name, initials, avatar, nis, class, points, rank })
 * @param {boolean} [props.compact=false] - If true, renders a slightly smaller version (for Dashboard widget)
 */
const LeaderboardItem = ({ student, compact = false }) => {
    const rank = student.rank;
    const isTop3 = rank <= 3;

    const getRankTheme = () => {
        if (rank === 1) return {
            bg: "bg-yellow-50",
            border: "border-yellow-200",
            text: "text-amber-600",
            numColor: "text-amber-600",
            solidBg: "bg-amber-500",
            lightBg: "bg-amber-50",
            borderColor: "border-amber-100",
            avatarRing: "ring-amber-200"
        };
        if (rank === 2) return {
            bg: "bg-purple-50",
            border: "border-purple-200",
            text: "text-purple-600",
            numColor: "text-purple-600",
            solidBg: "bg-purple-500",
            lightBg: "bg-purple-50",
            borderColor: "border-purple-100",
            avatarRing: "ring-purple-200"
        };
        if (rank === 3) return {
            bg: "bg-emerald-50",
            border: "border-emerald-200",
            text: "text-emerald-600",
            numColor: "text-emerald-600",
            solidBg: "bg-emerald-500",
            lightBg: "bg-emerald-50",
            borderColor: "border-emerald-100",
            avatarRing: "ring-emerald-200"
        };
        return { // Default theme for ranks > 3
            bg: "bg-white",
            border: "border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)]",
            text: "text-gray-700",
            numColor: "text-gray-700",
            solidBg: "bg-gray-300",
            lightBg: "bg-gray-50",
            borderColor: "border-gray-100",
            avatarRing: "ring-gray-200"
        };
    };

    const theme = getRankTheme();
    const avatarSize = compact ? 'size-9' : 'size-10'; // Smaller for better density
    const cardPadding = compact ? 'p-2' : 'p-3'; // Slight increase for comfort
    const cardRadius = compact ? 'rounded-2xl' : 'rounded-[20px]'; // More rounded (aesthetic)
    const nameSize = compact ? 'text-[11px]' : 'text-xs'; // Slightly smaller
    const pointsSize = compact ? 'text-[11px]' : 'text-sm';
    const rankBadgeSize = compact ? 'size-4' : 'size-5';
    const rankBadgeText = compact ? 'text-[6px]' : 'text-[8px]';
    const medalSize = compact ? 'text-base' : 'text-2xl';
    const numberBoxSize = compact ? 'size-5 text-[9px]' : 'size-7 text-xs';

    return (
        <div className={`relative flex items-center gap-3 ${cardPadding} ${cardRadius} border transition-all duration-300 ${theme.bg} ${theme.border} ${isTop3 ? 'shadow-sm hover:shadow-md' : 'hover:shadow-sm'}`}>
            {/* Avatar Section */}
            <div className="relative shrink-0">
                <div className={`${avatarSize} rounded-full p-[2px] bg-white ring-1 ${theme.avatarRing}`}>
                    <div className={`w-full h-full rounded-full overflow-hidden ${theme.solidBg} flex items-center justify-center relative`}>
                        {/* Initials Fallback (Always Rendered underneath) */}
                        <span className={`text-white font-bold ${compact ? 'text-xs' : 'text-sm'} select-none`}>
                            {student.initials || student.name?.substring(0, 2).toUpperCase() || '?'}
                        </span>
                        {/* Image Overlay */}
                        {student.avatar && (
                            <img
                                src={student.avatar}
                                alt={student.name}
                                className="absolute inset-0 w-full h-full object-cover bg-gray-50"
                                onError={(e) => e.target.style.display = 'none'}
                            />
                        )}
                    </div>
                </div>
                {/* Rank Number Badge */}
                <div className={`absolute -bottom-1 -right-1 ${rankBadgeSize} rounded-full flex items-center justify-center border-2 border-white shadow-sm font-black ${rankBadgeText} ${isTop3 ? 'bg-amber-400 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {rank}
                </div>
            </div>

            {/* Info Section */}
            <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex flex-col items-start gap-1 w-full">
                    <h4 className={`font-bold text-slate-800 ${nameSize} truncate leading-tight w-full max-w-full`}>
                        {formatToTitleCase(student.name)}
                    </h4>
                    {/* NIS removed as requested */}
                </div>
            </div>

            {/* Points & Badge Section */}
            <div className="flex items-center gap-2 shrink-0">
                {/* Points Column */}
                <div className="text-right">
                    <div className={`${pointsSize} font-black leading-none ${theme.numColor}`}>
                        {student.points || 0}
                    </div>
                    <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider mt-0.5 opacity-60">POIN</p>
                </div>

                {/* Rank Icon/Badge */}
                {isTop3 ? (
                    <div className="drop-shadow-sm scale-110">
                        {rank === 1 && <span className={medalSize}>🥇</span>}
                        {rank === 2 && <span className={medalSize}>🥈</span>}
                        {rank === 3 && <span className={medalSize}>🥉</span>}
                    </div>
                ) : (
                    <div className={`${numberBoxSize} rounded-lg bg-blue-500 flex items-center justify-center text-white font-bold shadow-sm opacity-90`}>
                        {rank}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeaderboardItem;
