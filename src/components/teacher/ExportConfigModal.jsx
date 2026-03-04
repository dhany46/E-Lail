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
    const [endDate, setEndDate] = useState(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });

    // Categories selection
    const [categories, setCategories] = useState([]);
    const [selectedActivities, setSelectedActivities] = useState([]);

    useEffect(() => {
        if (isOpen) {
            // Get all categories with their internal items 
            const allCats = getAllWorshipCategories(true); // include archived for export config so all points can match app

            setCategories(allCats);

            // Default select all individual activity IDs
            const allActivityIds = allCats.flatMap(cat => cat.items.map(item => item.id));
            setSelectedActivities(allActivityIds);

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

    const toggleActivity = (id) => {
        setSelectedActivities(prev =>
            prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
        );
    };

    const toggleCategoryGroup = (catId, items) => {
        const itemIds = items.map(item => item.id);
        const allSelected = itemIds.every(id => selectedActivities.includes(id));

        setSelectedActivities(prev => {
            if (allSelected) {
                // Remove all from this category
                return prev.filter(id => !itemIds.includes(id));
            } else {
                // Add all from this category that aren't already selected
                const newSelections = new Set([...prev, ...itemIds]);
                return Array.from(newSelections);
            }
        });
    };

    const handleExport = () => {
        onExport({
            startDate,
            endDate,
            selectedActivities,
            exportType: 'summary' // Mandatory summary format as requested
        });
        handleClose();
    };

    return createPortal(
        <div className={`fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 transition-all duration-300 ${isVisible ? 'bg-black/60 backdrop-blur-sm' : 'bg-black/0 pointer-events-none'}`}>
            <div className={`bg-white w-[95%] max-w-md rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl transition-all duration-300 transform overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[90vh] ${isVisible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-10'}`}>

                {/* Header */}
                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="size-8 sm:size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <FaDownload className="text-sm sm:text-lg" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg font-bold text-slate-800 leading-tight">Export Laporan</h3>
                            <p className="text-[9px] sm:text-[11px] text-slate-400 font-medium italic">Data rincian penilaian rapor</p>
                        </div>
                    </div>
                    <button onClick={handleClose} className="size-7 sm:size-8 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 active:scale-90 transition-all">
                        <FaTimes className="text-[10px] sm:text-xs" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 custom-scrollbar">

                    {/* Info Alert - Fixed Format */}
                    <div className="bg-amber-50/70 border border-amber-100 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl flex items-start gap-2">
                        <FaInfoCircle className="text-amber-500 mt-0.5 shrink-0 text-[10px] sm:text-sm" />
                        <p className="text-[9px] sm:text-[11px] text-amber-800 leading-relaxed font-semibold">
                            Laporan akan diunduh dalam format <span className="text-amber-900 underline decoration-amber-300 underline-offset-2">Detail Riwayat</span> yang berisi rincian kegiatan per kategori.
                        </p>
                    </div>

                    {/* Date Range Section */}
                    <div className="space-y-2 sm:space-y-3">
                        <label className="text-[9px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 sm:gap-2 uppercase tracking-wider">
                            <FaCalendarAlt className="text-blue-500" />
                            Rentang Tanggal
                        </label>
                        <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            <div className="space-y-1 sm:space-y-1.5 focus-within:z-10">
                                <span className="text-[8px] sm:text-[10px] text-slate-400 font-bold ml-1">Mulai</span>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 text-[10px] sm:text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all cursor-pointer"
                                />
                            </div>
                            <div className="space-y-1 sm:space-y-1.5 focus-within:z-10">
                                <span className="text-[8px] sm:text-[10px] text-slate-400 font-bold ml-1">Sampai</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 text-[10px] sm:text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Category Selection Section */}
                    <div className="space-y-3 sm:space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-[9px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 sm:gap-2 uppercase tracking-wider">
                                <FaFilter className="text-emerald-500" />
                                Pilih Detail Ibadah
                            </label>

                            <button
                                onClick={() => {
                                    const allIds = categories.flatMap(c => c.items.map(i => i.id));
                                    if (selectedActivities.length === allIds.length) {
                                        setSelectedActivities([]);
                                    } else {
                                        setSelectedActivities(allIds);
                                    }
                                }}
                                className="text-[10px] sm:text-[11px] font-bold text-blue-500 hover:text-blue-700 transition-colors"
                            >
                                {selectedActivities.length > 0 ? 'Batalkan Semua' : 'Pilih Semua'}
                            </button>
                        </div>

                        <div className="space-y-4">
                            {categories.map((cat) => {
                                const catItemIds = cat.items.map(i => i.id);
                                const isAllCatSelected = catItemIds.length > 0 && catItemIds.every(id => selectedActivities.includes(id));
                                const isSomeCatSelected = catItemIds.some(id => selectedActivities.includes(id)) && !isAllCatSelected;

                                return (
                                <div key={cat.id} className="bg-white border text-left border-slate-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm">
                                        {/* Category Header */}
                                        <div
                                            onClick={() => toggleCategoryGroup(cat.id, cat.items)}
                                            className={`p-2.5 sm:p-3.5 border-b border-slate-100 flex items-center justify-between cursor-pointer transition-colors ${isAllCatSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className="flex items-center gap-2 sm:gap-2.5">
                                                <div className={`size-6 sm:size-8 rounded-md sm:rounded-lg flex items-center justify-center ${cat.color} bg-opacity-10 text-${cat.color.split('-')[1]}-600`}>
                                                    {cat.Icon && <cat.Icon className="text-[10px] sm:text-sm" />}
                                                </div>
                                                <span className={`text-[10px] sm:text-xs font-bold ${isAllCatSelected ? 'text-emerald-800' : 'text-slate-700'}`}>
                                                    {cat.title}
                                                </span>
                                            </div>

                                            <div className={`size-4 sm:size-5 rounded-md flex items-center justify-center transition-all ${isAllCatSelected ? 'bg-emerald-500 text-white' :
                                                isSomeCatSelected ? 'bg-emerald-200 text-emerald-700' : 'bg-slate-100 border border-slate-200 text-transparent'
                                                }`}>
                                                {isAllCatSelected && <FaCheck className="text-[6px] sm:text-[8px]" />}
                                                {isSomeCatSelected && <div className="w-1.5 sm:w-2 h-0.5 bg-current rounded-full" />}
                                            </div>
                                        </div>

                                        {/* Individual Activities in Grid */}
                                        <div className="p-2 sm:p-3 grid grid-cols-2 gap-1.5 sm:gap-2 bg-slate-50/30">
                                            {cat.items.map(item => {
                                                const isSelected = selectedActivities.includes(item.id);
                                                return (
                                                    <button
                                                        key={item.id}
                                                        onClick={() => toggleActivity(item.id)}
                                                        className={`p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl border text-left transition-all flex items-center justify-between group ${isSelected
                                                            ? 'bg-white border-emerald-300 shadow-sm ring-1 ring-emerald-100'
                                                            : 'bg-white border-slate-100 hover:border-slate-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-1.5 sm:gap-2 truncate">
                                                            <div className={`size-4 sm:size-6 rounded-md flex items-center justify-center shrink-0 ${isSelected ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
                                                                }`}>
                                                                {item.Icon && <item.Icon className="text-[8px] sm:text-[10px]" />}
                                                            </div>
                                                            <span className={`text-[8px] sm:text-[10px] font-bold truncate ${isSelected ? 'text-slate-800' : 'text-slate-500'
                                                                }`}>
                                                                {item.label}
                                                            </span>
                                                        </div>
                                                        {isSelected && (
                                                            <FaCheck className="text-emerald-500 text-[6px] sm:text-[9px] shrink-0 ml-1 animate-scale-in" />
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50/30 sticky bottom-0 z-10 flex gap-2 sm:gap-3">
                    <button
                        onClick={handleClose}
                        className="flex-1 py-2.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-[10px] sm:text-sm text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 transition-all active:scale-[0.98]"
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={selectedActivities.length === 0}
                        className="flex-1 py-2.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-[10px] sm:text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-lg sm:shadow-xl shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:bg-slate-300 disabled:shadow-none flex items-center justify-center gap-1.5 sm:gap-2"
                    >
                        <FaDownload className="text-[9px] sm:text-xs" />
                        Download
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ExportConfigModal;
