import React from 'react';
import { FaBell } from "react-icons/fa";

const AdminHeader = ({ title, subtitle, user, showGreeting = false, showBell = false }) => {
    // Time-based greeting logic
    const hour = new Date().getHours();
    let dynamicSubGreeting = 'Memantau aktivitas ibadah harian';

    if (hour >= 3 && hour < 10) {
        dynamicSubGreeting = 'Monitoring laporan ibadah pagi hari';
    } else if (hour >= 10 && hour < 15) {
        dynamicSubGreeting = 'Verifikasi laporan ibadah siang hari';
    } else if (hour >= 15 && hour < 18) {
        dynamicSubGreeting = 'Rekapitulasi aktivitas ibadah sore';
    } else {
        dynamicSubGreeting = 'Evaluasi laporan ibadah harian';
    }

    const displaySubtitle = subtitle || dynamicSubGreeting;
    // Use user.name if provided, otherwise fallback to title or default
    const displayTitle = user?.name ? `Ustadz ${user.name}` : (title || 'Dashboard Utama');

    return (
        <div className="flex items-center justify-between pt-2 pb-4 antialiased">
            <div className="flex items-center gap-3">
                {/* Logo Avatar */}
                <div className="size-13 rounded-full shrink-0 overflow-hidden shadow-md ring-2 ring-white">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="size-full object-cover"
                    />
                </div>

                {/* Text Content */}
                <div className="flex flex-col justify-center">
                    <h2 className="text-base font-bold text-slate-800 leading-none">
                        {displayTitle}
                    </h2>
                    <p className="text-[11px] text-slate-400 font-medium mt-1">
                        {displaySubtitle}
                    </p>
                </div>
            </div>

            {/* Notification Bell - Only shown when showBell is true */}
            {showBell && (
                <button className="size-10 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center active:scale-95 transition-transform relative">
                    <FaBell className="text-lg text-slate-400" />
                    <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                </button>
            )}
        </div>
    );
};

export default AdminHeader;
