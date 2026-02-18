import React from 'react';
import { FaBookOpen } from 'react-icons/fa';

/**
 * ActivityInputForm Component - Modern Fun Style
 * Consistent sizing with ActivityCheckbox: icon 8px, label 13px, rounded-2xl
 */
const ActivityInputForm = ({
    id,
    title,
    Icon,
    themeColor = 'blue',
    points,
    children,
    error,
    isSubmitted = false,
    isCheckable = false,
    isChecked = false,
    onToggle = null
}) => {
    const IconComponent = Icon || FaBookOpen;

    const themes = {
        blue: { iconBg: 'bg-blue-500' },
        emerald: { iconBg: 'bg-emerald-500' },
        purple: { iconBg: 'bg-purple-500' },
        amber: { iconBg: 'bg-amber-500' },
        indigo: { iconBg: 'bg-indigo-500' },
    };

    const theme = themes[themeColor] || themes.blue;

    // Compact View for Submitted State (Checkbox-like style)
    if (isSubmitted) {
        return (
            <div id={id} className="animate-fade-in bg-white rounded-2xl border border-emerald-100 bg-emerald-50/30 p-4 transition-all duration-300 opacity-80 cursor-default">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {/* Checkbox-like Indicator */}
                        <div className="size-7 rounded-xl flex items-center justify-center bg-emerald-500 shadow-sm text-white transition-all">
                            <span className="text-sm font-bold">✓</span>
                        </div>

                        {/* Icon + Label */}
                        <div className="flex items-center gap-2.5">
                            <span className="text-xl text-emerald-500 transition-colors">
                                <IconComponent />
                            </span>
                            <span className="text-[13px] font-bold text-emerald-700 transition-colors">
                                {title}
                            </span>
                        </div>
                    </div>

                    {/* Badge */}
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-white text-emerald-600 border border-emerald-100 shadow-sm">
                        Terlapor
                    </div>
                </div>
            </div>
        );
    }

    // Checkable Mode (Collapsible Form)
    if (isCheckable) {
        return (
            <div
                id={id}
                className={`
                    bg-white rounded-2xl border transition-all duration-300 overflow-hidden
                    ${isChecked ? 'border-blue-200 shadow-md ring-1 ring-blue-100' : 'border-slate-100 shadow-sm hover:border-slate-200'}
                `}
            >
                {/* Clickable Header/Checkbox */}
                <div
                    className={`p-4 cursor-pointer flex items-center justify-between transition-colors ${isChecked ? 'bg-blue-50/30' : 'bg-white'}`}
                    onClick={() => onToggle && onToggle(id)}
                >
                    <div className="flex items-center gap-3">
                        {/* Checkbox Indicator */}
                        <div className={`size-7 rounded-xl flex items-center justify-center transition-all border-2 
                            ${isChecked
                                ? 'bg-blue-500 border-blue-500 text-white shadow-sm'
                                : 'bg-slate-50 border-slate-200 text-transparent'
                            }
                        `}>
                            <span className="text-sm font-bold">✓</span>
                        </div>

                        {/* Icon + Label */}
                        <div className="flex items-center gap-2.5">
                            <div className={`size-8 rounded-lg flex items-center justify-center transition-all ${isChecked ? theme.iconBg + ' text-white' : 'bg-slate-100 text-slate-400'}`}>
                                <IconComponent className="text-sm" />
                            </div>
                            <div>
                                <h4 className={`font-bold text-[13px] transition-colors ${isChecked ? 'text-slate-800' : 'text-slate-500'}`}>{title}</h4>
                                {error && isChecked && <p className="text-[10px] font-bold text-rose-500 mt-0.5 animate-pulse">{error}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Points Badge */}
                    {points && (
                        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${isChecked ? 'bg-white text-blue-600 shadow-sm border border-blue-100' : 'bg-slate-100 text-slate-400'}`}>
                            <span>⭐</span>
                            <span>+{points}</span>
                        </div>
                    )}
                </div>

                {/* Collapsible Content */}
                <div className={`transition-all duration-300 ease-in-out border-t border-dashed border-blue-100 ${isChecked ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden border-none'}`}>
                    <div className="p-4 pt-4 space-y-3 bg-white">
                        {children}
                    </div>
                </div>
            </div>
        );
    }

    // Standard Mode (Always Open)
    return (
        <div id={id} className="animate-fade-in bg-white rounded-2xl border border-slate-100 p-4 shadow-sm transition-all duration-300">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    {/* Icon */}
                    <div className={`size-9 rounded-xl ${theme.iconBg} flex items-center justify-center shadow-sm`}>
                        <IconComponent className="text-base text-white" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800 text-[13px]">{title}</h4>
                        {error && <p className="text-[10px] font-bold text-rose-500 mt-0.5">{error}</p>}
                    </div>
                </div>

                {/* Points Badge - Same as ActivityCheckbox */}
                {points && (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 text-[11px] font-bold">
                        <span>⭐</span>
                        <span>+{points}</span>
                    </div>
                )}
            </div>

            {/* Form Content */}
            <div className="space-y-3 ml-1">
                {children}
            </div>
        </div>
    );
};

export default ActivityInputForm;
