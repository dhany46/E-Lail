import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronUp, Users, School, Calendar, Phone, Trash2 } from 'lucide-react';
import { FaWhatsapp } from "react-icons/fa";
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';
import { formatToTitleCase } from '../../../utils/textUtils';

const StudentsMobile = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedId, setExpandedId] = useState(null);

    // Initial Data Load
    useEffect(() => {
        const loadStudents = async () => {
            if (user && user.class) {
                // Fetch students only for the teacher's assigned class
                const classStudents = await getStudentsByClassName(user.class);
                setStudents(classStudents);
            }
        };
        loadStudents();
    }, [user]);

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    // Filter Logic
    const filteredStudents = students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.nis.includes(searchQuery);
        return matchesSearch;
    });

    // Helper to format date
    const formatDateDisplay = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    // Helper to format phone
    const formatPhoneNumber = (number) => {
        if (!number) return '-';
        const cleaned = number.toString().replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3,4})(\d{3,4})(\d{2,6})$/);
        if (match) return `${match[1]}-${match[2]}-${match[3]}`;
        return number;
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-1">
            {/* Header Card */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-blue-100/50 relative overflow-hidden">
                {/* Gradient Header */}
                <div className="relative z-20">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-t-[2rem] overflow-hidden">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle,_white_1px,_transparent_1px)] bg-[length:24px_24px]"></div>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    </div>

                    <div className="relative px-5 pt-5 pb-4">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-white">Siswa Kelas {user.class}</h3>
                                <p className="text-blue-200 text-[11px] font-normal">Total {students.length} Siswa</p>
                            </div>
                            <div className="size-10 rounded-xl bg-white/20 text-white flex items-center justify-center backdrop-blur-sm border border-white/20">
                                <Users size={20} />
                            </div>
                        </div>

                        {/* Search Input */}
                        <div className="relative group">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-200 group-focus-within:text-white transition-colors" />
                            <input
                                type="text"
                                placeholder="Cari nama atau NIS..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-10 pl-9 pr-3 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder:text-blue-200/70 focus:bg-white/20 focus:border-white/40 transition-all outline-none backdrop-blur-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Students List */}
                <div className="bg-white min-h-[300px]">
                    {filteredStudents.length > 0 ? (
                        filteredStudents.map((student, index) => {
                            const isExpanded = expandedId === student.id;
                            return (
                                <div key={student.id} className={`group transition-all duration-300 ${index !== filteredStudents.length - 1 ? 'border-b border-gray-50' : ''}`}>
                                    {/* Main Row */}
                                    <div
                                        onClick={() => toggleExpand(student.id)}
                                        className={`p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200 ${isExpanded ? 'bg-blue-50/30' : 'bg-white'}`}
                                    >
                                        {/* Avatar */}
                                        <div className={`size-11 rounded-full bg-gradient-to-br ${student.color || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white shadow-sm shadow-gray-200 shrink-0 ring-2 ring-white overflow-hidden`}>
                                            {student.photo ? (
                                                <img src={student.photo} alt={student.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-sm font-bold tracking-tight">
                                                    {student.initials || formatToTitleCase(student.name)?.substring(0, 2).toUpperCase() || '??'}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center">
                                                <h3 className="text-[14px] font-bold text-gray-700 leading-snug group-hover:text-blue-600 transition-colors truncate pr-2">
                                                    {formatToTitleCase(student.name)}
                                                </h3>
                                                {isExpanded ? <ChevronUp size={20} className="text-blue-500" /> : <ChevronDown size={20} className="text-gray-300" />}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-bold tracking-tight px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 border border-blue-100">
                                                    NIS : {student.nis}
                                                </span>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${student.gender === 'Laki-laki'
                                                    ? 'bg-cyan-50 text-cyan-600 border border-cyan-100'
                                                    : 'bg-rose-50 text-rose-600 border border-rose-100'
                                                    }`}>
                                                    {student.gender === 'Laki-laki' ? 'L' : 'P'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Details */}
                                    <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                        <div className="overflow-hidden bg-gray-50/50">
                                            <div className="p-4 pt-0 space-y-3">
                                                <div className="h-px w-full bg-gray-100 mb-3"></div>

                                                <div className="grid grid-cols-1 gap-3">
                                                    <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                                                        <div className="size-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                                                            <Calendar size={16} />
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Tempat, Tanggal Lahir</p>
                                                            <p className="text-xs font-bold text-gray-700 mt-0.5">
                                                                {student.birthPlace ? `${formatToTitleCase(student.birthPlace)}, ` : ''}
                                                                {formatDateDisplay(student.birthDate)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group/wa hover:border-emerald-200 transition-colors cursor-pointer"
                                                        onClick={() => student.parentPhone && window.open(`https://wa.me/${student.parentPhone.replace(/\D/g, '').replace(/^0/, '62')}`, '_blank')}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="size-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                                                <FaWhatsapp size={16} />
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">WhatsApp Wali</p>
                                                                <p className="text-xs font-bold text-gray-700 mt-0.5">{formatPhoneNumber(student.parentPhone)}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-gray-300 group-hover/wa:text-emerald-500 transition-colors">
                                                            <ChevronDown size={16} className="-rotate-90" />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-2 mt-2">
                                                    <button className="flex-1 py-2 rounded-xl bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100 hover:bg-blue-100 transition-colors">
                                                        Lihat Raport
                                                    </button>
                                                    <button className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors">
                                                        Input Nilai
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                            <div className="size-16 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                                <Search size={24} className="opacity-50" />
                            </div>
                            <p className="text-sm font-bold text-gray-500">Tidak ada siswa ditemukan</p>
                            <p className="text-xs mt-1">Coba kata kunci pencarian lain</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="text-center">
                <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">E-Lail v1.0.0</p>
            </div>
        </div>
    );
};

export default StudentsMobile;
