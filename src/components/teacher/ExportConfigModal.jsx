import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaCalendarAlt, FaCheck, FaDownload, FaTimes, FaFilter, FaInfoCircle } from 'react-icons/fa';
import { getAllWorshipCategories } from '../../utils/worshipConfig';

const ExportConfigModal = ({ isOpen, onClose, onExport }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
        // Format to YYYY-MM-DD manually to avoid timezone shift
        return `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}-01`;
    });
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    // Categories selection
    const [categories, setCategories] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);

    useEffect(() => {
        if (isOpen) {
            const cats = getAllWorshipCategories().map(c => ({ id: c.id, title: c.title }));
            setCategories(cats);
            setSelectedCategories(cats.map(c => c.id)); // Default select all

            requestAnimationFrame(() => setIsVisible(true));
        } else {
            setIsVisible(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 300);
    };

    const toggleCategory = (id) => {
        setSelectedCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const handleExport = () => {
        onExport({
            startDate,
            endDate,
            selectedCategories,
            exportType: 'summary' // Mandatory summary format as requested
        });
        handleClose();
    };

    return createPortal(
        <div className={`fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 transition-all duration-300 ${isVisible ? 'bg-black/60 backdrop-blur-sm' : 'bg-black/0 pointer-events-none'}`}>
            <div className={`bg-white w-[95%] max-w-md rounded-[2.2rem] sm:rounded-[2.5rem] shadow-2xl transition-all duration-300 transform overflow-hidden flex flex-col max-h-[95vh] ${isVisible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-10'}`}>

                {/* Header */}
                <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="size-9 sm:size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <FaDownload className="text-base sm:text-lg" />
                        </div>
                        <div>
                            <h3 className="text-base sm:text-lg font-bold text-slate-800 leading-tight">Export Laporan</h3>
                            <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium italic">Data rincian penilaian rapor</p>
                        </div>
                    </div>
                    <button onClick={handleClose} className="size-8 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 active:scale-90 transition-all">
                        <FaTimes className="text-xs" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 sm:space-y-6 custom-scrollbar">

                    {/* Info Alert - Fixed Format */}
                    <div className="bg-amber-50/70 border border-amber-100 p-3 rounded-2xl flex items-start gap-2.5">
                        <FaInfoCircle className="text-amber-500 mt-0.5 shrink-0 text-xs sm:text-sm" />
                        <p className="text-[10px] sm:text-[11px] text-amber-800 leading-relaxed font-semibold">
                            Laporan akan diunduh dalam format <span className="text-amber-900 underline decoration-amber-300 underline-offset-2">Detail Riwayat</span> yang berisi rincian kegiatan per kategori.
                        </p>
                    </div>

                    {/* Date Range Section */}
                    <div className="space-y-3">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-2 uppercase tracking-wider">
                            <FaCalendarAlt className="text-blue-500" />
                            Rentang Tanggal
                        </label>
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                            <div className="space-y-1.5 focus-within:z-10">
                                <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold ml-1">Mulai</span>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full px-3 sm:px-4 py-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all cursor-pointer"
                                />
                            </div>
                            <div className="space-y-1.5 focus-within:z-10">
                                <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold ml-1">Sampai</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full px-3 sm:px-4 py-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Category Selection Section */}
                    <div className="space-y-3">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-2 uppercase tracking-wider">
                            <FaFilter className="text-emerald-500" />
                            Pilih Kategori Ibadah
                        </label>
                        <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                            {categories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => toggleCategory(cat.id)}
                                    className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between group ${selectedCategories.includes(cat.id)
                                        ? 'bg-emerald-50 border-emerald-200 shadow-sm'
                                        : 'bg-white border-slate-100 hover:border-slate-200'
                                        }`}
                                >
                                    <span className={`text-[10px] sm:text-[11px] font-bold ${selectedCategories.includes(cat.id) ? 'text-emerald-700' : 'text-slate-600'}`}>
                                        {cat.title}
                                    </span>
                                    {selectedCategories.includes(cat.id) && (
                                        <div className="size-4 bg-emerald-500 rounded-full flex items-center justify-center animate-scale-in">
                                            <FaCheck className="text-[8px] text-white" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-5 sm:p-6 border-t border-slate-100 bg-slate-50/30 sticky bottom-0 z-10 flex gap-2 sm:gap-3">
                    <button
                        onClick={handleClose}
                        className="flex-1 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 transition-all active:scale-[0.98]"
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={selectedCategories.length === 0}
                        className="flex-1 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-lg sm:shadow-xl shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:bg-slate-300 disabled:shadow-none flex items-center justify-center gap-2"
                    >
                        <FaDownload className="text-[10px] sm:text-xs" />
                        Download
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ExportConfigModal;
