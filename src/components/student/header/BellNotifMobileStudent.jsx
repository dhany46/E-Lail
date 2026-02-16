import React, { useState, useEffect, useRef } from 'react';
import { FaBell } from "react-icons/fa";

// --- Sub-Components ---

const NotificationItem = ({ type, data, showBadge, isFading }) => {
    const isTeacherNote = type === 'teacherNote';
    const isRejected = !isTeacherNote && data.status === 'Ditolak';

    const bgHover = isTeacherNote ? 'hover:bg-blue-50/50' : (isRejected ? 'hover:bg-red-50/50' : 'hover:bg-emerald-50/50');
    // const iconBg = isTeacherNote ? 'bg-blue-100/80 text-blue-600' : (isRejected ? 'bg-red-100/80 text-red-600' : 'bg-emerald-100/80 text-emerald-600');
    // Using lighter backgrounds for icons for a modern feel
    const iconBg = isTeacherNote ? 'bg-gradient-to-br from-blue-100 to-blue-50 text-blue-600' : (isRejected ? 'bg-gradient-to-br from-red-100 to-red-50 text-red-600' : 'bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-600');

    const icon = isTeacherNote ? 'campaign' : (isRejected ? 'cancel' : 'verified');
    const title = isTeacherNote ? 'Catatan Guru Baru' : (isRejected ? 'Laporan Ditolak' : 'Laporan Diterima');
    const message = isTeacherNote ? data.message : (isRejected ? `"${data.title}" ditolak oleh guru.` : `"${data.title}" sudah diverifikasi oleh guru.`);
    const footer = isTeacherNote ? `Dari ${data.teacherName}` : `${data.time} • ${isRejected ? '0 Poin' : data.points + ' Poin'}`;
    const footerColor = isTeacherNote ? 'text-blue-500' : (isRejected ? 'text-red-500' : 'text-emerald-500');

    return (
        <div className={`group relative p-4 border-b border-gray-50/80 ${bgHover} transition-all duration-200 cursor-default`}>
            {/* Left accent bar for new notifications (optional, if we tracked 'read' per item) */}
            {/* {showBadge && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500"></div>} */}

            <div className="flex gap-3.5 items-start">
                <div className={`size-9 rounded-xl ${iconBg} flex items-center justify-center shrink-0 shadow-sm border border-white/50`}>
                    <span className="material-symbols-outlined notranslate text-[18px]">{icon}</span>
                </div>
                <div className='flex-1 min-w-0'>
                    <div className="flex justify-between items-start gap-2">
                        <p className="text-[13px] font-bold text-gray-800 leading-snug tracking-tight">{title}</p>
                        {showBadge && (
                            <div className={`size-1.5 rounded-full bg-red-500 shrink-0 mt-1.5 ring-2 ring-white transition-opacity duration-[2000ms] ${isFading ? 'opacity-0' : 'opacity-100'}`}></div>
                        )}
                    </div>
                    <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5 line-clamp-2 text-pretty">{message}</p>
                    <p className={`text-[10px] ${footerColor} font-semibold mt-1.5 tracking-wide flex items-center gap-1`}>
                        {footer}
                    </p>
                </div>
            </div>
        </div>
    );
};

const BellNotifMobileStudent = ({
    teacherNote,
    verifiedActivities,
    variant = 'simple',
    className = ''
}) => {
    // State
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isFading, setIsFading] = useState(false);
    const notificationRef = useRef(null);

    // Derived Logic
    const notificationCount = (teacherNote?.isNew ? 1 : 0) + (verifiedActivities?.length || 0);
    const hasNotifications = teacherNote || (verifiedActivities && verifiedActivities.length > 0);

    const [lastReadCount, setLastReadCount] = useState(() => {
        return parseInt(localStorage.getItem('notification_last_read_count') || '0', 10);
    });

    const unreadCount = Math.max(0, notificationCount - lastReadCount);
    const showBadge = unreadCount > 0;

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

    // Badge Animation Logic
    useEffect(() => {
        if (isNotificationsOpen && showBadge) {
            const startFadeTimer = setTimeout(() => setIsFading(true), 500);
            localStorage.setItem('notification_last_read_count', notificationCount.toString());
            const markReadTimer = setTimeout(() => {
                setLastReadCount(notificationCount);
                setIsFading(false);
            }, 2500);
            return () => { clearTimeout(startFadeTimer); clearTimeout(markReadTimer); };
        } else if (!isNotificationsOpen) {
            setIsFading(false);
        }
    }, [isNotificationsOpen, showBadge, notificationCount]);

    const handleBellClick = () => {
        if (!hasNotifications && variant !== 'dashboard') return;
        setIsNotificationsOpen((prev) => !prev);
    };

    if (!hasNotifications && variant !== 'dashboard') return null;

    return (
        <div className={`relative ${className}`} ref={notificationRef}>
            <button
                onClick={handleBellClick}
                className={`size-10 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90 relative
                    ${isNotificationsOpen ? 'bg-blue-100 text-blue-600 shadow-inner' : 'bg-white text-slate-600 shadow hover:shadow-md border border-slate-100'}
                `}
                aria-label="Notifikasi"
            >
                <FaBell className={`text-lg transition-transform duration-300 ${isNotificationsOpen ? 'rotate-12' : ''}`} />
                {showBadge && (
                    <span className={`absolute top-2.5 right-2.5 size-2 bg-red-500 rounded-full ring-2 ring-white transition-opacity duration-300 ${isFading ? 'opacity-0' : 'opacity-100'}`}></span>
                )}
            </button>

            {/* Dropdown */}
            {isNotificationsOpen && (
                <div className="absolute top-14 right-[-10px] w-80 sm:w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.15)] ring-1 ring-black/5 z-[100] overflow-hidden transform origin-top-right animate-fade-in-up">

                    {/* Header */}
                    <div className="px-5 py-4 border-b border-gray-100/80 bg-gradient-to-r from-white via-blue-50/20 to-white flex justify-between items-center sticky top-0 z-10 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-bold text-gray-800 tracking-tight">Notifikasi</h3>
                            {showBadge && (
                                <span className="animate-pulse size-1.5 bg-red-500 rounded-full"></span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <span className="bg-blue-100/80 text-blue-700 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                                {unreadCount} Baru
                            </span>
                        )}
                    </div>

                    {/* Scroll Area */}
                    <div className="max-h-[350px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                        {/* Empty State */}
                        {!teacherNote && (!verifiedActivities || verifiedActivities.length === 0) && (
                            <div className="py-12 px-8 text-center">
                                <div className="mx-auto size-16 bg-gradient-to-b from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center mb-3 shadow-inner border border-gray-100">
                                    <FaBell className="text-gray-300 text-2xl" />
                                </div>
                                <h4 className='text-sm font-semibold text-gray-700 mb-1'>Belum ada notifikasi</h4>
                                <p className="text-xs text-gray-400">Notifikasi aktifitasmu akan muncul di sini</p>
                            </div>
                        )}

                        {/* Content */}
                        <div className="divide-y divide-gray-50/80">
                            {teacherNote && (
                                <NotificationItem
                                    type="teacherNote"
                                    data={teacherNote}
                                    showBadge={teacherNote.isNew && showBadge}
                                    isFading={isFading}
                                />
                            )}
                            {verifiedActivities?.map((activity, idx) => (
                                <NotificationItem
                                    key={idx}
                                    type="activity"
                                    data={activity}
                                    showBadge={showBadge}
                                    isFading={isFading}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Footer (Optional, can be removed if not needed) */}
                    {notificationCount > 0 && (
                        <div className="py-2.5 text-center bg-gray-50/50 border-t border-gray-100/50">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Terbaru 7 Hari Terakhir</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default BellNotifMobileStudent;
