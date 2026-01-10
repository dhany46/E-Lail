import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaDownload, FaTimes } from 'react-icons/fa';
// Logo is accessed directly from public folder as /Logo.png

const PWAInstallPrompt = () => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // checks if app is already installed
        const isAppInstalled = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

        if (isAppInstalled) return;

        // Check if user dismissed in this session
        const dismissedInSession = sessionStorage.getItem('pwa_prompt_dismissed');
        if (dismissedInSession) return;

        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault();

            // Re-check standalone mode inside the event to be sure
            const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
            if (isStandalone) return;

            setDeferredPrompt(e);

            // Show prompt after a short delay
            setTimeout(() => {
                setIsVisible(true);
            }, 3000);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setDeferredPrompt(null);
            setIsVisible(false);
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
        sessionStorage.setItem('pwa_prompt_dismissed', 'true');
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <>
                    {/* Top Toast Notification - No Backdrop to keep it non-intrusive */}
                    <motion.div
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed top-2 left-0 right-0 z-[100] flex justify-center pointer-events-none"
                    >
                        {/* Native-like Notification Card */}
                        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-[95%] sm:w-auto sm:min-w-[400px] max-w-md pointer-events-auto border border-slate-200/60 overflow-hidden relative ring-1 ring-black/5">
                            <div className="p-3 pr-9 flex items-center gap-3">
                                {/* Native Icon Size ~44px */}
                                <div className="size-11 shrink-0 rounded-xl overflow-hidden shadow-sm border border-slate-100">
                                    <img
                                        src="/iconpwa.png"
                                        alt="App Icon"
                                        className="w-full h-full object-contain"
                                    />
                                </div>

                                <div className="flex-1 min-w-0 py-0.5">
                                    {/* System Font for Native Feel */}
                                    <h3 className="text-[13px] font-bold text-slate-900 leading-tight font-sans tracking-tight">
                                        Jinga Lail
                                    </h3>
                                    <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5 line-clamp-1 font-sans">
                                        Pasang aplikasi untuk akses lebih cepat
                                    </p>
                                </div>

                                {/* Native Action Button */}
                                <button
                                    onClick={handleInstallClick}
                                    className="shrink-0 h-8 px-3.5 rounded-full bg-blue-600 text-white font-semibold text-[11px] tracking-wide active:scale-95 transition-all flex items-center justify-center shadow-sm shadow-blue-200"
                                >
                                    Install
                                </button>

                                {/* Subtle Dismiss */}
                                <button
                                    onClick={handleDismiss}
                                    className="absolute top-1 right-1 p-2 text-slate-300 hover:text-slate-500 transition-colors active:scale-90"
                                >
                                    <FaTimes size={12} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default PWAInstallPrompt;
