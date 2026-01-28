import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, User, Badge, Calendar, CheckCircle, MapPin, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { updateStudent } from '@/services/studentDataService';

// --- Custom Date Picker Component ---
const CustomDatePicker = ({ isOpen, onClose, onSelect, initialDate }) => {
    const [viewDate, setViewDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(initialDate ? new Date(initialDate) : null);
    const [viewMode, setViewMode] = useState('days');

    useEffect(() => {
        if (isOpen) {
            if (initialDate) {
                const date = new Date(initialDate);
                setViewDate(date);
                setSelectedDate(date);
            } else {
                const now = new Date();
                now.setFullYear(now.getFullYear() - 10);
                setViewDate(now);
            }
            setViewMode('days');
        }
    }, [isOpen, initialDate]);

    if (!isOpen) return null;

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const startDay = (year, month) => new Date(year, month, 1).getDay();

    const handlePrev = () => {
        const newDate = new Date(viewDate);
        if (viewMode === 'days') newDate.setMonth(newDate.getMonth() - 1);
        else if (viewMode === 'years') newDate.setFullYear(newDate.getFullYear() - 12);
        setViewDate(newDate);
    };

    const handleNext = () => {
        const newDate = new Date(viewDate);
        if (viewMode === 'days') newDate.setMonth(newDate.getMonth() + 1);
        else if (viewMode === 'years') newDate.setFullYear(newDate.getFullYear() + 12);
        setViewDate(newDate);
    };

    const handleDateClick = (day) => {
        const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        const offset = newDate.getTimezoneOffset();
        const adjustedDate = new Date(newDate.getTime() - (offset * 60 * 1000));
        onSelect(adjustedDate.toISOString().split('T')[0]);
        onClose();
    };

    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    const renderDays = () => {
        const totalDays = daysInMonth(viewDate.getFullYear(), viewDate.getMonth());
        const start = startDay(viewDate.getFullYear(), viewDate.getMonth());
        const days = [];

        for (let i = 0; i < start; i++) {
            days.push(<div key={`empty-${i}`} className="h-9"></div>);
        }

        for (let i = 1; i <= totalDays; i++) {
            const isSelected = selectedDate &&
                selectedDate.getDate() === i &&
                selectedDate.getMonth() === viewDate.getMonth() &&
                selectedDate.getFullYear() === viewDate.getFullYear();

            days.push(
                <button
                    key={i}
                    onClick={(e) => { e.preventDefault(); handleDateClick(i); }}
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium transition-all ${isSelected
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                        : 'text-slate-700 hover:bg-slate-100'
                        }`}
                >
                    {i}
                </button>
            );
        }
        return days;
    };

    const renderYears = () => {
        const currentYear = viewDate.getFullYear();
        const startYear = currentYear - 6;
        const years = [];
        for (let i = 0; i < 12; i++) {
            const y = startYear + i;
            years.push(
                <button
                    key={y}
                    onClick={(e) => {
                        e.preventDefault();
                        const newDate = new Date(viewDate);
                        newDate.setFullYear(y);
                        setViewDate(newDate);
                        setViewMode('days');
                    }}
                    className={`py-3 rounded-xl text-sm font-bold transition-all ${y === currentYear ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                >
                    {y}
                </button>
            );
        }
        return years;
    };

    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-[300px] bg-white rounded-2xl shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <button onClick={(e) => { e.preventDefault(); handlePrev(); }} className="size-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                        <ChevronLeft size={18} />
                    </button>
                    <button
                        onClick={(e) => { e.preventDefault(); setViewMode(viewMode === 'days' ? 'years' : 'days'); }}
                        className="text-sm font-bold text-slate-800 hover:text-blue-600 transition-colors flex items-center gap-1"
                    >
                        {viewMode === 'days' ? `${months[viewDate.getMonth()]} ${viewDate.getFullYear()}` : 'Pilih Tahun'}
                        <ChevronDown size={14} className={`transition-transform ${viewMode === 'years' ? 'rotate-180' : ''}`} />
                    </button>
                    <button onClick={(e) => { e.preventDefault(); handleNext(); }} className="size-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                        <ChevronRight size={18} />
                    </button>
                </div>

                {viewMode === 'days' ? (
                    <>
                        <div className="grid grid-cols-7 mb-2 text-center">
                            {['M', 'S', 'S', 'R', 'K', 'J', 'S'].map((d, i) => (
                                <span key={i} className={`text-[10px] font-bold ${d === 'M' ? 'text-red-400' : 'text-slate-400'}`}>{d}</span>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-y-1 justify-items-center">
                            {renderDays()}
                        </div>
                    </>
                ) : (
                    <div className="grid grid-cols-3 gap-2">
                        {renderYears()}
                    </div>
                )}

                <button onClick={onClose} className="w-full mt-4 py-2.5 bg-slate-100 rounded-xl text-slate-600 text-xs font-bold hover:bg-slate-200 transition-colors">
                    Batal
                </button>
            </div>
        </div>,
        document.body
    );
};

// --- Main Edit Student Modal ---
const EditStudentModal = ({ isOpen, onClose, student, onUpdate }) => {
    const [formData, setFormData] = useState({
        name: '',
        nis: '',
        gender: 'Laki-laki',
        birthPlace: '',
        birthDate: '',
        parentPhone: ''
    });
    const [isSaving, setIsSaving] = useState(false);
    const [errors, setErrors] = useState({});
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

    useEffect(() => {
        if (student && isOpen) {
            setFormData({
                name: student.name || '',
                nis: student.nis || '',
                gender: student.gender || 'Laki-laki',
                birthPlace: student.birthPlace || '',
                birthDate: student.birthDate || '',
                parentPhone: student.parentPhone || ''
            });
            setErrors({});
        }
    }, [student, isOpen]);

    useEffect(() => {
        if (isOpen) {
            document.body.classList.add('modal-open');
        } else {
            document.body.classList.remove('modal-open');
        }
        return () => {
            document.body.classList.remove('modal-open');
        };
    }, [isOpen]);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Nama wajib diisi';
        if (!formData.nis.trim()) newErrors.nis = 'NIS wajib diisi';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;

        setIsSaving(true);
        try {
            const result = await updateStudent(student.id, {
                name: formData.name,
                nis: formData.nis,
                gender: formData.gender,
                birthPlace: formData.birthPlace,
                birthDate: formData.birthDate,
                parentPhone: formData.parentPhone
            });

            if (result.success) {
                onUpdate();
                onClose();
            } else {
                alert('Gagal memperbarui data: ' + result.error);
            }
        } catch (error) {
            console.error('Error updating student:', error);
            alert('Terjadi kesalahan saat memperbarui data');
        } finally {
            setIsSaving(false);
        }
    };

    const formatDateDisplay = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Date Picker */}
            <CustomDatePicker
                isOpen={isDatePickerOpen}
                onClose={() => setIsDatePickerOpen(false)}
                onSelect={(date) => setFormData({ ...formData, birthDate: date })}
                initialDate={formData.birthDate}
            />

            <div className="relative bg-white w-full max-w-md rounded-[1.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 ease-out flex flex-col max-h-[80dvh]">

                {/* Header */}
                <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-slate-50 bg-white relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/50">
                            <User size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">Edit Detail Siswa</h3>
                            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Update Profil & Kontak</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="size-9 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 active:scale-95 transition-all"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="px-5 py-3 overflow-y-auto custom-scrollbar space-y-4 flex-1 pb-20 overscroll-contain">
                    {/* Information Alert */}
                    <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-3 flex gap-3">
                        <div className="shrink-0 text-amber-500 mt-0.5">
                            <CheckCircle size={14} />
                        </div>
                        <p className="text-[11px] font-medium text-amber-800 leading-relaxed">
                            Pastikan data sesuai dengan dokumen resmi untuk keperluan pelaporan dan raport semester.
                        </p>
                    </div>

                    {/* Nama Section */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Nama Lengkap</label>
                        <div className="relative group">
                            <User size={16} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${errors.name ? 'text-rose-400' : 'text-slate-400 group-focus-within:text-blue-500'}`} />
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Nama lengkap siswa"
                                className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl text-[14px] font-bold outline-none transition-all ${errors.name ? 'border-rose-200 focus:border-rose-400 focus:ring-4 focus:ring-rose-50' : 'border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50'}`}
                            />
                        </div>
                        {errors.name && <p className="text-[10px] font-bold text-rose-500 ml-1">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* NIS Section */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">NIS</label>
                            <div className="relative group">
                                <Badge size={16} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${errors.nis ? 'text-rose-400' : 'text-slate-400 group-focus-within:text-blue-500'}`} />
                                <input
                                    type="text"
                                    value={formData.nis}
                                    onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                                    placeholder="NIS"
                                    className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl text-[14px] font-bold outline-none transition-all ${errors.nis ? 'border-rose-200 focus:border-rose-400 focus:ring-4 focus:ring-rose-50' : 'border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50'}`}
                                />
                            </div>
                        </div>

                        {/* Gender Section */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Gender</label>
                            <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                                {['Laki-laki', 'Perempuan'].map((g) => (
                                    <button
                                        key={g}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, gender: g })}
                                        className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition-all duration-200 ${formData.gender === g
                                            ? 'bg-white text-blue-600 shadow-sm'
                                            : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        {g === 'Laki-laki' ? 'L' : 'P'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Birth Place Section */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Tempat Lahir</label>
                            <div className="relative group">
                                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="text"
                                    value={formData.birthPlace}
                                    onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                                    placeholder="Kota"
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-100 rounded-2xl text-[14px] font-bold outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                />
                            </div>
                        </div>

                        {/* Birth Date Section - Custom Date Picker */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Tanggal Lahir</label>
                            <button
                                type="button"
                                onClick={() => setIsDatePickerOpen(true)}
                                className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-100 rounded-2xl text-[14px] font-bold outline-none transition-all hover:border-blue-300 hover:bg-white text-left relative"
                            >
                                <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <span className={formData.birthDate ? 'text-slate-800' : 'text-slate-400'}>
                                    {formData.birthDate ? formatDateDisplay(formData.birthDate) : 'Pilih tanggal'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Parent Phone Section */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">WhatsApp Wali Murid</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pr-2 border-r border-slate-200">
                                <span className="text-[12px] font-bold text-slate-400">+62</span>
                            </div>
                            <input
                                type="tel"
                                value={formData.parentPhone ? formData.parentPhone.replace(/^\+?62|^0/, '') : ''}
                                onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value.replace(/\D/g, '') })}
                                placeholder="81234567890"
                                className="w-full pl-16 pr-4 py-3.5 bg-slate-50/50 border border-slate-100 rounded-2xl text-[14px] font-bold outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="absolute bottom-0 left-0 right-0 px-5 pt-3 pb-5 border-t border-slate-50 bg-white flex gap-3 z-20">
                    <button
                        onClick={onClose}
                        disabled={isSaving}
                        className="flex-1 py-3 rounded-2xl text-sm font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 transition-all disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex-[2] py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-black shadow-xl shadow-blue-200 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isSaving ? (
                            <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <CheckCircle size={18} />
                                Simpan Perubahan
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default EditStudentModal;
