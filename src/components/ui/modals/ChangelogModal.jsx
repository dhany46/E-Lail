import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, Sparkles, Bug, Zap, ChevronDown, History, ArrowUpRight, Share2 } from 'lucide-react';
import { version } from '../../../../package.json';
import changelog from '../../../data/changelog';

const categoryConfig = {
    added: {
        label: 'Fitur Baru',
        icon: Sparkles,
        gradient: 'from-emerald-500 to-teal-600',
        lightBg: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        dotColor: 'bg-emerald-500',
        iconBg: 'bg-emerald-100',
    },
    fixed: {
        label: 'Perbaikan',
        icon: Bug,
        gradient: 'from-rose-500 to-pink-600',
        lightBg: 'bg-rose-50',
        textColor: 'text-rose-700',
        dotColor: 'bg-rose-500',
        iconBg: 'bg-rose-100',
    },
    improved: {
        label: 'Peningkatan',
        icon: Zap,
        gradient: 'from-amber-500 to-orange-600',
        lightBg: 'bg-amber-50',
        textColor: 'text-amber-700',
        dotColor: 'bg-amber-500',
        iconBg: 'bg-amber-100',
    },
};

const ChangelogModal = ({ show, onClose, onBack }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [expandedVersions, setExpandedVersions] = useState({});

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (show) {
            setIsVisible(true);
            if (changelog.length > 0) {
                setExpandedVersions({ [changelog[0].version]: true });
            }
            document.body.style.overflow = 'hidden';
        } else {
            const timer = setTimeout(() => setIsVisible(false), 300);
            document.body.style.overflow = 'unset';
            return () => clearTimeout(timer);
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [show]);

    const toggleVersion = (ver) => {
        setExpandedVersions((prev) => ({ ...prev, [ver]: !prev[ver] }));
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const countChanges = (changes) => {
        return Object.values(changes).reduce((sum, arr) => sum + (arr?.length || 0), 0);
    };

    const generateShareText = () => {
        const latest = changelog[0];
        if (!latest) return '';

        const lines = [];
        lines.push('*JINGA LAIL - Update v' + latest.version + '*');
        if (latest.title) lines.push('_' + latest.title + '_');
        lines.push(formatDate(latest.date));
        lines.push('');

        const { added, fixed, improved } = latest.changes;

        if (added && added.length > 0) {
            lines.push('*Fitur Baru:*');
            added.forEach(item => { lines.push('- ' + item); });
            lines.push('');
        }
        if (fixed && fixed.length > 0) {
            lines.push('*Perbaikan:*');
            fixed.forEach(item => { lines.push('- ' + item); });
            lines.push('');
        }
        if (improved && improved.length > 0) {
            lines.push('*Peningkatan:*');
            improved.forEach(item => { lines.push('- ' + item); });
            lines.push('');
        }

        lines.push('_Jika ada kendala atau masukan, silakan hubungi:_');
        lines.push('Pak Dani : 083820374734');
        return lines.join('\n');
    };

    const shareToWhatsApp = () => {
        const text = generateShareText();
        window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(text), '_blank');
    };

    if (!mounted || !isVisible) return null;

    return createPortal(
        <div
            className={`fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-md transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            style={{ fontFamily: '"Inter", sans-serif' }}
        >
            <style>{`
                @keyframes clSlideUp {
                    from { opacity: 0; transform: translateY(24px) scale(0.96); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes clSlideDown {
                    from { opacity: 1; transform: translateY(0) scale(1); }
                    to { opacity: 0; transform: translateY(12px) scale(0.96); }
                }
                @keyframes clExpandIn {
                    from { opacity: 0; max-height: 0; }
                    to { opacity: 1; max-height: 500px; }
                }
                .cl-enter { animation: clSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .cl-exit { animation: clSlideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .cl-expand { animation: clExpandIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                @keyframes rotateRing {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>

            <div className={`bg-white rounded-[1.75rem] shadow-2xl w-full max-w-md max-h-[82vh] flex flex-col relative overflow-hidden ${show ? 'cl-enter' : 'cl-exit'}`}>

                {/* Header */}
                <div className="bg-gradient-to-b from-blue-600 to-indigo-800 pt-6 pb-4 px-6 text-center relative shrink-0 overflow-hidden rounded-t-[1.75rem]">
                    {/* Decorative Background */}
                    <div className="absolute inset-0 opacity-[0.06]"
                        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-400/15 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between mb-3.5 relative z-10">
                        <button
                            onClick={onBack}
                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md duration-200 shadow-sm"
                            type="button"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md hover:rotate-90 duration-300 shadow-sm"
                            type="button"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Title */}
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="relative mb-3">
                            {/* Rotating Gradient Ring */}
                            <div
                                className="absolute -inset-2 rounded-full blur-[2px]"
                                style={{
                                    background: 'conic-gradient(from 0deg, #3b82f6, #ffffff, #6366f1, #ffffff, #3b82f6)',
                                    animation: 'rotateRing 10s linear infinite'
                                }}
                            ></div>

                            {/* Inner White Ring */}
                            <div className="absolute -inset-[1.5px] bg-white rounded-full"></div>

                            {/* Icon Container */}
                            <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center border-0 shadow-lg">
                                <History size={24} className="text-white" />
                            </div>
                        </div>
                        <h3 className="text-white text-base font-bold tracking-wide mb-0.5" style={{ fontFamily: '"Poppins", sans-serif' }}>
                            Log Perubahan
                        </h3>
                        <p className="text-blue-100/70 text-[9px] font-medium tracking-wide">
                            Riwayat update · {changelog.length} versi
                        </p>
                    </div>
                </div>

                {/* Changelog Content */}
                <div className="flex-1 overflow-y-auto">
                    <div className="px-4 py-3 space-y-1.5">
                        {changelog.map((entry, idx) => {
                            const isLatest = entry.version === version;
                            const isExpanded = expandedVersions[entry.version];
                            const totalChanges = countChanges(entry.changes);

                            return (
                                <div key={entry.version}>
                                    {/* Version Card */}
                                    <button
                                        onClick={() => toggleVersion(entry.version)}
                                        className={`w-full text-left rounded-2xl px-3.5 py-3 transition-all duration-200 ${isExpanded
                                            ? 'bg-slate-50/80'
                                            : 'hover:bg-slate-50/50'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {/* Version indicator */}
                                            <div className={`shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center ${isLatest
                                                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25'
                                                : 'bg-slate-100 border border-slate-200/60'
                                                }`}>
                                                <span className={`text-[11px] font-extrabold ${isLatest ? 'text-white' : 'text-slate-400'}`}>
                                                    {entry.version.split('.')[0]}.{entry.version.split('.')[1]}
                                                </span>
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                {/* Version + Badge */}
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-slate-800 text-[12px] font-bold" style={{ fontFamily: '"Poppins", sans-serif' }}>
                                                        v{entry.version}
                                                    </span>
                                                    {isLatest && (
                                                        <span className="text-[7px] font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 px-1.5 py-[2px] rounded-full uppercase tracking-wider leading-none">
                                                            Terbaru
                                                        </span>
                                                    )}
                                                </div>
                                                {/* Date + Count */}
                                                <div className="flex items-center gap-1">
                                                    <span className="text-slate-400 text-[9px] font-medium">
                                                        {formatDate(entry.date)}
                                                    </span>
                                                    <span className="text-slate-300 text-[9px]">&bull;</span>
                                                    <span className="text-slate-400 text-[9px] font-medium">
                                                        {totalChanges} perubahan
                                                    </span>
                                                </div>
                                                {/* Title */}
                                                {entry.title && (
                                                    <p className="text-blue-600 text-[9px] font-semibold mt-1.5 truncate">
                                                        {entry.title}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Expand indicator */}
                                            <div className={`shrink-0 w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-300 ${isExpanded ? 'rotate-180 bg-blue-50' : 'bg-slate-50'}`}>
                                                <ChevronDown size={12} className={`${isExpanded ? 'text-blue-500' : 'text-slate-300'}`} />
                                            </div>
                                        </div>
                                    </button>

                                    {/* Expanded Changes */}
                                    {isExpanded && (
                                        <div className="cl-expand overflow-hidden ml-3 mr-1 mb-1">
                                            <div className="pl-4 border-l-2 border-slate-100 space-y-2 py-2">
                                                {Object.entries(entry.changes).map(([category, items]) => {
                                                    if (!items || items.length === 0) return null;
                                                    const config = categoryConfig[category];
                                                    if (!config) return null;
                                                    const Icon = config.icon;

                                                    return (
                                                        <div key={category}>
                                                            {/* Category header */}
                                                            <div className="flex items-center gap-1.5 mb-1.5">
                                                                <div className={`w-5 h-5 rounded-lg ${config.iconBg} flex items-center justify-center`}>
                                                                    <Icon size={10} className={config.textColor} />
                                                                </div>
                                                                <span className={`text-[9px] font-bold uppercase tracking-wider ${config.textColor}`}>
                                                                    {config.label}
                                                                </span>
                                                                <span className={`text-[8px] font-bold ${config.textColor} opacity-50`}>
                                                                    ({items.length})
                                                                </span>
                                                            </div>

                                                            {/* Items */}
                                                            <div className="space-y-1 ml-0.5">
                                                                {items.map((item, i) => (
                                                                    <div key={i} className="flex items-start gap-2 group">
                                                                        <div className={`shrink-0 w-1 h-1 rounded-full ${config.dotColor} mt-[6px] opacity-60 group-hover:opacity-100 transition-opacity`}></div>
                                                                        <span className="text-slate-600 text-[10px] leading-[1.6] font-medium">
                                                                            {item}
                                                                        </span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Separator */}
                                    {idx < changelog.length - 1 && (
                                        <div className="mx-4 border-b border-slate-100/80"></div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer */}
                <div className="shrink-0 px-4 pt-3 pb-6 bg-gradient-to-t from-white via-white to-white/80">
                    <div className="flex gap-2">
                        <button
                            onClick={onBack}
                            className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-300 tracking-wide flex items-center justify-center gap-2 group"
                            style={{ fontFamily: '"Poppins", sans-serif' }}
                        >
                            <span>Tutup</span>
                            <X size={14} className="group-hover:rotate-90 transition-transform duration-300" />
                        </button>
                        <button
                            onClick={shareToWhatsApp}
                            className="w-11 shrink-0 flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl active:scale-95 transition-all duration-200"
                            type="button"
                            title="Bagikan ke WhatsApp"
                        >
                            <Share2 size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ChangelogModal;
