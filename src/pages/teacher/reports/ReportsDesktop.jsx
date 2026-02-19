import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName, getClasses } from '@/services/studentDataService';
import { FaChevronDown, FaSearch, FaDownload, FaHistory, FaCheckCircle, FaHourglassHalf, FaTimesCircle } from 'react-icons/fa';

const ReportManagementDesktop = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [toast, setToast] = useState(null);
    const [activeTab, setActiveTab] = useState('Semua');
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const itemsPerPage = 10;

    // Class Selection State
    const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || user?.class || '');
    const [availableClasses, setAvailableClasses] = useState([]);
    const [isClassSelectorOpen, setIsClassSelectorOpen] = useState(false);
    const isAdmin = user?.role === 'Admin';

    // Data State
    const [students, setStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [counts, setCounts] = useState({ pending: 0, approved: 0 });
    const [total, setTotal] = useState(0);

    const fetchData = async () => {
        if (!user || !selectedClass) return;
        setIsLoading(true);
        try {
            // Map activeTab to filterStatus
            let filterStatus = 'all';
            if (activeTab === 'Menunggu') filterStatus = 'pending';
            else if (activeTab === 'Disetujui') filterStatus = 'approved';

            const { students: fetchedStudents, total: totalCount, counts: serverCounts } = await getStudentsByClassName(selectedClass, {
                page: currentPage,
                limit: itemsPerPage,
                search: debouncedSearch,
                filterStatus: filterStatus
            });

            setStudents(fetchedStudents);
            setTotal(totalCount);
            if (serverCounts) setCounts(serverCounts);
        } catch (e) {
            console.error("Error loading report data:", e);
            showToast("Gagal memuat data laporan", "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            const loadClasses = async () => {
                try {
                    const data = await getClasses();
                    const sorted = (data || []).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
                    setAvailableClasses(sorted);
                } catch (e) {
                    console.error("Failed to load classes:", e);
                }
            };
            loadClasses();
        }
    }, [isAdmin]);

    // Handle search debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            setCurrentPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Handle initial class or param changes
    useEffect(() => {
        const classFromParam = searchParams.get('class');
        if (classFromParam && classFromParam !== selectedClass) {
            setSelectedClass(classFromParam);
            setCurrentPage(1);
        } else if (!classFromParam && user?.class && !selectedClass) {
            setSelectedClass(user.class);
        }
    }, [searchParams, user]);

    // Update URL when class selection changes
    useEffect(() => {
        if (selectedClass) {
            const currentClass = searchParams.get('class');
            if (currentClass !== selectedClass) {
                setSearchParams({ class: selectedClass }, { replace: true });
            }
        }
    }, [selectedClass]);

    useEffect(() => {
        fetchData();
    }, [user, selectedClass, currentPage, debouncedSearch, activeTab]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleExportRecap = () => {
        const excelData = students.map((s, index) => ({
            "No": index + 1,
            "Nama Lengkap": s.name,
            "NIS": s.nis,
            "Kelas": selectedClass,
            "Pending": s.pendingCount || 0,
            "Disetujui": s.approvedCount || 0
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const wscols = [
            { wch: 5 }, { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 12 }, { wch: 15 }
        ];
        worksheet['!cols'] = wscols;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan " + selectedClass);

        const filename = `Rekap_Laporan_${selectedClass}_${startDate}.xlsx`;
        XLSX.writeFile(workbook, filename);
        showToast(`Berhasil mengunduh rekap: ${filename}`, "success");
    };

    const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
                <div className={`size-12 rounded-xl flex items-center justify-center ${bg} ${color} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                    <span className="material-symbols-outlined text-2xl">{icon}</span>
                </div>
            </div>
            <div>
                <p className="text-sm font-bold text-gray-600 mb-1">{label}</p>
                <h3 className="text-3xl font-black text-gray-800 mb-1 tracking-tight">{value}</h3>
                <p className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                    {subtext}
                </p>
            </div>
            <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full ${bg} opacity-50`}></div>
        </div>
    );

    const StudentRow = ({ student }) => {
        const { name, nis, pendingCount, approvedCount } = student;
        return (
            <tr className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors group">
                <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                            {name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-gray-800">{name}</h4>
                            <p className="text-xs text-gray-500">NIS: {nis}</p>
                        </div>
                    </div>
                </td>
                <td className="py-4 px-4">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-wider">
                        {pendingCount || 0} Pending
                    </span>
                </td>
                <td className="py-4 px-4">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-wider">
                        {approvedCount || 0} Disetujui
                    </span>
                </td>
                <td className="py-4 px-4 text-xs">
                    <div className="font-bold text-gray-700">Aktif</div>
                    <div className="text-gray-500">Baru saja</div>
                </td>
                <td className="py-4 pl-4 pr-10">
                    <button className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline">
                        Lihat Detail
                    </button>
                </td>
            </tr>
        );
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                    {isAdmin ? (
                        <div className="relative inline-block text-left">
                            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 ml-0.5">MANAJEMEN KELAS</p>
                            <button
                                onClick={() => setIsClassSelectorOpen(!isClassSelectorOpen)}
                                className="flex items-center gap-2 group"
                            >
                                <h1 className="text-3xl font-black text-gray-800 tracking-tight">{selectedClass || 'Pilih Kelas'}</h1>
                                <FaChevronDown className={`text-sm text-gray-400 transition-transform duration-300 ${isClassSelectorOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isClassSelectorOpen && (
                                <div className="absolute left-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl shadow-black/10 border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="max-h-80 overflow-y-auto py-2">
                                        {availableClasses.map(cls => (
                                            <button
                                                key={cls.id}
                                                onClick={() => {
                                                    setSelectedClass(cls.name);
                                                    setIsClassSelectorOpen(false);
                                                    setCurrentPage(1);
                                                }}
                                                className={`w-full text-left px-5 py-3.5 text-sm font-bold transition-colors ${selectedClass === cls.name ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}
                                            >
                                                {cls.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <span className="text-3xl">📋</span>
                                Manajemen Laporan
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Kelola dan verifikasi kegiatan ibadah harian siswa kelas <span className="font-bold text-emerald-600">{selectedClass}</span>.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <StatsCard label="Menunggu Verifikasi" value={counts.pending} subtext="Laporan tertunda" icon="pending_actions" color="text-amber-600" bg="bg-amber-100" />
                <StatsCard label="Sudah Diverifikasi" value={counts.approved} subtext="Total disetujui" icon="check_circle" color="text-emerald-600" bg="bg-emerald-100" />
                <StatsCard label="Total Siswa" value={total} subtext="Siswa terdaftar" icon="groups" color="text-blue-600" bg="bg-blue-100" />
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                    <input
                        type="text"
                        placeholder="Cari nama siswa..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-11 pl-12 pr-4 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                    />
                </div>

                <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scroll-smooth items-center">
                    <button
                        onClick={handleExportRecap}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-200 shrink-0"
                    >
                        <span className="material-symbols-outlined text-lg">download</span>
                        Export Rekap
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                            <span className="material-symbols-outlined text-emerald-600">history_edu</span>
                            Daftar Siswa & Status Laporan
                        </span>
                    </div>

                    <div className="flex bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100/50">
                        {['Semua', 'Menunggu', 'Disetujui'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === tab
                                    ? 'bg-purple-600 text-white shadow-sm ring-1 ring-purple-500'
                                    : 'text-gray-500 hover:text-purple-600 hover:bg-white'
                                    }`}
                            >
                                {tab === 'Semua' ? 'Semua Siswa' : `${tab} Verifikasi`}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 bg-gray-50/50">
                                <th className="py-3 px-6">Siswa</th>
                                <th className="py-3 px-4">Pending</th>
                                <th className="py-3 px-4">Disetujui</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 pl-4 pr-10">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
                                    </td>
                                </tr>
                            ) : students.length > 0 ? (
                                students.map((student) => (
                                    <StudentRow key={student.id} student={student} />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center text-gray-400 font-medium">
                                        Tidak ada data siswa ditemukan
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-4">
                    <p className="text-xs font-bold text-gray-400">
                        Menampilkan {total > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-{Math.min(currentPage * itemsPerPage, total)} dari {total} data
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 rounded-lg border border-transparent hover:bg-gray-50 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            Sebelumnya
                        </button>
                        <div className="flex gap-1">
                            {Array.from({ length: Math.max(1, Math.ceil(total / itemsPerPage)) }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`size-8 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${currentPage === page
                                        ? 'bg-purple-500 text-white shadow-lg shadow-purple-200'
                                        : 'border border-gray-100 text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => handlePageChange(Math.min(Math.ceil(total / itemsPerPage), currentPage + 1))}
                            disabled={currentPage === Math.ceil(total / itemsPerPage) || total === 0}
                            className="px-3 py-1.5 rounded-lg border border-transparent hover:bg-gray-50 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            Selanjutnya
                        </button>
                    </div>
                </div>
            </div>

            {toast && (
                <div className="fixed bottom-6 right-6 z-50">
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => setToast(null)}
                    />
                </div>
            )}
        </div>
    );
};

export default ReportManagementDesktop;
