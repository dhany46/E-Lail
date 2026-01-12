import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';

import { loadAllActivities, updateActivity } from '@/services/activityService';

const ReportManagementMobile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Date State
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    // UI State
    const [toast, setToast] = useState(null);
    const [activeTab, setActiveTab] = useState('Semua');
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

            // 2. Distribute Real Activities to Students (Simulation for Demo)
            // Since we are local-only, we map the ONE set of activities to DIFFERENT students
            // to populate the teacher dashboard with "class data".
            const distributedReports = realActivities.map((act, index) => {
                // Round-robin assignment to students
                const assignedStudent = students[index % students.length];

                return {
                    ...act,
                    studentId: assignedStudent?.id || 'unknown',
                    name: assignedStudent?.name || 'Siswa',
                    nis: assignedStudent?.id || '0000',
                    // Use the ID from activity service which is reliable
                    id: act.id
                };
            });

            console.log("Loaded Reports:", distributedReports);
            setReports(distributedReports);
        }
    };

    useEffect(() => {
        fetchData();

        // Listen for storage events to auto-update if data changes elsewhere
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
        // Optimistic update for immediate feedback
        const originalReports = [...reports];

        // 1. Immediately update UI state
        setReports(prevReports =>
            prevReports.map(report =>
                report.id === reportId
                    ? { ...report, status: 'Disetujui' }
                    : report
            )
        );

        // 2. Perform actual update
        const success = updateActivity(reportId, { status: 'Disetujui' });

        if (success) {
            showToast('Laporan berhasil disetujui', 'success');
            // We don't need to force refresh immediately if we updated local state, 
            // but we can trigger it silently to ensure sync
            // setIsRefreshing(prev => !prev); 
        } else {
            // Revert on failure
            setReports(originalReports);
            showToast('Gagal memverifikasi laporan', 'error');
        }
    };

    // Filter reports based on active tab
    const filteredReports = activeTab === 'Semua'
        ? reports
        : reports.filter(r => r.status === activeTab);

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
        // Adjust widths
        const wscols = [{ wch: 5 }, { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
        worksheet['!cols'] = wscols;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, `Rekap ${user.class}`);

        const filename = `Rekap_Kelas_${user.class}_${startDate}.xlsx`;
        XLSX.writeFile(workbook, filename);
        showToast(`Berhasil mengunduh rekap: ${filename}`, "success");
    };

    // Stats Card Component - Themed like Student Dashboard (Horizontal Layout)
    const StatsCard = ({ label, value, subtext, icon, color, bg }) => (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group active:scale-95 transition-all">
            <div className={`size-12 rounded-xl flex items-center justify-center ${bg} ${color} shadow-sm`}>
                <span className="material-symbols-outlined text-2xl">{icon}</span>
            </div>
            <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</p>
                <div className="flex items-baseline gap-1">
                    <h3 className="text-xl font-black text-gray-800">{value}</h3>
                    <span className="text-[10px] font-bold text-gray-400">{subtext}</span>
                </div>
            </div>
        </div>
    );

    // Card Component
    const ReportCard = ({ id, name, nis, activity, title, subtitle, detail, time, type, status, icon, color, bg }) => {
        // Normalize props from both mock and real data structures
        const displayTitle = title || activity; // 'title' from real data, 'activity' from mock
        const displayDetail = subtitle || detail; // 'subtitle' from real data, 'detail' from mock

        // Ensure colors exist (fallback if missing)
        const iconBg = bg || 'bg-blue-50';
        const iconColor = color || 'text-blue-600';
        const displayIcon = icon || <span className="material-symbols-outlined text-xl">star</span>;

        return (
            <div className={`bg-white p-4 rounded-2xl border ${status === 'Disetujui' ? 'border-emerald-100 bg-emerald-50/10' : 'border-gray-100'} shadow-sm hover:shadow-md transition-all group relative`}>
                {/* Header: Name & Status */}
                <div className="flex justify-between items-start gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-800 truncate">{name}</h4>
                        <p className="text-xs text-gray-500 truncate">NIS: {nis}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide shrink-0
                        ${status === 'Menunggu' ? 'bg-amber-50 text-amber-600 border border-amber-100' : ''}
                        ${status === 'Disetujui' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : ''}
                        ${status === 'Ditolak' ? 'bg-red-50 text-red-600 border border-red-100' : ''}
                    `}>
                        {status}
                    </span>
                </div>

                {/* Body: Activity & Time */}
                <div className="flex items-start gap-3 mb-3">
                    <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}>
                        {typeof displayIcon === 'string' ? <span className="material-symbols-outlined text-xl">{displayIcon}</span> : displayIcon}
                    </div>
                    <div>
                        <h5 className="font-bold text-sm text-gray-800">{displayTitle}</h5>
                        <div className="text-xs text-gray-500 mt-0.5 flex flex-wrap gap-x-2">
                            <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">schedule</span>
                                {time}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer: Details & Action */}
                <div className="pt-3 border-t border-gray-50 flex items-center justify-between gap-2">
                    <div className="flex items-start gap-2 max-w-[60%]">
                        <span className="material-symbols-outlined text-gray-400 text-[16px] mt-0.5">info</span>
                        <div className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                            {displayDetail}
                        </div>
                    </div>

                    {/* Verification Button */}
                    {status === 'Menunggu' ? (
                        <button
                            onClick={() => handleVerify(id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-200 active:scale-95 transition-all"
                        >
                            <span className="material-symbols-outlined text-[16px]">check_circle</span>
                            Verifikasi
                        </button>
                    ) : (
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${status === 'Disetujui' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                            <span className="material-symbols-outlined text-[16px]">
                                {status === 'Disetujui' ? 'verified' : 'cancel'}
                            </span>
                            {status === 'Disetujui' ? 'Terverifikasi' : 'Ditolak'}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-4">
            {/* Header */}
            <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">📋</span>
                    <h1 className="text-xl font-bold text-gray-800">
                        Manajemen Laporan
                    </h1>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">
                    Kelola dan verifikasi kegiatan ibadah harian siswa kelas <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">{String(user.class || '...')}</span>
                </p>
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
                        subtext="Aktif dalam kelas"
                        icon="groups"
                        color="text-blue-600"
                        bg="bg-blue-50"
                    />
                </div>
            </div>

            {/* Filters */}
            <div className="space-y-3">
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                    <input
                        type="text"
                        placeholder="Cari siswa atau aktivitas..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-medium text-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/20 outline-none shadow-sm transition-all"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-gray-100 shadow-sm shrink-0">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-transparent text-xs font-bold text-gray-600 outline-none p-1 rounded-lg"
                        />
                        <span className="text-gray-300">-</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-transparent text-xs font-bold text-gray-600 outline-none p-1 rounded-lg"
                        />
                    </div>
                </div>

                {/* Status Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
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


            {/* List */}
            <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                    <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-blue-600">history_edu</span>
                        Daftar Laporan
                    </h3>
                    <button
                        onClick={handleExportRecap}
                        className="text-xs font-bold text-blue-600 flex items-center gap-1 active:scale-95 transition-transform"
                    >
                        <span className="material-symbols-outlined text-[16px]">download</span>
                        Export
                    </button>
                </div>

                {currentItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3">
                        {currentItems.map((report) => (
                            <ReportCard
                                key={report.id}
                                {...report}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="py-12 flex flex-col items-center justify-center text-center bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                        <div className="bg-white p-3 rounded-full shadow-sm mb-3">
                            <span className="material-symbols-outlined text-gray-300 text-3xl">inbox</span>
                        </div>
                        <p className="text-gray-500 font-medium text-sm">Tidak ada laporan ditemukan</p>
                        <p className="text-gray-400 text-xs mt-1">Coba ubah filter atau tanggal</p>
                    </div>
                )}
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
