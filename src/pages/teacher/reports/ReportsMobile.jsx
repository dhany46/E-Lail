import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';

import { loadAllActivities, updateActivity } from '@/services/activityService';

// Stats Card Component
const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
    <div className="bg-white p-4 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-gray-100/50 flex items-center gap-4 group active:scale-95 transition-all relative overflow-hidden">
        <div className={`absolute -right-3 -top-3 w-16 h-16 rounded-full ${bg} opacity-20 blur-xl group-hover:scale-150 transition-transform duration-500`}></div>
        <div className={`relative size-12 rounded-2xl flex items-center justify-center ${bg} ${color} shadow-sm group-hover:scale-110 transition-transform`}>
            <span className="material-symbols-outlined text-2xl">{icon}</span>
        </div>
        <div className="relative">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
            <div className="flex items-end gap-1.5">
                <h3 className="text-2xl font-black text-gray-800 leading-none">{value}</h3>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${bg} ${color.replace('text', 'text').replace('600', '700/80')}`}>
                    {subtext}
                </span>
            </div>
        </div>
    </div>
);

// Expandable Report Card Component
const ReportCard = ({ id, name, nis, activity, title, subtitle, detail, time, date, type, status, points, icon, color, bg, avatar, onVerify }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const displayTitle = title || activity;
    const displayDetail = subtitle || detail;
    const iconBg = bg || 'bg-blue-50';
    const iconColor = color || 'text-blue-600';
    const displayIcon = icon || <span className="material-symbols-outlined text-xl">star</span>;

    return (
        <div className={`bg-white border transition-all duration-300 overflow-hidden ${isExpanded ? 'rounded-2xl shadow-lg shadow-blue-500/5 border-blue-100 ring-1 ring-blue-50 relative z-10' : 'rounded-xl border-gray-100/50 hover:border-gray-200'}`}>
            <div
                className="p-4 flex items-center justify-between cursor-pointer select-none"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* Avatar / Icon Section */}
                    {avatar ? (
                        <div className="size-10 rounded-full overflow-hidden border border-gray-100 shrink-0">
                            <img src={avatar} alt={name} className="w-full h-full object-cover" />
                        </div>
                    ) : (
                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}>
                            {typeof displayIcon === 'string' ? <span className="material-symbols-outlined text-xl">{displayIcon}</span> : displayIcon}
                        </div>
                    )}
                    <div className="min-w-0 flex-1 pr-2">
                        <div className="flex items-center justify-between gap-2">
                            <h4 className="font-bold text-gray-900 text-sm truncate">{name}</h4>
                        </div>
                        <p className="text-xs font-semibold text-blue-600 truncate mt-0.5">{displayTitle}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 pl-2 border-l border-gray-50 ml-2">
                    {/* Points Badge */}
                    <div className="flex flex-col items-end mr-1">
                        <span className="text-[10px] font-black text-emerald-600">+{points || 0}</span>
                        <span className="text-[8px] font-bold text-gray-300 uppercase">Poin</span>
                    </div>

                    {status === 'Menunggu' ? (
                        <button
                            onClick={(e) => { e.stopPropagation(); onVerify(id); }}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-lg shadow-md shadow-emerald-200 active:scale-95 transition-all text-[10px] font-bold flex items-center gap-1"
                        >
                            <span className="material-symbols-outlined text-[16px]">check</span>
                            <span className="hidden sm:inline">Verifikasi</span>
                        </button>
                    ) : (
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${status === 'Disetujui' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                            {status}
                        </span>
                    )}

                    <span className={`material-symbols-outlined text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                        expand_more
                    </span>
                </div>
            </div>

            <div className={`transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                <div className="p-4 pt-0 space-y-3 border-t border-gray-50 bg-gray-50/30">
                    <div className="mt-3 text-xs text-gray-600 leading-relaxed bg-white p-3 rounded-xl border border-gray-100/50 shadow-sm">
                        <span className="font-bold block mb-1 text-gray-400 text-[10px] uppercase">Detail Aktivitas</span>
                        <div className="mb-2">{displayDetail || "Tidak ada detail tambahan."}</div>

                        {/* Date & Time Detail */}
                        <div className="pt-2 border-t border-gray-100 flex items-center gap-2 text-gray-500">
                            <span className="material-symbols-outlined text-[14px] text-blue-500">event</span>
                            <span className="font-medium text-[11px]">{date} • {time}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 bg-white px-2 py-1 rounded-lg border border-gray-100">
                            <span className="material-symbols-outlined text-[12px]">badge</span>
                            NIS: {nis}
                        </div>
                        {status !== 'Menunggu' && (
                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${status === 'Disetujui' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                                <span className="material-symbols-outlined text-[16px]">
                                    {status === 'Disetujui' ? 'verified' : 'cancel'}
                                </span>
                                {status === 'Disetujui' ? 'Terverifikasi' : 'Ditolak'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const ReportManagementMobile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Date State
    // Date State
    const [startDate, setStartDate] = useState(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [endDate, setEndDate] = useState(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });

    // UI State
    const [toast, setToast] = useState(null);
    const [activeTab, setActiveTab] = useState('Semua');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Data State
    const [reports, setReports] = useState([]);
    const [classStudentCount, setClassStudentCount] = useState(0);

    // Load Data
    const fetchData = () => {
        if (user && user.class) {
            const students = getStudentsByClassName(user.class);
            setClassStudentCount(students.length);

            // 1. Get Real Activities from Local Storage (Student Data)
            const realActivities = loadAllActivities();

            // 2. Map Real Activities to Students based on NIS
            const distributedReports = realActivities
                .map(act => {
                    // Find actual student owner of this report
                    // Note: act.studentNis was added in activityService update
                    // Relaxed check: Convert both to string for safety
                    const assignedStudent = students.find(s => String(s.id) === String(act.studentNis) || String(s.nis) === String(act.studentNis));

                    if (!assignedStudent) return null;

                    return {
                        ...act,
                        studentId: assignedStudent.id,
                        name: assignedStudent.name,
                        nis: assignedStudent.nis || assignedStudent.id,
                        avatar: assignedStudent.avatar || assignedStudent.photo, // Add Avatar
                        id: act.id
                    };
                })
                .filter(Boolean); // Create new array removing nulls

            console.log("Loaded Reports:", distributedReports);
            setReports(distributedReports);
        }
    };

    useEffect(() => {
        fetchData();
        const handleStorageChange = () => fetchData();
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [user, isRefreshing]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Verification Handler
    const handleVerify = (reportId) => {
        const originalReports = [...reports];
        setReports(prevReports =>
            prevReports.map(report =>
                report.id === reportId
                    ? { ...report, status: 'Disetujui' }
                    : report
            )
        );
        const success = updateActivity(reportId, { status: 'Disetujui' });
        if (success) {
            showToast('Laporan berhasil disetujui', 'success');
        } else {
            setReports(originalReports);
            showToast('Gagal memverifikasi laporan', 'error');
        }
    };

    // Filter reports based on active tab, date, and search
    const filteredReports = reports.filter(report => {
        // 1. Tab/Status
        const matchesTab = activeTab === 'Semua' || report.status === activeTab;

        // 2. Date
        // Use rawDate (YYYY-MM-DD) for correct comparison
        const reportDate = report.rawDate || report.date || '';
        const matchesDate = (!startDate || reportDate >= startDate) &&
            (!endDate || reportDate <= endDate);

        // 3. Search
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            (report.name && report.name.toLowerCase().includes(term)) ||
            (report.activity && report.activity.toLowerCase().includes(term)) ||
            (report.nis && report.nis.includes(term));

        return matchesTab && matchesDate && matchesSearch;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredReports.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleExportRecap = () => {
        if (!user.class) {
            showToast("Anda tidak memiliki kelas untuk diexport", "error");
            return;
        }

        const students = getStudentsByClassName(user.class);
        const excelData = students.map((s, index) => {
            const studentReports = reports.filter(r => r.name === s.name);
            const totalPoints = studentReports.reduce((sum, r) => sum + (r.points || 0), 0);

            return {
                "No": index + 1,
                "Nama Lengkap": s.name,
                "NIS": s.id,
                "Kelas": user.class,
                "Total Laporan": studentReports.length,
                "Disetujui": studentReports.filter(r => r.status === 'Disetujui').length,
                "Menunggu": studentReports.filter(r => r.status === 'Menunggu').length,
                "Total Poin": totalPoints
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const wscols = [{ wch: 5 }, { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
        worksheet['!cols'] = wscols;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, `Rekap ${user.class}`);

        const filename = `Rekap_Kelas_${user.class}_${startDate}.xlsx`;
        XLSX.writeFile(workbook, filename);
        showToast(`Berhasil mengunduh rekap: ${filename}`, "success");
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-4">
            {/* Header */}
            <div className="relative bg-white p-6 rounded-[2rem] shadow-sm border border-blue-100 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-3">
                        <div className="size-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl shadow-sm border border-blue-100">
                            📋
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none mb-1">
                                Manajemen Laporan
                            </h1>
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wide">Guru</span>
                                <span className="text-xs text-slate-400 font-medium">Panel Kontrol Kelas</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed pl-[3.75rem]">
                        Kelola dan verifikasi kegiatan ibadah harian siswa kelas <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100/50">{String(user.class || '...')}</span>
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
                <StatsCard
                    label="Menunggu"
                    value={reports.filter(r => r.status === 'Menunggu').length}
                    subtext="Verifikasi"
                    icon="pending_actions"
                    color="text-amber-600"
                    bg="bg-amber-50"
                />
                <StatsCard
                    label="Disetujui"
                    value={reports.filter(r => r.status === 'Disetujui').length}
                    subtext="Hari Ini"
                    icon="check_circle"
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                />
                <div className="col-span-2">
                    <StatsCard
                        label="Total Siswa"
                        value={classStudentCount}
                        subtext={
                            <span className="flex items-center gap-2">
                                <span className="flex items-center gap-1">
                                    <span className="size-1.5 rounded-full bg-emerald-500"></span>
                                    Sudah: {(() => {
                                        const now = new Date();
                                        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                                        const todayReports = reports.filter(r => (r.rawDate || r.date) === today);
                                        const uniqueStudents = new Set(todayReports.map(r => r.studentId || r.studentNis));
                                        return uniqueStudents.size;
                                    })()}
                                </span>
                                <span className="flex items-center gap-1">
                                    <span className="size-1.5 rounded-full bg-rose-500"></span>
                                    Belum: {(() => {
                                        const now = new Date();
                                        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                                        const todayReports = reports.filter(r => (r.rawDate || r.date) === today);
                                        const uniqueStudents = new Set(todayReports.map(r => r.studentId || r.studentNis));
                                        return Math.max(0, classStudentCount - uniqueStudents.size);
                                    })()}
                                </span>
                            </span>
                        }
                        icon="groups"
                        color="text-blue-600"
                        bg="bg-blue-50"
                    />
                </div>
            </div>

            {/* Main Content Card (Filters & List) */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden mt-6">
                {/* Toolbar Section */}
                <div className="p-5 border-b border-gray-100 space-y-4">
                    {/* Search & Export */}
                    <div className="flex gap-3">
                        <div className="relative flex-1 group">
                            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">search</span>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Cari siswa atau aktivitas..."
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium text-gray-700 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-200 outline-none transition-all"
                            />
                        </div>
                        {/* Modern Date Filter */}
                        <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm shrink-0">
                            <div className="flex items-center gap-2 px-2 border-r border-gray-100">
                                <span className="material-symbols-outlined text-gray-400 text-[18px]">calendar_today</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                                    />
                                    <div className="text-[10px] font-bold">
                                        <p className="text-gray-400 uppercase leading-none text-[8px] mb-0.5">Dari Tanggal</p>
                                        <p className="text-gray-700">{new Date(startDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                                    </div>
                                </div>
                                <span className="material-symbols-outlined text-gray-300 text-[16px]">arrow_right_alt</span>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                                    />
                                    <div className="text-[10px] font-bold text-right">
                                        <p className="text-gray-400 uppercase leading-none text-[8px] mb-0.5">Sampai Tanggal</p>
                                        <p className="text-gray-700">{new Date(endDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {['Semua', 'Menunggu', 'Disetujui', 'Ditolak'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${activeTab === tab
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                                    : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
                                    }`}
                            >
                                {tab === 'Semua' ? 'Semua' : tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* List Section */}
                <div className="p-5 bg-gray-50/30 min-h-[400px]">
                    <div className="flex items-center justify-between mb-4 px-1">
                        <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                            <span className="material-symbols-outlined text-blue-600">history_edu</span>
                            Daftar Laporan
                        </h3>
                        <button
                            onClick={handleExportRecap}
                            className="text-xs font-bold text-blue-600 flex items-center gap-1 active:scale-95 transition-transform hover:bg-blue-50 px-2 py-1 rounded-lg"
                        >
                            <span className="material-symbols-outlined text-[16px]">download</span>
                            Export
                        </button>
                    </div>

                    {currentItems.length > 0 ? (
                        <div className="space-y-3">
                            {currentItems.map((report) => (
                                <ReportCard
                                    key={report.id}
                                    {...report}
                                    onVerify={handleVerify}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="py-20 flex flex-col items-center justify-center text-center">
                            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-3">
                                <span className="material-symbols-outlined text-gray-300 text-4xl">inbox</span>
                            </div>
                            <p className="text-gray-500 font-medium text-sm">Tidak ada laporan ditemukan</p>
                            <p className="text-gray-400 text-xs mt-1">Coba ubah filter atau tanggal</p>
                        </div>
                    )}
                </div>
                {/* Pagination */}
                {filteredReports.length > 0 && (
                    <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 mt-2">
                        <p className="text-xs font-bold text-gray-400 order-2 md:order-1">
                            Menampilkan {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredReports.length)} dari {filteredReports.length} data
                        </p>

                        <div className="flex items-center gap-2 order-1 md:order-2">
                            <button
                                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 rounded-lg border border-transparent hover:bg-gray-50 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                Sebelumnya
                            </button>
                            <div className="flex gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => handlePageChange(page)}
                                        className={`size-8 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${currentPage === page
                                            ? 'bg-blue-500 text-white shadow-lg shadow-blue-200'
                                            : 'border border-gray-100 text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 rounded-lg border border-transparent hover:bg-gray-50 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                Selanjutnya
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default ReportManagementMobile;
