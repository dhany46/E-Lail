import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';
import StudentReportCard from '@/components/teacher/StudentReportCard';
import ExportConfigModal from '@/components/teacher/ExportConfigModal';
import { getAllWorshipCategories } from '@/utils/worshipConfig';

import { updateActivity, fetchActivitiesForStudents } from '@/services/activityService';
import { clearLeaderboardCache } from '@/services/leaderboardService';

const ReportManagementMobile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [expandedStudentId, setExpandedStudentId] = useState(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    // UI State
    const [toast, setToast] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all'); // all, today_no_report, pending
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState(''); // Debounce for server search
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [oldestDateLoaded, setOldestDateLoaded] = useState(null);
    const itemsPerPage = 10; // Increased to 10 for better view

    // Data State
    const [students, setStudents] = useState([]); // Current page students
    const [totalStudents, setTotalStudents] = useState(0);
    const [reports, setReports] = useState([]);

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            if (searchQuery !== debouncedSearch) setCurrentPage(1); // Reset page on new search
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Load Data
    const fetchData = async () => {
        if (user && user.class) {
            setIsLoading(true);
            try {
                // 1. Get Students (Server-side Pagination)
                const { students: fetchedStudents, total } = await getStudentsByClassName(user.class, {
                    page: currentPage,
                    limit: itemsPerPage,
                    search: debouncedSearch
                });

                setStudents(fetchedStudents);
                setTotalStudents(total);

                if (fetchedStudents.length === 0) {
                    setIsLoading(false);
                    setReports([]);
                    return;
                }

                const studentIds = fetchedStudents.map(s => s.id);

                // 2. Get Activities for THESE students - OPTIMIZED: 7 days only
                // No global limit here (handled by service default or removal)
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                const dateFrom = sevenDaysAgo.toISOString().split('T')[0];

                const realActivities = await fetchActivitiesForStudents(studentIds, {
                    dateFrom,
                    // removed limit: 300 constraint
                    limit: 1000 // Safe upper bound per page
                });

                setReports(realActivities);
                setOldestDateLoaded(dateFrom);

            } catch (e) {
                console.error("Error loading report data:", e);
                showToast("Gagal memuat data laporan", "error");
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleLoadMore = async () => {
        if (isLoadingMore || !oldestDateLoaded || !user?.class || students.length === 0) return;

        setIsLoadingMore(true);
        try {
            // Calculate previous 7 days
            const currentOldest = new Date(oldestDateLoaded);
            const endDate = new Date(currentOldest);
            endDate.setDate(currentOldest.getDate() - 1);

            const startDate = new Date(endDate);
            startDate.setDate(endDate.getDate() - 6);

            const dateFrom = startDate.toISOString().split('T')[0];
            const dateTo = endDate.toISOString().split('T')[0];

            console.log("Loading more from", dateFrom, "to", dateTo);

            const studentIds = students.map(s => s.id);
            const moreActivities = await fetchActivitiesForStudents(studentIds, {
                dateFrom,
                dateTo,
                limit: 1000
            });

            if (moreActivities.length > 0) {
                setReports(prev => [...prev, ...moreActivities]);
                showToast(`Berhasil memuat ${moreActivities.length} data lama`, 'success');
            } else {
                showToast("Tidak ada data lama lagi", "info");
            }

            setOldestDateLoaded(dateFrom);

        } catch (e) {
            console.error("Error loading more data:", e);
            showToast("Gagal memuat data lama", "error");
        } finally {
            setIsLoadingMore(false);
        }
    };

    // Re-fetch when page/search changes
    useEffect(() => {
        fetchData();
    }, [user, currentPage, debouncedSearch]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Verification Logic
    const handleVerify = async (reportId) => {
        const success = await updateActivity(reportId, { status: 'Disetujui' });
        if (success) {
            showToast('Laporan berhasil disetujui', 'success');
            clearLeaderboardCache();
            setTimeout(() => {
                setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'Disetujui' } : r));
            }, 500);
        } else {
            showToast('Gagal memverifikasi laporan', 'error');
        }
        return success;
    };

    const handleReject = async (reportId) => {
        const success = await updateActivity(reportId, { status: 'Ditolak' });
        if (success) {
            showToast('Laporan ditolak', 'info');
            setTimeout(() => {
                setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'Ditolak' } : r));
            }, 500);
        } else {
            showToast('Gagal menolak laporan', 'error');
        }
        return success;
    };

    const handleVerifyAll = async (activityIds) => {
        if (!activityIds || activityIds.length === 0) return;
        const results = await Promise.allSettled(activityIds.map(id => updateActivity(id, { status: 'Disetujui' })));

        const successIds = [];
        results.forEach((res, idx) => {
            if (res.status === 'fulfilled' && res.value) successIds.push(activityIds[idx]);
        });

        if (successIds.length > 0) {
            clearLeaderboardCache();
            setReports(prev => prev.map(r => successIds.includes(r.id) ? { ...r, status: 'Disetujui' } : r));
        }

        if (successIds.length === activityIds.length) {
            showToast(`${successIds.length} laporan berhasil disetujui`, 'success');
        } else {
            showToast(`${successIds.length} berhasil, ${activityIds.length - successIds.length} gagal`, 'warning');
        }
    };

    // Processing data for View
    const processedGroups = useMemo(() => {
        if (!students.length) return [];

        const activityMap = {};
        reports.forEach(r => {
            if (!activityMap[r.studentId]) activityMap[r.studentId] = [];
            activityMap[r.studentId].push(r);
        });

        let groups = students.map(student => ({
            student: student,
            activities: activityMap[student.id] || [],
            hasPending: (activityMap[student.id] || []).some(a => a.status === 'Menunggu'),
            hasReportedToday: (activityMap[student.id] || []).some(a => {
                const actDate = a.rawDate || a.date;
                const now = new Date();
                const offset = now.getTimezoneOffset();
                const localDate = new Date(now.getTime() - (offset * 60 * 1000));
                const localToday = localDate.toISOString().split('T')[0];
                return actDate === localToday;
            })
        }));

        // Client-side filtering (applied to current page only)
        if (filterStatus === 'pending') {
            groups = groups.filter(g => g.hasPending);
        } else if (filterStatus === 'today_no_report') {
            groups = groups.filter(g => !g.hasReportedToday && !g.hasPending);
        }

        // Sorting (Simple sort for now as main sort is server-side name)
        // We can re-sort locally based on activity count if needed
        if (filterStatus === 'all') {
            // Optional: Prioritize those with pending reports on top?
            // groups.sort((a, b) => (b.hasPending ? 1 : 0) - (a.hasPending ? 1 : 0));
        }

        return groups;
    }, [students, reports, filterStatus]);

    // Pagination Calculations
    const totalPages = Math.ceil(totalStudents / itemsPerPage);

    // Filter Stats (Only for current page unfortunately, unless we fetch stats separately)
    // To match previous UI, we might just show counts of visible items
    const filterCounts = useMemo(() => {
        const notReportedToday = processedGroups.filter(g => !g.hasReportedToday && !g.hasPending).length; // Rough estimate based on view
        const pending = processedGroups.filter(g => g.hasPending).length;
        return { notReportedToday, pending };
    }, [processedGroups]);

    // Export Handler
    const handleExportWithConfig = (config) => {
        const { startDate, endDate, selectedCategories } = config;
        const allCategoryInfo = getAllWorshipCategories();

        const filtered = reports.filter(r => {
            const reportDate = r.rawDate || r.date;
            if (reportDate < startDate || reportDate > endDate) return false;
            if (r.status !== 'Disetujui') return false;

            const isInCategory = selectedCategories.some(catId => {
                const catObj = allCategoryInfo.find(c => c.id === catId);
                const targetId = catId.toLowerCase();
                const targetTitle = catObj?.title?.toLowerCase() || '';
                const reportCat = r.category?.toLowerCase() || '';
                return reportCat.includes(targetId) || reportCat.includes(targetTitle);
            });
            return isInCategory;
        });

        if (filtered.length === 0) {
            showToast('Tidak ada data untuk diexport (pada halaman ini)', 'error');
            return;
        }

        const studentMap = {};
        students.forEach(s => { studentMap[s.id] = s.name; });

        const excelData = filtered.map(r => ({
            'Nama Siswa': studentMap[r.studentId] || 'Unknown',
            'Kegiatan': r.title,
            'Kategori': r.category,
            'Tanggal': r.date,
            'Waktu Input': r.time,
            'Poin': r.points,
            'Status': r.status
        }));

        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Laporan Ibadah');

        ws['!cols'] = [
            { wch: 25 }, { wch: 30 }, { wch: 20 }, { wch: 12 }, { wch: 10 }, { wch: 6 }, { wch: 12 }
        ];

        const fileName = `Laporan_Ibadah_${startDate}_${endDate}.xlsx`;
        XLSX.writeFile(wb, fileName);
        showToast(`${filtered.length} data berhasil diexport`, 'success');
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-2 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 px-2">

            {/* Header Section */}
            <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 p-5 mt-2">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2.5">
                        <div className="size-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                            <span className="material-symbols-outlined text-lg">history_edu</span>
                        </div>
                        Laporan Siswa
                    </h3>
                    <button
                        onClick={() => setIsExportModalOpen(true)}
                        className="size-8 rounded-full bg-slate-50 text-slate-500 hover:bg-slate-100 flex items-center justify-center transition-colors hover:text-blue-600"
                    >
                        <span className="material-symbols-outlined text-lg">download</span>
                    </button>
                </div>

                {/* Search Input */}
                <div className="relative mb-5 group">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-blue-500">search</span>
                    <input
                        type="text"
                        placeholder="Cari nama siswa..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-slate-200/50 hover:bg-slate-200 rounded-full p-0.5 transition-colors"
                        >
                            <span className="material-symbols-outlined text-base block">close</span>
                        </button>
                    )}
                </div>

                {/* Filter Tabs - Note: Counts are removed as they require global data */}
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-1 pb-4">
                    <button
                        onClick={() => { setFilterStatus('all'); }}
                        className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterStatus === 'all'
                            ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200 ring-2 ring-blue-100'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                    >
                        Semua
                    </button>
                    <button
                        onClick={() => { setFilterStatus('today_no_report'); }}
                        className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterStatus === 'today_no_report'
                            ? 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-200 ring-2 ring-rose-100'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                    >
                        Belum Lapor (Halaman Ini)
                    </button>
                    <button
                        onClick={() => { setFilterStatus('pending'); }}
                        className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterStatus === 'pending'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-200 ring-2 ring-amber-100'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                    >
                        Menunggu (Halaman Ini)
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
                <div className="space-y-4 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-slate-100 rounded-xl w-full"></div>
                    ))}
                </div>
            ) : (
                <>
                    {/* Student List */}
                    <div className="space-y-3 min-h-[400px]">
                        {processedGroups.length > 0 ? (
                            processedGroups.map((group) => (
                                <StudentReportCard
                                    key={group.student.id}
                                    student={group.student}
                                    activities={group.activities}
                                    onVerify={handleVerify}
                                    onReject={handleReject}
                                    onVerifyAll={handleVerifyAll}
                                    isExpanded={expandedStudentId === group.student.id}
                                    onToggle={() => setExpandedStudentId(prev => prev === group.student.id ? null : group.student.id)}
                                />
                            ))
                        ) : (
                            <div className="py-20 flex flex-col items-center justify-center text-center">
                                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-3">
                                    <span className="material-symbols-outlined text-gray-300 text-4xl">inbox</span>
                                </div>
                                <p className="text-gray-500 font-medium text-sm">Tidak ada data ditemukan</p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                            <p className="text-xs font-bold text-gray-400 order-2 md:order-1">
                                {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalStudents)} dari {totalStudents}
                            </p>

                            <div className="flex items-center gap-2 order-1 md:order-2">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="size-8 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-sm">chevron_left</span>
                                </button>
                                <span className="text-xs font-bold text-gray-600 px-2">Halaman {currentPage}</span>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="size-8 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Load More History Button */}
                    <button
                        onClick={handleLoadMore}
                        disabled={isLoadingMore}
                        className="w-full py-3 text-xs font-bold text-indigo-500 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isLoadingMore ? (
                            <>
                                <div className="size-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
                                <span>Memuat data lama...</span>
                            </>
                        ) : (
                            <>
                                <span className="material-symbols-outlined text-lg">history</span>
                                <span>Muat 7 Hari Sebelumnya</span>
                            </>
                        )}
                    </button>
                </>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <ExportConfigModal
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                onExport={handleExportWithConfig}
            />
        </div>
    );
};

export default ReportManagementMobile;
