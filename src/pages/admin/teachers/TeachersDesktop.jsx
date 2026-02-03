import React, { useState } from 'react';
import { Search, Plus, MoreVertical, Edit2, Trash2, Mail, Shield, GraduationCap } from 'lucide-react';
import AdminTeacherForm from './AdminTeacherForm';

const TeachersDesktop = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [failedPhotos, setFailedPhotos] = useState(new Set()); // Track failed photo loads
    const [teachers, setTeachers] = useState([
        { id: 1, name: 'Ust. Ahmad Hidayat', email: 'ahmad@example.com', role: 'Guru', class: '4B', photo: '' },
        { id: 2, name: 'Ustz. Siti Aminah', email: 'siti@example.com', role: 'Guru', class: '4A', photo: '' },
        { id: 3, name: 'Ust. Budi Santoso', email: 'budi@example.com', role: 'Admin', class: '', photo: '' },
    ]);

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

    const handleAdd = () => {
        setSelectedTeacher(null);
        setIsFormOpen(true);
    };

    const handleEdit = (teacher) => {
        setSelectedTeacher(teacher);
        setIsFormOpen(true);
    };

    const handleSave = (formData) => {
        if (selectedTeacher) {
            setTeachers(teachers.map(t => t.id === selectedTeacher.id ? { ...t, ...formData } : t));
        } else {
            setTeachers([...teachers, { ...formData, id: Date.now() }]);
        }
    };

    const handleDelete = (id) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus data guru ini?')) {
            setTeachers(teachers.filter(t => t.id !== id));
        }
    };

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">Manajemen Guru</h1>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Kelola data pengajar dan wali kelas</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="h-14 px-8 bg-slate-900 text-white rounded-2xl font-bold flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-slate-200"
                >
                    <Plus size={20} />
                    Tambah Guru
                </button>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
                        <input
                            type="text"
                            placeholder="Cari nama atau email guru..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-14 pl-12 pr-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-800 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Nama Guru</th>
                                <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Email</th>
                                <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Peran</th>
                                <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Wali Kelas</th>
                                <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {teachers.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.email.toLowerCase().includes(searchQuery.toLowerCase())).map((teacher) => (
                                <tr key={teacher.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-bold text-xs overflow-hidden">
                                                {teacher.photo && !failedPhotos.has(teacher.id) ? (
                                                    <img
                                                        src={teacher.photo}
                                                        alt={teacher.name}
                                                        className="w-full h-full object-cover"
                                                        onError={() => handlePhotoError(teacher.id)}
                                                    />
                                                ) : (
                                                    getInitials(teacher.name)
                                                )}
                                            </div>
                                            <span className="font-bold text-slate-700">{teacher.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                                            <Mail size={14} />
                                            {teacher.email}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider ${teacher.role === 'Admin' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                                            }`}>
                                            <Shield size={12} />
                                            {teacher.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        {teacher.class ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-wider">
                                                <GraduationCap size={12} />
                                                Kelas {teacher.class}
                                            </span>
                                        ) : (
                                            <span className="text-slate-300 font-bold text-xs italic">N/A</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleEdit(teacher)}
                                                className="size-10 rounded-xl bg-slate-900 text-white flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-lg shadow-slate-200"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(teacher.id)}
                                                className="size-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white hover:scale-110 active:scale-95 transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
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

export default TeachersDesktop;
