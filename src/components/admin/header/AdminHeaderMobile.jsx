import React from 'react';
import { FaBell } from "react-icons/fa";
import { IoArrowBack } from "react-icons/io5";

const AdminHeaderMobile = ({
    subtitle,
    showBell = false,
    onBack
}) => {
    return (
        <div className="flex items-center justify-between pt-2 pb-4 antialiased">
            <div className="flex items-center gap-3">
                {/* Back Button or Menu/Logo */}
                {onBack ? (
                    <button
                        onClick={onBack}
                        className="size-11 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center active:scale-90 transition-all text-slate-600"
                    >
                        <IoArrowBack size={20} />
                    </button>
                ) : (
                    <div className="flex items-center gap-2">
                        <div className="size-11 rounded-2xl shrink-0 overflow-hidden shadow-md ring-2 ring-white bg-white">
                            <img
                                src="/logo.png"
                                alt="Logo"
                                className="size-full object-contain p-1"
                            />
                        </div>
                    </div>
                )}

                {/* Text Content */}
                <div className="flex flex-col justify-center">
                    <h2 className="text-base font-bold text-slate-800 leading-none">
                        Administrator
                    </h2>
                    <p className="text-[11px] text-slate-400 font-medium mt-1">
                        {subtitle}
                    </p>
                </div>
            </div>

            {/* Notification Bell - Only shown when showBell is true */}
            {showBell && (
                <button className="size-11 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center active:scale-95 transition-transform relative">
                    <FaBell className="text-lg text-slate-400" />
                    <span className="absolute top-2.5 right-2.5 size-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                </button>
            )}
        </div>
    );
};

export default AdminHeaderMobile;
