import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Users, School, Calendar, Phone, Trash2 } from 'lucide-react';
import { FaWhatsapp } from "react-icons/fa";
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';
import { formatToTitleCase } from '../../../utils/textUtils';
import { exportToExcel } from '../../../utils/exportUtils';
import EditStudentModal from '../../../components/ui/modals/EditStudentModal';
import InputPointsModal from '@/components/teacher/input/InputPointsModal';

const StudentsMobile = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [isInputPointsModalOpen, setIsInputPointsModalOpen] = useState(false);
    const [selectedStudentForInput, setSelectedStudentForInput] = useState(null);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const itemsPerPage = 10;

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            setCurrentPage(1); // Reset to page 1 on new search
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Initial Data Load
    const loadStudents = async () => {
        if (user && user.class) {
            setIsLoading(true);
            try {
                // Fetch students with pagination
                const { students: classStudents, total } = await getStudentsByClassName(user.class, {
                    page: currentPage,
                    limit: itemsPerPage,
                    search: debouncedSearch
                });
                setStudents(classStudents);
                setTotalPages(Math.ceil(total / itemsPerPage));
                setTotalItems(total);
            } catch (error) {
                console.error("Failed to load students", error);
            } finally {
                setIsLoading(false);
            }
        }
    };

    useEffect(() => {
        loadStudents();
    }, [user, currentPage, debouncedSearch]);

    const handleEdit = (student) => {
        setEditingStudent(student);
        setIsEditModalOpen(true);
    };

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const handleInputNilai = (student) => {
        setSelectedStudentForInput(student);
        setIsInputPointsModalOpen(true);
    };


    const handleExportExcel = () => {
        if (!students || students.length === 0) {
            alert('Tidak ada data siswa untuk diekspor');
            return;
        }

        // Format data for export
        const exportData = students.map((s, index) => ({
            "No": index + 1,
            "Nama Siswa": s.name,
            "NIS": s.nis,
            "Kelas": s.class,
            "Jenis Kelamin": s.gender,
            "Total Poin": s.totalPoints || 0
        }));

        const fileName = `Data_Siswa_Kelas_${user.class}_${new Date().toISOString().split('T')[0]}`;

        const columnWidths = [
            { wch: 5 },  // No
            { wch: 30 }, // Nama
            { wch: 15 }, // NIS
            { wch: 10 }, // Kelas
            { wch: 15 }, // Gender
            { wch: 12 }  // Points
        ];

        const result = exportToExcel(exportData, fileName, "Data Siswa", columnWidths);

        if (result.success) {
            console.log('Export successful');
        } else {
            alert('Gagal mengekspor data: ' + result.error);
        }
    };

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
            <EditStudentModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                student={editingStudent}
                onUpdate={loadStudents}
            />

            <InputPointsModal
                isOpen={isInputPointsModalOpen}
                onClose={() => {
                    setIsInputPointsModalOpen(false);
                    setSelectedStudentForInput(null);
                }}
                preSelectedStudent={selectedStudentForInput}
            />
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
                                <p className="text-blue-200 text-[11px] font-normal">Total {totalItems} Siswa</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleExportExcel}
                                    title="Export to Excel"
                                    className="size-10 rounded-xl bg-white/20 text-white flex items-center justify-center backdrop-blur-sm border border-white/20 active:scale-95 transition-all"
                                >
                                    <span className="material-symbols-outlined text-[20px]">download</span>
                                </button>
                                <div className="size-10 rounded-xl bg-white/20 text-white flex items-center justify-center backdrop-blur-sm border border-white/20">
                                    <Users size={20} />
                                </div>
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
                <div className="bg-white min-h-[300px] divide-y divide-slate-100">
                    {students.length > 0 ? (
                        students.map((student, index) => {
                            const isExpanded = expandedId === student.id;
                            const isOdd = index % 2 === 1;
                            return (
                                <div key={student.id} className={`group transition-all duration-300 ${isOdd && !isExpanded ? 'bg-slate-50/60' : 'bg-white'}`}>
                                    {/* Main Row */}
                                    <div
                                        onClick={() => toggleExpand(student.id)}
                                        className={`p-4 flex items-center gap-4 cursor-pointer hover:bg-blue-50/50 transition-colors duration-200 border-l-4 ${isExpanded ? 'border-l-blue-500 bg-blue-50/30' : 'border-l-transparent'}`}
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
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-600 border border-amber-100">
                                                    ⭐ {student.totalPoints || 0} Poin
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Details */}
                                    <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                        <div className="overflow-hidden">
                                            <div className="px-4 pb-4 space-y-3">
                                                {/* Info Grid */}
                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* TTL */}
                                                    <div className="bg-slate-50 p-3 rounded-xl">
                                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide mb-1">TTL</p>
                                                        <p className="text-[11px] font-bold text-slate-700 leading-tight">
                                                            {student.birthPlace ? `${formatToTitleCase(student.birthPlace)}` : '-'}
                                                        </p>
                                                        <p className="text-[10px] font-medium text-slate-500 mt-0.5">
                                                            {formatDateDisplay(student.birthDate)}
                                                        </p>
                                                    </div>

                                                    {/* WhatsApp */}
                                                    <div
                                                        className="bg-emerald-50 p-3 rounded-xl cursor-pointer hover:bg-emerald-100 transition-colors"
                                                        onClick={() => student.parentPhone && window.open(`https://wa.me/${student.parentPhone.replace(/\D/g, '').replace(/^0/, '62')}`, '_blank')}
                                                    >
                                                        <div className="flex items-center gap-1.5 mb-1">
                                                            <FaWhatsapp size={10} className="text-emerald-600" />
                                                            <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-wide">WhatsApp</p>
                                                        </div>
                                                        <p className="text-[11px] font-bold text-slate-700">{formatPhoneNumber(student.parentPhone)}</p>
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEdit(student)}
                                                        className="flex-1 py-2.5 rounded-xl bg-white text-slate-600 text-[11px] font-bold border border-slate-200 hover:bg-slate-50 transition-colors"
                                                    >
                                                        Edit Detail
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleInputNilai(student);
                                                        }}
                                                        className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-[11px] font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
                                                    >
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

                {/* Pagination Controls - Reports Style */}
                {totalPages > 1 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col items-center justify-between gap-4 mt-4">
                        <div className="flex items-center gap-2 order-1">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1 || isLoading}
                                className="size-8 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-50 transition-all active:scale-95"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <span className="text-xs font-bold text-gray-600 px-2">
                                Halaman {currentPage}
                            </span>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages || isLoading}
                                className="size-8 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-50 transition-all active:scale-95"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>

                        <p className="text-xs font-bold text-gray-400 order-2">
                            {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalItems)} dari {totalItems}
                        </p>
                    </div>
                )}
            </div>


        </div>
    );
};

export default StudentsMobile;
