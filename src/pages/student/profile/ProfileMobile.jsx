import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaExclamationTriangle, FaCheckCircle, FaTrash, FaHourglassHalf } from "react-icons/fa";
import { BookOpen, User, Mail, Sparkles, Phone, Camera, ZoomIn, ZoomOut, Check, X } from 'lucide-react';
import { useAuth } from '../../../context/auth/AuthContext';
import StudentHeader from '../../../components/student/header/StudentHeader';
import AboutModal from '../../../components/ui/modals/AboutModal';
import { formatToTitleCase } from '../../../utils/textUtils';
import { fetchActivities } from '../../../services/activityService';
import { getClasses, updateStudent } from '../../../services/studentDataService';
import { uploadStudentPhoto, deleteStudentPhoto } from '../../../services/storageService';
import { getStudentMessages } from '../../../services/messageService';

import ConfirmModal from '../../../components/ui/modals/ConfirmModal';

// ... (ConfirmModal code same) ...

const ProfileMobile = () => {
    const navigate = useNavigate();
    const { logout, user, updateUserPhoto } = useAuth();
    const [activities, setActivities] = useState([]);
    const [stats, setStats] = useState({
        totalPoints: 0,
        totalActivities: 0,
        pointsIn: 0,
        pointsOut: 0,
        academicYearLabel: ''
    });
    const [classes, setClasses] = useState([]);
    const [messages, setMessages] = useState([]);

    // Missing Refs
    const fileInputRef = useRef(null);
    const cropAreaRef = useRef(null);

    // Missing State
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [cropImageSrc, setCropImageSrc] = useState(null);
    const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
    const [cropScale, setCropScale] = useState(1);
    const [isCompressing, setIsCompressing] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    // Placeholder handlers to prevent crashing if not defined in truncated view
    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setCropImageSrc(reader.result);
                setCropPosition({ x: 0, y: 0 });
                setCropScale(1);
                setIsCropModalOpen(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDragStart = (e) => {
        setIsDragging(true);
        const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;
        setDragStart({ x: clientX - cropPosition.x, y: clientY - cropPosition.y });
    };

    const handleDragMove = (e) => {
        if (!isDragging) return;
        const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;
        setCropPosition({
            x: clientX - dragStart.x,
            y: clientY - dragStart.y
        });
    };

    const handleDragEnd = () => {
        setIsDragging(false);
    };

    const handleCropComplete = async () => {
        if (!cropImageSrc) return;

        setIsCompressing(true);
        try {
            const img = new Image();
            img.src = cropImageSrc;
            await new Promise(resolve => { img.onload = resolve; });

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const size = 300; // Final size

            canvas.width = size;
            canvas.height = size;

            // Fill white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            // Calculate source rectangle based on crop view
            const scale = cropScale;
            const x = cropPosition.x;
            const y = cropPosition.y;

            // The crop view is circular (260px in ProfileMobile), centered.
            // We need to map the view's center crop to the image.
            // Viewport is 260px, Canvas is 300px.
            const ratio = size / 260;

            ctx.save();
            ctx.translate(size / 2, size / 2);
            ctx.translate(x * ratio, y * ratio);
            ctx.scale(scale, scale);

            // Draw image centered at origin
            // Maintain aspect ratio
            const aspect = img.width / img.height;
            let drawWidth, drawHeight;

            if (aspect > 1) {
                drawHeight = size;
                drawWidth = size * aspect;
            } else {
                drawWidth = size;
                drawHeight = size / aspect;
            }

            ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
            ctx.restore();

            const finalBase64 = canvas.toDataURL('image/jpeg', 0.8);

            // 1. Upload to Storage
            const newPhotoUrl = await uploadStudentPhoto(finalBase64, user.nis);

            // 2. Update Database
            const result = await updateStudent(user.id, { photo: newPhotoUrl });

            if (result.success) {
                // 3. Update Local State (AuthContext)
                const oldPhotoUrl = user.photo;
                await updateUserPhoto(newPhotoUrl);

                // 4. Delete Old Photo (if exists and different)
                if (oldPhotoUrl && oldPhotoUrl !== newPhotoUrl) {
                    // Check if old photo is a storage URL
                    if (oldPhotoUrl.includes('student-photos')) {
                        await deleteStudentPhoto(oldPhotoUrl);
                    }
                }

                setIsCropModalOpen(false);
            } else {
                alert("Gagal menyimpan ke database: " + result.error);
            }

        } catch (error) {
            console.error("Profile Upload Error:", error);
            alert("Gagal mengupload foto");
        } finally {
            setIsCompressing(false);
        }
    };

    useEffect(() => {
        const loadProfileData = async () => {
            // Load activities for current student only
            const result = await fetchActivities(user?.id || user?.nis, { limit: 500, offset: 0 });
            const allActivities = result.activities || [];
            setActivities(allActivities);

            // Load classes for styling
            const loadedClasses = await getClasses();
            setClasses(loadedClasses);

            const today = new Date();
            const year = today.getFullYear();
            const month = today.getMonth(); // 0-11

            // Semester & Academic Year Logic
            let semesterStart, semesterEnd, semesterLabel, academicYearLabel;

            if (month >= 6) { // Jul - Dec (Semester 1)
                semesterStart = new Date(`${year}-07-01`);
                semesterEnd = new Date(`${year}-12-31`);
                semesterLabel = "Semester 1";
                academicYearLabel = `${year}/${year + 1}`;
            } else { // Jan - Jun (Semester 2)
                semesterStart = new Date(`${year}-01-01`);
                semesterEnd = new Date(`${year}-06-30`);
                semesterLabel = "Semester 2";
                academicYearLabel = `${year - 1}/${year}`;
            }

            // Filter activities for CURRENT SEMESTER only
            const semesterActivities = allActivities.filter(a => {
                const activityDate = new Date(a.rawDate);
                return activityDate >= semesterStart && activityDate <= semesterEnd;
            });

            // Calculate stats - Filter by official status for points
            const verifiedSemesterActivities = semesterActivities.filter(a => a.status === 'Terverifikasi' || a.status === 'Disetujui');

            const totalPoints = verifiedSemesterActivities.reduce((sum, a) => sum + (a.points || 0), 0);
            const pointsIn = verifiedSemesterActivities.filter(a => (a.points || 0) > 0).reduce((sum, a) => sum + a.points, 0);
            const pointsOut = verifiedSemesterActivities.filter(a => (a.points || 0) < 0).reduce((sum, a) => sum + Math.abs(a.points), 0);

            setStats({
                totalPoints,
                totalActivities: semesterActivities.length, // Still show all activities in count
                pointsIn,
                pointsOut,
                semesterLabel,
                academicYearLabel
            });
        };

        loadProfileData();

        // Fetch teacher messages
        const fetchMessages = async () => {
            if (!user) return;
            const studentId = user?.id || user?.nis || user?.student_id;
            let className = user?.class || user?.className || user?.class_name || user?.kelas;

            // If only class_id exists, fetch the class name from Supabase
            if (!className && user?.class_id) {
                const { supabase } = await import('../../../lib/supabaseClient');
                const { data: classData } = await supabase
                    .from('classes')
                    .select('name')
                    .eq('id', user.class_id)
                    .single();
                className = classData?.name;
            }

            if (studentId && className) {
                const msgs = await getStudentMessages(studentId, className);
                setMessages(msgs);
            }
        };
        fetchMessages();
    }, [user]);

    const getLevel = (points) => {
        if (points >= 2000) return { level: 6, name: "Santri Teladan", nextLevel: 2500 };
        if (points >= 1500) return { level: 5, name: "Mujahid Cilik", nextLevel: 2000 };
        if (points >= 1000) return { level: 4, name: "Rajin Ibadah", nextLevel: 1500 };
        if (points >= 500) return { level: 3, name: "Pemula Taat", nextLevel: 1000 };
        if (points >= 200) return { level: 2, name: "Belajar Istiqomah", nextLevel: 500 };
        return { level: 1, name: "Pemula", nextLevel: 200 };
    };

    const levelInfo = getLevel(stats.totalPoints);

    // Badges logic (using mock data for structure mostly)
    const badges = [
        { id: 1, name: "Rajin Sholat", icon: "🕌", color: "bg-gradient-to-br from-amber-400 to-orange-500", locked: stats.totalActivities < 5 },
        { id: 2, name: "Pecinta Quran", icon: "📖", color: "bg-gradient-to-br from-blue-400 to-blue-600", locked: activities.filter(a => a.icon === 'menu_book').length < 3 },
        { id: 3, name: "Dermawan", icon: "💝", color: "bg-gradient-to-br from-pink-400 to-rose-500", locked: activities.filter(a => a.icon === 'volunteer_activism').length < 3 },
        { id: 4, name: "Shubuh Warrior", icon: "🌅", color: "bg-gradient-to-br from-purple-400 to-indigo-500", locked: true }, // Extra mock badge for scroll demo
    ];



    return (
        <div className="h-[100dvh] bg-[#EEF7FF] font-sans relative overflow-hidden notranslate" translate="no">
            {/* Main Scrollable Content */}
            <div className="h-full overflow-y-auto scrollbar-hide scroll-smooth pb-40">
                {/* Smooth Background Gradient Decoration */}
                <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none z-0"></div>

                {/* Header - Native Style */}
                <div className="relative">
                    <StudentHeader
                        user={user}
                        variant="profile"
                        title={`👋 Hai ${formatToTitleCase(user?.name) || 'Siswa'}!`}
                        subtitle="Ini profil dan pencapaianmu. ✨"
                    />
                </div>

                <div className="px-5 mt-6 space-y-6 relative z-10">

                    {/* Profile Card - Large & Clean */}
                    <div className="flex flex-col items-center">
                        <div className="relative mb-3 group">
                            <div
                                className="w-28 h-28 rounded-full bg-gradient-to-br from-primary to-emerald-400 shadow-xl shadow-primary/20 ring-4 ring-white relative z-10 overflow-hidden cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {user?.photo ? (
                                    <img src={user.photo} alt={user?.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className={`w-full h-full bg-gradient-to-br ${user?.color || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white font-bold text-3xl`}>
                                        {user?.initials || user?.name?.substring(0, 2).toUpperCase() || 'S'}
                                    </div>
                                )}
                                {/* Hover overlay */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Camera size={24} className="text-white" />
                                </div>
                            </div>
                            {/* Camera Button */}
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-1 -right-1 bg-blue-500 p-2 rounded-full z-20 shadow-lg shadow-blue-200 active:scale-95 transition-transform border-2 border-white"
                            >
                                <Camera size={14} className="text-white" />
                            </button>
                            {/* Hidden file input */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                className="hidden"
                                onChange={handlePhotoUpload}
                            />
                        </div>

                        <h2 className="text-xl font-extrabold text-slate-900 text-center tracking-tight mb-2">{formatToTitleCase(user?.name) || 'Nama Siswa'}</h2>
                        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                            {/* Class Badge */}
                            <div className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm border ${(() => {
                                const className = user?.class || '';
                                const level = className.match(/\d+/) ? className.match(/\d+/)[0] : 'other';
                                const colors = {
                                    '1': 'bg-blue-50 border-blue-100 text-blue-600',
                                    '2': 'bg-emerald-50 border-emerald-100 text-emerald-600',
                                    '3': 'bg-amber-50 border-amber-100 text-amber-600',
                                    '4': 'bg-rose-50 border-rose-100 text-rose-600',
                                    '5': 'bg-violet-50 border-violet-100 text-violet-600',
                                    '6': 'bg-cyan-50 border-cyan-100 text-cyan-600',
                                    'other': 'bg-slate-50 border-slate-100 text-slate-600'
                                };
                                return colors[level] || colors['other'];
                            })()}`}>
                                <span className="material-symbols-outlined text-xs">school</span>
                                <span className="text-[10px] font-bold tracking-tight">Kelas {user?.class || '-'}</span>
                            </div>

                            {/* NIS Badge */}
                            <div className="px-2.5 py-1 rounded-full bg-slate-800 text-white flex items-center gap-1.5 shadow-md shadow-slate-200 border border-slate-700">
                                <span className="material-symbols-outlined text-xs">id_card</span>
                                <span className="text-[10px] font-bold tracking-tight">NIS : {user?.nis || '-'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Total Points Card - Mobile Dashboard Style */}
                    {/* Total Points Card - Mobile Dashboard Style */}
                    <div className="bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
                        {/* White glow effects */}
                        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-white/30 to-transparent rounded-full -mr-20 -mt-20"></div>
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-white/20 to-transparent rounded-full -ml-16 -mb-16"></div>
                        <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>

                        {/* Decorative Stars with floating animation */}
                        <div className="absolute -bottom-4 right-8 text-[5rem] opacity-10 rotate-12 text-yellow-200 pointer-events-none animate-bounce" style={{ animationDuration: '4s' }}>
                            ★
                        </div>
                        <div className="absolute bottom-8 right-16 text-[2rem] opacity-15 -rotate-6 text-yellow-200 pointer-events-none animate-bounce" style={{ animationDuration: '3s', animationDelay: '0.5s' }}>
                            ★
                        </div>
                        <div className="absolute bottom-2 right-24 text-[1.5rem] opacity-10 rotate-3 text-yellow-200 pointer-events-none animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '1s' }}>
                            ★
                        </div>

                        {(() => {
                            // Embedded Level Logic akin to Dashboard
                            const levelThresholds = [0, 100, 300, 600, 1000, 1500];
                            const levelNames = ['Pemula', 'Rajin', 'Bintang Ibadah', 'Mujahid', 'Hafidz Cilik', 'Master'];
                            const levelBadges = ['🌱', '⭐', '🌟', '🏅', '🏆', '👑'];

                            let currentLevel = 0;
                            for (let i = levelThresholds.length - 1; i >= 0; i--) {
                                if (stats.totalPoints >= levelThresholds[i]) {
                                    currentLevel = i;
                                    break;
                                }
                            }

                            const levelName = levelNames[currentLevel];
                            // const levelBadge = levelBadges[currentLevel]; // Unused variable removed

                            const currentThreshold = levelThresholds[currentLevel];
                            const nextThreshold = levelThresholds[Math.min(currentLevel + 1, levelThresholds.length - 1)];
                            const pointsInLevel = stats.totalPoints - currentThreshold;
                            const pointsNeeded = nextThreshold - currentThreshold;
                            const progressPercent = pointsNeeded > 0 ? Math.min((pointsInLevel / pointsNeeded) * 100, 100) : 100;

                            return (
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs text-blue-100 font-medium mb-1">Total Poin Kamu</p>
                                            <h1 className="text-4xl font-black text-white flex items-center gap-2">
                                                {stats.totalPoints.toLocaleString()} <span className="text-amber-300 text-3xl">★</span>
                                            </h1>
                                        </div>
                                        {/* Academic Year Badge */}
                                        <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-sm flex items-center gap-2">
                                            <div className="size-6 rounded-full bg-white/20 flex items-center justify-center">
                                                <span className={`material-symbols-outlined notranslate text-sm ${isAnimating ? 'animate-bounce' : ''}`}>school</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-blue-50 font-bold leading-none">{stats.semesterLabel || 'Semester'}</span>
                                                <span className="text-[10px] font-bold text-white leading-none">{stats.academicYearLabel}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Level badge */}
                                    <div className="mt-3 mb-3">
                                        <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full">
                                            <span className="text-sm">🏆</span>
                                            <span className="text-xs font-bold text-white">Level: {levelName}</span>
                                        </div>
                                    </div>

                                    {/* Progress bar to next level */}
                                    <div className="relative">
                                        <div className="bg-blue-900/30 rounded-full h-3.5 overflow-hidden border border-white/10">
                                            <div
                                                className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 h-full rounded-full transition-all duration-700 ease-out"
                                                style={{ width: `${progressPercent}%` }}
                                            ></div>
                                        </div>
                                        {/* Star indicator at end */}
                                        {progressPercent === 100 && (
                                            <div className="absolute -right-1 -top-1.5 text-base animate-bounce">⭐</div>
                                        )}
                                    </div>
                                    <div className="flex justify-between items-center mt-1.5">
                                        <span className="text-[10px] text-blue-100">{pointsInLevel} / {pointsNeeded} ke level berikutnya</span>
                                        <span className="text-[10px] text-blue-100 font-bold">{Math.round(progressPercent)}%</span>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Statistics Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        {/* Prestasi Card - Vibrant Green */}
                        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-3.5 rounded-3xl flex items-center gap-2.5 relative overflow-hidden shadow-lg shadow-emerald-200/50 active:scale-[0.98] transition-all group">
                            <div className="absolute right-0 top-0 w-20 h-20 bg-white/20 rounded-full -mr-8 -mt-8 blur-sm"></div>
                            <div className="absolute bottom-0 left-0 w-12 h-12 bg-black/5 rounded-full -ml-4 -mb-4"></div>

                            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/20 shrink-0 z-10">
                                <span className="text-2xl filter drop-shadow-sm transform group-hover:scale-110 transition-transform">🏆</span>
                            </div>

                            <div className="flex flex-col z-10 min-w-0">
                                <span className="text-[9px] font-bold text-emerald-50 uppercase tracking-wider truncate opacity-90">Prestasi</span>
                                <span className="text-xl font-black text-white leading-none tracking-tight drop-shadow-sm">+{stats.pointsIn}</span>
                            </div>
                        </div>

                        {/* Pelanggaran Card - Vibrant Red */}
                        <div className="bg-gradient-to-br from-rose-500 to-orange-500 p-3.5 rounded-3xl flex items-center gap-2.5 relative overflow-hidden shadow-lg shadow-rose-200/50 active:scale-[0.98] transition-all group">
                            <div className="absolute right-0 top-0 w-20 h-20 bg-white/20 rounded-full -mr-8 -mt-8 blur-sm"></div>
                            <div className="absolute bottom-0 left-0 w-12 h-12 bg-black/5 rounded-full -ml-4 -mb-4"></div>

                            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/20 shrink-0 z-10">
                                <span className="text-2xl filter drop-shadow-sm transform group-hover:scale-110 transition-transform">⚠️</span>
                            </div>

                            <div className="flex flex-col z-10 min-w-0">
                                <span className="text-[9px] font-bold text-rose-50 uppercase tracking-wider truncate opacity-90">Pelanggaran</span>
                                <span className="text-xl font-black text-white leading-none tracking-tight drop-shadow-sm">-{stats.pointsOut}</span>
                            </div>
                        </div>
                    </div>

                    {/* Catatan Guru Section */}
                    {messages.length > 0 && (
                        <div>
                            {/* Section Title */}
                            <div className="flex items-center gap-2.5 mb-3 px-1">
                                <div className="size-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                                    <span className="material-symbols-outlined notranslate text-lg">chat</span>
                                </div>
                                <h3 className="text-[15px] font-bold text-slate-800">Catatan Guru</h3>
                            </div>

                            {/* Messages Card */}
                            <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
                                {/* Broadcast Messages */}
                                {messages.filter(m => m.target_type === 'class').slice(0, 1).map((msg, idx) => (
                                    <div key={`broadcast-${idx}`} className="flex gap-3.5 px-4 py-4 border-b border-slate-100/80">
                                        <div className="size-11 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 shadow-sm">
                                            <span className="material-symbols-outlined text-white text-lg">campaign</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1.5">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <p className="text-[14px] font-bold text-slate-800">Pengumuman Kelas</p>
                                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-blue-600 bg-blue-100">Untuk Kelas</span>
                                                </div>
                                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">
                                                    {new Date(msg.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                </p>
                                            </div>
                                            <p className="text-[12px] text-slate-600 leading-relaxed">{msg.content} 📖</p>
                                        </div>
                                    </div>
                                ))}

                                {/* Personal Messages */}
                                {messages.filter(m => m.target_type === 'student').slice(0, 1).map((msg, idx) => (
                                    <div key={`personal-${idx}`} className="flex gap-3.5 px-4 py-4">
                                        <div className="size-11 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                                            <span className="material-symbols-outlined text-white text-lg">mail</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1.5">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <p className="text-[14px] font-bold text-slate-800">Pesan Untukmu</p>
                                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-indigo-600 bg-indigo-100">Personal</span>
                                                </div>
                                                <p className="text-[11px] text-blue-500 font-medium whitespace-nowrap shrink-0">
                                                    {new Date(msg.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                </p>
                                            </div>
                                            <p className="text-[12px] text-slate-600 leading-relaxed">{msg.content} 📖</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Badges Section */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                            <h3 className="font-bold text-gray-900 text-sm">Koleksi Badge</h3>
                            <span className="text-[10px] font-semibold text-gray-500">{badges.filter(b => !b.locked).length} / {badges.length} Terbuka</span>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-5 px-5">
                            {badges.map((badge) => (
                                <div key={badge.id} className={`flex-shrink-0 flex flex-col items-center gap-1.5 w-[64px] ${badge.locked ? 'opacity-50 grayscale' : ''}`}>
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-sm border border-gray-100 ${badge.locked ? 'bg-gray-100' : 'bg-white'}`}>
                                        <span className="text-2xl">{badge.locked ? '🔒' : badge.icon}</span>
                                    </div>
                                    <span className="text-[9px] font-medium text-center text-gray-600 leading-tight line-clamp-2">
                                        {badge.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Menu List - Split Sections */}
                    <div className="space-y-4">
                        {/* Section 1: Main Features */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                                <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Aktivitas</h3>
                            </div>
                            <div>
                                <div
                                    onClick={() => navigate('/student/input')}
                                    className="flex items-center justify-between p-4 border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-lg">edit_square</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-800">Catat Ibadah</span>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-400 text-lg">chevron_right</span>
                                </div>
                                <div
                                    onClick={() => navigate('/student/history')}
                                    className="flex items-center justify-between p-4 border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-lg">history_edu</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-800">Riwayat Ibadah</span>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-400 text-lg">chevron_right</span>
                                </div>

                                <div
                                    onClick={() => navigate('/student/leaderboard')}
                                    className="flex items-center justify-between p-4 active:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-yellow-50 text-yellow-500 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-lg">military_tech</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-800">Leaderboard</span>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-400 text-lg">chevron_right</span>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Others */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                                <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Lainnya</h3>
                            </div>
                            <div>
                                <div
                                    onClick={() => navigate('/student/help')}
                                    className="flex items-center justify-between p-4 border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-lg">contact_support</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-800">Bantuan</span>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-400 text-lg">chevron_right</span>
                                </div>

                                <div
                                    onClick={() => setShowAboutModal(true)}
                                    className="flex items-center justify-between p-4 border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-500 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-lg">info</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-800">Tentang Aplikasi</span>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-400 text-lg">chevron_right</span>
                                </div>

                                <div
                                    onClick={() => setShowLogoutModal(true)}
                                    className="flex items-center justify-between p-4 bg-red-50/50 hover:bg-red-50 transition-colors cursor-pointer group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center group-active:scale-95 transition-transform shadow-sm shadow-red-100">
                                            <span className="material-symbols-outlined text-lg">logout</span>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-red-600">Keluar Akun</h4>
                                            <p className="text-[10px] text-red-400 font-medium">Logout dari aplikasi</p>
                                        </div>
                                    </div>
                                    <span className="material-symbols-outlined text-red-300 group-hover:text-red-400 text-lg">chevron_right</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Confirm Logout Modal */}
                <ConfirmModal
                    isOpen={showLogoutModal}
                    onClose={() => setShowLogoutModal(false)}
                    onConfirm={() => {
                        logout();
                        navigate('/');
                    }}
                    title="Keluar Akun?"
                    message="Kamu akan kembali ke halaman login. Lanjutkan?"
                    confirmText="Ya, Keluar"
                    cancelText="Batal"
                    type="danger"
                />



                {/* About App Modal - Same as Login Page */}
                <AboutModal show={showAboutModal} onClose={() => setShowAboutModal(false)} />

                {/* Extra Spacer for Bottom Nav */}
                <div className="h-20 w-full"></div>
            </div>

            {/* Crop Modal - Using Portal to escape z-index stacking */}
            {isCropModalOpen && cropImageSrc && createPortal(
                <div className="fixed inset-0 z-[9999] bg-black/95 flex flex-col pt-8 pb-24 px-5">
                    <div className="flex justify-between items-center mb-4 text-white">
                        <h3 className="text-lg font-bold">Sesuaikan Foto</h3>
                        <button onClick={() => setIsCropModalOpen(false)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 active:scale-95 transition-transform">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
                        {/* Circular Mask Viewport */}
                        <div
                            ref={cropAreaRef}
                            className="relative size-[260px] rounded-full border-[4px] border-white/30 shadow-[0_0_0_9999px_rgba(0,0,0,0.7)] z-10 overflow-hidden cursor-move touch-none select-none"
                            onMouseDown={handleDragStart}
                            onMouseMove={handleDragMove}
                            onMouseUp={handleDragEnd}
                            onMouseLeave={handleDragEnd}
                            onTouchStart={handleDragStart}
                            onTouchMove={handleDragMove}
                            onTouchEnd={handleDragEnd}
                        >
                            <img
                                src={cropImageSrc}
                                alt="Crop Target"
                                draggable={false}
                                className="absolute max-w-none origin-center transition-transform duration-75 ease-out select-none"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${cropPosition.x}px, ${cropPosition.y}px) scale(${cropScale})`,
                                    left: '50%',
                                    top: '50%',
                                    height: 'auto',
                                    width: '100%',
                                    minWidth: '260px',
                                    minHeight: '260px'
                                }}
                            />
                        </div>
                        <p className="absolute bottom-2 text-white/50 text-xs font-medium z-20 pointer-events-none">
                            Geser untuk atur posisi
                        </p>
                    </div>

                    {/* Controls */}
                    <div className="w-full max-w-[320px] mx-auto space-y-4 pt-4">
                        <div className="flex items-center gap-4 px-2">
                            <ZoomOut size={20} className="text-white/60" />
                            <input
                                type="range"
                                min="1"
                                max="3"
                                step="0.1"
                                value={cropScale}
                                onChange={(e) => setCropScale(parseFloat(e.target.value))}
                                className="flex-1 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg"
                            />
                            <ZoomIn size={20} className="text-white/60" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setIsCropModalOpen(false)}
                                className="h-12 rounded-xl bg-slate-700 text-white font-bold text-sm hover:bg-slate-600 active:scale-95 transition-all"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleCropComplete}
                                disabled={isCompressing}
                                className="h-12 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-500 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 disabled:opacity-50"
                            >
                                {isCompressing ? (
                                    <span className="animate-spin">⏳</span>
                                ) : (
                                    <>
                                        <Check size={18} />
                                        Gunakan Foto
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

        </div>
    );
};

export default ProfileMobile;
