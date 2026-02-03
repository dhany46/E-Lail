import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, ChevronDown, ChevronUp, Mail, Shield, GraduationCap, Pencil, Hash } from 'lucide-react';
import AdminTeacherForm from './AdminTeacherForm';
import { getTeachers, addTeacher, updateTeacher, deleteTeacher } from '../../../services/teacherDataService';
// import { getClasses } from '../../../services/studentDataService'; // Unused
import { uploadStudentPhoto, deleteStudentPhoto } from '../../../services/storageService';

const TeachersMobile = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [failedPhotos, setFailedPhotos] = useState(new Set()); // Track failed photo loads

    // Load from Supabase
    const [teachers, setTeachers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Handle photo load error - show initials instead
    const handlePhotoError = (teacherId) => {
        setFailedPhotos(prev => new Set([...prev, teacherId]));
    };

    // Get initials from name
    const getInitials = (name) => {
        if (!name) return '??';
        const words = name.trim().split(/\s+/);
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const loadTeachersData = async () => {
        setIsLoading(true);
        try {
            const loadedTeachers = await getTeachers();
            setTeachers(loadedTeachers || []);
        } catch (error) {
            console.error('Failed to load teachers:', error);
            setTeachers([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadTeachersData();
    }, []);

    const handleAdd = () => {
        setSelectedTeacher(null);
        setIsFormOpen(true);
    };

    const handleEdit = (teacher) => {
        setSelectedTeacher(teacher);
        setIsFormOpen(true);
    };

    const handleSave = async (formData) => {
        try {
            // 1. Class Assignment is handled in Classes page.
            // We do NOT update classId here to avoid overwriting or conflict.

            // 2. Handle Photo Upload
            let finalPhotoUrl = formData.photo;
            if (formData.photo && formData.photo.startsWith('data:image')) {
                try {
                    finalPhotoUrl = await uploadStudentPhoto(formData.photo, formData.niy || 'teacher');
                } catch (uploadError) {
                    console.error("Teacher photo upload failed:", uploadError);
                    alert("Gagal mengupload foto. Data disimpan tanpa foto baru.");
                    finalPhotoUrl = selectedTeacher ? selectedTeacher.photo : ''; // Fallback
                }
            }

            // 3. Prepare Payload
            const payload = {
                name: formData.name,
                email: formData.email,
                niy: formData.niy,
                role: formData.role,
                gender: formData.gender, // Added gender
                photo: finalPhotoUrl
            };

            // 4. Save to DB
            if (selectedTeacher) {
                const result = await updateTeacher(selectedTeacher.id, payload);
                if (result.success) {
                    await loadTeachersData();
                    // Auto delete old photo
                    if (selectedTeacher.photo && finalPhotoUrl !== selectedTeacher.photo) {
                        try { await deleteStudentPhoto(selectedTeacher.photo); } catch (e) { console.error(e); }
                    }
                } else {
                    if (result.code === '23505') {
                        alert('Gagal: NIY ini sudah digunakan oleh guru lain.');
                    } else {
                        alert('Gagal menyimpan: ' + result.error);
                    }
                }
            } else {
                const result = await addTeacher(payload);
                if (result.success) {
                    await loadTeachersData();
                } else {
                    if (result.code === '23505') {
                        alert('Gagal: NIY ini sudah digunakan oleh guru lain.');
                    } else {
                        alert('Gagal menambah guru: ' + result.error);
                    }
                }
            }
        } catch (error) {
            console.error('Save failed:', error);
            alert('Terjadi kesalahan saat menyimpan');
        }
        setIsFormOpen(false);
    };


    const handleDelete = async (id) => {
        if (window.confirm('Hapus data guru ini?')) {
            try {
                const teacher = teachers.find(t => t.id === id);

                const result = await deleteTeacher(id);
                if (result.success) {
                    // Cleanup photo
                    if (teacher && teacher.photo) {
                        try { await deleteStudentPhoto(teacher.photo); } catch (e) { console.error(e); }
                    }

                    setTeachers(teachers.filter(t => t.id !== id));
                    setExpandedId(null);
                } else {
                    alert('Gagal menghapus: ' + result.error);
                }
            } catch (error) {
                console.error('Delete failed:', error);
                alert('Terjadi kesalahan saat menghapus');
            }
        }
    };


    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const filteredTeachers = teachers.filter(t =>
        t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.niy?.includes(searchQuery)
    );

    return (
        <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-slate-50 to-indigo-50/50 pb-32 scrollbar-hide font-sans">
            <div className="px-5 pt-5 pb-32 max-w-lg mx-auto">

                {/* Single Card Container with Integrated Header */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 relative z-10 pb-4 overflow-hidden">

                    {/* Gradient Header */}
                    <div className="relative z-20">
                        {/* Decorative Background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-t-[2rem] overflow-hidden">
                            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle,_white_1px,_transparent_1px)] bg-[length:24px_24px]"></div>
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        </div>

                        {/* Content */}
                        <div className="relative px-5 pt-5 pb-4">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-white">Data Guru</h3>
                                    <p className="text-blue-200 text-[11px] font-normal">Kelola data pengajar</p>
                                </div>
                                <div className="flex gap-2">
                                    {teachers.length > 0 && (
                                        <button
                                            onClick={() => { if (window.confirm('Hapus semua data guru?')) { setTeachers([]); localStorage.removeItem('teachers_data'); window.dispatchEvent(new Event('storage')); } }}
                                            className="size-9 rounded-xl bg-white/20 text-white flex items-center justify-center active:scale-95 transition-all shadow-lg hover:bg-white/30 backdrop-blur-sm"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                    <button
                                        onClick={handleAdd}
                                        className="size-9 rounded-xl bg-white text-blue-600 flex items-center justify-center active:scale-95 transition-all shadow-lg hover:shadow-xl"
                                    >
                                        <Plus size={20} strokeWidth={3} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <div className="relative group flex-1">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                    <input
                                        type="text"
                                        placeholder="Cari (Nama, NIY)..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full h-9 pl-9 pr-3 bg-white rounded-lg text-base font-medium text-slate-700 placeholder:text-slate-400 placeholder:font-normal focus:ring-2 focus:ring-blue-400/30 transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Teacher List */}
                    {isLoading ? (
                        <div className="py-16 text-center space-y-3">
                            <div className="size-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Memuat data guru...</p>
                        </div>
                    ) : filteredTeachers.map((teacher, index) => {
                        const isExpanded = expandedId === teacher.id;
                        return (
                            <div key={teacher.id} className={`group transition-all duration-300 ${index !== filteredTeachers.length - 1 ? 'border-b border-slate-100' : ''}`}>

                                {/* Main Row - Clickable */}
                                <div
                                    onClick={() => toggleExpand(teacher.id)}
                                    className={`p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors duration-200 ${isExpanded ? 'bg-blue-50/30' : 'bg-white'}`}
                                >
                                    {/* Avatar */}
                                    <div className={`size-11 rounded-full bg-gradient-to-br ${teacher.color || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white shadow-sm shadow-slate-200 shrink-0 ring-2 ring-white group-hover:scale-105 transition-transform duration-300 overflow-hidden`}>
                                        {teacher.photo && !failedPhotos.has(teacher.id) ? (
                                            <img
                                                src={teacher.photo}
                                                alt={teacher.name}
                                                className="w-full h-full object-cover"
                                                onError={() => handlePhotoError(teacher.id)}
                                            />
                                        ) : (
                                            <span className="text-sm font-bold tracking-tight">
                                                {getInitials(teacher.name)}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-[14px] font-medium text-slate-600 leading-snug group-hover:text-blue-600 transition-colors truncate pr-2">{teacher.name}</h3>
                                            {isExpanded ? <ChevronUp size={20} className="text-blue-500" /> : <ChevronDown size={20} className="text-slate-300 stroke-[3]" />}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-[11px] font-semibold tracking-tight px-2.5 py-1 rounded-full ${teacher.role === 'Wali Kelas' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-sm shadow-blue-200' :
                                                teacher.role === 'Guru Kelas' ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-200' :
                                                    'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-200'
                                                }`}>
                                                {teacher.role}
                                            </span>
                                            <span className="text-[11px] font-semibold tracking-tight px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                                NIY: {teacher.niy || '-'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                    <div className="overflow-hidden bg-slate-50/50">
                                        <div className="p-4 pt-0 space-y-3">
                                            <div className="h-px w-full bg-slate-100 mb-3"></div>

                                            {/* Details Grid */}
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <Mail size={14} className="text-blue-500" />
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Email Login</span>
                                                    </div>
                                                    <p className="text-[12px] font-bold text-slate-700 truncate">{teacher.email || '-'}</p>
                                                </div>
                                                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <Hash size={14} className="text-indigo-500" />
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">NIY Guru</span>
                                                    </div>
                                                    <p className="text-[12px] font-bold text-slate-700">{teacher.niy || '-'}</p>
                                                </div>
                                                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <Shield size={14} className="text-amber-500" />
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Peran</span>
                                                    </div>
                                                    <p className="text-[12px] font-bold text-slate-700">{teacher.role}</p>
                                                </div>
                                                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <GraduationCap size={14} className="text-emerald-500" />
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Kelas</span>
                                                    </div>
                                                    <p className="text-[12px] font-bold text-slate-700">{teacher.class || 'Semua'}</p>
                                                </div>
                                                {/* Gender Card - ADDED */}
                                                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm col-span-2">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Jenis Kelamin</span>
                                                    </div>
                                                    <p className="text-[12px] font-bold text-slate-700">{teacher.gender || '-'}</p>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex gap-2.5 pt-2">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleEdit(teacher); }}
                                                    className="flex-1 h-8 rounded-lg bg-indigo-500 text-white text-[12px] font-bold flex items-center justify-center gap-1.5 hover:bg-indigo-600 active:scale-95 transition-all shadow-sm"
                                                >
                                                    <Pencil size={12} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDelete(teacher.id); }}
                                                    className="flex-1 h-8 rounded-lg bg-slate-100 text-red-500 text-[12px] font-bold flex items-center justify-center gap-1.5 hover:bg-red-50 active:scale-95 transition-all"
                                                >
                                                    <Trash2 size={12} />
                                                    Hapus
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        );
                    })}

                    {!isLoading && filteredTeachers.length === 0 && (
                        <div className="py-16 text-center space-y-3">
                            <div className="size-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto">
                                <Plus className="text-slate-200 size-8" />
                            </div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Guru tidak ditemukan</p>
                        </div>
                    )}
                </div>
            </div>

            <AdminTeacherForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                teacherData={selectedTeacher}
                onSave={handleSave}
            />
        </div>
    );
};

export default TeachersMobile;
