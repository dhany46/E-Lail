import React, { useState, useEffect, useMemo, useRef } from 'react';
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
    const initialOrderRef = useRef({}); // Stores initial sort position per student

    // UI State
    const [toast, setToast] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('pending'); // Default to pending for better flow
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState(''); // Debounce for server search
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const itemsPerPage = 10; // Increased to 10 for better view

    // Data State
    const [students, setStudents] = useState([]); // Current page students
    const [totalStudents, setTotalStudents] = useState(0);
    const [reports, setReports] = useState([]);
    const [counts, setCounts] = useState({ pending: 0, approved: 0 });
    const [processingIds, setProcessingIds] = useState(new Set());
    const [exitingStudentIds, setExitingStudentIds] = useState(new Set());
    const [animatingOutIds, setAnimatingOutIds] = useState(new Set());

    // Trigger exit animation for a student card (two-phase: keep visible → animate out → remove)
    const triggerExitAnimation = (studentId) => {
        // Phase 1: Mark as exiting (keeps card in processedGroups)
        setExitingStudentIds(prev => new Set(prev).add(studentId));

        // Phase 2: Apply exit CSS classes on next animation frame
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setAnimatingOutIds(prev => new Set(prev).add(studentId));
            });
        });

        // Phase 3: Remove card from DOM after animation completes
        setTimeout(() => {
            setExitingStudentIds(prev => { const n = new Set(prev); n.delete(studentId); return n; });
            setAnimatingOutIds(prev => { const n = new Set(prev); n.delete(studentId); return n; });
        }, 700);
    };


    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            if (searchQuery !== debouncedSearch) setCurrentPage(1); // Reset page on new search
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Reset pagination on filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [filterStatus]);

    // Load Data
    const fetchData = async () => {
        if (user && user.class) {
            setIsLoading(true);
            try {
                // For 'pending' and 'approved': load ALL students (no pagination)
                const noPagination = filterStatus === 'pending' || filterStatus === 'approved';
                const { students: fetchedStudents, total, counts: serverCounts } = await getStudentsByClassName(user.class, {
                    page: noPagination ? 1 : currentPage,
                    limit: noPagination ? 1000 : itemsPerPage,
                    search: debouncedSearch,
                    filterStatus: filterStatus
                });

                setStudents(fetchedStudents);
                setTotalStudents(total);
                setCounts(serverCounts);

                if (fetchedStudents.length === 0) {
                    setIsLoading(false);
                    setReports([]);
                    return;
                }

                const studentIds = fetchedStudents.map(s => s.id);

                // 2. Get Activities for THESE students
                // For 'pending' filter: only load 'Menunggu' activities (not all history)
                // For other filters: limit to 7 days for performance
                const fetchOptions = { limit: 1000 };
                if (filterStatus === 'pending') {
                    fetchOptions.status = 'Menunggu'; // Only fetch pending activities
                } else if (filterStatus === 'approved') {
                    fetchOptions.status = 'Disetujui'; // Only fetch approved activities
                } else {
                    const sevenDaysAgo = new Date();
                    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                    fetchOptions.dateFrom = sevenDaysAgo.toISOString().split('T')[0];
                }

                const realActivities = await fetchActivitiesForStudents(studentIds, fetchOptions);

                setReports(realActivities);

                // Store initial sort order (most pending first) — only on fresh data load
                const actMap = {};
                realActivities.forEach(r => {
                    if (!actMap[r.studentId]) actMap[r.studentId] = [];
                    actMap[r.studentId].push(r);
                });
                const order = {};
                fetchedStudents
                    .map(s => ({ id: s.id, pending: (actMap[s.id] || []).filter(a => a.status === 'Menunggu').length }))
                    .sort((a, b) => b.pending !== a.pending ? b.pending - a.pending : 0)
                    .forEach((s, idx) => { order[s.id] = idx; });
                initialOrderRef.current = order;



            } catch (e) {
                console.error("Error loading report data:", e);
                showToast("Gagal memuat data laporan", "error");
            } finally {
                setIsLoading(false);
            }
        }
    };



    // Re-fetch when page/search/filter changes
    useEffect(() => {
        fetchData();
    }, [user, currentPage, debouncedSearch, filterStatus]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Verification Logic — Optimistic updates with rollback
    const handleVerify = async (reportId) => {
        setProcessingIds(prev => new Set(prev).add(reportId));

        // Save previous state for rollback
        const prevReports = reports;
        const prevCounts = counts;

        // Optimistic: update UI immediately
        const report = reports.find(r => r.id === reportId);
        const studentId = report?.studentId;
        const updatedReports = reports.map(r => r.id === reportId ? { ...r, status: 'Disetujui' } : r);

        // Check if this was the student's last pending → trigger exit animation
        if (studentId) {
            const remaining = updatedReports.filter(r => r.studentId === studentId && r.status === 'Menunggu').length;
            if (remaining === 0) {
                setCounts(prev => ({ ...prev, approved: prev.approved + 1 }));
                if (filterStatus === 'pending') {
                    triggerExitAnimation(studentId);
                }
                // Update global pending count optimistically (delayed for sync with animation)
                setTimeout(() => {
                    setCounts(prev => ({ ...prev, pending: Math.max(0, prev.pending - 1) }));
                }, 500);
            }
        }

        setReports(updatedReports);

        // Server call
        const success = await updateActivity(reportId, { status: 'Disetujui' });
        if (success) {
            showToast('Laporan berhasil disetujui', 'success');
            clearLeaderboardCache();
        } else {
            // Rollback on failure
            setReports(prevReports);
            setCounts(prevCounts);
            showToast('Gagal memverifikasi, data dikembalikan', 'error');
        }
        setProcessingIds(prev => {
            const next = new Set(prev);
            next.delete(reportId);
            return next;
        });
        return success;
    };

    const handleReject = async (reportId) => {
        setProcessingIds(prev => new Set(prev).add(reportId));
        const prevReports = reports;

        // Optimistic update
        setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'Ditolak' } : r));

        const success = await updateActivity(reportId, { status: 'Ditolak' });
        if (success) {
            showToast('Laporan ditolak', 'info');
        } else {
            setReports(prevReports);
            showToast('Gagal menolak, data dikembalikan', 'error');
        }
        setProcessingIds(prev => {
            const next = new Set(prev);
            next.delete(reportId);
            return next;
        });
        return success;
    };

    const handleVerifyAll = async (activityIds) => {
        if (!activityIds || activityIds.length === 0) return;

        setProcessingIds(prev => {
            const next = new Set(prev);
            activityIds.forEach(id => next.add(id));
            return next;
        });

        // Save previous state for rollback
        const prevReports = reports;
        const prevCounts = counts;

        // Optimistic: update UI immediately
        // Detect which students will have 0 pending after this batch
        let studentsToExitCount = 0;
        if (filterStatus === 'pending' || true) { // Always track for counts
            const studentIdsWithPending = new Set();
            reports.forEach(r => {
                if (r.status === 'Menunggu') studentIdsWithPending.add(r.studentId);
            });

            const affectedStudentIds = new Set(activityIds.map(id => {
                const r = reports.find(rep => rep.id === id);
                return r?.studentId;
            }).filter(Boolean));

            // For each unique student, check if ALL their pending activities are in activityIds
            affectedStudentIds.forEach(sid => {
                const studentPending = reports.filter(r => r.studentId === sid && r.status === 'Menunggu').map(r => r.id);
                const allBeingApproved = studentPending.every(id => activityIds.includes(id));
                if (allBeingApproved) {
                    studentsToExitCount++;
                    if (filterStatus === 'pending') triggerExitAnimation(sid);
                }
            });
        }

        setReports(prev => prev.map(r => activityIds.includes(r.id) ? { ...r, status: 'Disetujui' } : r));
        setCounts(prev => ({
            ...prev,
            approved: prev.approved + 1,
            pending: Math.max(0, prev.pending - studentsToExitCount)
        }));

        // Server call
        const results = await Promise.allSettled(activityIds.map(id => updateActivity(id, { status: 'Disetujui' })));
        const failCount = results.filter(r => r.status !== 'fulfilled' || !r.value).length;

        if (failCount === 0) {
            showToast(`${activityIds.length} laporan berhasil disetujui`, 'success');
            clearLeaderboardCache();
        } else if (failCount === activityIds.length) {
            // All failed — full rollback
            setReports(prevReports);
            setCounts(prevCounts);
            showToast('Gagal memverifikasi, data dikembalikan', 'error');
        } else {
            // Partial failure — re-fetch to get accurate state
            showToast(`${activityIds.length - failCount} berhasil, ${failCount} gagal`, 'warning');
            clearLeaderboardCache();
            fetchData();
        }

        setProcessingIds(prev => {
            const next = new Set(prev);
            activityIds.forEach(id => next.delete(id));
            return next;
        });
    };

    // Processing data for View
    const processedGroups = useMemo(() => {
        if (!students.length) return [];

        const activityMap = {};
        reports.forEach(r => {
            if (!activityMap[r.studentId]) activityMap[r.studentId] = [];
            activityMap[r.studentId].push(r);
        });

        let groups = students.map(student => {
            const studentActivities = activityMap[student.id] || [];
            const pendingCount = studentActivities.filter(a => a.status === 'Menunggu').length;

            return {
                student: student,
                activities: studentActivities,
                pendingCount: pendingCount,
                hasPending: pendingCount > 0,
                hasReportedToday: studentActivities.some(a => {
                    const actDate = a.rawDate || a.date;
                    const now = new Date();
                    const offset = now.getTimezoneOffset();
                    const localDate = new Date(now.getTime() - (offset * 60 * 1000));
                    const localToday = localDate.toISOString().split('T')[0];
                    return actDate === localToday;
                })
            }
        });

        // Sorting: Use stable initial order (position does not change while working)
        groups.sort((a, b) => {
            const orderA = initialOrderRef.current[a.student.id] ?? 999;
            const orderB = initialOrderRef.current[b.student.id] ?? 999;
            return orderA - orderB;
        });

        // Hide students with 0 pending when in 'pending' filter
        // Keep exiting students temporarily for exit animation
        if (filterStatus === 'pending') {
            groups = groups.filter(g => g.pendingCount > 0 || exitingStudentIds.has(g.student.id));
        }

        return groups;
    }, [students, reports, filterStatus, exitingStudentIds]);



    // Pagination Calculations
    const totalPages = Math.ceil(totalStudents / itemsPerPage);

    // Filter Stats (Source of truth should be counts from server/optimistic updates)
    // Removed local filterCounts calculation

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

            {/* Dashboard Style Header - Gradient Hero */}
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-5 rounded-2xl text-white ring-1 ring-indigo-700/50 shadow-lg shadow-indigo-500/20 relative overflow-hidden mb-6">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>

                {/* Wave Pattern */}
                <div className="absolute bottom-0 left-0 right-0 h-12 opacity-10">
                    <svg viewBox="0 0 400 50" preserveAspectRatio="none" className="w-full h-full">
                        <path d="M0,25 Q50,0 100,25 T200,25 T300,25 T400,25 V50 H0 Z" fill="white" />
                    </svg>
                </div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider mb-1">Kelas {user.class || ''}</p>
                            <h1 className="text-3xl font-bold">Laporan Ibadah</h1>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsSearchOpen(!isSearchOpen)}
                                className={`size-10 rounded-xl flex items-center justify-center transition-all ${isSearchOpen ? 'bg-white text-indigo-600' : 'bg-white/20 text-white hover:bg-white/30'}`}
                            >
                                <span className="material-symbols-outlined text-xl">search</span>
                            </button>
                            <button
                                onClick={() => setIsExportModalOpen(true)}
                                className="size-10 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all"
                            >
                                <span className="material-symbols-outlined text-xl">download</span>
                            </button>
                        </div>
                    </div>

                    {/* Expandable Search Bar inside Hero */}
                    {isSearchOpen && (
                        <div className="relative animate-in slide-in-from-top-2 fade-in duration-300">
                            <input
                                type="text"
                                placeholder="Cari nama siswa..."
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-5 pr-10 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-blue-100/70 focus:outline-none focus:bg-white/20 transition-all backdrop-blur-sm"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                                >
                                    <span className="material-symbols-outlined text-sm">close</span>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Filter Section - Segmented Control */}
            <div className="bg-slate-100 p-1.5 rounded-full flex relative mb-6 shadow-inner ring-1 ring-slate-200/50">
                {/* Menunggu Verif */}
                <button
                    onClick={() => setFilterStatus('pending')}
                    className={`flex-1 py-2.5 px-4 rounded-full text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 ${filterStatus === 'pending'
                        ? 'bg-white text-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.08)] ring-1 ring-black/5'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                >
                    <span className={`material-symbols-outlined text-lg ${filterStatus === 'pending' ? 'text-amber-500 fill-current' : 'text-slate-400'}`}>assignment_late</span>
                    Menunggu {counts.pending > 0 && `(${counts.pending})`}
                </button>

                {/* Disetujui */}
                <button
                    onClick={() => setFilterStatus('approved')}
                    className={`flex-1 py-2.5 px-4 rounded-full text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 ${filterStatus === 'approved'
                        ? 'bg-white text-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.08)] ring-1 ring-black/5'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                >
                    <span className={`material-symbols-outlined text-lg ${filterStatus === 'approved' ? 'text-emerald-500 fill-current' : 'text-slate-400'}`}>check_circle</span>
                    Disetujui {counts.approved > 0 && `(${counts.approved})`}
                </button>
            </div>

            {/* Student List Header */}
            <div className="flex items-center gap-2 mb-4 px-1">
                <div className="w-1 h-4 bg-indigo-500 rounded-full"></div>
                <h3 className="font-black text-gray-800 uppercase tracking-widest text-[10px]">Daftar Siswa</h3>
            </div>

            {/* Remove Old Filter Tabs */}

            {/* Loading State — Per-Card Skeleton */}
            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 animate-pulse">
                            <div className="flex items-center justify-between">
                                {/* Left: Avatar + Text */}
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    {/* Avatar skeleton */}
                                    <div className="size-11 rounded-full bg-slate-200 shrink-0"></div>
                                    {/* Name & stats skeleton */}
                                    <div className="flex-1 min-w-0">
                                        <div className="h-4 bg-slate-200 rounded-md w-32 mb-2"></div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-3 bg-slate-100 rounded-md w-20"></div>
                                            <div className="h-3 bg-amber-100 rounded-md w-16"></div>
                                        </div>
                                    </div>
                                </div>
                                {/* Right: Chevron skeleton */}
                                <div className="size-4 bg-slate-100 rounded shrink-0"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {/* Student List */}
                    <div className="space-y-3 min-h-[400px]">
                        {processedGroups.length > 0 ? (
                            processedGroups.map((group) => {
                                const isAnimatingOut = animatingOutIds.has(group.student.id);
                                return (
                                    <div
                                        key={group.student.id}
                                        style={{
                                            transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                                            opacity: isAnimatingOut ? 0 : 1,
                                            transform: isAnimatingOut ? 'translateX(-30px) scale(0.95)' : 'translateX(0) scale(1)',
                                            maxHeight: isAnimatingOut ? '0px' : '600px',
                                            overflow: 'hidden',
                                            marginBottom: isAnimatingOut ? '0px' : undefined,
                                        }}
                                    >
                                        <StudentReportCard
                                            student={group.student}
                                            activities={group.activities}
                                            onVerify={handleVerify}
                                            onReject={handleReject}
                                            onVerifyAll={handleVerifyAll}
                                            isExpanded={expandedStudentId === group.student.id}
                                            onToggle={() => setExpandedStudentId(prev => prev === group.student.id ? null : group.student.id)}
                                            processingIds={processingIds}
                                        />
                                    </div>
                                );
                            })
                        ) : (
                            <div className="py-20 flex flex-col items-center justify-center text-center">
                                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-3">
                                    <span className="material-symbols-outlined text-4xl" style={{ color: filterStatus === 'pending' ? '#34d399' : '#cbd5e1' }}>
                                        {filterStatus === 'pending' ? 'task_alt' : 'inbox'}
                                    </span>
                                </div>
                                <p className="text-gray-600 font-semibold text-sm">
                                    {filterStatus === 'pending' ? 'Semua laporan sudah diverifikasi! 🎉' : 'Belum ada kegiatan yang disetujui'}
                                </p>
                                <p className="text-gray-400 text-xs mt-1">
                                    {filterStatus === 'pending' ? 'Waktunya istirahat ☕' : 'Kegiatan yang di-ACC akan muncul di sini'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Pagination - hidden for 'pending' and 'approved' filters (all loaded at once) */}
                    {totalPages > 1 && filterStatus !== 'pending' && filterStatus !== 'approved' && (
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
