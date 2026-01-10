import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Code, Layers, X, Smartphone, Globe } from 'lucide-react';

const AboutModal = ({ show, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (show) {
            setIsVisible(true);
            // Add class to body to hide bottom navigation
            document.body.classList.add('modal-open');
        } else {
            const timer = setTimeout(() => setIsVisible(false), 300);
            // Remove class from body
            document.body.classList.remove('modal-open');
            return () => clearTimeout(timer);
        }

        // Cleanup on unmount
        return () => {
            document.body.classList.remove('modal-open');
        };
    }, [show]);

    if (!isVisible) return null;

    return (
        <div
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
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

            <div className={`bg-white rounded-[2rem] shadow-2xl w-full max-w-[320px] max-h-[90vh] flex flex-col relative border border-white/20 ${show ? 'modal-enter' : 'modal-exit'}`}>

                {/* Close Button (Absolute Top Right) */}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 z-50 p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md hover:rotate-90 duration-300 shadow-sm"
                    type="button"
                >
                    <X size={16} />
                </button>

                {/* Header Section - Compact */}
                <div className="bg-gradient-to-b from-cyan-600 to-cyan-900 pt-8 pb-5 px-6 text-center relative shrink-0 overflow-hidden rounded-t-[2rem]">

                    {/* Decorative Background Pattern */}
                    <div className="absolute inset-0 opacity-[0.07]"
                        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-cyan-500/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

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
                                    background: 'conic-gradient(from 0deg, #22d3ee, #ffffff, #0891b2, #ffffff, #22d3ee)',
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
                        <p className="text-cyan-50/90 text-[9px] font-semibold tracking-wide uppercase mb-3">Laporan Akhlak Ibadah Literasi</p>

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-inner">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span className="text-white text-[9px] font-semibold tracking-wide">Versi 1.0.0</span>
                        </div>
                    </div>
                </div>

                {/* Content Section - Compact & Fit */}
                <div className="p-4 space-y-3 bg-white rounded-b-[2rem]">

                    {/* App Description based on Subtitle */}
                    <div className="text-center px-1 pb-1">
                        <p className="text-slate-600 text-[10px] leading-relaxed font-medium">
                            Platform digital untuk <span className="text-cyan-700 font-bold">Laporan</span> perkembangan siswa <span className="text-cyan-700 font-bold">SD Plus 3 Al-Muhajirin</span> yang berfokus pada pembentukan <span className="text-cyan-700 font-bold">Akhlak</span>, ketaatan <span className="text-cyan-700 font-bold">Ibadah</span>, dan budaya <span className="text-cyan-700 font-bold">Literasi</span>.
                        </p>
                    </div>

                    {/* Tech Stack - Compact */}
                    <div>
                        <h4 className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mb-2.5 flex items-center justify-center gap-1.5">
                            <Layers size={10} />
                            Teknologi
                        </h4>
                        <div className="flex justify-center gap-3">
                            {[
                                { name: 'React', color: 'text-blue-500', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
                                { name: 'Vite', color: 'text-purple-500', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg' },
                                { name: 'Tailwind', color: 'text-sky-500', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
                                { name: 'PWA', color: 'text-blue-600', icon: null, custom: <Smartphone size={14} className="text-blue-600" /> }
                            ].map((item, idx) => (
                                <div key={idx} className="flex flex-col items-center gap-1 group">
                                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center hover:scale-110 hover:shadow-md hover:border-blue-100 transition-all duration-300">
                                        {item.custom ? item.custom : <img src={item.icon} alt={item.name} className="w-5 h-5 object-contain" />}
                                    </div>
                                    <span className={`text-[8px] font-bold tracking-wide ${item.color} opacity-80 group-hover:opacity-100 transition-opacity`}>{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Developer Card - Compact */}
                    <div>
                        <h4 className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mb-2.5 flex items-center justify-center gap-1.5">
                            <Code size={10} />
                            Developer
                        </h4>
                        <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] hover:border-blue-200 transition-all duration-300 relative overflow-hidden group">

                            <div className="flex items-center gap-3 relative z-10">
                                <div className="size-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300">
                                    <User size={16} strokeWidth={2.5} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-slate-800 font-bold text-[11px] truncate" style={{ fontFamily: '"Poppins", sans-serif' }}>Dani Ramdani, S.Kom</p>
                                    <p className="text-cyan-600 text-[9px] font-semibold truncate">Full Stack Developer</p>
                                </div>
                            </div>

                            {/* Contact Actions - Horizontal Compact */}
                            <div className="flex gap-2 mt-3 pt-2.5 border-t border-slate-200/60">
                                <a href="mailto:dhany46@gmail.com" className="flex-1 flex items-center justify-center gap-1.5 py-1 text-[9px] font-semibold text-slate-600 bg-white border border-slate-100 hover:bg-cyan-50 hover:text-cyan-600 hover:border-cyan-100 rounded-lg transition-all shadow-sm">
                                    <Mail size={10} /> Email
                                </a>
                                <a href="https://wa.me/6283820374734" className="flex-1 flex items-center justify-center gap-1.5 py-1 text-[9px] font-semibold text-slate-600 bg-white border border-slate-100 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100 rounded-lg transition-all shadow-sm">
                                    <Phone size={10} /> WhatsApp
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Footer & Close */}
                    <div className="space-y-2 pt-1">
                        <button
                            onClick={onClose}
                            className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white font-bold text-[11px] rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-300 tracking-wide flex items-center justify-center gap-2 group"
                            style={{ fontFamily: '"Poppins", sans-serif' }}
                        >
                            <span>Tutup Aplikasi</span>
                            <X size={12} className="group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        <p className="text-slate-300 text-[8px] font-medium tracking-wide text-center">
                            © 2025 Jingga Lail v1.0.0
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutModal;
