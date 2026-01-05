import React from 'react';

const PwaLoading = ({ isExiting = false }) => {
    return (
        <div
            className={`relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 text-slate-900 bg-gradient-to-b from-emerald-50 via-white to-emerald-50/50 ${isExiting ? 'animate-fade-out' : ''}`}
            role="status"
            aria-live="polite"
        >
            <div className="relative z-10 flex h-[min(55vw,220px)] w-[min(55vw,220px)] items-center justify-center">
                {/* Outer Ambient Glow - Very Soft */}
                <div className="absolute inset-[-10%] rounded-full bg-emerald-200/20 blur-[60px] motion-safe:animate-pulse"></div>

                {/* Mid-layer Glow - Emerald Tint */}
                <div className="absolute inset-0 rounded-full bg-emerald-100/40 blur-3xl"></div>

                {/* Inner White Core Glow */}
                <div className="absolute inset-[15%] rounded-full bg-white/70 blur-2xl"></div>

                {/* Soft Light Ring Around Logo */}
                <div className="absolute inset-[20%] rounded-full bg-gradient-to-b from-white/80 to-emerald-50/60 blur-xl"></div>

                {/* Logo Container */}
                <div className="relative flex h-[60%] w-[60%] items-center justify-center">
                    {/* Ground Shadow */}
                    <div className="absolute -bottom-2 h-6 w-2/3 bg-emerald-900/8 blur-2xl rounded-[100%] scale-x-150"></div>

                    {/* Logo with Soft Edge */}
                    <div className="relative w-full h-full flex items-center justify-center">
                        <img
                            src="/iconpwa.png"
                            alt="Jinga Lail"
                            className="relative z-10 h-full w-full object-contain motion-safe:animate-[bounce_4s_ease-in-out_infinite]"
                            style={{
                                filter: `
                                    drop-shadow(0 4px 16px rgba(16,185,129,0.3))
                                    drop-shadow(0 8px 32px rgba(16,185,129,0.2))
                                    drop-shadow(0 0 40px rgba(16,185,129,0.15))
                                    drop-shadow(0 2px 8px rgba(0,0,0,0.1))
                                `
                            }}
                        />
                    </div>

                    {/* Ambient Light Reflection */}
                    <div className="absolute inset-0 z-30 bg-gradient-to-tr from-transparent via-white/5 to-white/15 rounded-[32px] motion-safe:animate-[pulse_6s_ease-in-out_infinite]"></div>
                </div>
            </div>

            {/* Fun Kids Spinner - Bouncing Dots */}
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10">
                <div className="relative flex gap-3 items-end h-16">
                    {/* Dot 1 - Bounces first */}
                    <div
                        className="w-4 h-4 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-500 shadow-lg motion-safe:animate-bounce"
                        style={{
                            animationDuration: '0.8s',
                            animationDelay: '0s'
                        }}
                    ></div>

                    {/* Dot 2 - Bounces second */}
                    <div
                        className="w-4 h-4 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg motion-safe:animate-bounce"
                        style={{
                            animationDuration: '0.8s',
                            animationDelay: '0.15s'
                        }}
                    ></div>

                    {/* Dot 3 - Bounces third */}
                    <div
                        className="w-4 h-4 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-lg motion-safe:animate-bounce"
                        style={{
                            animationDuration: '0.8s',
                            animationDelay: '0.3s'
                        }}
                    ></div>

                    {/* Fun sparkle effect */}
                    <div className="absolute -inset-2 bg-emerald-200/20 rounded-full blur-xl motion-safe:animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};

export default PwaLoading;
