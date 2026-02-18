import React, { useState, useEffect } from 'react';
import { FaMoon, FaTimes } from 'react-icons/fa';

/**
 * NiatPuasaModal - Pengingat Niat Puasa Ramadhan
 * Muncul otomatis setelah jam 20:00 (Isya) sebagai pengingat niat puasa besok.
 * Dismiss disimpan per hari di localStorage.
 */
const NiatPuasaModal = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        const now = new Date();
        const currentHour = now.getHours();

        // Hanya tampilkan setelah jam 20:00 (setelah Isya)
        if (currentHour < 20) return;

        // Cek apakah sudah dismiss hari ini
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;
        const dismissKey = `niat_puasa_dismiss_${today}`;

        if (localStorage.getItem(dismissKey)) return;

        // Tampilkan modal setelah delay 1.5 detik
        const timer = setTimeout(() => setIsVisible(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    const handleDismiss = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsVisible(false);
            // Simpan dismiss untuk hari ini
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const today = `${year}-${month}-${day}`;
            localStorage.setItem(`niat_puasa_dismiss_${today}`, 'true');
        }, 300);
    };

    if (!isVisible) return null;

    return (
        <div
            className={`fixed inset-0 z-[200] flex items-center justify-center transition-all duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
                onClick={handleDismiss}
            />

            {/* Modal */}
            <div
                className={`relative w-full max-w-md mx-4 transform transition-all duration-500 ease-out ${isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}
            >
                <div className="bg-gradient-to-b from-[#0f1b3d] via-[#162456] to-[#1a2d6b] rounded-[2rem] overflow-hidden shadow-2xl border border-blue-400/20">
                    {/* Decorative Stars */}
                    <div className="absolute top-4 left-6 text-yellow-300/40 text-xs animate-pulse">✦</div>
                    <div className="absolute top-8 right-10 text-yellow-300/30 text-sm animate-pulse" style={{ animationDelay: '0.5s' }}>✦</div>
                    <div className="absolute top-16 left-16 text-yellow-300/20 text-base animate-pulse" style={{ animationDelay: '1s' }}>✦</div>
                    <div className="absolute top-6 right-24 text-yellow-300/25 text-xs animate-pulse" style={{ animationDelay: '0.3s' }}>✧</div>
                    <div className="absolute top-20 right-6 text-yellow-300/15 text-lg animate-pulse" style={{ animationDelay: '0.8s' }}>✦</div>

                    {/* Close Button */}
                    <button
                        onClick={handleDismiss}
                        className="absolute top-4 right-4 z-10 size-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all active:scale-90 border border-white/10"
                    >
                        <FaTimes className="text-xs" />
                    </button>

                    {/* Header */}
                    <div className="pt-8 pb-4 px-6 text-center relative">
                        {/* Moon Icon */}
                        <div className="mx-auto mb-4 size-16 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30 animate-bounce" style={{ animationDuration: '3s' }}>
                            <FaMoon className="text-2xl text-white drop-shadow-md" />
                        </div>

                        <h2 className="text-lg font-bold text-white mb-1">
                            Niat Puasa 🌙
                        </h2>
                        <p className="text-blue-200/80 text-xs font-medium">
                            Jangan lupa niatkan puasa besok sebelum tidur ya!
                        </p>
                    </div>

                    {/* Niat Content */}
                    <div className="px-6 pb-3">
                        {/* Arabic Text */}
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10 mb-4">
                            <p
                                className="text-center text-2xl leading-[2.5] font-medium text-white mb-4"
                                dir="rtl"
                                style={{ fontFamily: "'Scheherazade New', 'Amiri', 'Noto Naskh Arabic', serif" }}
                            >
                                نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَذِهِ السَّنَةِ لِلّٰهِ تَعَالَى
                            </p>

                            {/* Separator */}
                            <div className="flex items-center gap-3 my-3">
                                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
                                <span className="text-amber-400/60 text-xs">✦</span>
                                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
                            </div>

                            {/* Latin */}
                            <p className="text-center text-[13px] text-blue-100/90 leading-relaxed font-medium italic mb-3">
                                "Nawaitu shauma ghadin 'an adaa'i fardhi syahri Ramadhana haadzihis sanati lillaahi ta'aalaa"
                            </p>

                            {/* Separator */}
                            <div className="flex items-center gap-3 my-3">
                                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
                                <span className="text-amber-400/60 text-xs">✦</span>
                                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
                            </div>

                            {/* Meaning */}
                            <p className="text-center text-[12px] text-blue-200/70 leading-relaxed">
                                "Saya niat puasa esok hari untuk menunaikan fardhu di bulan Ramadhan tahun ini karena Allah Ta'ala."
                            </p>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="px-6 pb-6">
                        <button
                            onClick={handleDismiss}
                            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 text-white font-bold text-sm shadow-lg shadow-amber-500/30 active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 border border-amber-300/30"
                        >
                            <span>Sudah Niat</span>
                            <span className="text-base">✅</span>
                        </button>
                        <p className="text-center text-[10px] text-blue-300/50 mt-3 font-medium">
                            Pengingat akan muncul lagi besok malam
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NiatPuasaModal;
