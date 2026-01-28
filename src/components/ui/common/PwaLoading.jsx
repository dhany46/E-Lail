import React from 'react';

const PwaLoading = ({ isExiting = false }) => {
    return (
        <div
            className={`flex min-h-[100svh] items-center justify-center bg-slate-50 ${isExiting ? 'animate-fade-out' : ''}`}
            role="status"
            aria-live="polite"
        >
            <div className="flex flex-col items-center gap-4">
                {/* Simple Logo */}
                <img
                    src="/logo.png"
                    alt="Jinga Lail"
                    className="h-16 w-16 object-contain"
                />

                {/* Minimal Spinner */}
                <div className="flex items-center gap-1">
                    <div className="size-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="size-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="size-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>

                {/* Loading Text */}
                <p className="text-sm text-slate-400 font-medium">Memuat...</p>
            </div>
        </div>
    );
};

export default PwaLoading;
