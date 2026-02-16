import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { User, Mail, Phone, Code, Layers, X, Smartphone, Globe, ChevronRight, Sparkles, Bug, Zap, History, Info } from 'lucide-react';
import { version } from '../../../../package.json';
import ChangelogModal from './ChangelogModal';
import changelog from '../../../data/changelog';

const AboutModal = ({ show, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [showChangelog, setShowChangelog] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (show) {
            setIsVisible(true);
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

    if (!mounted || !isVisible) return null;

    return <>
        {createPortal(
            <div
                className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose();
                }}
                style={{ fontFamily: '"Inter", sans-serif' }}
            >
                <style>{`
                @keyframes slideUpFade {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes slideDownFade {
                    from { opacity: 1; transform: translateY(0) scale(1); }
                    to { opacity: 0; transform: translateY(10px) scale(0.95); }
                }
                .modal-enter { animation: slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .modal-exit { animation: slideDownFade 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}</style>

                <div className={`bg-white rounded-[2rem] shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col relative border border-white/20 ${show ? 'modal-enter' : 'modal-exit'}`}>

                    {/* Close Button (Absolute Top Right) */}
                    <button
                        onClick={onClose}
                        className="absolute top-5 right-5 z-50 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md hover:rotate-90 duration-300 shadow-sm"
                        type="button"
                    >
                        <X size={20} />
                    </button>

                    {/* Header Section - Compact */}
                    <div className="bg-gradient-to-b from-blue-600 to-indigo-800 pt-6 pb-4 px-6 text-center relative shrink-0 overflow-hidden rounded-t-[2rem]">

                        {/* Decorative Background Pattern */}
                        <div className="absolute inset-0 opacity-[0.07]"
                            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

                        <div className="relative z-10 flex flex-col items-center">
                            <style>{`
                            @keyframes rotateRing {
                                from { transform: rotate(0deg); }
                                to { transform: rotate(360deg); }
                            }
                        `}</style>

                            {/* Logo Container */}
                            <div className="relative mb-2.5">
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

                                {/* Logo Image - Smaller */}
                                <div className="relative w-16 h-16 rounded-full overflow-hidden shadow-lg border-0 bg-white p-0">
                                    <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
                                </div>
                            </div>
                            <h3 className="text-white text-xl font-bold tracking-wider mb-1" style={{ fontFamily: '"Poppins", sans-serif' }}>JINGA LAIL</h3>
                            <p className="text-blue-50/90 text-[9px] font-semibold tracking-wide uppercase mb-3">Laporan Akhlak Ibadah Literasi</p>

                            {/* Version Badge - Clickable */}
                            <button
                                onClick={() => setShowChangelog(true)}
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-inner hover:bg-white/20 active:scale-95 transition-all duration-200 cursor-pointer group"
                                type="button"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                <span className="text-white text-[10px] font-semibold tracking-wide">Versi {version}</span>
                                <span className="text-blue-200/80 text-[10px] font-normal border-l border-white/20 pl-2">Lihat Riwayat Lengkap</span>
                                <ChevronRight size={12} className="text-white/60 group-hover:text-white group-hover:translate-x-0.5 transition-all duration-200" />
                            </button>
                        </div>
                    </div>

                    {/* Content Section - Compact & Fit */}
                    <div className="px-4 py-3 space-y-2.5 bg-white rounded-b-[2rem]">

                        {/* App Description based on Subtitle */}
                        <div>
                            <h4 className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mb-1.5 flex items-center justify-center gap-1.5">
                                <Info size={10} />
                                Tentang Aplikasi
                            </h4>
                            <div className="text-center px-2 pb-1 bg-slate-50/50 rounded-xl p-2 border border-slate-100/80">
                                <p className="text-slate-600 text-[10px] leading-relaxed font-medium">
                                    Platform digital untuk Laporan perkembangan siswa SD Plus 3 Al-Muhajirin yang berfokus pada pembentukan Akhlak, ketaatan Ibadah, dan budaya Literasi.
                                </p>
                            </div>
                        </div>

                        {/* Tech Stack - Compact */}


                        {/* Latest Changelog - Compact */}
                        <div>
                            <h4 className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mb-1.5 flex items-center justify-center gap-1.5">
                                <History size={10} />
                                Pembaruan Terakhir
                            </h4>
                            <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100/80">
                                {changelog.length > 0 ? (() => {
                                    const latest = changelog[0];
                                    return (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="bg-blue-100 text-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-blue-200">v{latest.version}</span>
                                                <span className="text-slate-400 text-[9px]">{new Date(latest.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            </div>

                                            {/* Render limit to 3 items max for compactness */}
                                            <div className="space-y-1.5">
                                                {[
                                                    ...(latest.changes.added || []).map(t => ({ t, icon: Sparkles, color: 'text-emerald-600', bg: 'bg-emerald-100' })),
                                                    ...(latest.changes.fixed || []).map(t => ({ t, icon: Bug, color: 'text-rose-600', bg: 'bg-rose-100' })),
                                                    ...(latest.changes.improved || []).map(t => ({ t, icon: Zap, color: 'text-amber-600', bg: 'bg-amber-100' }))
                                                ].slice(0, 3).map((item, i) => (
                                                    <div key={i} className="flex items-start gap-2">
                                                        <div className={`shrink-0 w-4 h-4 rounded-full ${item.bg} flex items-center justify-center mt-0.5`}>
                                                            <item.icon size={8} className={item.color} />
                                                        </div>
                                                        <span className="text-slate-600 text-[10px] leading-snug flex-1">{item.t}</span>
                                                    </div>
                                                ))}

                                                {/* If more than 3 items, show generic count */}
                                                {(
                                                    (latest.changes.added?.length || 0) +
                                                    (latest.changes.fixed?.length || 0) +
                                                    (latest.changes.improved?.length || 0)
                                                ) > 3 && (
                                                        <p className="text-center text-[9px] text-slate-400 font-medium pt-1 italic">
                                                            +{(
                                                                (latest.changes.added?.length || 0) +
                                                                (latest.changes.fixed?.length || 0) +
                                                                (latest.changes.improved?.length || 0)
                                                            ) - 3} perubahan lainnya...
                                                        </p>
                                                    )}
                                            </div>
                                        </div>
                                    );
                                })() : (
                                    <p className="text-center text-slate-400 text-[10px]">Belum ada riwayat.</p>
                                )}
                            </div>
                        </div>

                        {/* Developer Card - Compact */}
                        {/* Developer Card - Compact */}
                        <div>
                            <h4 className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mb-1.5 flex items-center justify-center gap-1.5">
                                <Code size={10} />
                                Developer
                            </h4>
                            <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] hover:border-blue-200 transition-all duration-300 relative overflow-hidden group">

                                <div className="flex items-start gap-3 relative z-10">
                                    {/* Left: Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="size-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300 shrink-0">
                                                <User size={18} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <p className="text-slate-800 font-bold text-[13px] leading-snug" style={{ fontFamily: '"Poppins", sans-serif' }}>Dani Ramdani, S.Kom</p>
                                                <p className="text-blue-600 text-[10px] font-semibold">Full Stack Developer</p>
                                            </div>
                                        </div>

                                        {/* Contacts moved here */}
                                        <div className="flex gap-2">
                                            <a href="mailto:dhany46@gmail.com" className="flex-1 h-10 flex items-center justify-center gap-2 text-[10px] font-semibold text-slate-600 bg-white border border-slate-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 rounded-lg transition-all shadow-sm">
                                                <Mail size={12} /> Email
                                            </a>
                                            <a href="https://wa.me/6283820374734" className="flex-1 h-10 flex items-center justify-center gap-2 text-[10px] font-semibold text-slate-600 bg-white border border-slate-100 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100 rounded-lg transition-all shadow-sm">
                                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.214 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                                </svg> WhatsApp
                                            </a>
                                        </div>
                                    </div>

                                    {/* Right: Tech Stack (2x2 Grid) */}
                                    <div className="shrink-0 pl-3 border-l border-slate-200/60 my-0.5">
                                        <div className="grid grid-cols-2 gap-2">
                                            {[
                                                { name: 'React', color: 'text-blue-500', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
                                                { name: 'Vite', color: 'text-purple-500', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg' },
                                                { name: 'Tailwind', color: 'text-sky-500', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
                                                { name: 'PWA', color: 'text-blue-600', icon: null, custom: <Smartphone size={10} className="text-blue-600" /> }
                                            ].map((item, idx) => (
                                                <div key={idx} className="flex flex-col items-center justify-center gap-0.5 w-10 h-10 bg-white rounded-lg shadow-sm border border-slate-100 hover:scale-110 hover:border-blue-100 transition-all duration-300 group/tech">
                                                    {item.custom ? item.custom : <img src={item.icon} alt={item.name} className="w-3.5 h-3.5 object-contain" />}
                                                    <span className={`text-[6px] font-bold tracking-wide uppercase ${item.color} opacity-70 group-hover/tech:opacity-100 transition-opacity`}>{item.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer & Close */}
                        <div className="pt-3 pb-2">
                            <button
                                onClick={onClose}
                                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-300 tracking-wide flex items-center justify-center gap-2 group"
                                style={{ fontFamily: '"Poppins", sans-serif' }}
                            >
                                <span>Tutup</span>
                                <X size={14} className="group-hover:rotate-90 transition-transform duration-300" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            , document.body)}

        {showChangelog && <ChangelogModal
            show={showChangelog}
            onClose={() => { setShowChangelog(false); onClose(); }}
            onBack={() => setShowChangelog(false)}
        />}
    </>;
};

export default AboutModal;
