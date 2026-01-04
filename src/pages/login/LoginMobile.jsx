import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AboutModal from '../../components/ui/AboutModal';
import { useAuth } from '../../context/AuthContext';
import { User, School, GraduationCap, ChevronDown, CheckSquare, Info, Mail, Rocket, Home, BookOpen, Pencil, Calculator, Palette, Globe } from 'lucide-react';

const LoginMobile = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [role, setRole] = useState('Siswa');
    const [formData, setFormData] = useState({
        email: '',
        nis: ''
    });
    const [showRoleMenu, setShowRoleMenu] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsLoading(true);

        setTimeout(() => {
            if (role === 'Siswa') {
                const savedStudents = localStorage.getItem('students_data');
                let students = [];
                if (savedStudents) {
                    try {
                        students = JSON.parse(savedStudents);
                    } catch (e) {
                        console.error('Error parsing students data', e);
                    }
                }

                const inputNIS = String(formData.nis).trim();
                const foundStudent = students.find(s => String(s.nis).trim() === inputNIS);

                if (foundStudent) {
                    const userData = { role: 'Siswa', ...foundStudent };
                    login(userData);
                    navigate('/student/dashboard');
                } else if (inputNIS === '12345') {
                    // Hardcoded Student Login for testing
                    const hardcodedStudent = {
                        id: "demo-siswa-001",
                        name: "Siswa Demo",
                        nis: "12345",
                        class: "4B",
                        points: 150,
                        streak: 5,
                        avatar: "https://ui-avatars.com/api/?name=Siswa+Demo&background=10b981&color=fff"
                    };
                    const userData = { role: 'Siswa', ...hardcodedStudent };
                    login(userData);
                    navigate('/student/dashboard');
                } else {
                    alert(`NIS "${inputNIS}" tidak ditemukan!`);
                    setIsLoading(false);
                }

            } else {
                if (role === 'Admin' && String(formData.email).trim() !== 'admin@admin.com') {
                    alert('Akses Admin Ditolak: Email tidak dikenali.');
                    setIsLoading(false);
                    return;
                }
                const userData = { role, ...formData };
                login(userData);

                if (role === 'Admin') navigate('/admin/dashboard');
                else if (role === 'Guru') navigate('/teacher/dashboard');
            }
        }, 800);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const roleConfig = {
        'Admin': { label: 'Admin', icon: <Home size={18} className="text-[#F59E0B]" />, bg: 'bg-[#FEF3C7]', iconColor: 'text-[#F59E0B]', btnFrom: 'from-[#F59E0B]', btnTo: 'to-[#D97706]', btnHoverFrom: 'hover:from-[#D97706]', btnHoverTo: 'hover:to-[#B45309]', btnShadow: 'rgba(245,158,11,0.4)', focusBorder: 'focus:border-[#F59E0B]', focusRing: 'focus:ring-[#F59E0B]/10' },
        'Guru': { label: 'Guru', icon: <GraduationCap size={18} className="text-[#0EA5E9]" />, bg: 'bg-[#E0F2FE]', iconColor: 'text-[#0EA5E9]', btnFrom: 'from-[#0EA5E9]', btnTo: 'to-[#0284C7]', btnHoverFrom: 'hover:from-[#0284C7]', btnHoverTo: 'hover:to-[#0369A1]', btnShadow: 'rgba(14,165,233,0.4)', focusBorder: 'focus:border-[#0EA5E9]', focusRing: 'focus:ring-[#0EA5E9]/10' },
        'Siswa': { label: 'Siswa', icon: <User size={18} className="text-[#10B981]" />, bg: 'bg-[#D1FAE5]', iconColor: 'text-[#10B981]', btnFrom: 'from-[#10B981]', btnTo: 'to-[#059669]', btnHoverFrom: 'hover:from-[#059669]', btnHoverTo: 'hover:to-[#047857]', btnShadow: 'rgba(16,185,129,0.4)', focusBorder: 'focus:border-[#10B981]', focusRing: 'focus:ring-[#10B981]/10' }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
            {/* Creative Icon Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-orange-50 z-0">
                {/* School Icons Pattern */}
                <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: 'radial-gradient(#10B981 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                }}></div>

                {/* Floating Icons */}
                <div className="absolute top-[10%] left-[8%] text-emerald-300 animate-float" style={{ animationDuration: '6s' }}>
                    <BookOpen size={48} strokeWidth={1.5} />
                </div>
                <div className="absolute top-[15%] right-[10%] text-orange-300 animate-float" style={{ animationDuration: '7s', animationDelay: '1s' }}>
                    <Pencil size={40} strokeWidth={1.5} />
                </div>
                <div className="absolute bottom-[20%] left-[12%] text-blue-300 animate-float" style={{ animationDuration: '8s', animationDelay: '0.5s' }}>
                    <Calculator size={44} strokeWidth={1.5} />
                </div>
                <div className="absolute bottom-[15%] right-[15%] text-purple-300 animate-float" style={{ animationDuration: '7.5s', animationDelay: '2s' }}>
                    <Palette size={42} strokeWidth={1.5} />
                </div>
                <div className="absolute top-[45%] left-[-5%] text-teal-200/50 animate-float" style={{ animationDuration: '9s' }}>
                    <Globe size={96} strokeWidth={1} />
                </div>
                <div className="absolute bottom-[-5%] right-[-5%] text-yellow-200/50 animate-float" style={{ animationDuration: '8.5s' }}>
                    <GraduationCap size={120} strokeWidth={1} />
                </div>

                {/* Additional floating stars/shapes */}
                <div className="absolute top-[30%] right-[30%] text-yellow-300/40 animate-pulse">
                    <span className="text-4xl">✨</span>
                </div>
                <div className="absolute bottom-[40%] left-[20%] text-pink-300/40 animate-pulse" style={{ animationDelay: '1.5s' }}>
                    <span className="text-2xl">⭐</span>
                </div>
            </div>

            {/* Main Card - Native Feel & Responsive */}
            <div className="w-full max-w-[380px] sm:max-w-[400px] bg-gradient-to-b from-white to-emerald-50/50 rounded-[2rem] shadow-[0_20px_60px_rgba(16,185,129,0.12)] overflow-hidden flex flex-col relative z-10 border border-white/80 backdrop-blur-sm mx-auto">

                {/* Premium Green Header Section */}
                <div className="bg-gradient-to-br from-emerald-600 via-emerald-800 to-teal-900 px-5 pt-8 pb-6 relative overflow-hidden flex flex-col items-center text-center">

                    {/* Decorative Background Elements */}
                    <div className="absolute inset-0 overflow-hidden">
                        {/* Premium Geometric Pattern (Diamond Mesh) */}
                        <div className="absolute inset-0 opacity-[0.08]"
                            style={{
                                backgroundImage: `linear-gradient(45deg, #ffffff 1px, transparent 1px), linear-gradient(-45deg, #ffffff 1px, transparent 1px)`,
                                backgroundSize: '20px 20px'
                            }}
                        ></div>

                        {/* Floating Circles */}
                        <div className="absolute -top-6 -left-6 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
                        <div className="absolute top-8 -right-6 w-28 h-28 bg-white/5 rounded-full blur-2xl"></div>
                        <div className="absolute -bottom-6 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg"></div>

                        {/* Sparkle Star Decorations - Reduced */}
                        <div className="absolute top-2 left-3 text-yellow-300 text-base" style={{ animation: 'sparkle 2s ease-in-out infinite' }}>✦</div>
                        <div className="absolute top-3 right-3 text-yellow-300 text-lg" style={{ animation: 'sparkle 2.5s ease-in-out infinite', animationDelay: '0.5s' }}>✦</div>
                        <div className="absolute bottom-12 left-2 text-yellow-300/60 text-sm" style={{ animation: 'twinkle 2.5s ease-in-out infinite', animationDelay: '0.7s' }}>✦</div>
                        <div className="absolute bottom-10 right-4 text-yellow-300 text-sm" style={{ animation: 'sparkle 2s ease-in-out infinite', animationDelay: '0.8s' }}>✦</div>

                        {/* Curved Wave at Bottom */}
                        <svg className="absolute bottom-0 left-0 right-0 w-full" viewBox="0 0 400 20" preserveAspectRatio="none">
                            <path d="M0,20 C100,5 300,5 400,20 L400,20 L0,20 Z" fill="white" opacity="0.1" />
                        </svg>
                    </div>

                    {/* Logo with Animated Ring */}
                    <div className="relative z-10 mb-4">
                        <style>{`
                            @keyframes rotateRing {
                                from { transform: rotate(0deg); }
                                to { transform: rotate(360deg); }
                            }
                            @keyframes sparkle {
                                0%, 100% { opacity: 0.3; transform: scale(1); }
                                50% { opacity: 1; transform: scale(1.2); }
                            }
                            @keyframes twinkle {
                                0%, 100% { opacity: 0.2; }
                                25% { opacity: 0.8; }
                                50% { opacity: 0.4; }
                                75% { opacity: 1; }
                            }
                        `}</style>

                        {/* Main Logo Container */}
                        <div className="relative">
                            {/* Smooth Rotating Gradient Ring */}
                            <div
                                className="absolute -inset-2 rounded-full blur-[2px]"
                                style={{
                                    background: 'conic-gradient(from 0deg, #34d399, #ffffff, #059669, #ffffff, #34d399)',
                                    animation: 'rotateRing 10s linear infinite'
                                }}
                            ></div>

                            {/* Inner White Ring */}
                            <div className="absolute -inset-[2px] bg-white rounded-full"></div>

                            {/* Logo Image */}
                            <div className="relative w-16 h-16 rounded-full overflow-hidden shadow-lg">
                                <img src="/Logo.png" alt="Logo" className="w-full h-full object-cover" />
                            </div>
                        </div>
                    </div>

                    {/* App Title */}
                    <h1 className="relative z-10 mb-4">
                        <style>{`
                            @keyframes shimmer {
                                0% { background-position: -200% center; }
                                100% { background-position: 200% center; }
                            }
                        `}</style>
                        <span
                            className="relative font-extrabold text-[24px] uppercase"
                            style={{
                                fontFamily: '"Poppins", sans-serif',
                                textShadow: '0 2px 15px rgba(255,255,255,0.3)',
                                letterSpacing: '0.06em',
                                background: 'linear-gradient(90deg, #fff 0%, #fef08a 25%, #fff 50%, #fef08a 75%, #fff 100%)',
                                backgroundSize: '200% auto',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                animation: 'shimmer 4s linear infinite'
                            }}
                        >
                            ✨ JINGA LAIL ✨
                        </span>
                    </h1>

                    {/* School Badge */}
                    <div className="relative z-10 bg-white px-5 py-2 rounded-full shadow-md flex items-center justify-center">
                        <span
                            className="text-[9px] font-semibold text-emerald-700 tracking-[0.08em] uppercase leading-none"
                            style={{ fontFamily: '"Fredoka", sans-serif' }}
                        >
                            SD PLUS 3 AL-MUHAJIRIN
                        </span>
                    </div>
                </div>

                {/* Form Section */}
                <div className="p-8 flex flex-col">

                    {/* Welcome Text */}
                    {/* Welcome Text */}
                    <div className="text-center mb-8">
                        <h2 className="text-[#1E293B] font-black text-[24px] tracking-tight mb-2 flex items-center justify-center gap-2" style={{ fontFamily: '"Poppins", sans-serif' }}>
                            Assalamu'alaikum! <span className="text-2xl animate-bounce" style={{ animationDuration: '2s' }}>👋</span>
                        </h2>
                        <p className="text-[#64748B] text-[15px] font-medium leading-relaxed" style={{ fontFamily: '"Fredoka", sans-serif' }}>
                            Siap mengejar prestasi dan pahala hari ini? <span className="inline-block hover:scale-125 transition-transform cursor-default">🚀</span>
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Role Selector */}
                        {/* Role Selector */}
                        <div>
                            <label className="block text-[#64748B] text-[12px] font-bold tracking-wider uppercase mb-2.5 ml-1" style={{ fontFamily: '"Fredoka", sans-serif' }}>
                                LOGIN SEBAGAI
                            </label>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowRoleMenu(!showRoleMenu)}
                                    className={`w-full h-12 bg-white border-2 rounded-xl px-3 flex items-center transition-all duration-300 ease-out ${showRoleMenu ? 'border-[#10B981] shadow-md' : 'border-slate-100 hover:border-slate-200'}`}
                                >
                                    <div className={`w-8 h-8 ${roleConfig[role].bg} rounded-lg flex items-center justify-center mr-3 transition-all duration-200`}>
                                        {roleConfig[role].icon}
                                    </div>
                                    <span className="font-semibold text-[#334155] text-sm">{roleConfig[role].label}</span>
                                    <ChevronDown className={`ml-auto text-slate-300 transition-all duration-300 ease-out ${showRoleMenu ? 'rotate-180 text-teal-500' : ''}`} size={18} />
                                </button>

                                {showRoleMenu && (
                                    <div
                                        className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-slate-100 shadow-lg rounded-xl z-50 py-1 overflow-hidden"
                                        style={{
                                            animation: 'slideDown 200ms ease-out forwards',
                                        }}
                                    >
                                        <style>{`
                                            @keyframes slideDown {
                                                from {
                                                    opacity: 0;
                                                    transform: translateY(-8px) scale(0.98);
                                                }
                                                to {
                                                    opacity: 1;
                                                    transform: translateY(0) scale(1);
                                                }
                                            }
                                        `}</style>
                                        {Object.keys(roleConfig).map((key) => (
                                            <button
                                                key={key}
                                                type="button"
                                                onClick={() => { setRole(key); setShowRoleMenu(false); }}
                                                className={`w-full px-3 py-2.5 text-left transition-all duration-150 flex items-center ${role === key ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                                            >
                                                <div className={`w-8 h-8 ${roleConfig[key].bg} rounded-lg flex items-center justify-center mr-3 transition-transform duration-150 ${role === key ? 'scale-105' : ''}`}>
                                                    {roleConfig[key].icon}
                                                </div>
                                                <span className={`font-semibold text-sm ${role === key ? 'text-[#334155]' : 'text-[#64748B]'}`}>{roleConfig[key].label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Input Field (Dynamic) */}
                        <div>
                            <label className="block text-[#64748B] text-[12px] font-bold tracking-wider uppercase mb-2.5 ml-1" style={{ fontFamily: '"Fredoka", sans-serif' }}>
                                {role === 'Siswa' ? 'NIS SISWA' : `EMAIL ${role.toUpperCase()}`}
                            </label>
                            <div className="relative group">
                                <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${roleConfig[role].iconColor} transition-all group-focus-within:scale-110 duration-300 pointer-events-none`}>
                                    {role === 'Siswa' ? <User size={18} /> : <Mail size={18} />}
                                </div>
                                <input
                                    type={role === 'Siswa' ? 'text' : 'email'}
                                    name={role === 'Siswa' ? 'nis' : 'email'}
                                    value={role === 'Siswa' ? formData.nis : formData.email}
                                    onChange={handleChange}
                                    placeholder={role === 'Siswa' ? 'Masukkan Nomor Induk' : 'nama@sekolah.sch.id'}
                                    className={`w-full h-12 bg-white border-2 border-slate-100 rounded-xl pl-12 pr-4 font-medium text-slate-700 placeholder:text-slate-300 placeholder:font-normal focus:outline-none ${roleConfig[role].focusBorder} focus:ring-4 ${roleConfig[role].focusRing} transition-all duration-300 select-text`}
                                    style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', fontSize: '14px' }}
                                    required
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                className={`w-full h-12 bg-gradient-to-r ${roleConfig[role].btnFrom} ${roleConfig[role].btnTo} text-white font-bold text-[15px] rounded-xl shadow-lg ${roleConfig[role].btnShadow} transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2 group`}
                                style={{ fontFamily: '"Poppins", sans-serif', letterSpacing: '0.05em' }}
                            >
                                <span>Masuk Sekarang</span>
                                <Rocket className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" size={18} />
                            </button>
                        </div>

                        {/* About Link */}
                        <button
                            type="button"
                            onClick={() => setShowAboutModal(true)}
                            className="w-full flex items-center justify-center gap-1.5 text-slate-300 font-normal text-[10px] py-1 hover:text-teal-600 transition-colors"
                        >
                            <Info size={10} />
                            Tentang Aplikasi
                        </button>
                    </form>
                </div>
            </div>

            <AboutModal show={showAboutModal} onClose={() => setShowAboutModal(false)} />
        </div>
    );
};

export default LoginMobile;
