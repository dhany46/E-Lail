import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, ChevronDown, Info, School, GraduationCap, Star, Rocket, Cloud, Sparkles, Zap, Heart } from 'lucide-react';
import AboutModal from '../../components/ui/modals/AboutModal';
import { useAuth } from '../../context/auth/AuthContext';
// Logo is accessed directly from public folder as /Logo.png

const LoginDesktop = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [role, setRole] = useState('Admin'); // 'Admin', 'Guru', or 'Siswa'
    const [formData, setFormData] = useState({
        email: '',
        nis: ''
    });
    const [showRoleMenu, setShowRoleMenu] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);

    // Custom CSS for animations
    const customStyles = `
        @keyframes float {
            0% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
            100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes blob {
            0% { transform: translate(0px, 0px) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
            100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes popIn {
            0% { opacity: 0; transform: scale(0.95); }
            100% { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse-glow {
            0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.4); }
            50% { box-shadow: 0 0 40px rgba(59, 130, 246, 0.6); }
        }
        @keyframes wiggle {
            0%, 100% { transform: rotate(-3deg); }
            50% { transform: rotate(3deg); }
        }
        @keyframes slide-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float 7s ease-in-out infinite 1s; }
        .animate-float-slow { animation: float 8s ease-in-out infinite 2s; }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
        .animate-pop-in { animation: popIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
        .animate-wiggle { animation: wiggle 1s ease-in-out infinite; }
        .animate-slide-up { animation: slide-up 0.5s ease-out forwards; }
    `;

    const handleSubmit = (e) => {
        e.preventDefault();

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
            if (students.length === 0) students = [];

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
                alert(`NIS "${inputNIS}" tidak ditemukan! Silakan hubungi admin sekolah.`);
            }

        } else {
            if (role === 'Admin') {
                if (String(formData.email).trim() !== 'admin@admin.com') {
                    alert('Akses Admin Ditolak: Email tidak dikenali.');
                    return;
                }
            }
            const userData = { role, ...formData };
            login(userData);

            if (role === 'Admin') {
                navigate('/admin/dashboard');
            } else if (role === 'Guru') {
                navigate('/teacher/dashboard');
            }
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const toggleRole = () => setShowRoleMenu(!showRoleMenu);
    const selectRole = (r) => {
        setRole(r);
        setShowRoleMenu(false);
        setFormData({ email: '', nis: '' });
    };

    const getRoleColor = (r) => {
        if (r === 'Admin') return 'blue';
        if (r === 'Guru') return 'indigo';
        return 'sky';
    };

    const currentColor = getRoleColor(role);

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-y-auto bg-gradient-to-br from-blue-50 via-white to-indigo-50"
            style={{ fontFamily: "'Nunito', sans-serif" }}>

            <style>{customStyles}</style>

            {/* Fun Modern Background with Blue Theme */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-[8rem] opacity-60 animate-blob"></div>
                <div className="absolute top-0 -right-4 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-[8rem] opacity-60 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-[8rem] opacity-60 animate-blob animation-delay-4000"></div>
                <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-[7rem] opacity-50 animate-blob animation-delay-2000"></div>

                <div className="absolute top-[8%] left-[8%] text-blue-400 animate-float block">
                    <Cloud size={90} fill="currentColor" className="opacity-50 drop-shadow-lg" />
                </div>
                <div className="absolute top-[15%] right-[12%] text-yellow-400 animate-float-delayed block">
                    <Star size={70} fill="currentColor" className="opacity-90 drop-shadow-lg" />
                </div>
                <div className="absolute bottom-[15%] left-[8%] text-sky-400 animate-float-slow block">
                    <Rocket size={70} fill="currentColor" className="opacity-70 drop-shadow-lg" />
                </div>
                <div className="absolute bottom-[25%] right-[8%] text-pink-400 animate-wiggle block">
                    <Heart size={50} fill="currentColor" className="opacity-60 drop-shadow-lg" />
                </div>
                <div className="absolute top-[40%] left-[5%] text-indigo-400 animate-float-delayed block">
                    <Zap size={50} fill="currentColor" className="opacity-50" />
                </div>
            </div>

            {/* Main Card - Desktop Layout (Side-by-Side) */}
            <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-blue-200/50 flex flex-row overflow-hidden w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl min-h-[38rem] relative z-10 border-2 border-white/80">

                {/* Left Side - Fun Branding */}
                <div className="w-[45%] flex flex-col items-center justify-center relative p-10 text-white overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 shrink-0">
                    <div className="absolute inset-0 opacity-10"
                        style={{ backgroundImage: 'radial-gradient(circle at 3px 3px, rgba(255,255,255,0.9) 2px, transparent 0)', backgroundSize: '28px 28px' }}>
                    </div>
                    <div className="absolute top-4 right-4 w-16 h-16 border-4 border-white/20 rounded-full animate-float block"></div>
                    <div className="absolute bottom-8 left-6 w-12 h-12 border-4 border-white/15 rounded-xl rotate-12 animate-float-delayed block"></div>

                    <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-36 h-36 bg-white/25 backdrop-blur-sm rounded-full p-4 mb-5 shadow-2xl flex items-center justify-center animate-float ring-4 ring-white/40 animate-pulse-glow">
                            <div className="w-full h-full rounded-full flex items-center justify-center overflow-hidden shadow-inner bg-white">
                                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain scale-105" />
                            </div>
                        </div>

                        <div className="relative mb-6 group cursor-default z-20">
                            <h1 className="text-4xl font-black tracking-tight drop-shadow-xl text-white">
                                Jingga Lail
                            </h1>
                            <div className="absolute -top-5 -right-5 animate-wiggle block">
                                <Star size={28} fill="#fbbf24" className="text-yellow-400 drop-shadow-lg" />
                            </div>
                            <div className="absolute -bottom-2 -left-4 animate-bounce block">
                                <Sparkles size={20} className="text-yellow-300" />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 px-7 py-2.5 bg-white rounded-full mb-8 shadow-xl shadow-blue-900/20 transform hover:scale-105 transition-transform">
                            <span className="text-blue-600 text-lg">🏫</span>
                            <p className="text-blue-700 font-extrabold tracking-wider text-sm uppercase">
                                SD Plus 3 Al-Muhajirin
                            </p>
                        </div>

                        <div className="w-full bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/25 shadow-xl relative animate-slide-up">
                            <div className="absolute -top-3 -left-3 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                                <span className="text-sm">💡</span>
                            </div>
                            <p className="text-base font-bold leading-relaxed text-white drop-shadow-md pl-4">
                                "Yuk jadi anak hebat! Catat amal baikmu, raih bintang, dan buat bangga Ayah Bunda!"
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="w-[55%] bg-gradient-to-br from-white to-blue-50/30 flex flex-col justify-center items-center p-10 relative flex-1">
                    <div className="w-full max-w-md">

                        <div className="mb-6 text-left">
                            <h2 className="text-3xl font-extrabold text-slate-800 mb-1 flex items-center gap-2">
                                Assalamu’alaikum! <span className="animate-bounce inline-block">👋</span>
                            </h2>
                            <p className="text-slate-500 text-base font-medium">
                                Siap mengejar prestasi dan pahala hari ini?
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Role Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-400 uppercase tracking-wider ml-1">Login Sebagai</label>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={toggleRole}
                                        className={`w-full h-20 px-5 rounded-3xl border-2 text-left flex items-center justify-between transition-all duration-300 group active:scale-[0.97]
                                            ${showRoleMenu ? 'border-blue-400 bg-blue-50/50 shadow-xl shadow-blue-100 ring-4 ring-blue-100/50' : 'border-blue-100 bg-white hover:border-blue-300 hover:shadow-lg hover:shadow-blue-50'}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="relative flex items-center justify-center size-14">
                                                <div className={`size-14 rounded-2xl flex items-center justify-center shadow-md transition-all
                                                    ${role === 'Admin' ? 'bg-blue-500 shadow-blue-200' : role === 'Guru' ? 'bg-indigo-500 shadow-indigo-200' : 'bg-sky-500 shadow-sky-200'} text-white`}>
                                                    {role === 'Admin' ? <School size={28} /> : role === 'Guru' ? <GraduationCap size={28} /> : <User size={28} />}
                                                </div>
                                            </div>
                                            <div className="flex flex-col justify-center gap-0.5">
                                                <span className="font-black text-blue-900 text-xl leading-none tracking-tight">{role}</span>
                                                <span className="text-xs font-bold text-blue-400 uppercase tracking-widest leading-none">PANEL AKSES</span>
                                            </div>
                                        </div>
                                        <ChevronDown size={24} className={`text-blue-300 group-hover:text-blue-500 transition-all duration-300 ${showRoleMenu ? 'rotate-180' : ''}`} />
                                    </button>

                                    {/* Dropdown Menu */}
                                    {showRoleMenu && (
                                        <div className="absolute top-full left-0 right-0 mt-3 bg-white/90 backdrop-blur-xl border-2 border-blue-100 rounded-[2rem] shadow-2xl shadow-blue-200/50 z-50 p-3 animate-pop-in ring-1 ring-white/50">
                                            {['Admin', 'Guru', 'Siswa'].map((r) => (
                                                <button
                                                    key={r}
                                                    type="button"
                                                    onClick={() => selectRole(r)}
                                                    className={`w-full px-5 py-4 text-left rounded-3xl hover:bg-blue-50 flex items-center gap-4 transition-all mb-2 last:mb-0 group/item border border-transparent hover:border-blue-100
                                                        ${role === r ? 'bg-blue-50 ring-2 ring-blue-100/50' : ''}`}
                                                >
                                                    <div className="relative size-12 flex-shrink-0">
                                                        <div className={`relative z-10 size-12 rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover/item:scale-105
                                                            ${r === 'Admin' ? 'bg-blue-500' :
                                                                r === 'Guru' ? 'bg-indigo-500' :
                                                                    'bg-sky-500'
                                                            } text-white`}>
                                                            {r === 'Admin' ? <School size={24} /> : r === 'Guru' ? <GraduationCap size={24} /> : <User size={24} />}
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="font-black text-blue-900 text-lg leading-none">{r}</span>
                                                        <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest leading-none">PILIH PERAN</span>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Input Field */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-400 uppercase tracking-wider ml-1">
                                    {role === 'Siswa' ? 'Nomor Induk Siswa' : `Email ${role}`}
                                </label>
                                <div className="relative group">
                                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors
                                        ${currentColor === 'blue' ? 'text-blue-500' : currentColor === 'indigo' ? 'text-indigo-500' : 'text-sky-500'}`}>
                                        {role === 'Siswa' ? <User size={20} /> : <Mail size={20} />}
                                    </div>
                                    <input
                                        type={role === 'Siswa' ? 'text' : 'email'}
                                        name={role === 'Siswa' ? 'nis' : 'email'}
                                        className={`w-full h-14 pl-12 pr-4 bg-white border-2 rounded-2xl focus:outline-none focus:ring-0 transition-all font-bold text-blue-900 placeholder:text-blue-300 text-base shadow-sm
                                            ${currentColor === 'blue' ? 'border-blue-100 focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100' :
                                                currentColor === 'indigo' ? 'border-indigo-100 focus:border-indigo-400 focus:shadow-lg focus:shadow-indigo-100' :
                                                    'border-sky-100 focus:border-sky-400 focus:shadow-lg focus:shadow-sky-100'}`}
                                        placeholder={role === 'Siswa' ? 'Contoh: 12345' : 'nama@sekolah.sch.id'}
                                        value={role === 'Siswa' ? formData.nis : formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className={`w-full h-14 text-white font-black rounded-2xl shadow-lg transition-all text-lg mt-2 transform hover:-translate-y-1 hover:shadow-xl active:translate-y-0 active:scale-[0.98] flex items-center justify-center gap-2
                                    ${role === 'Admin' ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-blue-200' :
                                        role === 'Guru' ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 shadow-indigo-200' :
                                            'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 shadow-sky-200'}`}
                            >
                                <span>Masuk Sekarang</span>
                                <Rocket size={20} className="animate-bounce" />
                            </button>
                        </form>

                        {/* Footer Link */}
                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setShowAboutModal(true)}
                                type="button"
                                className="text-xs font-bold text-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-2 mx-auto group"
                            >
                                <Info size={14} className="text-blue-400 group-hover:text-blue-600" />
                                <span className="group-hover:underline decoration-2 underline-offset-2">Tentang Aplikasi</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Elegant About App Modal (Inline) */}
            <AboutModal show={showAboutModal} onClose={() => setShowAboutModal(false)} />
        </div>
    );
};


export default LoginDesktop;
