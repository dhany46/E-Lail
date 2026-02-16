import React, { useMemo } from 'react';
import { formatToTitleCase } from '../../../utils/textUtils';

import { FaBell } from "react-icons/fa";
import BellNotifMobileStudent from './BellNotifMobileStudent';

// --- Helpers ---

const getGreetingMessage = (variant, user) => {
    const hour = new Date().getHours();
    const firstName = formatToTitleCase(user?.name || 'Siswa');

    // Base greetings
    let greeting = null;
    let subGreeting = 'Semangat beribadah! 💪';
    let title = `Kakak ${firstName}!`;

    // Time-based improvements for dashboard
    if (variant === 'dashboard') {
        greeting = 'Assalamualaikum 👋'; // Only for dashboard
        if (hour >= 3 && hour < 10) subGreeting = 'Sudah sholat Subuh? 🌅';
        else if (hour >= 10 && hour < 15) subGreeting = 'Jangan lupa Dzuhur ya! ☀️';
        else if (hour >= 15 && hour < 18) subGreeting = 'Waktunya Ashar! 🌤️';
        else subGreeting = 'Sudah Isya belum? 🌙';
    } else if (variant === 'profile') {
        greeting = `👋 Hai ${firstName}!`;
        subGreeting = 'Ini profil dan pencapaianmu. ✨';
        title = greeting;
    } else if (variant === 'simple') {
        title = `Hai, ${firstName}!`;
    }

    return { greeting, subGreeting, title };

    if (variant === 'profile') {
        greeting = `👋 Hai ${firstName}!`;
        subGreeting = 'Ini profil dan pencapaianmu. ✨';
        title = greeting; // Default title
    } else if (variant === 'simple') {
        title = `Hai, ${firstName}!`;
    }

    return { greeting, subGreeting, title };
};

// --- Sub-Components ---

const Avatar = ({ user }) => {
    return (
        <div className="size-12 rounded-full ring-blue-400/70 ring-offset-2 ring-offset-blue-50 shrink-0 overflow-hidden">
            {user?.photo ? (
                <img src={user.photo} alt="Avatar" className="size-full rounded-full object-cover" />
            ) : (
                <div className={`size-full rounded-full bg-gradient-to-br ${user?.color || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white font-bold text-lg`}>
                    {user?.initials || user?.name?.substring(0, 2).toUpperCase() || 'S'}
                </div>
            )}
        </div>
    );
};

// --- Main Component ---

const StudentHeader = ({
    user,
    teacherNote,
    verifiedActivities,
    variant = 'simple', // 'dashboard', 'profile', 'simple'
    className = '',
    title: propTitle,
    subtitle: propSubtitle
}) => {
    // Derived Logic
    const { greeting, subGreeting, title: generatedTitle } = useMemo(() => getGreetingMessage(variant, user), [variant, user]);

    // Use props if provided, otherwise fallback to generated
    const displayTitle = propTitle || generatedTitle;
    const displaySubtitle = propSubtitle || subGreeting;

    return (
        <div className={`relative z-[60] bg-gradient-to-b from-blue-100/95 via-blue-50/95 to-white/95 backdrop-blur-xl shadow-sm px-6 py-4 flex items-center justify-between transition-all duration-300 ${className}`}>

            {/* Left Section: Avatar & Greeting */}
            <div className="flex items-center gap-4">
                <Avatar user={user} />

                <div className="flex flex-col">
                    {variant === 'profile' ? (
                        <>
                            <h1 className="text-base font-semibold text-gray-800 leading-tight flex items-center gap-1">
                                {greeting}
                            </h1>
                            <p className="text-[11px] text-slate-500 font-medium mt-0.5">{subGreeting}</p>
                        </>
                    ) : (
                        <>
                            {greeting && (
                                <p className="text-[10px] text-blue-500 font-semibold tracking-wide mb-0.5">{greeting}</p>
                            )}
                            <h2 className="text-sm font-semibold text-gray-800 leading-tight">
                                {displayTitle}
                            </h2>
                            {(variant === 'dashboard' || propSubtitle) && (
                                <p className="text-[10px] text-slate-400 font-medium mt-1">{displaySubtitle}</p>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Right Section: Notification Bell */}
            <BellNotifMobileStudent
                teacherNote={teacherNote}
                verifiedActivities={verifiedActivities}
                variant={variant}
            />
        </div>
    );
};

export default StudentHeader;
