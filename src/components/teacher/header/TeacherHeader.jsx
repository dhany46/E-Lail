import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FaBell } from "react-icons/fa";

// --- Helpers ---

const getGreetingMessage = (variant, user) => {
    // Basic formatting for name - now returns full name
    const formatName = (name) => {
        if (!name) return 'Guru';
        return name; // Full name
    };

    const firstName = formatName(user?.name);
    const hour = new Date().getHours();
    const isFemale = user?.gender === 'Perempuan';
    const prefix = isFemale ? 'Usth.' : 'Ust.';
    const greetingSuffix = isFemale ? 'Ustadzah' : 'Ustadz';

    // Base greetings
    let greeting = null;
    let subGreeting = `Selamat bertugas! ${isFemale ? '👩‍🏫' : '👨‍🏫'}`;
    let title = `${prefix} ${firstName}`;

    // Time-based improvements for dashboard
    if (variant === 'dashboard') {
        greeting = 'Assalamualaikum 👋'; // Only for dashboard
        if (hour >= 3 && hour < 10) subGreeting = 'Semangat pagi di sekolah! ☀️';
        else if (hour >= 10 && hour < 15) subGreeting = `Selamat siang, ${greetingSuffix}! 🌤️`;
        else if (hour >= 15 && hour < 18) subGreeting = 'Selamat sore, rekap hari ini? 📋';
        else subGreeting = 'Selamat malam, istirahat yang cukup. 🌙';
    } else if (variant === 'simple') {
        title = `${prefix} ${firstName}`;
        subGreeting = user?.dbRole ? `${user.dbRole}${user.class ? ` ${user.class}` : ''}` : 'Guru';
    }

    return { greeting, subGreeting, title };
};

// --- Sub-Components ---

// Get initials from name (e.g., "Wahyudin, M.Pd" -> "WM")
const getInitials = (name) => {
    if (!name) return 'GU';
    // Remove titles and punctuation for cleaner initials
    const cleanName = name.replace(/[.,]/g, ' ').trim();
    const words = cleanName.split(/\s+/).filter(w => w.length > 0);
    if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
};

const Avatar = ({ user }) => {
    const [photoError, setPhotoError] = React.useState(false);
    const photoUrl = user?.photo || user?.avatar || user?.photo_url;

    const handlePhotoError = () => {
        setPhotoError(true);
    };

    // Reset error state when photoUrl changes
    React.useEffect(() => {
        setPhotoError(false);
    }, [photoUrl]);

    return (
        <div className="size-10 rounded-full ring-blue-400/70 ring-offset-2 ring-offset-blue-50 shrink-0 overflow-hidden">
            {photoUrl && !photoError ? (
                <img
                    src={photoUrl}
                    alt="Avatar"
                    className="size-full rounded-full object-cover"
                    onError={handlePhotoError}
                />
            ) : (
                <div className={`size-full rounded-full bg-gradient-to-br ${user?.color || 'from-blue-400 to-indigo-600'} flex items-center justify-center text-white font-bold text-sm`}>
                    {user?.initials || getInitials(user?.name)}
                </div>
            )}
        </div>
    );
};

// --- Main Component ---

const TeacherHeader = ({
    user,
    variant = 'simple', // 'dashboard', 'simple'
    className = '',
    title: propTitle,
    subtitle: propSubtitle,
    greeting: propGreeting
}) => {
    // State
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const notificationRef = useRef(null);

    // Derived Logic
    const { greeting: generatedGreeting, subGreeting, title: generatedTitle } = useMemo(() => getGreetingMessage(variant, user), [variant, user]);

    // Use props if provided, otherwise fallback to generated
    const displayTitle = propTitle || generatedTitle;
    const displaySubtitle = propSubtitle || subGreeting;
    const displayGreeting = propGreeting || generatedGreeting;

    // Click Outside Handler
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleBellClick = () => {
        setIsNotificationsOpen((prev) => !prev);
    };

    return (
        <div className={`relative z-[60] bg-white/95 backdrop-blur-xl shadow-sm px-6 py-4 flex items-center justify-between transition-all duration-300 md:hidden border-b border-gray-50 ${className}`}>

            {/* Left Section: Avatar & Greeting */}
            <div className="flex items-center gap-3">
                <Avatar user={user} />

                <div className="flex flex-col justify-center h-full">
                    {/* Always render greeting line (invisible if null) to maintain consistent height */}
                    <p className={`text-[10px] font-semibold tracking-wide mb-0.5 ${displayGreeting ? 'text-blue-600' : 'text-transparent select-none'}`}>
                        {displayGreeting || 'Greetings'}
                    </p>
                    <h2 className="text-sm font-extrabold text-slate-800 leading-tight">
                        {displayTitle}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-medium">{displaySubtitle}</p>
                </div>
            </div>

            {/* Right Section: Notification Bell */}
            <div className="relative" ref={notificationRef}>
                <button
                    onClick={handleBellClick}
                    className="size-9 rounded-full bg-slate-50 shadow-sm flex items-center justify-center transition-all active:scale-95 hover:bg-slate-100 border border-slate-100"
                    aria-label="Notifikasi"
                >
                    <FaBell className="text-sm text-slate-500" />
                </button>
            </div>
        </div>
    );
};

export default TeacherHeader;
