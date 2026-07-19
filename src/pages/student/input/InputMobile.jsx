import React, { useState, useEffect, useRef } from 'react';

import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaMosque, FaBookOpen, FaHeart, FaStar, FaCloudSun, FaSmileWink, FaMagic, FaHandHoldingHeart, FaCommentSlash, FaBook, FaChevronDown, FaCalendarAlt, FaChevronLeft, FaChevronRight, FaPray, FaMoon } from "react-icons/fa";
import { BiSolidDonateHeart } from "react-icons/bi";
import { MdVerified, MdOutlineWbTwilight, MdLightMode, MdSunny, MdNightsStay, MdBedtime, MdNoFood } from "react-icons/md";
import { useStudentContext } from '../../../context/student/StudentContext';
import { useToast } from '../../../context/ui/ToastContext';
import { getPrayers, getSunnahWorships, getAdditionalWorships, getCustomCategories, getAllWorshipCategories } from '../../../utils/worshipConfig';
import { getActivityInfo, submitActivitiesBatch, fetchActivities } from '../../../services/activityService';
import { INPUT_TYPES } from '../../../utils/constants';
import StudentHeader from '../../../components/student/header/StudentHeader';
import { useAuth } from '../../../context/auth/AuthContext';
import ActivityRenderer from '../../../components/student/activities/ActivityRenderer';
import { motion, AnimatePresence } from 'framer-motion';
import { getStudentWorshipAudience } from '../../../services/classAudienceService';

// Komponen Pemilih Waktu Kustom (Berdasarkan Implementasi Desktop)
const CustomTimePicker = ({ value, onChange }) => {
    const hourRef = useRef(null);
    const minuteRef = useRef(null);

    // Parse time (HH:mm)
    const [h, m] = (value || '12:00').split(':');

    // Effect for initial scroll position
    useEffect(() => {
        const scrollToValue = (val, container) => {
            if (!container) return;
            const target = Array.from(container.children).find(el => el.textContent.trim() === val);
            if (target) {
                // Instantly scroll on mount
                container.scrollTop = target.offsetTop - (container.clientHeight / 2) + (target.clientHeight / 2);
            }
        };

        const timer = setTimeout(() => {
            scrollToValue(h, hourRef.current);
            scrollToValue(m, minuteRef.current);
        }, 100);

        return () => clearTimeout(timer);
    }, [h, m]);

    const handleSelect = (type, val) => {
        let newH = h;
        let newM = m;
        if (type === 'hour') newH = val;
        if (type === 'minute') newM = val;
        onChange(`${newH}:${newM}`);
    };

    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    return (
        <div className="bg-slate-50/50 rounded-2xl p-3 border border-slate-100 my-4">
            <div className="flex items-center justify-center gap-6 h-28 relative">
                {/* Selection Highlight */}
                <div className="absolute top-1/2 left-0 right-0 h-9 -mt-4.5 bg-white shadow-sm rounded-xl border border-slate-200/50 pointer-events-none" />

                {/* Hours */}
                <div
                    ref={hourRef}
                    className="w-14 h-full overflow-y-auto scrollbar-hide snap-y snap-mandatory relative z-10"
                >
                    <div className="h-9.5" />
                    {hours.map(item => (
                        <div
                            key={item}
                            onClick={() => handleSelect('hour', item)}
                            className={`h-9 flex items-center justify-center snap-center cursor-pointer transition-all duration-200 ${item === h ? 'text-xl font-bold text-blue-600' : 'text-base text-slate-400 font-medium'}`}
                        >
                            {item}
                        </div>
                    ))}
                    <div className="h-9.5" />
                </div>

                <div className="text-xl font-bold text-slate-300 pointer-events-none">:</div>

                {/* Minutes */}
                <div
                    ref={minuteRef}
                    className="w-14 h-full overflow-y-auto scrollbar-hide snap-y snap-mandatory relative z-10"
                >
                    <div className="h-9.5" />
                    {minutes.map(item => (
                        <div
                            key={item}
                            onClick={() => handleSelect('minute', item)}
                            className={`h-9 flex items-center justify-center snap-center cursor-pointer transition-all duration-200 ${item === m ? 'text-xl font-bold text-blue-600' : 'text-base text-slate-400 font-medium'}`}
                        >
                            {item}
                        </div>
                    ))}
                    <div className="h-9.5" />
                </div>
            </div>
        </div>
    );
};

// Kartu Ibadah Mobile yang Disederhanakan
const PrayerCardMobile = ({ id, label, points, Icon, isChecked, onClick, onRemove, data, isSubmitted }) => {
    if (isSubmitted) {
        return (
            <div className="relative rounded-2xl border border-slate-100 bg-slate-50 p-3 flex flex-col items-center gap-2 select-none opacity-50">
                <div className="size-11 rounded-xl bg-slate-200 flex items-center justify-center text-slate-400 text-xl">
                    {Icon && <Icon />}
                </div>
                <span className="text-[11px] font-bold text-slate-400">{label}</span>
                <div className="absolute top-1.5 right-1.5 text-emerald-500 text-base">
                    <MdVerified />
                </div>
            </div>
        );
    }

    return (
        <div
            className={`
                relative rounded-2xl border transition-all duration-200 p-3 flex flex-col items-center gap-2 select-none cursor-pointer active:scale-95
                ${isChecked
                    ? 'bg-blue-50/80 border-blue-200 shadow-md'
                    : 'bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200'
                }
            `}
            onClick={() => onClick(id)}
        >
            {isChecked && (
                <div
                    className="absolute top-1.5 right-1.5 text-blue-400 cursor-pointer p-0.5 z-10 hover:bg-blue-100 rounded-lg transition-colors"
                    onClick={(e) => { e.stopPropagation(); onRemove(id); }}
                >
                    <span className="material-symbols-outlined text-sm font-bold notranslate">close</span>
                </div>
            )}

            {/* Icon */}
            <div className={`
                size-11 rounded-xl flex items-center justify-center transition-all text-xl
                ${isChecked ? 'bg-blue-500 text-white shadow-sm' : 'bg-slate-100 text-slate-400'}
            `}>
                {Icon && <Icon />}
            </div>

            {/* Label & Badge */}
            <div className="text-center w-full">
                <span className={`block text-[11px] font-bold ${isChecked ? 'text-blue-700' : 'text-slate-600'}`}>
                    {label}
                </span>

                {isChecked ? (
                    <div className="mt-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg inline-block ${data?.isCongregation ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                            {data?.time}
                        </span>
                    </div>
                ) : (
                    <div className="mt-1.5">
                        <span className="flex items-center justify-center gap-0.5 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-lg text-[10px] font-bold border border-blue-100 inline-flex">
                            <span>⭐</span>
                            <span>+{points || 20}</span>
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};


const ConfirmationModal = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-sm p-6 shadow-xl animate-pop-up">
                <div className="text-center">
                    <div className="size-14 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="material-symbols-outlined text-3xl notranslate">warning</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Belum Disimpan!</h3>
                    <p className="text-sm text-gray-500 mb-6">Yakin mau keluar? Datamu akan hilang lho.</p>
                    <div className="grid grid-cols-2 gap-3 mt-1">
                        <button onClick={onClose} className="py-2.5 rounded-xl font-bold text-[13px] text-slate-500 bg-slate-100 active:scale-95 transition-all">Batal</button>
                        <button onClick={onConfirm} className="py-2.5 rounded-xl font-bold text-[13px] text-white bg-amber-500 shadow-md shadow-amber-200 active:scale-95 transition-all">Keluar</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const SuccessModal = ({ isOpen }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setIsVisible(true));
        } else {
            setIsVisible(false);
        }
    }, [isOpen]);

    if (!isOpen && !isVisible) return null;

    // Confetti pieces
    const confettiColors = ['bg-amber-400', 'bg-rose-400', 'bg-emerald-400', 'bg-blue-400', 'bg-purple-400'];
    const confettiPieces = Array.from({ length: 30 }).map((_, i) => ({
        id: i,
        color: confettiColors[i % confettiColors.length],
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 0.5}s`,
        animationDuration: `${1.5 + Math.random() * 1.5}s`
    }));

    return createPortal(
        <div className={`fixed inset-0 z-[1000] flex items-center justify-center p-4 transition-all duration-500 ${isOpen ? 'bg-black/40 backdrop-blur-md' : 'bg-black/0 backdrop-blur-none'}`}>
            <div className={`bg-white rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl relative text-center overflow-hidden transform transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${isVisible ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-20'}`}>

                {/* Background Decorations */}
                <div className="absolute top-0 right-0 -mr-10 -mt-10 size-32 bg-emerald-100/50 rounded-full blur-2xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 -ml-10 -mb-10 size-24 bg-blue-100/50 rounded-full blur-2xl animate-pulse delay-700"></div>

                {/* Confetti */}
                {confettiPieces.map((piece) => (
                    <div
                        key={piece.id}
                        className={`absolute top-0 size-1.5 rounded-full ${piece.color} animate-confetti`}
                        style={{
                            left: piece.left,
                            animationDelay: piece.animationDelay,
                            animationDuration: piece.animationDuration
                        }}
                    ></div>
                ))}

                {/* Icon Container */}
                <div className="relative z-10 mb-6">
                    <div className="size-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50/50 shadow-inner">
                        <span className="material-symbols-outlined text-5xl animate-bounce drop-shadow-sm notranslate">check_circle</span>
                    </div>
                    {/* Floating elements */}
                    <div className="absolute top-0 right-1/3 text-2xl animate-bounce" style={{ animationDelay: '0.1s' }}>🚀</div>
                    <div className="absolute bottom-0 left-1/3 text-xl animate-bounce" style={{ animationDelay: '0.2s' }}>✨</div>
                </div>

                {/* Text */}
                <div className="relative z-10">
                    <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Terkirim! 🎉</h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed px-4">
                        Laporan ibadahmu sudah berhasil disimpan. <br />
                        <span className="text-emerald-600 font-bold">Barakallah fiikum!</span> 🤲
                    </p>
                </div>

                {/* Button-like visual at bottom */}
                <div className="mt-8">
                    <div className="h-1.5 w-20 bg-slate-100 rounded-full mx-auto"></div>
                </div>
            </div>
        </div>,
        document.body
    );
}

// Wrapper Modal (Dipindahkan keluar komponen untuk mencegah pembuatan ulang)
const PrayerModalMobile = ({ isOpen, onClose, onSave, prayerData }) => {
    const [time, setTime] = useState('');
    const [isCongregation, setIsCongregation] = useState(true);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isOpen && prayerData) {
            const initialTime = prayerData.time || prayerData.defaultTime || '12:00';
            setTime(initialTime);
            setIsCongregation(prayerData.isCongregation !== false);
            // Trigger animation
            requestAnimationFrame(() => setIsVisible(true));
        } else {
            setIsVisible(false);
        }
    }, [isOpen, prayerData]);

    if (!isOpen || !prayerData) return null;

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 200);
    };

    return createPortal(
        <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ${isVisible ? 'bg-black/60 backdrop-blur-md' : 'bg-black/0 pointer-events-none'}`}>
            <div className={`bg-white w-[88%] max-w-[340px] rounded-[2.5rem] p-5 shadow-2xl transition-all duration-300 transform relative z-10 max-h-[90vh] overflow-y-auto scrollbar-hide ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
                <div className="flex flex-col items-center gap-1.5 mb-1 text-center">
                    <div className="size-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 text-2xl mb-1 border border-blue-100 shadow-sm">
                        {prayerData.Icon && <prayerData.Icon />}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 tracking-tight">{prayerData.label}</h3>
                        <p className="text-[11px] font-bold text-slate-400">Jam berapa kamu salat?</p>
                    </div>
                </div>

                <CustomTimePicker value={time} onChange={setTime} />

                <div className="space-y-4">
                    <div className="flex bg-slate-50 p-1 rounded-xl gap-1 border border-slate-100">
                        <button
                            className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${isCongregation ? 'bg-emerald-500 text-white shadow-sm' : 'bg-transparent text-slate-400'}`}
                            onClick={() => setIsCongregation(true)}
                        >
                            <span className="material-symbols-outlined text-base notranslate">groups</span>
                            <span>Berjamaah</span>
                        </button>
                        <button
                            className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${!isCongregation ? 'bg-blue-500 text-white shadow-sm' : 'bg-transparent text-slate-400'}`}
                            onClick={() => setIsCongregation(false)}
                        >
                            <span className="material-symbols-outlined text-base notranslate">person</span>
                            <span>Sendiri</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                        <button
                            onClick={handleClose}
                            className="py-2.5 rounded-xl font-bold text-[13px] text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            onClick={() => onSave(prayerData.id, time, isCongregation)}
                            className="py-2.5 rounded-xl font-bold text-[13px] text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95"
                        >
                            Simpan
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

// Date Picker Sheet Component for selecting past dates
const DatePickerSheet = ({ isOpen, onClose, selectedDate, onDateSelect }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setIsVisible(true));
        } else {
            setIsVisible(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const today = new Date();

    // Generate last 3 days + today
    const dateOptions = [];
    for (let i = 0; i <= 3; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

        let label = '';
        if (i === 0) label = 'Hari ini';
        else if (i === 1) label = 'Kemarin';
        else label = `${i} hari lalu`;

        const dayName = date.toLocaleDateString('id-ID', { weekday: 'long' });
        const fullDate = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

        dateOptions.push({ dateStr, label, dayName, fullDate, isToday: i === 0 });
    }

    return createPortal(
        <div
            className={`fixed inset-0 z-[200] flex items-end justify-center transition-all duration-300 ${isVisible ? 'bg-black/50 backdrop-blur-sm' : 'bg-black/0 pointer-events-none'}`}
            onClick={onClose}
        >
            <div
                className={`w-full bg-white rounded-t-[2rem] transition-all duration-300 shadow-2xl overflow-hidden ${isVisible ? 'translate-y-0' : 'translate-y-full'}`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
                    <button onClick={onClose} className="text-sm font-bold text-rose-500">Tutup</button>
                    <h3 className="text-base font-bold text-slate-800">📅 Pilih Tanggal</h3>
                    <div className="w-12"></div>
                </div>

                {/* Info Banner */}
                <div className="mx-5 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                    <p className="text-xs text-amber-700 font-medium text-center">
                        ⏰ Kamu bisa input ibadah hingga 3 hari ke belakang
                    </p>
                </div>

                {/* Date Options */}
                <div className="p-5 space-y-2">
                    {dateOptions.map((opt) => (
                        <button
                            key={opt.dateStr}
                            onClick={() => {
                                onDateSelect(opt.dateStr);
                                onClose();
                            }}
                            className={`w-full p-4 rounded-2xl border transition-all flex items-center justify-between ${selectedDate === opt.dateStr
                                ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200'
                                : 'bg-white border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`size-10 rounded-xl flex items-center justify-center ${opt.isToday ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                                    }`}>
                                    <FaCalendarAlt className="text-base" />
                                </div>
                                <div className="text-left">
                                    <p className={`text-sm font-bold ${selectedDate === opt.dateStr ? 'text-blue-700' : 'text-slate-800'}`}>
                                        {opt.label}
                                    </p>
                                    <p className="text-[11px] text-slate-500">{opt.dayName}, {opt.fullDate}</p>
                                </div>
                            </div>
                            {selectedDate === opt.dateStr && (
                                <div className="size-6 bg-blue-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-xs">✓</span>
                                </div>
                            )}
                            {!opt.isToday && selectedDate !== opt.dateStr && (
                                <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                                    Terlambat
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Safe area padding for mobile */}
                <div className="h-6"></div>
            </div>
        </div>,
        document.body
    );
};

// Helper for color mapping
const getColorTheme = (colorName) => {
    const colors = {
        blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
        amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
        emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
        rose: { bg: 'bg-rose-100', text: 'text-rose-600' },
        purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
        indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600' },
        cyan: { bg: 'bg-cyan-100', text: 'text-cyan-600' },
        teal: { bg: 'bg-teal-100', text: 'text-teal-600' },
        orange: { bg: 'bg-orange-100', text: 'text-orange-600' },
        pink: { bg: 'bg-pink-100', text: 'text-pink-600' },
        red: { bg: 'bg-red-100', text: 'text-red-600' },
        slate: { bg: 'bg-slate-100', text: 'text-slate-600' },
        violet: { bg: 'bg-violet-100', text: 'text-violet-600' },
        fuchsia: { bg: 'bg-fuchsia-100', text: 'text-fuchsia-600' },
        sky: { bg: 'bg-sky-100', text: 'text-sky-600' },
        lime: { bg: 'bg-lime-100', text: 'text-lime-600' },
    };
    // Special handling for 'bg-X-Y' strings if passed directly
    if (colorName && colorName.startsWith('bg-')) {
        // Try to extract color name
        const match = colorName.match(/bg-(\w+)-/);
        if (match && colors[match[1]]) return colors[match[1]];
    }
    return colors[colorName] || colors['purple'];
};

// Komponen Modal Ringkasan Laporan
const SummaryModal = ({ isOpen, onClose, onConfirm, activities }) => {
    if (!isOpen) return null;

    // Hitung total poin
    const totalPoints = activities.reduce((sum, item) => sum + (item.points || 0), 0);
    const totalCount = activities.length;

    return (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-4 animate-fade-in pb-24 sm:pb-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="bg-white rounded-[2rem] w-full max-w-sm flex flex-col max-h-[65vh] shadow-2xl relative z-10 animate-pop-up overflow-hidden mb-4 sm:mb-0">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                        <h3 className="text-lg font-black text-slate-800 tracking-tight">Ringkasan Laporan</h3>
                        <p className="text-[11px] font-bold text-slate-400">Pastikan datanya sudah benar ya! 🧐</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="size-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-200 transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                </div>

                {/* List Content */}
                <div className="flex-1 overflow-y-auto p-5 scrollbar-hide">
                    {activities.length > 0 ? (
                        <div className="space-y-3">
                            {activities.map((item, idx) => (
                                <div key={idx} className="flex gap-3 p-3 rounded-2xl border border-slate-100 bg-white shadow-sm items-start">
                                    {/* Icon */}
                                    {/* Icon */}
                                    <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 text-lg shadow-sm ${item.bgColor || 'bg-slate-100'} ${item.textColor || 'text-slate-500'}`}>
                                        {/* Render Icon Component if available, else fallback */}
                                        {item.IconComponent ? (
                                            <item.IconComponent className="text-lg" />
                                        ) : (
                                            <span className="material-symbols-outlined notranslate text-lg">
                                                {item.icon === 'mosque' ? 'mosque' :
                                                    item.icon === 'book' ? 'menu_book' :
                                                        item.icon === 'book_2' ? 'import_contacts' :
                                                            item.icon === 'description' ? 'description' :
                                                                'star'}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{item.title}</h4>
                                        <p className="text-[10px] text-slate-500 font-medium line-clamp-1">{item.subtitle || item.category}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="text-xs font-black text-blue-600">+{item.points}</div>
                                        <div className="text-[9px] font-bold text-slate-400">Poin</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-400">
                            <p>Belum ada ibadah yang dipilih.</p>
                        </div>
                    )}
                </div>

                {/* Footer Sum & Action */}
                <div className="p-5 border-t border-slate-100 bg-slate-50">
                    <div className="flex items-center justify-between mb-4 px-1">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Ibadah</p>
                            <p className="text-lg font-black text-slate-800">{totalCount} <span className="text-sm font-bold text-slate-400">Aktivitas</span></p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Perkiraan Poin</p>
                            <p className="text-lg font-black text-blue-600">+{totalPoints} <span className="text-sm font-bold text-blue-400">Poin</span></p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={onClose}
                            className="py-2.5 rounded-xl font-bold text-[13px] text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 transition-colors active:scale-95"
                        >
                            Periksa Lagi
                        </button>
                        <button
                            onClick={onConfirm}
                            className="py-2.5 rounded-xl font-bold text-[13px] text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg shadow-blue-200 active:scale-95 transition-all"
                        >
                            Kirim Sekarang 🚀
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InputMobile = () => {
    const navigate = useNavigate();
    const { setNavigationBlocker } = useStudentContext();
    const { user } = useAuth();
    const toast = useToast();

    // State (Sama seperti Desktop)
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedPrayers, setSelectedPrayers] = useState([]);
    const [prayerData, setPrayerData] = useState({});
    const [activeModal, setActiveModal] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [worshipAudience, setWorshipAudience] = useState('student');

    useEffect(() => {
        let active = true;

        getStudentWorshipAudience(user?.id).then(audience => {
            if (active) setWorshipAudience(audience);
        });

        return () => {
            active = false;
        };
    }, [user?.id]);

    // Summary Modal State
    const [showSummaryModal, setShowSummaryModal] = useState(false);
    const [pendingSubmissionData, setPendingSubmissionData] = useState([]);

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [pendingPath, setPendingPath] = useState(null);
    const [selectedAdditionalWorships, setSelectedAdditionalWorships] = useState({});
    const [additionalNotes, setAdditionalNotes] = useState({});

    // Date selection state for late submissions
    const [selectedDate, setSelectedDate] = useState(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    });
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

    // Check if selected date is today
    const getTodayString = () => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    };
    const isSelectedDateToday = selectedDate === getTodayString();

    const [alreadySubmitted, setAlreadySubmitted] = useState({
        prayers: [],
        tadarus: null,
        additional: []
    });

    const [form, setForm] = useState({
        surah: '',
        ayatStart: '',
        ayatEnd: '',
        page: '',
        jilid: '',
        literasiTitle: '',
        literasiPage: '',
        notes: ''
    });

    // State Bagian yang Dapat Dilipat
    const [expandedSections, setExpandedSections] = useState({
        prayers: false,
        tadarus: false,
        sunnah: false,
        literacy: false,
        additional: false
    });

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    // State Waktu
    const [currentTime, setCurrentTime] = useState(() => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    });


    // State Error Validasi
    const [errors, setErrors] = useState({});

    // Hook Memuat Data - now depends on selectedDate
    useEffect(() => {
        const loadSubmittedActivities = async () => {
            setIsLoading(true);
            // Use student-specific key: daily_report_DATE_NIS
            const studentKey = user?.nis ? `daily_report_${selectedDate}_${user.nis}` : `daily_report_${selectedDate}`;
            const savedData = localStorage.getItem(studentKey);

            // Reset state when changing dates
            setSelectedPrayers([]);
            setPrayerData({});
            setSelectedAdditionalWorships({});
            setAdditionalNotes({});
            setForm({
                surah: '',
                ayatStart: '',
                ayatEnd: '',
                page: '',
                jilid: '',
                literasiTitle: '',
                literasiPage: '',
                notes: ''
            });

            // Fetch submitted activities from database for this date
            let dbPrayers = [];
            let dbAdditional = [];
            let dbTadarus = [];

            if (user?.id) {
                try {
                    const result = await fetchActivities(user.id, { limit: 100, offset: 0 });
                    const activities = result.activities || [];
                    // Filter activities for selected date
                    const dateActivities = activities.filter(a => a.date === selectedDate || a.rawDate === selectedDate);

                    // Extract prayer IDs from Salat Wajib category
                    const prayerIds = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
                    dbPrayers = dateActivities
                        .filter(a => prayerIds.some(p => a.originalId?.toLowerCase() === p))
                        .map(a => ({
                            id: a.originalId?.toLowerCase() || a.title?.toLowerCase().replace('salat ', '').split(' ')[0],
                            time: a.time || '12:00',
                            isCongregation: a.subtitle?.toLowerCase().includes('berjamaah') || false
                        }));

                    // Extract additional worship IDs
                    dbAdditional = dateActivities
                        .filter(a => !prayerIds.includes(a.originalId?.toLowerCase()))
                        .map(a => a.originalId);

                    // Extract Tadarus data specifically
                    dbTadarus = dateActivities
                        .filter(a => a.originalId === 'tadarus-quran' || a.originalId === 'tadarus-hijrati' || a.category === "Tadarus Al-Qur'an" || a.title?.includes("Al-Qur'an") || a.title?.includes('Hijrati'))
                        .map(a => ({
                            type: a.title?.includes("Al-Qur'an") ? "Al-Qur'an" : "Hijrati",
                            detail: a.subtitle
                        }));

                } catch (error) {
                    console.error('Error fetching activities for date:', error);
                }
            }

            if (savedData) {
                const parsed = JSON.parse(savedData);
                const prayerDefaults = { 'Subuh': '04:45', 'Dzuhur': '12:15', 'Ashar': '15:30', 'Maghrib': '18:10', 'Isya': '19:25' };
                const migratedPrayers = (parsed.prayers || []).map(prayer => {
                    if (typeof prayer === 'string') {
                        return { id: prayer, time: prayerDefaults[prayer] || '12:00', isCongregation: false };
                    }
                    return prayer;
                });

                // Merge localStorage prayers with database prayers (database takes priority)
                const allPrayers = [...dbPrayers];
                migratedPrayers.forEach(p => {
                    if (!allPrayers.some(dp => dp.id?.toLowerCase() === p.id?.toLowerCase())) {
                        allPrayers.push(p);
                    }
                });

                // Merge Tadarus
                const savedTadarus = Array.isArray(parsed.tadarus) ? parsed.tadarus : (parsed.tadarus ? [parsed.tadarus] : []);
                const mergedTadarus = [...dbTadarus];
                savedTadarus.forEach(st => {
                    if (!mergedTadarus.some(dt => dt.type === st.type)) mergedTadarus.push(st);
                });

                setAlreadySubmitted({
                    prayers: allPrayers,
                    tadarus: mergedTadarus,
                    additional: [...new Set([...(parsed.additional || []), ...dbAdditional])],
                    notes: parsed.notes || ''
                });
                if (parsed.notes) setForm(prev => ({ ...prev, notes: parsed.notes }));
            } else {
                // No localStorage data, but use database data
                setAlreadySubmitted({
                    prayers: dbPrayers,
                    tadarus: dbTadarus,
                    additional: dbAdditional
                });
            }
            setIsLoading(false);
        };

        loadSubmittedActivities();
    }, [selectedDate, user]);

    const prayers = getPrayers(worshipAudience);
    const sunnahWorships = getSunnahWorships(worshipAudience);
    const additionalWorships = getAdditionalWorships(worshipAudience);
    const customCategories = getCustomCategories(worshipAudience);
    const allCategories = getAllWorshipCategories(false, worshipAudience);

    // Penanganan Event
    const handlePrayerClick = (id) => {
        if (alreadySubmitted.prayers.some(p => p.id === id)) return;
        setActiveModal(id);
    };

    const handleRemovePrayer = (id) => {
        setSelectedPrayers(prev => prev.filter(p => p !== id));
    };

    const handleSaveModal = (id, time, isCongregation) => {
        setPrayerData(prev => ({ ...prev, [id]: { time, isCongregation } }));
        if (!selectedPrayers.includes(id)) setSelectedPrayers(prev => [...prev, id]);
        setActiveModal(null);
    };

    const toggleAdditionalWorship = (id) => {
        setSelectedAdditionalWorships(prev => ({ ...prev, [id]: !prev[id] }));
    };

    // Logika Perubahan Data
    const hasNewPrayers = selectedPrayers.length > 0;
    const hasNewTadarus = (!!selectedAdditionalWorships['alquran'] && (!!form.surah || !!form.ayatStart || !!form.ayatEnd)) || (!!selectedAdditionalWorships['hijrati'] && (!!form.page || !!form.jilid));
    const hasNewLiteracy = !!(form.literasiTitle || form.literasiPage);
    const hasNewAdditional = Object.keys(selectedAdditionalWorships).filter(k => k !== 'alquran' && k !== 'hijrati' && k !== 'literasi').some(k => selectedAdditionalWorships[k]);

    // Fix: Check if any form fields (in additionalNotes) have content
    const hasFilledForms = Object.values(additionalNotes).some(note => note && note.trim().length > 0);

    const isDirty = hasNewPrayers || hasNewTadarus || hasNewLiteracy || hasNewAdditional || hasFilledForms || form.notes.length > 0;

    useEffect(() => {
        if (isDirty) {
            setNavigationBlocker(() => (nextPath) => {
                setPendingPath(nextPath);
                setShowConfirmModal(true);
            });
        } else {
            setNavigationBlocker(null);
        }
        return () => setNavigationBlocker(null);
    }, [isDirty, setNavigationBlocker]);

    const confirmNavigation = () => {
        setShowConfirmModal(false);
        setNavigationBlocker(null);
        if (pendingPath) navigate(pendingPath);
    };

    const handleSendReport = async () => {
        if (isSubmitting) return;

        // Validasi untuk Tadarus
        const isAlQuranChecked = !!selectedAdditionalWorships['alquran'];
        const newErrors = {};

        if (isAlQuranChecked) {
            if (!form.surah) newErrors.surah = "Ups, nama suratnya belum diisi nih! 📝";
            if (!form.ayatStart) newErrors.ayatStart = "Ayat mulainya dari berapa ya? 🤔";
            if (!form.ayatEnd) newErrors.ayatEnd = "Sampai ayat berapa bacanya? 📖";
        }

        const isHijratiChecked = !!selectedAdditionalWorships['hijrati'];
        if (isHijratiChecked) {
            if (!form.page) newErrors.page = "Halaman berapa bacanya? 📄";
            if (!form.jilid) newErrors.jilid = "Jilid berapa nih? 📚";
        }

        const isLiterasiChecked = !!selectedAdditionalWorships['literasi'];
        if (isLiterasiChecked) {
            if (!form.literasiTitle) newErrors.literasiTitle = "Baca buku apa hari ini? 📚";
            if (!form.literasiPage) newErrors.literasiPage = "Sampai halaman berapa? 📖";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast.error("Lengkapi data ibadah dulu ya! 🙏");

            // Determine which section has error to scroll to
            let errorElementId = 'worship-form'; // Default
            if (newErrors.surah || newErrors.ayatStart || newErrors.ayatEnd || newErrors.page || newErrors.jilid) {
                errorElementId = 'tadarus-section';
            } else if (newErrors.literasiTitle || newErrors.literasiPage) {
                errorElementId = 'literasi-section';
            }

            const errorElement = document.getElementById(errorElementId);
            if (errorElement) errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        setErrors({});

        if (!isDirty && !isAlQuranChecked && !isHijratiChecked && !isLiterasiChecked) {
            toast.error("Isi minimal 1 ibadah dulu ya!");
            return;
        }

        setIsSubmitting(true);

        try {
            // --- PREPARE DATA FOR CONFIRMATION ---
            const activitiesToSubmit = [];

            // 1. PRAYERS
            selectedPrayers.forEach(id => {
                const info = getActivityInfo(id, worshipAudience);
                // Use default time if not set in prayerData
                const savedTime = prayerData[id]?.time;
                const defaultTime = prayers.find(p => p.id === id)?.defaultTime || '12:00';
                const time = savedTime || defaultTime;

                const isCongregation = prayerData[id]?.isCongregation !== false;

                activitiesToSubmit.push({
                    id: id,
                    category: 'Salat Wajib',
                    title: `Salat ${id.charAt(0).toUpperCase() + id.slice(1)} ${isCongregation ? 'Berjamaah' : 'Sendiri'}`,
                    subtitle: `${isCongregation ? 'Dilakukan berjamaah' : 'Munfarid (Sendiri)'} • ${time}`,
                    points: isCongregation ? (info.pointsCongregation || info.points) : info.points,
                    icon: 'mosque',
                    IconComponent: FaMosque, // Pass component directly
                    bgColor: 'bg-emerald-100', // Update to match new theme
                    textColor: 'text-emerald-600', // Update to match new theme
                    // Technical fields
                    time: time,
                    isCongregation: isCongregation
                });
            });

            // 2. TADARUS (Al-Qur'an and/or Hijrati - both can be submitted)
            const hasAlQuran = !!selectedAdditionalWorships['alquran'] && !!form.surah;
            const hasHijrati = !!selectedAdditionalWorships['hijrati'] && !!(form.page && form.jilid);

            if (hasAlQuran) {
                const theme = getColorTheme('blue');
                activitiesToSubmit.push({
                    id: 'tadarus-quran',
                    category: "Tadarus Al-Qur'an",
                    title: `Tadarus Al-Qur'an`,
                    subtitle: `Surat ${form.surah} • Ayat ${form.ayatStart} - ${form.ayatEnd}`,
                    points: getActivityInfo('alquran', worshipAudience).points,
                    icon: 'book',
                    IconComponent: FaBookOpen,
                    bgColor: theme.bg,
                    textColor: theme.text
                });
            }

            if (hasHijrati) {
                const theme = getColorTheme('amber');
                activitiesToSubmit.push({
                    id: 'tadarus-hijrati',
                    category: "Tadarus Al-Qur'an",
                    title: `Hijrati`,
                    subtitle: `Jilid ${form.jilid} • Halaman ${form.page}`,
                    points: getActivityInfo('hijrati', worshipAudience).points,
                    icon: 'book',
                    IconComponent: FaBookOpen,
                    bgColor: theme.bg,
                    textColor: theme.text
                });
            }

            // 3. LITERACY
            const hasLiterasi = !!selectedAdditionalWorships['literasi'] && !!(form.literasiTitle && form.literasiPage);

            if (hasLiterasi) {
                const theme = getColorTheme('indigo');
                activitiesToSubmit.push({
                    id: 'literasi',
                    category: "Literasi",
                    title: "Membaca Buku",
                    subtitle: `Judul: ${form.literasiTitle} • ${form.literasiPage} Halaman`,
                    points: getActivityInfo('literasi', worshipAudience).points,
                    icon: 'book_2',
                    IconComponent: FaBook,
                    bgColor: theme.bg,
                    textColor: theme.text
                });
            }

            // 4. ADDITIONAL & CUSTOM
            // Combine checked items
            const wajibTextItems = prayers.filter(i => i.placeholder && !i.defaultTime).map(i => ({ ...i, category: i.subCategory || 'Ibadah Wajib' }));
            const allCustomItems = [
                ...wajibTextItems,
                ...sunnahWorships.map(i => ({ ...i, category: 'Ibadah Sunah' })),
                ...additionalWorships.map(i => ({ ...i, category: i.subCategory || 'Kebaikan & Karakter' })),
                ...customCategories.flatMap(c => (c.items || []).map(i => ({ ...i, category: i.subCategory || c.title || 'Lainnya' })))
            ];

            // Checked items
            Object.keys(selectedAdditionalWorships).forEach(id => {
                if (id === 'alquran' || id === 'hijrati' || id === 'literasi') return;
                if (selectedAdditionalWorships[id]) {
                    const item = allCustomItems.find(i => i.id === id) || getActivityInfo(id, worshipAudience);
                    const theme = getColorTheme(item.color || 'purple');

                    activitiesToSubmit.push({
                        id: item.id,
                        category: item.category || 'Kebaikan & Karakter',
                        title: item.label || item.title,
                        subtitle: additionalNotes[id] || item.subtitle || '',
                        points: item.points || 10,
                        icon: item.icon,
                        IconComponent: item.Icon || FaStar,
                        bgColor: theme.bg,
                        textColor: theme.text
                    });
                }
            });

            // Filled Forms (that might not be "checked" explicitly but have content)
            allCustomItems.forEach(item => {
                if ((item.type === 'form' || item.type === 'text') && additionalNotes[item.id]?.trim()) {
                    // Avoid duplicates if already added via "checked" logic
                    if (!selectedAdditionalWorships[item.id]) {
                        const theme = getColorTheme(item.color || 'purple');

                        activitiesToSubmit.push({
                            id: item.id,
                            category: item.category || 'Kebaikan & Karakter',
                            title: item.label,
                            subtitle: additionalNotes[item.id],
                            points: item.points || 10,
                            icon: item.icon,
                            IconComponent: item.Icon || FaStar,
                            bgColor: theme.bg,
                            textColor: theme.text
                        });
                    }
                }
            });

            if (form.notes.trim()) {
                activitiesToSubmit.push({
                    id: 'daily_note',
                    category: 'Catatan Harian',
                    title: 'Catatan Siswa',
                    subtitle: form.notes,
                    points: 0, // Notes usually don't have points
                    icon: 'description'
                });
            }

            // --- FINAL FILTER: REMOVE DUPLICATES ---
            const finalActivities = activitiesToSubmit.filter(act => {
                // Always allow notes
                if (act.id === 'daily_note') return true;

                // Check prayers
                if (act.category === 'Salat Wajib') {
                    return !alreadySubmitted.prayers.some(p => p.id === act.id);
                }

                // Check Tadarus types
                if (act.id === 'tadarus-quran') {
                    return !alreadySubmitted.tadarus?.some(t => t.type === 'Al-Qur\'an');
                }
                if (act.id === 'tadarus-hijrati') {
                    return !alreadySubmitted.tadarus?.some(t => t.type === 'Hijrati');
                }

                // Check everything else (Literacy, Sunnah, Custom)
                return !alreadySubmitted.additional.includes(act.id);
            });

            if (finalActivities.length === 0) {
                toast.error("Semua aktivitas yang dipilih sudah dilaporkan hari ini! 😅");
                setIsSubmitting(false);
                return;
            }

            // Show Summary Modal
            setPendingSubmissionData(finalActivities);
            setShowSummaryModal(true);
            setIsSubmitting(false);

        } catch (error) {
            console.error("Preparation failed:", error);
            setIsSubmitting(false);
        }
    };

    const handleFinalSubmit = async () => {
        if (!user?.id) {
            toast.error("Data user tidak ditemukan. Silakan login ulang.");
            return;
        }

        setIsSubmitting(true);
        setShowSummaryModal(false); // Close modal

        try {
            await submitActivitiesBatch(user.id, pendingSubmissionData, selectedDate);

            // Show Success
            setShowSuccessModal(true);

            // Reset Form
            setForm({
                surah: '',
                ayatStart: '',
                ayatEnd: '',
                page: '',
                jilid: '',
                literasiTitle: '',
                literasiPage: '',
                notes: ''
            });
            setSelectedPrayers([]);
            setSelectedAdditionalWorships({});
            setAdditionalNotes({});

            // Navigate after delay
            setTimeout(() => {
                navigate('/student/history');
            }, 2000);

        } catch (error) {
            console.error("Submission failed:", error);
            toast.error("Gagal mengirim laporan. Coba lagi ya!");
            // Re-open summary modal if failed so user doesn't lose data context?
            // Or just stay on page.
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="h-screen overflow-y-auto scrollbar-hide scroll-smooth bg-[#EEF7FF] font-sans relative pb-32 notranslate" translate="no">
            {/* Dekorasi Latar Belakang Gradien Halus */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none z-0"></div>
            <ConfirmationModal isOpen={showConfirmModal} onClose={() => setShowConfirmModal(false)} onConfirm={confirmNavigation} />

            {/* Header - Sticky dengan Glassmorphism agar cocok dengan Dashboard */}
            <div className="sticky top-0 z-[60]">
                <StudentHeader
                    user={user}
                    variant="simple"
                    title="Catat Ibadah 📝"
                    subtitle="Catat semua kebaikanmu hari ini! ✨"
                />
            </div>



            {/* Date Picker Sheet Modal */}
            <DatePickerSheet
                isOpen={isDatePickerOpen}
                onClose={() => setIsDatePickerOpen(false)}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
            />

            {/* Kontainer Konten */}
            <div className="space-y-4 relative z-10 px-6 mt-8 mb-24">
                {/* Section Title & Instruction - More Elegant Design */}
                <div className="mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-1.5 h-6 bg-blue-600 rounded-full shadow-sm shadow-blue-200"></div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">Amalan Hari Ini</h3>
                    </div>

                    <button
                        onClick={() => setIsDatePickerOpen(true)}
                        className={`w-full bg-white border rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm transition-all active:scale-[0.98] active:shadow-inner hover:border-blue-300 group ${!isSelectedDateToday ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100'}`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`size-10 rounded-xl flex items-center justify-center border transition-colors ${isSelectedDateToday ? 'bg-blue-50 border-blue-100 text-blue-500' : 'bg-amber-100 border-amber-200 text-amber-600'}`}>
                                <FaCalendarAlt className="text-lg" />
                            </div>
                            <div className="text-left">
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1.5">
                                    Tanggal Laporan
                                    <span className="inline-block size-1 bg-slate-300 rounded-full"></span>
                                    <span className={`font-black ${isSelectedDateToday ? 'text-emerald-500' : 'text-amber-600'}`}>
                                        {isSelectedDateToday ? 'HARI INI' : 'TERLAMBAT'}
                                    </span>
                                </p>
                                <p className="text-[15px] font-extrabold text-slate-800">
                                    {new Date(selectedDate + 'T00:00:00').toLocaleDateString('id-ID', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 px-1">
                            <div className={`size-7 rounded-full border flex items-center justify-center transition-all group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 ${isSelectedDateToday ? 'bg-blue-50 border-blue-100 text-blue-400' : 'bg-amber-100 border-amber-200 text-amber-600'}`}>
                                <FaChevronDown className="text-[10px]" />
                            </div>
                            <span className="text-[9px] font-bold text-blue-500 group-hover:text-blue-700">Ubah</span>
                        </div>
                    </button>

                    {/* Compact Late Input Warning Banner if needed */}
                    {!isSelectedDateToday && (
                        <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-2 p-2.5 bg-amber-500 rounded-xl border border-white/20 shadow-sm"
                        >
                            <p className="text-[10px] text-white font-bold leading-tight text-center">
                                ⚠️ Kamu mengisi laporan untuk hari yang sudah lewat.
                            </p>
                        </motion.div>
                    )}
                </div>

                {/* Loading Skeleton */}
                {isLoading && (
                    <div className="space-y-4 animate-pulse">
                        <div className="h-20 bg-slate-200/70 rounded-3xl w-full"></div>
                        <div className="h-40 bg-slate-200/70 rounded-3xl w-full"></div>
                        <div className="h-32 bg-slate-200/70 rounded-3xl w-full"></div>
                    </div>
                )}

                {/* Main Prayer Grid */}
                {!isLoading && prayers.length > 0 && (
                    <section className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
                        <div
                            className={`p-5 flex items-center justify-between cursor-pointer transition-colors duration-300 ${expandedSections.prayers ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/50'}`}
                            onClick={() => toggleSection('prayers')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                                    <FaPray className="text-lg" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-[15px]">Ibadah Wajib</h3>
                            </div>
                            <div className={`size-8 rounded-full flex items-center justify-center transition-all duration-300 ${expandedSections.prayers ? 'bg-blue-100 text-blue-600 rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                <FaChevronDown className="text-xs" />
                            </div>
                        </div>

                        <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${expandedSections.prayers ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="p-5 pt-2 space-y-4 animate-fade-in">
                                    {Object.entries(prayers.reduce((acc, item) => {
                                        const cat = item.subCategory || 'General';
                                        if (!acc[cat]) acc[cat] = [];
                                        acc[cat].push(item);
                                        return acc;
                                    }, {})).map(([subCategory, items]) => {
                                        const hasPrayerCards = items.some(i => i.defaultTime && !i.placeholder);
                                        const hasTextItems = items.some(i => i.placeholder && !i.defaultTime);

                                        return (
                                            <div key={subCategory} className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-4 ring-1 ring-slate-100/50">
                                                {subCategory !== 'General' && (
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <div className={`size-10 rounded-2xl ${hasTextItems && !hasPrayerCards ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'} flex items-center justify-center shadow-sm`}>
                                                            {hasTextItems && !hasPrayerCards ? <MdNoFood className="text-lg" /> : <FaMosque className="text-lg" />}
                                                        </div>
                                                        <h4 className="font-bold text-slate-800 text-[15px]">{subCategory}</h4>
                                                    </div>
                                                )}
                                                {/* Prayer cards (Salat) */}
                                                {hasPrayerCards && (
                                                    <div className="grid grid-cols-3 gap-3">
                                                        {items.filter(i => i.defaultTime && !i.placeholder).map((prayer) => {
                                                            const isSubmitted = alreadySubmitted.prayers.some(p => p.id === prayer.id);
                                                            return (
                                                                <PrayerCardMobile
                                                                    key={prayer.id}
                                                                    {...prayer}
                                                                    isChecked={selectedPrayers.includes(prayer.id)}
                                                                    isSubmitted={isSubmitted}
                                                                    data={prayerData[prayer.id]}
                                                                    onClick={handlePrayerClick}
                                                                    onRemove={handleRemovePrayer}
                                                                />
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                                {/* Text input items (e.g., Puasa Ramadan) */}
                                                {hasTextItems && (
                                                    <div className={`space-y-2 ${hasPrayerCards ? 'mt-4' : ''}`}>
                                                        {items.filter(i => i.placeholder && !i.defaultTime).map((item) => (
                                                            <ActivityRenderer
                                                                key={item.id}
                                                                activity={{
                                                                    ...item,
                                                                    isSubmitted: alreadySubmitted.additional.includes(item.id)
                                                                }}
                                                                value={selectedAdditionalWorships[item.id] ? { note: additionalNotes[item.id] } : null}
                                                                onToggle={toggleAdditionalWorship}
                                                                onNoteChange={(id, value) => setAdditionalNotes(prev => ({ ...prev, [id]: value }))}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Sunnah Worships */}
                {sunnahWorships.length > 0 && (
                    <section className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
                        <div
                            className={`p-5 flex items-center justify-between cursor-pointer transition-colors duration-300 ${expandedSections.sunnah ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/50'}`}
                            onClick={() => toggleSection('sunnah')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-sm">
                                    <FaStar className="text-lg" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-[15px]">Ibadah Sunah</h3>
                            </div>
                            <div className={`size-8 rounded-full flex items-center justify-center transition-all duration-300 ${expandedSections.sunnah ? 'bg-amber-100 text-amber-600 rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                <FaChevronDown className="text-xs" />
                            </div>
                        </div>

                        <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${expandedSections.sunnah ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="space-y-4 animate-fade-in p-5 pt-2">
                                    {Object.entries(sunnahWorships.reduce((acc, item) => {
                                        const cat = item.subCategory || 'General';
                                        if (!acc[cat]) acc[cat] = [];
                                        acc[cat].push(item);
                                        return acc;
                                    }, {})).map(([subCategory, items]) => (
                                        <div key={subCategory} className={subCategory !== 'General' ? 'bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-4 ring-1 ring-slate-100/50' : ''}>
                                            {subCategory !== 'General' && (
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="size-10 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center shadow-sm">
                                                        <FaMoon className="text-lg" />
                                                    </div>
                                                    <h4 className="font-bold text-slate-800 text-[15px]">{subCategory}</h4>
                                                </div>
                                            )}
                                            <div className="space-y-2">
                                                {items.map((item) => (
                                                    <ActivityRenderer
                                                        key={item.id}
                                                        activity={{
                                                            ...item,
                                                            isSubmitted: alreadySubmitted.additional.includes(item.id)
                                                        }}
                                                        value={selectedAdditionalWorships[item.id] ? { note: additionalNotes[item.id] } : null}
                                                        onToggle={toggleAdditionalWorship}
                                                        onNoteChange={(id, value) => setAdditionalNotes(prev => ({ ...prev, [id]: value }))}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Bagian Tadarus - Gaya Kartu Native */}
                {allCategories.find(c => c.id === 'tadarus')?.items.filter(i => i.id !== 'literasi' && !i.isArchived).length > 0 && (
                    <section className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
                        <div
                            className={`p-5 flex items-center justify-between cursor-pointer transition-colors duration-300 ${expandedSections.tadarus ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/50'}`}
                            onClick={() => toggleSection('tadarus')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                                    <FaBookOpen className="text-lg" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-[15px]">Tadarus dan Murajaah</h3>
                            </div>
                            <div className={`size-8 rounded-full flex items-center justify-center transition-all duration-300 ${expandedSections.tadarus ? 'bg-emerald-100 text-emerald-600 rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                <FaChevronDown className="text-xs" />
                            </div>
                        </div>

                        <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${expandedSections.tadarus ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="p-5 pt-2 space-y-3 animate-fade-in">
                                    {allCategories.find(c => c.id === 'tadarus')?.items.filter(i => i.id !== 'literasi' && !i.isArchived).map((item) => (
                                        <ActivityRenderer
                                            key={item.id}
                                            activity={{
                                                ...item,
                                                isSubmitted: item.id === 'alquran'
                                                    ? alreadySubmitted.tadarus?.some(t => t.type === 'Al-Qur\'an')
                                                    : (item.id === 'hijrati'
                                                        ? alreadySubmitted.tadarus?.some(t => t.type === 'Hijrati')
                                                        : alreadySubmitted.additional.includes(item.id)),
                                                isCheckable: true,
                                                isChecked: !!selectedAdditionalWorships[item.id]
                                            }}
                                            onToggle={toggleAdditionalWorship}
                                            error={item.id === 'alquran' ? (errors.surah || errors.ayatStart || errors.ayatEnd) : (errors.page || errors.jilid)}
                                        >
                                            {item.id === 'alquran' ? (
                                                <div className="space-y-4">
                                                    <div>
                                                        <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Nama Surat</label>
                                                        <input
                                                            type="text"
                                                            placeholder="Contoh: Al-Mulk"
                                                            className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.surah ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-blue-400 shadow-sm'}`}
                                                            value={form.surah}
                                                            onChange={(e) => setForm({ ...form, surah: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="flex gap-4">
                                                        <div className="flex-1">
                                                            <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Ayat Mulai</label>
                                                            <input
                                                                type="number"
                                                                placeholder="1"
                                                                className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all text-center placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.ayatStart ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-blue-400 shadow-sm'}`}
                                                                value={form.ayatStart}
                                                                onChange={(e) => setForm({ ...form, ayatStart: e.target.value })}
                                                            />
                                                        </div>
                                                        <div className="flex items-center pt-8 text-slate-300">
                                                            <span className="material-symbols-outlined notranslate">arrow_right_alt</span>
                                                        </div>
                                                        <div className="flex-1">
                                                            <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Ayat Selesai</label>
                                                            <input
                                                                type="number"
                                                                placeholder="10"
                                                                className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all text-center placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.ayatEnd ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-blue-400 shadow-sm'}`}
                                                                value={form.ayatEnd}
                                                                onChange={(e) => setForm({ ...form, ayatEnd: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex gap-4">
                                                    <div className="flex-1">
                                                        <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Jilid</label>
                                                        <input
                                                            type="text"
                                                            placeholder="Contoh: 1"
                                                            className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all text-center placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.jilid ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-amber-400 shadow-sm'}`}
                                                            value={form.jilid || ''}
                                                            onChange={(e) => setForm({ ...form, jilid: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="flex-1">
                                                        <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Halaman</label>
                                                        <input
                                                            type="number"
                                                            placeholder="1"
                                                            className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all text-center placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.page ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-amber-400 shadow-sm'}`}
                                                            value={form.page || ''}
                                                            onChange={(e) => setForm({ ...form, page: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </ActivityRenderer>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Bagian Literasi */}
                {allCategories.find(c => c.id === 'tadarus')?.items.filter(i => i.id === 'literasi' && !i.isArchived).length > 0 && (
                    <section id="literasi-section" className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
                        <div
                            className={`p-5 flex items-center justify-between cursor-pointer transition-colors duration-300 ${expandedSections.literacy ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/50'}`}
                            onClick={() => toggleSection('literacy')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm">
                                    <FaBook className="text-lg" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-[15px]">Literasi</h3>
                            </div>
                            <div className={`size-8 rounded-full flex items-center justify-center transition-all duration-300 ${expandedSections.literacy ? 'bg-indigo-100 text-indigo-600 rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                <FaChevronDown className="text-xs" />
                            </div>
                        </div>

                        <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${expandedSections.literacy ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="p-5 pt-2 space-y-8 animate-fade-in">
                                    {allCategories.find(c => c.id === 'tadarus')?.items.filter(i => i.id === 'literasi' && !i.isArchived).map((item) => (
                                        <ActivityRenderer
                                            key={item.id}
                                            activity={{
                                                ...item,
                                                label: 'Baca Buku Yuk! 📖',
                                                isSubmitted: alreadySubmitted.additional.includes(item.id),
                                                isCheckable: true,
                                                isChecked: !!selectedAdditionalWorships[item.id]
                                            }}
                                            onToggle={toggleAdditionalWorship}
                                            error={errors.literasiTitle || errors.literasiPage}
                                        >
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Judul Buku</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Tulis judul bukunya..."
                                                        className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.literasiTitle ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-indigo-400 shadow-sm'}`}
                                                        value={form.literasiTitle || ''}
                                                        onChange={(e) => setForm({ ...form, literasiTitle: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-xs font-bold text-slate-600 tracking-wide ml-1 mb-2 block">Halaman Terakhir</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Contoh: 10 atau 10-12"
                                                        className={`w-full border rounded-xl px-3 py-2 text-sm font-bold text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 ${errors.literasiPage ? 'bg-red-50 border-red-200 focus:border-red-400' : 'bg-white border-slate-200 focus:border-indigo-400 shadow-sm'}`}
                                                        value={form.literasiPage || ''}
                                                        onChange={(e) => setForm({ ...form, literasiPage: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </ActivityRenderer>
                                    ))}

                                </div>
                            </div>
                        </div>
                    </section>
                )}





                {/* Kebaikan & Karakter */}
                {additionalWorships.length > 0 && (
                    <section className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden relative z-0">
                        <div
                            className={`p-5 flex items-center justify-between cursor-pointer transition-colors duration-300 ${expandedSections.additional ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/50'}`}
                            onClick={() => toggleSection('additional')}
                        >
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center shadow-sm">
                                    <FaHeart className="text-lg" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-[15px]">Kebaikan & Karakter</h3>
                            </div>
                            <div className={`size-8 rounded-full flex items-center justify-center transition-all duration-300 ${expandedSections.additional ? 'bg-pink-100 text-pink-600 rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                <FaChevronDown className="text-xs" />
                            </div>
                        </div>

                        <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${expandedSections.additional ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="space-y-2 animate-fade-in p-5 pt-2">
                                    {additionalWorships.map((item) => (
                                        <ActivityRenderer
                                            key={item.id}
                                            activity={{
                                                ...item,
                                                isSubmitted: alreadySubmitted.additional.includes(item.id)
                                            }}
                                            value={selectedAdditionalWorships[item.id] ? { note: additionalNotes[item.id] } : null}
                                            onToggle={toggleAdditionalWorship}
                                            onNoteChange={(id, value) => setAdditionalNotes(prev => ({ ...prev, [id]: value }))}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Custom Categories from Admin */}
                {
                    customCategories.map((category, catIndex) => {
                        // Safety check: Filter out archived items
                        const activeItems = category.items ? category.items.filter(item => !item.isArchived) : [];
                        if (activeItems.length === 0) return null;

                        return (
                            <section key={category.id} className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden relative z-0">
                                <div
                                    className={`p-5 flex items-center justify-between cursor-pointer transition-colors duration-300 ${expandedSections[category.id] ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/50'}`}
                                    onClick={() => toggleSection(category.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`size-10 rounded-2xl ${category.color || 'bg-purple-500'} text-white flex items-center justify-center shadow-sm`}>
                                            {category.Icon && <category.Icon className="text-lg" />}
                                        </div>
                                        <h3 className="font-bold text-slate-800 text-[15px]">{category.title}</h3>
                                    </div>
                                    <div className={`size-8 rounded-full flex items-center justify-center transition-all duration-300 ${expandedSections[category.id] ? 'bg-purple-100 text-purple-600 rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                        <FaChevronDown className="text-xs" />
                                    </div>
                                </div>

                                <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${expandedSections[category.id] ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                    <div className="overflow-hidden">
                                        <div className="space-y-2 animate-fade-in p-5 pt-2">
                                            {category.items.map((item) => (
                                                <ActivityRenderer
                                                    key={item.id}
                                                    activity={{
                                                        ...item,
                                                        color: item.color || category.themeColor,
                                                        isSubmitted: alreadySubmitted.additional.includes(item.id)
                                                    }}
                                                    value={selectedAdditionalWorships[item.id] ? { note: additionalNotes[item.id] } : null}
                                                    onToggle={toggleAdditionalWorship}
                                                    onNoteChange={(id, value) => setAdditionalNotes(prev => ({ ...prev, [id]: value }))}
                                                >
                                                    {(item.type === 'form' || item.type === 'text') && (
                                                        <div>
                                                            <label className="text-xs font-bold text-slate-500 tracking-wide mb-2 block">📝 {item.placeholder || 'Catatan'}</label>
                                                            <textarea
                                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:font-medium placeholder:text-slate-300 shadow-sm resize-none"
                                                                rows="3"
                                                                placeholder={item.placeholder || "Tulis catatanmu di sini..."}
                                                                value={additionalNotes[item.id] || ''}
                                                                onChange={(e) => setAdditionalNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                                                            />
                                                        </div>
                                                    )}
                                                </ActivityRenderer>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>
                        );
                    })
                }

                {/* Aksi Kirim - Gradien Native Besar */}
                <div className="mt-8 pointer-events-auto flex justify-center">
                    <button
                        onClick={handleSendReport}
                        disabled={isSubmitting || !isDirty}
                        className={`w-[210px] px-8 py-2.5 rounded-xl font-extrabold text-white shadow-lg flex items-center justify-center gap-2.5 transition-all duration-300 active:scale-[0.96] active:shadow-md text-[13px] tracking-wide relative overflow-hidden group ${isSubmitting || !isDirty ? 'bg-slate-300 cursor-not-allowed shadow-none text-slate-500' : 'bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 shadow-blue-500/30 hover:shadow-blue-500/50'}`}
                    >
                        {/* Efek Kilau */}
                        {!isSubmitting && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" style={{ animation: 'shimmer 2.5s infinite' }}></div>}

                        {isSubmitting ? (
                            <>
                                <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Mengirim...</span>
                            </>
                        ) : (
                            <>
                                <span className="text-base filter drop-shadow-md">🚀</span>
                                <span className="drop-shadow-sm">Kirim Laporan</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            <SuccessModal isOpen={showSuccessModal} />

            {/* Modal Salat */}
            <PrayerModalMobile
                isOpen={!!activeModal}
                onClose={() => setActiveModal(null)}
                onSave={handleSaveModal}
                prayerData={activeModal ? { ...prayerData[activeModal], ...prayers.find(p => p.id === activeModal) } : null}
            />

            {/* Summary Modal */}
            <SummaryModal
                isOpen={showSummaryModal}
                onClose={() => setShowSummaryModal(false)}
                onConfirm={handleFinalSubmit}
                activities={pendingSubmissionData}
            />

        </div>
    );
};

export default InputMobile;
