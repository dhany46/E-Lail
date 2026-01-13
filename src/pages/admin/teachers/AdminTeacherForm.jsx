import React, { useState, useEffect, useRef } from 'react';
import { X, User, Mail, Shield, GraduationCap, Save, Check, ChevronDown, Hash, Camera, ZoomIn, ZoomOut, ImagePlus } from 'lucide-react';
import { getClasses } from '../../../services/studentDataService';

const CustomSelect = ({ label, value, options, onChange, icon: Icon, placeholder = 'Pilih' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <label className="text-[11px] font-bold text-slate-700 mb-1.5 block ml-1">{label}</label>
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-full h-11 bg-slate-50 border border-slate-200 text-[13px] font-semibold rounded-2xl ${Icon ? 'pl-11' : 'pl-4'} pr-10 text-left transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none flex items-center ${value ? 'text-slate-800' : 'text-slate-400 font-normal'}`}
                >
                    <div className="flex items-center gap-2 w-full min-w-0">
                        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />}
                        <span className="truncate whitespace-nowrap">{value || placeholder}</span>
                    </div>
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ChevronDown size={16} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} strokeWidth={2.5} />
                    </div>
                </button>

                {isOpen && (
                    <div
                        className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[120] max-h-48 overflow-y-auto overscroll-contain animate-in fade-in slide-in-from-bottom-2 duration-200"
                    >
                        {options.map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => {
                                    onChange(option);
                                    setIsOpen(false);
                                }}
                                className={`w-full text-left px-5 py-3 text-[13px] font-semibold transition-colors flex items-center justify-between ${value === option ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                {option}
                                {value === option && <Check size={16} className="text-blue-600" />}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const TeacherForm = ({ isOpen, onClose, teacherData, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        niy: '',
        role: 'Guru Kelas',
        class: '',
        photo: '',
    });
    const [availableClasses, setAvailableClasses] = useState([]);

    // Photo States
    const [isCompressing, setIsCompressing] = useState(false);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [cropImageSrc, setCropImageSrc] = useState(null);
    const [cropScale, setCropScale] = useState(1);
    const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const fileInputRef = useRef(null);
    const cropAreaRef = useRef(null);
    const handlersRef = useRef({});

    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            document.body.classList.add('modal-open');
        } else {
            document.body.style.overflow = '';
            document.body.classList.remove('modal-open');
        }
        return () => {
            document.body.style.overflow = '';
            document.body.classList.remove('modal-open');
        };
    }, [isOpen]);

    useEffect(() => {
        const loadClasses = async () => {
            try {
                const classes = await getClasses();
                const classNames = (classes || [])
                    .sort((a, b) => {
                        const levelA = parseInt(a.name) || 0;
                        const levelB = parseInt(b.name) || 0;
                        if (levelA !== levelB) return levelA - levelB;
                        return a.name.localeCompare(b.name);
                    })
                    .map(c => c.name);
                setAvailableClasses(classNames);
            } catch (error) {
                console.error('Error loading classes:', error);
                setAvailableClasses([]);
            }
        };
        if (isOpen) {
            loadClasses();
        }
    }, [isOpen]);

    useEffect(() => {
        if (teacherData) {
            setFormData({
                name: teacherData.name || '',
                email: teacherData.email || '',
                niy: teacherData.niy || '',
                role: teacherData.role || 'Guru Kelas',
                class: teacherData.class || '',
                photo: teacherData.photo || '',
                id: teacherData.id
            });
        } else {
            setFormData({
                name: '',
                email: '',
                niy: '',
                role: 'Guru Kelas',
                class: '',
                photo: '',
            });
        }
    }, [teacherData, isOpen]);

    // File Upload Handler
    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('Ukuran foto terlalu besar (Maks 5MB)');
            return;
        }

        setIsCompressing(true);
        const reader = new FileReader();
        reader.onload = (event) => {
            setCropImageSrc(event.target.result);
            setCropScale(1);
            setCropPosition({ x: 0, y: 0 });
            setIsCropModalOpen(true);
            setIsCompressing(false);
            e.target.value = '';
        };
        reader.readAsDataURL(file);
    };

    // Pan Handlers for Crop
    const handlePointerDown = (e) => {
        if (e.cancelable !== false) e.preventDefault();
        setIsDragging(true);
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        setDragStart({ x: clientX - cropPosition.x, y: clientY - cropPosition.y });
    };

    const handlePointerMove = (e) => {
        if (!isDragging) return;
        if (e.cancelable !== false) e.preventDefault();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        setCropPosition({
            x: clientX - dragStart.x,
            y: clientY - dragStart.y
        });
    };

    const handlePointerUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        handlersRef.current = { handlePointerDown, handlePointerMove, handlePointerUp };
    });

    useEffect(() => {
        if (!isCropModalOpen) return;
        const node = cropAreaRef.current;
        if (!node) return;

        const onTouchStart = (e) => handlersRef.current.handlePointerDown(e);
        const onTouchMove = (e) => handlersRef.current.handlePointerMove(e);
        const onTouchEnd = (e) => handlersRef.current.handlePointerUp(e);

        node.addEventListener('touchstart', onTouchStart, { passive: false });
        node.addEventListener('touchmove', onTouchMove, { passive: false });
        node.addEventListener('touchend', onTouchEnd, { passive: false });
        node.addEventListener('touchcancel', onTouchEnd, { passive: false });

        return () => {
            node.removeEventListener('touchstart', onTouchStart);
            node.removeEventListener('touchmove', onTouchMove);
            node.removeEventListener('touchend', onTouchEnd);
            node.removeEventListener('touchcancel', onTouchEnd);
        };
    }, [isCropModalOpen]);

    const handleCropComplete = async () => {
        setIsCompressing(true);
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
        const ratio = size / 280;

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
        setFormData(prev => ({ ...prev, photo: finalBase64 }));
        setIsCropModalOpen(false);
        setIsCompressing(false);
    };

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <>
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] transition-opacity"
                    onClick={onClose}
                ></div>

                {/* Modal Container - Matched to Student Size */}
                <div className="relative w-full max-w-[320px] bg-white rounded-[1.5rem] shadow-2xl p-5 animate-in fade-in zoom-in-95 duration-300 scale-100 max-h-[90vh] overflow-y-auto scrollbar-hide">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h3 className="text-lg font-black text-slate-800 tracking-tight">
                                {teacherData ? 'Edit Guru' : 'Guru Baru'}
                            </h3>
                            <p className="text-xs text-slate-400 font-medium leading-none mt-1">Lengkapi informasi berikut.</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="size-8 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-colors shadow-sm border border-slate-100"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Photo Upload Section */}
                        <div className="flex justify-center mb-6">
                            <div className="relative">
                                <div
                                    onClick={() => !isCompressing && fileInputRef.current?.click()}
                                    className={`size-20 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-105 overflow-hidden ${formData.photo ? 'ring-4 ring-blue-100' : 'bg-gradient-to-br from-slate-100 to-slate-200 border-2 border-dashed border-slate-300 hover:border-blue-400'} ${isCompressing ? 'opacity-50 cursor-wait' : ''}`}
                                >
                                    {isCompressing ? (
                                        <div className="animate-spin size-8 border-3 border-blue-500 border-t-transparent rounded-full"></div>
                                    ) : formData.photo ? (
                                        <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={32} className="text-slate-400" />
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => !isCompressing && fileInputRef.current?.click()}
                                    disabled={isCompressing}
                                    className="absolute -bottom-1 -right-1 size-8 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    <Camera size={14} />
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoUpload}
                                    className="hidden"
                                />
                            </div>
                        </div>

                        {/* NIY Input */}
                        <div>
                            <label className="text-[11px] font-bold text-slate-700 mb-1 block">NIY (Employee ID)</label>
                            <div className="relative group">
                                <Hash className="absolute left-3 top-2.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
                                <input
                                    required
                                    type="text"
                                    value={formData.niy}
                                    onChange={(e) => setFormData({ ...formData, niy: e.target.value })}
                                    placeholder="Nomor Induk Yayasan"
                                    className="w-full h-9 bg-slate-50 border border-slate-200 text-slate-800 text-base font-semibold rounded-xl pl-9 pr-3 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                />
                            </div>
                        </div>

                        {/* Name Input */}
                        <div>
                            <label className="text-[11px] font-bold text-slate-700 mb-1 block">Nama Lengkap</label>
                            <div className="relative group">
                                <User className="absolute left-3 top-2.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
                                <input
                                    required
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Nama lengkap guru"
                                    className="w-full h-9 bg-slate-50 border border-slate-200 text-slate-800 text-base font-semibold rounded-xl pl-9 pr-3 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                />
                            </div>
                        </div>

                        {/* Email Input */}
                        <div>
                            <label className="text-[11px] font-bold text-slate-700 mb-1 block">Email (untuk Login)</label>
                            <div className="relative group">
                                <Mail className="absolute left-3 top-2.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
                                <input
                                    required
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="email@contoh.com"
                                    className="w-full h-9 bg-slate-50 border border-slate-200 text-slate-800 text-base font-semibold rounded-xl pl-9 pr-3 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                />
                            </div>
                        </div>

                        {/* Role & Class Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <CustomSelect
                                label="Peran"
                                value={formData.role}
                                options={['Wali Kelas', 'Guru Kelas', 'Guru Mapel']}
                                onChange={(val) => setFormData({ ...formData, role: val })}
                                icon={Shield}
                            />
                            <CustomSelect
                                label="Kelas"
                                value={formData.class}
                                options={['', ...availableClasses]}
                                onChange={(val) => setFormData({ ...formData, class: val })}
                                icon={GraduationCap}
                                placeholder="Tidak ada"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 active:scale-95 transition-all flex items-center justify-center gap-2 text-[14px]"
                            >
                                <Save size={18} />
                                {teacherData ? 'Simpan Perubahan' : 'Tambah Guru'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Crop Modal */}
            {isCropModalOpen && cropImageSrc && (
                <div className="fixed inset-0 z-[140] bg-black/95 flex flex-col animate-in fade-in duration-300">
                    <div className="flex justify-between items-center p-6 text-white pt-10">
                        <div>
                            <h3 className="text-xl font-bold tracking-tight">Sesuaikan Foto</h3>
                            <p className="text-white/50 text-xs font-medium uppercase tracking-wider mt-1">Geser & Zoom untuk Atur Posisi</p>
                        </div>
                        <button onClick={() => setIsCropModalOpen(false)} className="size-11 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all active:scale-90">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-4">
                        <div
                            ref={cropAreaRef}
                            className="relative size-[280px] rounded-full border-[4px] border-white/40 shadow-[0_0_0_9999px_rgba(0,0,0,0.85)] z-10 overflow-hidden cursor-move touch-none"
                            onMouseDown={handlePointerDown}
                            onMouseMove={handlePointerMove}
                            onMouseUp={handlePointerUp}
                            onMouseLeave={handlePointerUp}
                        >
                            <img
                                src={cropImageSrc}
                                alt="Crop Target"
                                draggable={false}
                                className="absolute max-w-none origin-center select-none"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${cropPosition.x}px, ${cropPosition.y}px) scale(${cropScale})`,
                                    left: '50%',
                                    top: '50%',
                                    height: 'auto',
                                    width: '100%',
                                    minWidth: '280px',
                                    minHeight: '280px'
                                }}
                            />
                        </div>
                    </div>

                    <div className="w-full max-w-sm mx-auto space-y-8 p-8 pb-12">
                        <div className="flex items-center gap-5">
                            <ZoomOut size={22} className="text-white/40" />
                            <input
                                type="range"
                                min="1"
                                max="3"
                                step="0.1"
                                value={cropScale}
                                onChange={(e) => setCropScale(parseFloat(e.target.value))}
                                className="flex-1 h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-xl"
                            />
                            <ZoomIn size={22} className="text-white/40" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setIsCropModalOpen(false)}
                                className="h-14 rounded-2xl bg-white/10 text-white font-bold text-base hover:bg-white/20 transition-all active:scale-95"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleCropComplete}
                                className="h-14 rounded-2xl bg-blue-600 text-white font-black text-base hover:bg-blue-500 transition-all flex items-center justify-center gap-2 shadow-[0_8px_25px_-5px_rgba(37,99,235,0.4)] active:scale-95"
                            >
                                <Check size={22} strokeWidth={3} />
                                Gunakan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TeacherForm;
