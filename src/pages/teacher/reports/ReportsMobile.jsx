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
    const navigate = useNavigate(); // Add navigation
    const [expandedStudentId, setExpandedStudentId] = useState(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    // UI State
    const [toast, setToast] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all'); // all, today_no_report, pending
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [oldestDateLoaded, setOldestDateLoaded] = useState(null);
    const itemsPerPage = 7;

    // Data State
    const [allStudents, setAllStudents] = useState([]); // Store all students
    const [reports, setReports] = useState([]);
    const [initialSortOrder, setInitialSortOrder] = useState([]); // Store initial sort order to prevent jumping

    // Load Data
    const fetchData = async () => {
        if (user && user.class) {
            setIsLoading(true);
            try {
                // 1. Get Students in Class
                // 1. Get Students in Class (limit 1000 to get all)
                const { students } = await getStudentsByClassName(user.class, { limit: 1000 });
                setAllStudents(students); // Save all students

                if (students.length === 0) {
                    setIsLoading(false);
                    return;
                }

                const studentIds = students.map(s => s.id);

                // 2. Get Activities for these students - OPTIMIZED: 7 days only
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                const dateFrom = sevenDaysAgo.toISOString().split('T')[0];

                const realActivities = await fetchActivitiesForStudents(studentIds, {
                    dateFrom,
                    limit: 300
                });

                // 3. Map Activities (keep as flat list of activities for now)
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
        if (isLoadingMore || !oldestDateLoaded || !user?.class) return;

        setIsLoadingMore(true);
        try {
            // Calculate previous 7 days
            const currentOldest = new Date(oldestDateLoaded);
            const endDate = new Date(currentOldest);
            endDate.setDate(currentOldest.getDate() - 1); // Day before current oldest

            const startDate = new Date(endDate);
            startDate.setDate(endDate.getDate() - 6); // 7 days window

            const dateFrom = startDate.toISOString().split('T')[0];
            const dateTo = endDate.toISOString().split('T')[0];

            console.log("Loading more from", dateFrom, "to", dateTo);

            const studentIds = allStudents.map(s => s.id);
            const moreActivities = await fetchActivitiesForStudents(studentIds, {
                dateFrom,
                dateTo, // Important: define explicit range
                limit: 300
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

    useEffect(() => {
        fetchData();
    }, [user]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Verification Handler - Wait for server confirmation before UI update
    const handleVerify = async (reportId) => {
        // Call API first, update UI only on success
        const success = await updateActivity(reportId, { status: 'Disetujui' });

        if (success) {
            showToast('Laporan berhasil disetujui', 'success');
            clearLeaderboardCache(); // Invalidate leaderboard cache so points update

            // Delay state update to allow exit animation to play (500ms)
            setTimeout(() => {
                setReports(prevReports =>
                    prevReports.map(report =>
                        report.id === reportId
                            ? { ...report, status: 'Disetujui' }
                            : report
                    )
                );
            }, 500);
        } else {
            showToast('Gagal memverifikasi laporan', 'error');
        }

        return success;
    };

    // Rejection Handler - Teacher rejects student report
    const handleReject = async (reportId) => {
        const success = await updateActivity(reportId, { status: 'Ditolak' });

        if (success) {
            showToast('Laporan ditolak', 'info');

            setTimeout(() => {
                setReports(prevReports =>
                    prevReports.map(report =>
                        report.id === reportId
                            ? { ...report, status: 'Ditolak' }
                            : report
                    )
                );
            }, 500);
        } else {
            showToast('Gagal menolak laporan', 'error');
        }

        return success;
    };

    // Batch Verification Handler - Handle partial failures properly
    const handleVerifyAll = async (activityIds) => {
        if (!activityIds || activityIds.length === 0) return;

        // Use allSettled to handle partial failures
        const results = await Promise.allSettled(
            activityIds.map(id => updateActivity(id, { status: 'Disetujui' }))
        );

        // Check which ones succeeded
        const successIds = [];
        const failedCount = results.filter((result, index) => {
            if (result.status === 'fulfilled' && result.value === true) {
                successIds.push(activityIds[index]);
                return false;
            }
            return true;
        }).length;

        // Update UI only for successful ones
        if (successIds.length > 0) {
            clearLeaderboardCache(); // Invalidate leaderboard cache so points update
            setReports(prevReports =>
                prevReports.map(report =>
                    successIds.includes(report.id)
                        ? { ...report, status: 'Disetujui' }
                        : report
                )
            );
        }

        // Show appropriate toast
        if (failedCount === 0) {
            showToast(`${successIds.length} laporan berhasil disetujui`, 'success');
        } else if (successIds.length > 0) {
            showToast(`${successIds.length} berhasil, ${failedCount} gagal`, 'warning');
        } else {
            showToast('Gagal memverifikasi semua laporan', 'error');
        }
    };

    // Master Logic: Group Students & Apply Filters
    // Sort only runs on initial load, filter change, or search change - NOT on status updates
    const filteredStudentGroups = useMemo(() => {
        if (!allStudents.length) return [];

        // 1. Group activities by student ID
        const activityMap = {};
        reports.forEach(r => {
            if (!activityMap[r.studentId]) activityMap[r.studentId] = [];
            activityMap[r.studentId].push(r);
        });

        // 2. Map ALL students to groups
        let groups = allStudents.map(student => ({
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

        // 3. Apply Filters
        if (filterStatus === 'pending') {
            groups = groups.filter(g => g.hasPending);
        } else if (filterStatus === 'today_no_report') {
            groups = groups.filter(g => !g.hasReportedToday && !g.hasPending);
        }

        // 3.5 Apply Search Filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            groups = groups.filter(g =>
                g.student.name.toLowerCase().includes(query) ||
                g.student.nis?.toLowerCase().includes(query)
            );
        }

        // 4. Sort using stable order from initialSortOrder
        // If we have initial sort order, use it to maintain stable positions
        if (initialSortOrder.length > 0) {
            const orderMap = {};
            initialSortOrder.forEach((id, index) => {
                orderMap[id] = index;
            });

            return groups.sort((a, b) => {
                const aIndex = orderMap[a.student.id] ?? 999999;
                const bIndex = orderMap[b.student.id] ?? 999999;
                return aIndex - bIndex;
            });
        }

        // Fallback: Initial sort by pending count then by name (only used before initialSortOrder is set)
        return groups.sort((a, b) => {
            if (filterStatus !== 'today_no_report') {
                const aPending = a.activities.filter(act => act.status === 'Menunggu').length;
                const bPending = b.activities.filter(act => act.status === 'Menunggu').length;
                if (bPending !== aPending) return bPending - aPending;
            }

            if (filterStatus === 'today_no_report') {
                return a.student.name.localeCompare(b.student.name);
            }

            return b.activities.length - a.activities.length;
        });

    }, [allStudents, reports, filterStatus, searchQuery, initialSortOrder]);

    // NEW: Effect to set initial stable sort order
    // This runs only when filters change or data is loaded/reloaded
    // It DOES NOT run when reports are just updated (verified/rejected) because we exclude reports from dep array
    // We use a ref mechanism or just rely on isLoading/isLoadingMore triggers to snap the sort snapshot
    useEffect(() => {
        if (isLoading || isLoadingMore || !allStudents.length) return;

        // Calculate the sort order based on current state
        const activityMap = {};
        reports.forEach(r => {
            if (!activityMap[r.studentId]) activityMap[r.studentId] = [];
            activityMap[r.studentId].push(r);
        });

        let groups = allStudents.map(student => ({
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

        // Apply Filters (Same logic as render)
        if (filterStatus === 'pending') {
            groups = groups.filter(g => g.hasPending);
        } else if (filterStatus === 'today_no_report') {
            groups = groups.filter(g => !g.hasReportedToday && !g.hasPending);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            groups = groups.filter(g =>
                g.student.name.toLowerCase().includes(query) ||
                g.student.nis?.toLowerCase().includes(query)
            );
        }

        // Sort Strategy
        groups.sort((a, b) => {
            if (filterStatus !== 'today_no_report') {
                const aPending = a.activities.filter(act => act.status === 'Menunggu').length;
                const bPending = b.activities.filter(act => act.status === 'Menunggu').length;
                if (bPending !== aPending) return bPending - aPending;
            }
            if (filterStatus === 'today_no_report') {
                return a.student.name.localeCompare(b.student.name);
            }
            return b.activities.length - a.activities.length;
        });

        const sortedIds = groups.map(g => g.student.id);

        // Only update if order actually changes to avoid loops (though useMemo protects render)
        // JSON.stringify simple check for array equality
        setInitialSortOrder(prev => {
            if (JSON.stringify(prev) !== JSON.stringify(sortedIds)) {
                return sortedIds;
            }
            return prev;
        });

    }, [filterStatus, searchQuery, isLoading, isLoadingMore, allStudents]); // Exclude 'reports' to prevent resorting on status change

    // Calculate filter counts for display
    const filterCounts = useMemo(() => {
        if (!allStudents.length) return { notReportedToday: 0, pending: 0 };

        const activityMap = {};
        reports.forEach(r => {
            if (!activityMap[r.studentId]) activityMap[r.studentId] = [];
            activityMap[r.studentId].push(r);
        });

        const now = new Date();
        const offset = now.getTimezoneOffset();
        const localDate = new Date(now.getTime() - (offset * 60 * 1000));
        const localToday = localDate.toISOString().split('T')[0];

        let notReportedToday = 0;
        let pending = 0;

        allStudents.forEach(student => {
            const activities = activityMap[student.id] || [];
            const hasReportedToday = activities.some(a => (a.rawDate || a.date) === localToday);
            const hasPending = activities.some(a => a.status === 'Menunggu');

            // Students with pending reports should not be counted in "not reported today"
            if (!hasReportedToday && !hasPending) notReportedToday++;
            if (hasPending) pending++;
        });

        return { notReportedToday, pending };
    }, [allStudents, reports]);

    // Pagination
    const totalPages = Math.ceil(filteredStudentGroups.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentStudentGroups = filteredStudentGroups.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

    const handleExportWithConfig = (config) => {
        const { startDate, endDate, selectedCategories } = config;
        const allCategoryInfo = getAllWorshipCategories();

        // Filter reports by date, status, and categories
        const filtered = reports.filter(r => {
            const reportDate = r.rawDate || r.date;
            if (reportDate < startDate || reportDate > endDate) return false;
            if (r.status !== 'Disetujui') return false;

            // Category filter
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
            showToast('Tidak ada data untuk diexport', 'error');
            return;
        }

        // Map student names
        const studentMap = {};
        allStudents.forEach(s => { studentMap[s.id] = s.name; });

        // Prepare Excel data
        const excelData = filtered.map(r => ({
            'Nama Siswa': studentMap[r.studentId] || 'Unknown',
            'Kegiatan': r.title,
            'Kategori': r.category,
            'Tanggal': r.date,
            'Waktu Input': r.time,
            'Poin': r.points,
            'Status': r.status
        }));

        // Create workbook and export
        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Laporan Ibadah');

        // Set column widths
        ws['!cols'] = [
            { wch: 25 }, // Nama
            { wch: 30 }, // Kegiatan
            { wch: 20 }, // Kategori
            { wch: 12 }, // Tanggal
            { wch: 10 }, // Waktu
            { wch: 6 },  // Poin
            { wch: 12 }  // Status
        ];

        // Download
        const fileName = `Laporan_Ibadah_${startDate}_${endDate}.xlsx`;
        XLSX.writeFile(wb, fileName);
        showToast(`${filtered.length} data berhasil diexport`, 'success');
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-2 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 px-2">

            {/* Loading State */}
            {isLoading && (
                <div className="space-y-4 animate-pulse">
                    <div className="h-40 bg-slate-100 rounded-2xl w-full"></div>
                    <div className="h-12 bg-slate-100 rounded-xl w-full"></div>
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-slate-100 rounded-xl w-full"></div>
                        ))}
                    </div>
                </div>
            )}

            {!isLoading && (
                <>
                    {/* Header Section */}
                    <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 p-5 mt-2">
                        {/* Title Row */}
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
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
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

                        {/* Filter Tabs */}
                        <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-1 pb-4">
                            <button
                                onClick={() => { setFilterStatus('all'); setCurrentPage(1); }}
                                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterStatus === 'all'
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200 ring-2 ring-blue-100'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                Semua <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${filterStatus === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{allStudents.length}</span>
                            </button>
                            <button
                                onClick={() => { setFilterStatus('today_no_report'); setCurrentPage(1); }}
                                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterStatus === 'today_no_report'
                                    ? 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-200 ring-2 ring-rose-100'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                Belum Lapor <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${filterStatus === 'today_no_report' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{filterCounts.notReportedToday}</span>
                            </button>
                            <button
                                onClick={() => { setFilterStatus('pending'); setCurrentPage(1); }}
                                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filterStatus === 'pending'
                                    ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-200 ring-2 ring-amber-100'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                Menunggu <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${filterStatus === 'pending' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{filterCounts.pending}</span>
                            </button>
                        </div>
                    </div>

                    {/* Student Reports List - No main card wrapper */}
                    <div className="space-y-3 min-h-[400px]">
                        {currentStudentGroups.length > 0 ? (
                            <>
                                {currentStudentGroups.map((group) => (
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
                                ))}
                            </>
                        ) : (
                            <div className="py-20 flex flex-col items-center justify-center text-center">
                                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-3">
                                    <span className="material-symbols-outlined text-gray-300 text-4xl">
                                        {filterStatus === 'today_no_report' ? 'verified_user' : 'inbox'}
                                    </span>
                                </div>
                                <p className="text-gray-500 font-medium text-sm">
                                    {filterStatus === 'today_no_report' ? 'Semua siswa sudah lapor hari ini!' : 'Tidak ada data ditemukan'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Pagination - Only show if more than 1 page */}
                    {totalPages > 1 && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                            <p className="text-xs font-bold text-gray-400 order-2 md:order-1">
                                {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredStudentGroups.length)} dari {filteredStudentGroups.length}
                            </p>

                            <div className="flex items-center gap-2 order-1 md:order-2">
                                <button
                                    onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                    disabled={currentPage === 1}
                                    className="size-8 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-sm">chevron_left</span>
                                </button>
                                <span className="text-xs font-bold text-gray-600 px-2">Halaman {currentPage}</span>
                                <button
                                    onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                    disabled={currentPage === totalPages}
                                    className="size-8 rounded-lg border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Load More Button - Only fetch older data if not currently loading */}
                    {!isLoading && (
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
                    )}

                </>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Configurable Export Modal */}
            <ExportConfigModal
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                onExport={handleExportWithConfig}
            />
        </div>
    );
};

export default ReportManagementMobile;
