import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Camera, ZoomIn, ZoomOut, Check, X } from 'lucide-react';
import { useAuth } from '@/context/auth/AuthContext';
import { uploadTeacherPhoto, deleteTeacherPhoto } from '@/services/storageService';
import { updateTeacher } from '@/services/teacherDataService';
import AboutModal from '@/components/ui/modals/AboutModal';
import ConfirmModal from '@/components/ui/modals/ConfirmModal';

const SettingsMobile = () => {
    const { user, logout, updateUserPhoto } = useAuth();
    const navigate = useNavigate();

    // Photo upload states
    const fileInputRef = useRef(null);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [cropImageSrc, setCropImageSrc] = useState(null);
    const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
    const [cropScale, setCropScale] = useState(1);
    const [isCompressing, setIsCompressing] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [photoError, setPhotoError] = useState(false); // Track failed photo load

    // Drag states for crop
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const positionStartRef = useRef({ x: 0, y: 0 });

    // Get initials from name (e.g., "Wahyudin, M.Pd" -> "WM")
    const getInitials = (name) => {
        if (!name) return 'GU';
        // Remove titles and punctuation for cleaner initials
        const cleanName = name.replace(/[.,]/g, ' ').trim();
        const words = cleanName.split(/\s+/).filter(w => w.length > 0);
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    // Drag handlers for crop
    const handleDragStart = (clientX, clientY) => {
        setIsDragging(true);
        dragStartRef.current = { x: clientX, y: clientY };
        positionStartRef.current = { x: cropPosition.x, y: cropPosition.y };
    };

    const handleDragMove = (clientX, clientY) => {
        if (!isDragging) return;
        const deltaX = clientX - dragStartRef.current.x;
        const deltaY = clientY - dragStartRef.current.y;
        setCropPosition({
            x: positionStartRef.current.x + deltaX,
            y: positionStartRef.current.y + deltaY
        });
    };

    const handleDragEnd = () => {
        setIsDragging(false);
    };

    // Mouse event handlers
    const handleMouseDown = (e) => {
        e.preventDefault();
        handleDragStart(e.clientX, e.clientY);
    };

    const handleMouseMove = (e) => {
        handleDragMove(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
        handleDragEnd();
    };

    // Touch event handlers
    const handleTouchStart = (e) => {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            handleDragStart(touch.clientX, touch.clientY);
        }
    };

    const handleTouchMove = (e) => {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            handleDragMove(touch.clientX, touch.clientY);
        }
    };

    const handleTouchEnd = () => {
        handleDragEnd();
    };


    // Handle file selection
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

    // Handle crop complete and upload
    const handleCropComplete = async () => {
        if (!cropImageSrc) return;

        setIsCompressing(true);
        try {
            const img = new Image();
            img.src = cropImageSrc;
            await new Promise(resolve => { img.onload = resolve; });

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const size = 300;

            canvas.width = size;
            canvas.height = size;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            const scale = cropScale;
            const x = cropPosition.x;
            const y = cropPosition.y;
            const ratio = size / 260;

            ctx.save();
            ctx.translate(size / 2, size / 2);
            ctx.translate(x * ratio, y * ratio);
            ctx.scale(scale, scale);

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
            const newPhotoUrl = await uploadTeacherPhoto(finalBase64, user.id);

            // 2. Update Database
            const result = await updateTeacher(user.id, { photo: newPhotoUrl });

            if (result.success) {
                // 3. Update Local State (AuthContext)
                const oldPhotoUrl = user.photo;
                await updateUserPhoto(newPhotoUrl);

                // 4. Delete Old Photo (if exists)
                if (oldPhotoUrl && oldPhotoUrl !== newPhotoUrl && oldPhotoUrl.includes('student-photos')) {
                    await deleteTeacherPhoto(oldPhotoUrl);
                }

                setIsCropModalOpen(false);
            } else {
                alert("Gagal menyimpan ke database: " + result.error);
            }

        } catch (error) {
            console.error("Teacher Photo Upload Error:", error);
            alert("Gagal mengupload foto");
        } finally {
            setIsCompressing(false);
        }
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-1">
            {/* Header with Photo Upload */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4">
                    {/* Photo with upload button */}
                    <div className="relative group">
                        <div
                            className="size-20 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-2 ring-blue-100 cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {user.photo && !photoError ? (
                                <img
                                    src={user.photo}
                                    alt={user.name}
                                    className="w-full h-full object-cover"
                                    onError={() => setPhotoError(true)}
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-2xl">
                                    {getInitials(user.name)}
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
                            <Camera size={12} className="text-white" />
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
                    <div>
                        <h1 className="text-xl font-black text-gray-800 tracking-tight">{user.name}</h1>
                        <p className="text-sm font-bold text-blue-600">{user.role || 'Guru'}</p>
                        <p className="text-xs text-gray-400 mt-1 font-medium">{user.email}</p>
                    </div>
                </div>
            </div>

            {/* Menu Sections */}
            <div className="space-y-4">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                        <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Akun & Keamanan</h3>
                    </div>
                    <div>
                        <button
                            onClick={() => navigate('/teacher/edit-profile')}
                            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">person</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Edit Profil</h4>
                                    <p className="text-[10px] text-gray-500">Ubah nama dan foto profil</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                        <hr className="border-gray-50" />
                        <button
                            onClick={() => navigate('/teacher/change-password')}
                            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">lock</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Ganti Password</h4>
                                    <p className="text-[10px] text-gray-500">Perbarui kata sandi akun</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                        <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Lainnya</h3>
                    </div>
                    <div>
                        <button
                            onClick={() => navigate('/teacher/help')}
                            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">help</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Bantuan</h4>
                                    <p className="text-[10px] text-gray-500">Pusat bantuan dan panduan</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                        <hr className="border-gray-50" />
                        <button
                            onClick={() => setShowAboutModal(true)}
                            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-active:scale-95 transition-transform">
                                    <span className="material-symbols-outlined">info</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-gray-800">Tentang Aplikasi</h4>
                                    <p className="text-[10px] text-gray-500">Informasi versi dan pengembang</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                        </button>
                        <hr className="border-gray-50" />
                        <button
                            onClick={() => setShowLogoutModal(true)}
                            className="w-full p-4 flex items-center justify-between hover:bg-red-50/50 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center group-active:scale-95 transition-transform shadow-sm shadow-red-100">
                                    <span className="material-symbols-outlined">logout</span>
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-sm text-red-600">Keluar Akun</h4>
                                    <p className="text-[10px] text-red-400">Logout dari aplikasi</p>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-red-200">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>

            <AboutModal show={showAboutModal} onClose={() => setShowAboutModal(false)} />

            <ConfirmModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
                title="Keluar Akun?"
                message="Anda akan kembali ke halaman login. Lanjutkan?"
                confirmText="Ya, Keluar"
                cancelText="Batal"
                type="danger"
            />

            {/* Crop Modal - Using Portal */}
            {isCropModalOpen && cropImageSrc && createPortal(
                <div className="fixed inset-0 z-[9999] bg-black/95 flex flex-col pt-8 pb-24 px-5 animate-fade-in">
                    <div className="flex justify-between items-center mb-4 text-white">
                        <h3 className="text-lg font-bold">Sesuaikan Foto</h3>
                        <button onClick={() => setIsCropModalOpen(false)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 active:scale-95 transition-transform">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
                        {/* Circular Mask Viewport */}
                        <div
                            className="relative size-[260px] rounded-full border-[4px] border-white/30 shadow-[0_0_0_9999px_rgba(0,0,0,0.7)] z-10 overflow-hidden cursor-move touch-none select-none"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                        >
                            <img
                                src={cropImageSrc}
                                alt="Crop Target"
                                draggable={false}
                                className={`absolute max-w-none origin-center select-none pointer-events-none ${isDragging ? '' : 'transition-transform duration-75 ease-out'}`}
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

export default SettingsMobile;

