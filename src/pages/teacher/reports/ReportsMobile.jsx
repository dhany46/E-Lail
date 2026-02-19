import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FaSearch, FaTimes, FaSpinner, FaDownload, FaChevronLeft, FaChevronRight, FaChevronDown } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName, getClasses } from '@/services/studentDataService';
import StudentReportCard from '@/components/teacher/StudentReportCard';
import ExportConfigModal from '@/components/teacher/ExportConfigModal';
import { getAllWorshipCategories } from '@/utils/worshipConfig';

import { updateActivity } from '@/services/activityService';
import { clearLeaderboardCache } from '@/services/leaderboardService';

const ReportManagementMobile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [expandedStudentId, setExpandedStudentId] = useState(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const initialOrderRef = useRef({});
    const prevFilterClassRef = useRef({ filterStatus: 'pending', selectedClass: '' });

    // UI State
    const [searchParams, setSearchParams] = useSearchParams();
    const [toast, setToast] = useState(null);
    const [lastCursor, setLastCursor] = useState(null);
    const [filterStatus, setFilterStatus] = useState('pending');
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Class Selection State
    const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || user?.class || '');
    const [availableClasses, setAvailableClasses] = useState([]);
    const [isClassSelectorOpen, setIsClassSelectorOpen] = useState(false);
    const isAdmin = user?.role === 'Admin';

    const itemsPerPage = 8;

    // Data State
    const [students, setStudents] = useState([]);
    const [totalStudents, setTotalStudents] = useState(0);
    const [reports, setReports] = useState([]); // This will remain largely empty in lazy-load mode
    const [counts, setCounts] = useState({ pending: 0, approved: 0 });
    const [processingIds, setProcessingIds] = useState(new Set());
    const [animatingOutIds, setAnimatingOutIds] = useState(new Set());

    // Infinite Scroll State
    const [hasMore, setHasMore] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const observer = useRef();

    const lastStudentElementRef = (node) => {
        if (isLoading || isFetchingMore) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                const lastLoadedStudent = students[students.length - 1];
                if (lastLoadedStudent) {
                    setLastCursor({ name: lastLoadedStudent.name, id: lastLoadedStudent.id });
                }
            }
        });

        if (node) observer.current.observe(node);
    };

    const triggerExitAnimation = (studentId) => {
        setAnimatingOutIds(prev => new Set(prev).add(studentId));
        setTimeout(() => {
            setAnimatingOutIds(prev => { const n = new Set(prev); n.delete(studentId); return n; });
            setStudents(prev => prev.filter(s => s.id !== studentId));
        }, 700);
    };

    const fetchData = async (overrideCursor = undefined) => {
        if (!user || !selectedClass) return;

        const effectiveCursor = overrideCursor !== undefined ? overrideCursor : lastCursor;
        const isFreshLoad = !effectiveCursor;
        const isInitialLoad = students.length === 0;

        if (isFreshLoad) {
            if (isInitialLoad) setIsLoading(true);
            else setIsSearching(true);
            setIsFetchingMore(false);
        } else {
            setIsFetchingMore(true);
            setIsLoading(false);
            setIsSearching(false);
        }

        try {
            const { students: fetchedStudents, total, counts: serverCounts } = await getStudentsByClassName(selectedClass, {
                page: 1,
                limit: itemsPerPage,
                search: debouncedSearch,
                filterStatus: filterStatus === 'approved' ? 'all' : filterStatus,
                cursor: effectiveCursor
            });

            if (isFreshLoad || serverCounts) {
                setCounts(prev => ({ ...prev, ...serverCounts }));
            }

            setTotalStudents(total);
            setHasMore(fetchedStudents.length === itemsPerPage);

            setStudents(prev => {
                const base = isFreshLoad ? [] : prev;
                const existingIds = new Set(base.map(s => s.id));
                const newOnes = fetchedStudents.filter(s => !existingIds.has(s.id));
                return [...base, ...newOnes];
            });

            if (isFreshLoad) {
                setReports([]);
                const order = {};
                [...fetchedStudents]
                    .sort((a, b) => {
                        if (filterStatus === 'pending') return (b.pendingCount || 0) - (a.pendingCount || 0);
                        return (a.name || '').localeCompare(b.name || '');
                    })
                    .forEach((s, idx) => { order[s.id] = idx; });
                initialOrderRef.current = order;
            }
        } catch (e) {
            console.error("Error loading report data:", e);
            showToast("Gagal memuat data laporan", "error");
        } finally {
            setIsLoading(false);
            setIsFetchingMore(false);
            setIsSearching(false);
        }
    };

    // Unified fetch logic
    useEffect(() => {
        if (!user || !selectedClass) return;
        fetchData();
    }, [user, lastCursor, selectedClass, debouncedSearch, filterStatus]);

    // Reset logic: When filters/search/class change, reset to page 1 and collapse all
    useEffect(() => {
        setExpandedStudentId(null);

        const filterChanged = prevFilterClassRef.current.filterStatus !== filterStatus;
        const classChanged = prevFilterClassRef.current.selectedClass !== selectedClass;

        if (filterChanged || classChanged) {
            setStudents([]);
            setIsLoading(true);
            prevFilterClassRef.current = { filterStatus, selectedClass };
        }

        if (lastCursor !== null) {
            setLastCursor(null);
        }
    }, [filterStatus, selectedClass, debouncedSearch]);

    // Search query debouncing
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery !== debouncedSearch) {
                setDebouncedSearch(searchQuery);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery, debouncedSearch]);

    // Safety: If the list is empty (after approvals) but there are more on server, fetch more
    useEffect(() => {
        if (!isLoading && !isFetchingMore && students.length === 0 && hasMore && filterStatus === 'pending') {
            fetchData();
        }
    }, [students.length, hasMore, isLoading, isFetchingMore, filterStatus]);

    useEffect(() => {
        if (isAdmin) {
            const loadClasses = async () => {
                try {
                    const data = await getClasses();
                    // Sort by name
                    const sorted = (data || []).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
                    setAvailableClasses(sorted);
                } catch (e) {
                    console.error("Failed to load classes:", e);
                }
            };
            loadClasses();
        }
    }, [isAdmin]);

    // Handle initial class or param changes
    useEffect(() => {
        const classFromParam = searchParams.get('class');
        if (classFromParam && classFromParam !== selectedClass) {
            setSelectedClass(classFromParam);
            setLastCursor(null);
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

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const getVerifierName = () => {
        if (!user || !user.name) return 'Guru';
        let prefix = '';
        if (user.gender) {
            const g = String(user.gender).toUpperCase();
            if (g === 'L' || g === 'LAKI-LAKI') prefix = 'Pak ';
            else if (g === 'P' || g === 'PEREMPUAN') prefix = 'Ibu ';
        }
        return `${prefix}${user.name}`;
    };

    const handleVerify = async (reportId, studentId) => {
        setProcessingIds(prev => new Set(prev).add(reportId));
        const prevCounts = counts;

        try {
            const success = await updateActivity(reportId, { status: 'Disetujui', verified_by: getVerifierName() });
            if (!success) throw new Error("Server failed");

            // Successful: Decrement global pending count
            setCounts(prev => ({ ...prev, pending: Math.max(0, prev.pending - 1) }));

            // Update the student in local state using proper functional update
            setStudents(prev => prev.map(s => {
                if (s.id === studentId) {
                    const newCount = Math.max(0, (s.pendingCount || 1) - 1);
                    if (newCount === 0 && filterStatus === 'pending') {
                        triggerExitAnimation(studentId);
                    }
                    return { ...s, pendingCount: newCount };
                }
                return s;
            }));

            clearLeaderboardCache();
            return true;
        } catch (error) {
            console.error("Verification failed:", error);
            showToast("Gagal memverifikasi", "error");
            setCounts(prevCounts);
            return false;
        } finally {
            setProcessingIds(prev => {
                const next = new Set(prev);
                next.delete(reportId);
                return next;
            });
        }
    };

    const handleReject = async (reportId, studentId) => {
        setProcessingIds(prev => new Set(prev).add(reportId));
        const prevCounts = counts;

        try {
            const success = await updateActivity(reportId, { status: 'Ditolak', verified_by: getVerifierName() });
            if (!success) throw new Error("Server failed");

            setCounts(prev => ({ ...prev, pending: Math.max(0, prev.pending - 1) }));

            const student = students.find(s => s.id === studentId);
            if (student) {
                const newCount = (student.pendingCount || 1) - 1;
                student.pendingCount = newCount;
                if (newCount === 0 && filterStatus === 'pending') {
                    triggerExitAnimation(studentId);
                }
            }

            return true;
        } catch (error) {
            console.error("Rejection failed:", error);
            showToast("Gagal menolak", "error");
            setCounts(prevCounts);
            return false;
        } finally {
            setProcessingIds(prev => {
                const next = new Set(prev);
                next.delete(reportId);
                return next;
            });
        }
    };

    const handleVerifyAll = async (activityIds, studentId) => {
        if (!activityIds || activityIds.length === 0) return;
        setProcessingIds(prev => {
            const next = new Set(prev);
            activityIds.forEach(id => next.add(id));
            return next;
        });

        try {
            const results = await Promise.allSettled(activityIds.map(id =>
                updateActivity(id, { status: 'Disetujui', verified_by: getVerifierName() })
            ));
            const successCount = results.filter(r => r.status === 'fulfilled' && r.value).length;

            if (successCount > 0) {
                // Update global pending count
                setCounts(prev => ({
                    ...prev,
                    pending: Math.max(0, prev.pending - successCount)
                }));

                // Update the student in local state using proper functional update
                setStudents(prev => prev.map(s => {
                    if (s.id === studentId) {
                        const newCount = Math.max(0, (s.pendingCount || 0) - successCount);
                        if (newCount === 0 && filterStatus === 'pending') {
                            triggerExitAnimation(studentId);
                        }
                        return { ...s, pendingCount: newCount };
                    }
                    return s;
                }));

                clearLeaderboardCache();
                showToast(`${successCount} laporan disetujui`, 'success');
            }
        } catch (error) {
            console.error("Batch verification failed:", error);
        } finally {
            setProcessingIds(prev => {
                const next = new Set(prev);
                activityIds.forEach(id => next.delete(id));
                return next;
            });
        }
    };

    const processedGroups = useMemo(() => {
        let groups = students.map(student => ({
            student: student,
            activities: [], // Lazy loaded
            pendingCount: student.pendingCount || 0,
            hasPending: (student.pendingCount || 0) > 0
        }));

        // Local filtering for "Native" feel
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            groups = groups.filter(g =>
                g.student.name.toLowerCase().includes(query) ||
                (g.student.nis && g.student.nis.toLowerCase().includes(query))
            );
        }

        groups.sort((a, b) => {
            const orderA = initialOrderRef.current[a.student.id] ?? 999;
            const orderB = initialOrderRef.current[b.student.id] ?? 999;
            return orderA - orderB;
        });

        if (filterStatus === 'pending') {
            groups = groups.filter(g => g.pendingCount > 0 || animatingOutIds.has(g.student.id));
        }

        if (filterStatus === 'approved') {
            groups.sort((a, b) => (a.student.name || '').localeCompare(b.student.name || ''));
        }

        return groups;
    }, [students, filterStatus, animatingOutIds, searchQuery]);

    const handleExportWithConfig = (config) => {
        showToast('Fitur export diperbarui untuk lazy-load. Silakan hubungi admin.', 'info');
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-2 space-y-4 px-2">
            <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-700 p-5 rounded-[2rem] text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden mb-6 border border-white/10">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-cyan-400/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-center mb-5">
                        <div className="flex-1">
                            {isAdmin ? (
                                <div className="relative flex flex-col">
                                    <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1 ml-0.5">PILIH KELAS</p>
                                    <button
                                        onClick={() => setIsClassSelectorOpen(!isClassSelectorOpen)}
                                        className="flex items-center gap-2 group"
                                    >
                                        <h1 className="text-2xl font-black tracking-tight">{selectedClass || 'Pilih Kelas'}</h1>
                                        <FaChevronDown className={`text-sm text-indigo-200 transition-transform duration-300 ${isClassSelectorOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {/* Class Selection Dropdown */}
                                    {isClassSelectorOpen && (
                                        <div className="absolute top-full left-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl shadow-black/20 border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                            <div className="max-h-60 overflow-y-auto py-1">
                                                {availableClasses.map(cls => (
                                                    <button
                                                        key={cls.id}
                                                        onClick={() => {
                                                            setSelectedClass(cls.name);
                                                            setIsClassSelectorOpen(false);
                                                            setLastCursor(null);
                                                            setStudents([]);
                                                        }}
                                                        className={`w-full text-left px-4 py-3 text-sm font-bold transition-colors ${selectedClass === cls.name ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}
                                                    >
                                                        {cls.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider mb-1">Kelas {selectedClass || ''}</p>
                                    <h1 className="text-2xl font-bold">Laporan Ibadah</h1>
                                </>
                            )}
                        </div>
                        <button onClick={() => setIsExportModalOpen(true)} className="size-11 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center transition-all active:scale-90 hover:bg-white/20 shadow-lg">
                            <FaDownload className="text-base" />
                        </button>
                    </div>
                    <div className="relative group">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 flex items-center gap-2">
                            {isSearching ? (
                                <FaSpinner className="animate-spin text-[10px] text-blue-100/70" />
                            ) : (
                                <FaSearch className="text-[12px] text-blue-100/70 transition-colors group-focus-within:text-white" />
                            )}
                        </div>
                        <input
                            type="text"
                            placeholder="Cari nama siswa..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-11 pl-10 pr-10 bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-blue-100/50 focus:outline-none focus:ring-2 focus:ring-white/20 focus:bg-white/20 transition-all placeholder:font-normal"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 size-6 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all z-10"
                            >
                                <FaTimes className="text-[10px]" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-slate-100 p-1.5 rounded-full flex mb-6 shadow-inner ring-1 ring-slate-200/50">
                <button
                    onClick={() => setFilterStatus('pending')}
                    className={`flex-1 py-2.5 px-4 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-2 ${filterStatus === 'pending' ? 'bg-white text-slate-800 shadow shadow-black/5' : 'text-slate-500'}`}
                >
                    <span className={`material-symbols-outlined text-lg ${filterStatus === 'pending' ? 'text-amber-500' : 'text-slate-400'}`}>assignment_late</span>
                    Pending {counts.pending > 0 && `(${counts.pending})`}
                </button>
                <button
                    onClick={() => setFilterStatus('approved')}
                    className={`flex-1 py-2.5 px-4 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-2 ${filterStatus === 'approved' ? 'bg-white text-slate-800 shadow shadow-black/5' : 'text-slate-500'}`}
                >
                    <span className={`material-symbols-outlined text-lg ${filterStatus === 'approved' ? 'text-emerald-500' : 'text-slate-400'}`}>check_circle</span>
                    Riwayat {counts.approved > 0 && `(${counts.approved})`}
                </button>
            </div>

            <div className="space-y-1.5 min-h-[400px]">
                {isLoading ? (
                    <div className="py-20 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div></div>
                ) : (
                    <>
                        {processedGroups.length > 0 ? (
                            processedGroups.map((group, index) => (
                                <div
                                    key={group.student.id}
                                    ref={index === processedGroups.length - 1 ? lastStudentElementRef : null}
                                    style={{
                                        transition: 'all 0.5s',
                                        opacity: animatingOutIds.has(group.student.id) ? 0 : 1,
                                        transform: animatingOutIds.has(group.student.id) ? 'scale(0.95)' : 'scale(1)',
                                        maxHeight: animatingOutIds.has(group.student.id) ? '0px' : '800px',
                                        overflow: 'hidden'
                                    }}
                                >
                                    <StudentReportCard
                                        student={group.student}
                                        activities={[]}
                                        onVerify={(id) => handleVerify(id, group.student.id)}
                                        onReject={(id) => handleReject(id, group.student.id)}
                                        onVerifyAll={(ids) => handleVerifyAll(ids, group.student.id)}
                                        isExpanded={expandedStudentId === group.student.id}
                                        onToggle={() => setExpandedStudentId(prev => prev === group.student.id ? null : group.student.id)}
                                        filterStatus={filterStatus}
                                        processingIds={processingIds}
                                    />
                                </div>
                            ))
                        ) : (
                            <div className="py-20 text-center text-gray-400">
                                <p>{filterStatus === 'pending' ? 'Semua laporan sudah diverifikasi! 🎉' : 'Belum ada data'}</p>
                            </div>
                        )}
                        {isFetchingMore && <div className="py-4 flex justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-500"></div></div>}
                    </>
                )}
            </div>

            {toast && <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999]"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <ExportConfigModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} onExport={handleExportWithConfig} />
        </div>
    );
};

export default ReportManagementMobile;
