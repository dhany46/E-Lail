import React from 'react';
import { FaMosque, FaHeart } from "react-icons/fa";

const HeroStats = ({ stats }) => {
    const pendingCount = stats?.pendingCount || 0;
    const monthCount = stats?.monthCount || 0;

    return (
        <div className="grid grid-cols-2 gap-3">
            {/* Card 1: Verifikasi - Pending activities counter */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-3.5 shadow-lg shadow-emerald-200/40 group">
                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full -ml-4 -mb-4 blur-xl"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>

                {/* Floating Particles */}
                <div className="absolute top-2 right-1/2 text-white/20 text-[10px]">✦</div>
                <div className="absolute bottom-3 left-1/3 text-white/10 text-xs">●</div>

                <div className="relative z-10 flex justify-between items-center h-full min-h-[72px]">
                    <div className="flex flex-col justify-center h-full">
                        <p className="text-[9px] font-extrabold text-emerald-50/90 uppercase tracking-widest leading-none mb-1">Belum Dinilai</p>
                        <h2 className="text-[32px] font-black text-white tracking-tighter leading-none drop-shadow-sm">{pendingCount}</h2>
                    </div>

                    <div className="size-10 rounded-xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center backdrop-blur-md shadow-sm border border-white/20">
                        <span className="text-xl drop-shadow">⏳</span>
                    </div>
                </div>
            </div>

            {/* Card 2: Ibadahku (Activities) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-3.5 shadow-lg shadow-indigo-200/40 group">
                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full -ml-4 -mb-4 blur-xl"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>

                {/* Floating Particles */}
                <FaMosque className="absolute top-2 right-1/2 text-white/10 text-xs transform -rotate-12" />
                <div className="absolute bottom-4 left-1/3 text-white/10 text-[10px]">✦</div>

                <div className="relative z-10 flex justify-between items-center h-full min-h-[72px]">
                    <div className="flex flex-col justify-center h-full">
                        <p className="text-[9px] font-extrabold text-indigo-50/90 uppercase tracking-widest leading-none mb-1">Total Ibadah</p>
                        <h2 className="text-[32px] font-black text-white tracking-tighter leading-none drop-shadow-sm">{monthCount}</h2>
                    </div>

                    <div className="size-10 rounded-xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center backdrop-blur-md shadow-sm border border-white/20">
                        <span className="text-xl drop-shadow">🕌</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HeroStats;
