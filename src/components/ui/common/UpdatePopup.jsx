import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../../context/auth/AuthContext';
import changelog from '../../../data/changelog';

const UpdatePopup = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const latestRelease = changelog[0];
    const APP_VERSION = latestRelease?.version || '1.0.0';

    useEffect(() => {
        if (user && latestRelease) {
            const hasSeenUpdate = localStorage.getItem(`seen_update_${APP_VERSION}`);
            if (!hasSeenUpdate) {
                const timer = setTimeout(() => setIsOpen(true), 1500);
                return () => clearTimeout(timer);
            }
        }
    }, [user, latestRelease, APP_VERSION]);

    const handleClose = () => {
        setIsOpen(false);
        localStorage.setItem(`seen_update_${APP_VERSION}`, 'true');
    };

    if (!isOpen || !latestRelease) return null;

    const { added = [], fixed = [], improved = [] } = latestRelease.changes || {};

    const sections = [
        { key: 'added', items: added, label: 'Fitur Baru', emoji: '✨', dotColor: 'bg-emerald-500', tagText: 'text-emerald-600' },
        { key: 'improved', items: improved, label: 'Peningkatan', emoji: '⚡', dotColor: 'bg-amber-500', tagText: 'text-amber-600' },
        { key: 'fixed', items: fixed, label: 'Perbaikan', emoji: '🛠️', dotColor: 'bg-emerald-400', tagText: 'text-emerald-500' },
    ].filter(s => s.items.length > 0);

    const popupContent = (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 notranslate"
            translate="no"
            onClick={handleClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in" />

            {/* Modal Card */}
            <div
                className="relative w-full max-w-[380px] sm:max-w-[420px] mx-auto animate-pop-up"
                onClick={e => e.stopPropagation()}
            >
                <div
                    className="bg-white rounded-[24px] sm:rounded-[28px] overflow-hidden flex flex-col shadow-[0_8px_40px_rgba(0,0,0,0.12),0_25px_50px_rgba(0,0,0,0.2)]"
                    style={{ maxHeight: 'calc(100dvh - 48px)' }}
                >

                    {/* ─── Header ─── */}
                    <div className="relative px-5 sm:px-6 pt-11 sm:pt-14 pb-0 text-center shrink-0 overflow-hidden">
                        {/* Minimalist Professional Background */}
                        <div className="absolute inset-0 bg-white pointer-events-none" />
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/80 to-transparent pointer-events-none" />
                        {/* Brand Accent Line (Emerald to Amber) */}
                        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 to-yellow-500 pointer-events-none" />

                        {/* Premium Circular Logo Badge (Official JinGaLail Style) */}
                        <div className="relative z-10 mx-auto mb-4 sm:mb-5 size-[60px] sm:size-[68px] flex items-center justify-center">
                            {/* Official Ring Animations from index.css */}
                            <div className="logo-ring-outer animate-spin-reverse-slow" />
                            <div className="logo-ring animate-spin-slow" />
                            
                            {/* Inner Logo Circle */}
                            <div className="relative size-[48px] sm:size-[56px] rounded-full bg-white shadow-lg flex items-center justify-center overflow-hidden p-1 border border-slate-50">
                                <img 
                                    src="/logo.webp" 
                                    alt="JinGaLail" 
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>

                        <h2 className="relative z-10 text-[18px] sm:text-[21px] font-bold text-slate-900 leading-tight">
                            Ada Update Baru!
                        </h2>

                        <div className="relative z-10 flex items-center justify-center gap-2 mt-2 text-[10px] sm:text-[11px] font-medium text-slate-400">
                            <span className="text-emerald-600 font-bold">Versi {APP_VERSION}</span>
                            <span className="size-1 rounded-full bg-slate-200" />
                            <span>{latestRelease.date}</span>
                        </div>
                    </div>

                    {/* ─── Changelog Body (Touch Swipe Scroll) ─── */}
                    <div
                        className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-4 sm:px-5 pt-4 pb-2"
                        style={{ WebkitOverflowScrolling: 'touch' }}
                    >
                        <p className="text-[12px] sm:text-[13px] text-slate-500 text-center mb-6 leading-relaxed px-1">
                            Halo <span className="font-semibold text-slate-700">{user?.name?.split(' ')[0] || 'Sobat'}</span>, berikut pembaruan terbaru di versi ini.
                        </p>

                        {sections.length > 0 ? (
                            <div className="space-y-4 sm:space-y-5">
                                {sections.map((section) => (
                                    <div key={section.key}>
                                        <div className="flex items-center gap-2 mb-2 sm:mb-2.5 px-1">
                                            <span className="text-sm leading-none">{section.emoji}</span>
                                            <span className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-widest ${section.tagText}`}>
                                                {section.label}
                                            </span>
                                            <div className="flex-1 h-px bg-slate-100 ml-1" />
                                        </div>

                                        <div className="space-y-[5px] sm:space-y-[6px]">
                                            {section.items.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-start gap-2.5 sm:gap-3 py-2 sm:py-2.5 px-3 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100/80"
                                                >
                                                    <div className={`size-[6px] sm:size-[7px] rounded-full ${section.dotColor} mt-[6px] sm:mt-[7px] shrink-0`} />
                                                    <span className="text-[12px] sm:text-[13px] text-slate-600 leading-[1.5] sm:leading-[1.55] font-medium">{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 sm:py-10 text-slate-300">
                                <span className="material-symbols-outlined notranslate text-3xl sm:text-4xl mb-3 opacity-40">rocket_launch</span>
                                <p className="text-[11px] sm:text-xs font-medium text-slate-400 text-center px-6">Pembaruan minor untuk stabilitas dan performa.</p>
                            </div>
                        )}
                    </div>

                    {/* ─── Footer ─── */}
                    <div className="shrink-0 px-4 sm:px-5 pt-3 pb-4 sm:pb-5 bg-gradient-to-t from-white via-white to-white/80">
                        <button
                            onClick={handleClose}
                            className="w-full h-[46px] sm:h-[50px] bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl sm:rounded-2xl font-bold text-[14px] sm:text-[15px] shadow-lg shadow-emerald-600/20 transition-all duration-150 active:scale-[0.97] active:shadow-md flex items-center justify-center"
                        >
                            Oke, Mengerti!
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return createPortal(popupContent, document.body);
};

export default UpdatePopup;
