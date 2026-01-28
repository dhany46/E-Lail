import React from 'react';
import { FaMosque, FaHeart } from "react-icons/fa";

const HeroStats = ({ stats }) => {
    const pendingCount = stats?.pendingCount || 0;
    const monthCount = stats?.monthCount || 0;

    return (
        <div className="grid grid-cols-2 gap-4">
            {/* Card 1: Verifikasi - Pending activities counter */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-emerald-400 via-green-500 to-teal-500 p-3.5 shadow-lg shadow-emerald-200/50 group hover:scale-[1.02] transition-all duration-500">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/20 rounded-full -mr-6 -mt-6 blur-2xl group-hover:blur-3xl transition-all duration-700"></div>
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-teal-300/20 rounded-full -ml-6 -mb-6 blur-xl"></div>
                <div className="absolute top-3 right-8 text-white/20 text-sm">✓</div>
                <div className="absolute bottom-4 right-4 text-white/10 text-xl rotate-12">✦</div>

                <div className="relative z-10 flex flex-col justify-between h-full min-h-[90px]">
                    <div className="flex items-center justify-between mb-2">
                        <div className="size-8 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md shadow-inner border border-white/20 ring-1 ring-white/10">
                            <span className="text-base drop-shadow-sm">⏳</span>
                        </div>
                        <div className="px-2 py-0.5 rounded-full bg-white/20 border border-white/20 backdrop-blur-md shadow-sm flex items-center justify-center">
                            <span className="text-[9px] font-bold text-white tracking-wide uppercase">VERIFIKASI</span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-emerald-50 uppercase tracking-wider mb-0.5 opacity-90">Belum dinilai</p>
                        <h2 className="text-2xl font-black text-white tracking-tight leading-none drop-shadow-sm">{pendingCount}</h2>
                    </div>
                </div>
            </div>

            {/* Card 2: Ibadahku (Activities) */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-purple-500 via-indigo-500 to-violet-500 p-3.5 shadow-lg shadow-purple-200/50 group hover:scale-[1.02] transition-all duration-500">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/20 rounded-full -mr-6 -mt-6 blur-2xl group-hover:blur-3xl transition-all duration-700"></div>
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-fuchsia-300/20 rounded-full -ml-6 -mb-6 blur-xl"></div>
                <FaMosque className="absolute top-3 right-8 text-white/20 text-sm" />
                <FaHeart className="absolute bottom-4 right-4 text-white/10 text-xl rotate-12 animate-pulse" />

                <div className="relative z-10 flex flex-col justify-between h-full min-h-[90px]">
                    <div className="flex items-center justify-between mb-2">
                        <div className="size-8 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md shadow-inner border border-white/20 ring-1 ring-white/10">
                            <span className="text-base drop-shadow-sm">🕌</span>
                        </div>
                        <div className="px-2 py-0.5 rounded-full bg-white/20 border border-white/20 backdrop-blur-md shadow-sm flex items-center justify-center">
                            <span className="text-[9px] font-bold text-white tracking-wide uppercase">Bulan Ini</span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-indigo-50 uppercase tracking-wider mb-0.5 opacity-90">Total Ibadah</p>
                        <h2 className="text-2xl font-black text-white tracking-tight leading-none drop-shadow-sm">{monthCount}</h2>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HeroStats;
