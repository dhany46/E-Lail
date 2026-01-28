import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaTrophy } from "react-icons/fa";

const AchievementPopup = ({ onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setIsVisible(true));
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 500);
    };

    const confettiColors = ['bg-amber-400', 'bg-rose-400', 'bg-emerald-400', 'bg-blue-400', 'bg-purple-400'];
    const confettiPieces = Array.from({ length: 30 }).map((_, i) => ({
        id: i,
        color: confettiColors[i % confettiColors.length],
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 1.5}s`,
        animationDuration: `${2.5 + Math.random() * 2.5}s`
    }));

    return createPortal(
        <div className={`fixed inset-0 z-[1000] flex items-center justify-center p-4 transition-all duration-500 ${isVisible ? 'bg-black/40 backdrop-blur-md' : 'bg-black/0 backdrop-blur-none'}`}>
            <div
                className={`bg-gradient-to-br from-white to-blue-50 rounded-[2.5rem] p-8 shadow-2xl max-w-sm w-full relative text-center overflow-hidden border border-white/60 transform transition-all duration-700 cubic-bezier(0.34, 1.56, 0.64, 1) ${isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-90'}`}
            >
                {/* Background Effects */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 size-48 bg-blue-100/50 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 size-40 bg-sky-100/50 rounded-full blur-3xl animate-pulse delay-700"></div>

                {/* Confetti */}
                {confettiPieces.map((piece) => (
                    <div
                        key={piece.id}
                        className={`absolute top-0 size-2 rounded-full ${piece.color} animate-confetti`}
                        style={{
                            left: piece.left,
                            animationDelay: piece.animationDelay,
                            animationDuration: piece.animationDuration
                        }}
                    ></div>
                ))}

                <div className={`relative z-10 size-28 bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl rotate-3 flex items-center justify-center mx-auto mb-5 shadow-xl shadow-amber-100 transform transition-all duration-700 delay-200 border border-white ${isVisible ? 'scale-100 rotate-3' : 'scale-0 -rotate-180'}`}>
                    <FaTrophy className="text-6xl text-amber-500 drop-shadow-sm filter" />
                    <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white shadow-sm">+50 XP</div>
                </div>

                <div className={`relative z-10 transform transition-all duration-700 delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                    <h2 className="text-xl font-extrabold text-slate-800 mb-2 tracking-tight">Luar Biasa! 🌟</h2>
                    <p className="text-slate-600 mb-6 text-[13px] leading-relaxed font-medium px-2">
                        Masya Allah! Kamu telah menyelesaikan <span className="inline-block font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100/50">8 Target Harian Ibadah</span> hari ini. Istiqomah terus ya!
                    </p>
                </div>

                <div className={`relative z-10 w-full transform transition-all duration-700 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                    <button
                        onClick={handleClose}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-blue-400 to-blue-600 text-white font-bold text-base shadow-[0_4px_0_rgb(29,78,216)] active:shadow-none active:translate-y-[4px] transition-all border-t border-white/30 outline-none relative overflow-hidden group hover:brightness-110"
                    >
                        <span className="relative z-10 flex items-center justify-center gap-2 drop-shadow-sm">
                            Alhamdulillah 🤲
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[100%] group-hover:animate-shimmer" />
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default AchievementPopup;
