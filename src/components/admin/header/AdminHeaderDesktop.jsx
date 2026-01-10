import React from 'react';
const AdminHeaderDesktop = ({ currentNavItemLabel, user, subtitle }) => {
    const formattedName = 'Administrator';
    const adminName = user?.name || 'Administrator';
    const avatarUrl = user?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(adminName)}&background=0f172a&color=fff`;

    return (
        <header className="h-20 flex items-center justify-between px-10 gap-4 shrink-0 transition-all">
            <div className="flex flex-col">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
                    <span>Admin</span>
                    <span className="material-symbols-outlined text-sm notranslate" translate="no">chevron_right</span>
                    <span className="text-slate-800">
                        {currentNavItemLabel || 'Dashboard'}
                    </span>
                </div>
                {subtitle && (
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tight opacity-70">
                        {subtitle}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-slate-400 cursor-pointer hover:text-slate-600 transition-colors notranslate" translate="no">search</span>
                    <span className="material-symbols-outlined text-slate-400 cursor-pointer hover:text-slate-600 transition-colors notranslate" translate="no">notifications</span>
                </div>
                <div className="h-8 w-px bg-slate-200"></div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-sm font-bold text-slate-800 leading-none">{formattedName}</p>
                        <p className="text-[10px] font-bold text-blue-500 mt-1 uppercase tracking-widest">Online</p>
                    </div>
                    <div
                        className="size-10 rounded-2xl bg-center bg-no-repeat bg-cover border-2 border-white shadow-sm overflow-hidden"
                        style={{ backgroundImage: `url(${avatarUrl})` }}
                    ></div>
                </div>
            </div>
        </header>
    );
};

export default AdminHeaderDesktop;
