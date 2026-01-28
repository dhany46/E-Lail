import React from 'react';
import { useNavigate } from 'react-router-dom';

const HistoryHeader = ({ user }) => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="size-12 rounded-full ring-2 ring-teal-400/70 ring-offset-2 ring-offset-blue-50 shrink-0 overflow-hidden">
                    {user?.photo ? (
                        <img src={user.photo} alt="Avatar" className="size-full rounded-full object-cover" style={{ objectPosition: 'center 35%' }} />
                    ) : (
                        <div className={`size-full rounded-full bg-gradient-to-br ${user?.color || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white font-bold text-lg`}>
                            {user?.initials || user?.name?.substring(0, 2).toUpperCase() || 'S'}
                        </div>
                    )}
                </div>
                <div>
                    <h1 className="text-lg font-extrabold text-slate-800 leading-tight">Riwayat Ibadahku ✨</h1>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">Lihat semua kebaikanmu! 🤲</p>
                </div>
            </div>
        </div>
    );
};

export default HistoryHeader;
