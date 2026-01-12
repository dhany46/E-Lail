import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Toast from '@/components/ui/feedback/Toast';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';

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

    // Data State
    const [reports, setReports] = useState([]);
    const [classStudentCount, setClassStudentCount] = useState(0);

    // Load Data
    useEffect(() => {
        if (user && user.class) {
            const students = getStudentsByClassName(user.class);
            setClassStudentCount(students.length);

            // Generate realistic mock reports based on actual students
            const generatedReports = generateMockReports(students);
            setReports(generatedReports);
        }
    }, [user]);

    // Helper to generate mock reports
    const generateMockReports = (students) => {
        if (!students || students.length === 0) return [];

        const activities = [
            { activity: "Sholat Subuh", detail: "Berjamaah", type: "sholat" },
            { activity: "Sholat Dhuha", detail: "Di Sekolah", type: "sholat" },
            { activity: "Sholat Dhuhur", detail: "Berjamaah", type: "sholat" },
            { activity: "Sholat Ashar", detail: "Di Sekolah", type: "sholat" },
            { activity: "Tilawah Quran", detail: "Juz 30", type: "quran" },
            { activity: "Hafalan Quran", detail: "Surat An-Naba", type: "quran" },
            { activity: "Infaq Harian", detail: "Kencleng Sekolah", type: "infaq" }
        ];

        const statuses = ["Menunggu", "Disetujui", "Ditolak"];
        const reportsList = [];

        // Generate 2-5 reports per student
        students.forEach((student, index) => {
            const numReports = Math.floor(Math.random() * 4) + 2;

            for (let i = 0; i < numReports; i++) {
                const act = activities[Math.floor(Math.random() * activities.length)];
                const status = statuses[Math.floor(Math.random() * statuses.length)];
                // Random time today or yesterday
                const time = new Date();
                time.setHours(Math.floor(Math.random() * 14) + 4); // 4 AM to 6 PM

                reportsList.push({
                    id: `${student.id}-${i}`,
                    name: student.name,
                    nis: student.id, // Using ID as NIS for demo
                    activity: act.activity,
                    detail: act.detail,
                    time: time.toISOString(),
                    type: act.type,
                    status: status
                });
            }
        });

        // Sort by time descending
        return reportsList.sort((a, b) => new Date(b.time) - new Date(a.time));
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

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleExportRecap = () => {
        if (!user.class) {
            showToast("Anda tidak memiliki kelas untuk diexport", "error");
            return;
        }

        // Use real student data for export if available, otherwise just use report data summary
        // For simplicity reusing the reports logic roughly or just the static logic adapted

        // Let's create a summary based on the reports we have
        const students = getStudentsByClassName(user.class);

        const excelData = students.map((s, index) => {
            const studentReports = reports.filter(r => r.name === s.name); // basic matching by name for demo
            const totalPoints = studentReports.length * 10; // Mock calculation

            return {
                "No": index + 1,
                "Nama Lengkap": s.name,
                "NIS": s.id,
                "Kelas": user.class,
                "Total Laporan": studentReports.length,
                "Disetujui": studentReports.filter(r => r.status === 'Disetujui').length,
                "Menunggu": studentReports.filter(r => r.status === 'Menunggu').length,
                "Predikat": totalPoints > 50 ? "Rajin" : "Cukup"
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

    // Table Row Component
    const ReportRow = ({ id, name, nis, activity, detail, time, type, status }) => {
        const dateObj = new Date(time);
        const dateStr = dateObj.toLocaleDateString('id-ID', {
            weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
        });
        const timeStr = dateObj.toLocaleTimeString('id-ID', {
            hour: '2-digit', minute: '2-digit'
        }) + ' WIB';

        let keterangan = detail;
        if (type === 'sholat') {
            keterangan = (
                <div>
                    <span className="block font-medium text-gray-700">{activity.replace('Sholat ', '')}</span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                        <span className="font-semibold text-blue-600">{timeStr}</span>
                        <span>&bull;</span>
                        <span>{detail}</span>
                    </span>
                </div>
            );
        } else {
            keterangan = <span className="text-sm text-gray-600">{detail}</span>;
        }

        return (
            <tr className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors group">
                <td className="py-4 px-6 w-[250px]">
                    <div className="flex items-center gap-3">
                        <div>
                            <h4 className="font-bold text-sm text-gray-800">{name}</h4>
                            <p className="text-xs text-gray-500">NIS: {nis}</p>
                        </div>
                    </div>
                </td>
                <td className="py-4 px-4 w-[200px]">
                    <div className="flex items-center gap-3">
                        <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${type === 'sholat' ? 'bg-blue-50 text-blue-600' :
                            type === 'quran' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'
                            }`}>
                            <span className="material-symbols-outlined text-lg">
                                {type === 'sholat' ? 'mosque' : type === 'quran' ? 'menu_book' : 'volunteer_activism'}
                            </span>
                        </div>
                        <span className="font-bold text-sm text-gray-800 block">{activity}</span>
                    </div>
                </td>
                <td className="py-4 px-4">
                    {keterangan}
                </td>
                <td className="py-4 px-4 text-xs w-[200px]">
                    <div className="font-bold text-gray-700">{dateStr}</div>
                    <div className="text-gray-500">{timeStr}</div>
                </td>
                <td className="py-4 pl-4 pr-10 w-[150px]">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold
                        ${status === 'Menunggu' ? 'text-amber-600' : ''}
                        ${status === 'Disetujui' ? 'text-emerald-600' : ''} // Semantic colors kept green/red
                        ${status === 'Ditolak' ? 'text-red-600' : ''}
                    `}>
                        <span className="material-symbols-outlined text-[18px]">
                            {status === 'Menunggu' ? 'hourglass_top' : status === 'Disetujui' ? 'check_circle' : 'cancel'}
                        </span>
                        {status}
                    </span>
                </td>
            </tr>
        );
    };

    if (!user) return null;

    return (
        <div className="pb-32 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 px-1">
            {/* Header */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <span className="text-3xl">📋</span>
                        Manajemen Laporan
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Kelola dan verifikasi kegiatan ibadah harian siswa kelas <span className="font-bold text-blue-600">{String(user.class || '...')}</span>.
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                <StatsCard
                    label="Total Siswa"
                    value={classStudentCount}
                    subtext="Aktif"
                    icon="groups"
                    color="text-blue-600"
                    bg="bg-blue-50"
                />
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                    <input
                        type="text"
                        placeholder="Cari nama siswa atau jenis ibadah..."
                        className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                </div>

                <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scroll-smooth items-center">
                    <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl border border-gray-200">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-transparent text-xs font-bold text-gray-600 outline-none p-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
                        />
                        <span className="text-gray-400 text-xs font-bold">-</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-transparent text-xs font-bold text-gray-600 outline-none p-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
                        />
                    </div>

                    <button
                        onClick={handleExportRecap}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200 shrink-0"
                    >
                        <span className="material-symbols-outlined text-lg">download</span>
                        Export Rekap
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                            <span className="material-symbols-outlined text-blue-600">history_edu</span>
                            Riwayat Aktivitas Ibadah
                        </span>
                    </div>

                    <div className="flex bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100/50">
                        {['Semua', 'Menunggu', 'Disetujui', 'Ditolak'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === tab
                                    ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-500'
                                    : 'text-gray-500 hover:text-blue-600 hover:bg-white'
                                    }`}
                            >
                                {tab === 'Semua' ? 'Semua Status' : tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 bg-gray-50/50">
                                <th className="py-3 px-6 w-[250px]">Siswa</th>
                                <th className="py-3 px-4 w-[200px]">Aktivitas</th>
                                <th className="py-3 px-4">Keterangan</th>
                                <th className="py-3 px-4 w-[200px]">Waktu</th>
                                <th className="py-3 pl-4 pr-10 w-[150px]">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentItems.length > 0 ? (
                                currentItems.map((report) => (
                                    <ReportRow
                                        key={report.id}
                                        {...report}
                                    />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-10 text-center text-gray-400 font-bold text-sm">
                                        Tidak ada data laporan ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {filteredReports.length > 0 && (
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-4">
                        <p className="text-xs font-bold text-gray-400">
                            Menampilkan {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredReports.length)} dari {filteredReports.length} data
                        </p>
                        <div className="flex items-center gap-2">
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
