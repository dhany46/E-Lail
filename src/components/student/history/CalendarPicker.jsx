import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const CalendarPicker = ({ isOpen, onClose, selectedDate, onDateSelect }) => {
    const [currentMonth, setCurrentMonth] = useState(selectedDate ? new Date(selectedDate) : new Date());
    const [isVisible, setIsVisible] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setIsVisible(true));
            document.body.style.overflow = 'hidden';
        } else {
            setIsVisible(false);
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!mounted || !isOpen) return null;

    const today = new Date();
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDay = firstDay === 0 ? 6 : firstDay - 1;

    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

    const handlePrevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
    const handleNextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

    const handleDateClick = (day) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        onDateSelect(dateStr);
        onClose();
    };

    const isToday = (day) => today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
    const isSelected = (day) => {
        if (!selectedDate) return false;
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return dateStr === selectedDate;
    };

    // Use local timezone for "today" and "yesterday" buttons
    const getLocalDateStr = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    return createPortal(
        <div
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-300 ${isVisible ? 'bg-black/50 backdrop-blur-[2px]' : 'bg-black/0 pointer-events-none'}`}
            onClick={onClose}
        >
            <div
                className={`w-full max-w-sm bg-white rounded-3xl transition-all duration-300 shadow-2xl ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
                    <button onClick={onClose} className="text-sm font-medium text-slate-500">Batal</button>
                    <h3 className="text-sm font-bold text-slate-800">Pilih Tanggal</h3>
                    <button onClick={() => { onDateSelect(''); onClose(); }} className="text-sm font-medium text-rose-500">Reset</button>
                </div>

                {/* Month Navigation */}
                <div className="flex items-center justify-between px-4 py-2">
                    <button onClick={handlePrevMonth} className="size-8 rounded-full bg-slate-100 flex items-center justify-center active:scale-95 transition-transform">
                        <FaChevronLeft className="text-slate-600 text-xs" />
                    </button>
                    <h4 className="text-sm font-bold text-slate-800">{monthNames[month]} {year}</h4>
                    <button onClick={handleNextMonth} className="size-8 rounded-full bg-slate-100 flex items-center justify-center active:scale-95 transition-transform">
                        <FaChevronRight className="text-slate-600 text-xs" />
                    </button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 px-4">
                    {dayNames.map(day => (
                        <div key={day} className="text-center py-1 text-[10px] font-bold text-slate-400">{day}</div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 px-4 pb-3">
                    {Array.from({ length: startDay }, (_, i) => <div key={`empty-${i}`} className="h-9"></div>)}
                    {Array.from({ length: daysInMonth }, (_, i) => {
                        const day = i + 1;
                        const isTodayDate = isToday(day);
                        const isSelectedDate = isSelected(day);
                        return (
                            <button
                                key={day}
                                onClick={() => handleDateClick(day)}
                                className={`h-9 flex items-center justify-center m-0.5 rounded-lg text-xs font-semibold transition-all active:scale-90 ${isSelectedDate
                                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                                    : isTodayDate ? 'bg-blue-100 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                            >
                                {day}
                            </button>
                        );
                    })}
                </div>

                {/* Quick Actions */}
                <div className="px-4 pb-4 pt-1 flex gap-2">
                    <button
                        onClick={() => { onDateSelect(getLocalDateStr(today)); onClose(); }}
                        className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl font-bold text-xs active:scale-95 transition-transform"
                    >
                        Hari Ini
                    </button>
                    <button
                        onClick={() => {
                            const yesterday = new Date(today);
                            yesterday.setDate(yesterday.getDate() - 1);
                            onDateSelect(getLocalDateStr(yesterday));
                            onClose();
                        }}
                        className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs active:scale-95 transition-transform"
                    >
                        Kemarin
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default CalendarPicker;
