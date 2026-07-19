import React from 'react';
import { ArrowRight, CalendarRange, Info } from 'lucide-react';
import { validateAcademicYear } from '@/features/classPromotion/promotionRules';

const AcademicYearStep = ({
    academicYear,
    semester,
    currentConfig,
    onAcademicYearChange,
    onSemesterChange,
    onNext
}) => {
    const isYearValid = validateAcademicYear(academicYear);
    const currentYear = currentConfig?.academicYear ?? currentConfig?.lastPromotionYear;
    const currentSemester = currentConfig?.semester;
    const showYearError = academicYear.length > 0 && !isYearValid;

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isYearValid) onNext();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                    <CalendarRange size={22} />
                </div>
                <h1 className="text-xl font-black tracking-tight text-slate-800">Tahun ajaran baru</h1>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                    Tentukan periode yang akan dipakai setelah proses kenaikan kelas selesai.
                </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-4">
                <div className="flex items-start gap-3">
                    <Info size={18} className="mt-0.5 shrink-0 text-blue-500" />
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-500">Konfigurasi saat ini</p>
                        <p className="mt-1 text-sm font-bold text-slate-700">
                            {currentYear || 'Belum ada tahun ajaran tersimpan'}
                            {currentSemester ? ` • ${currentSemester}` : ''}
                        </p>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <label htmlFor="promotion-academic-year" className="ml-1 block text-sm font-bold text-slate-700">
                    Tahun ajaran
                </label>
                <input
                    id="promotion-academic-year"
                    type="text"
                    autoComplete="off"
                    placeholder="2026/2027"
                    value={academicYear}
                    onChange={(event) => onAcademicYearChange(event.target.value)}
                    aria-invalid={showYearError}
                    aria-describedby={showYearError ? 'academic-year-error' : undefined}
                    className={`h-12 w-full rounded-2xl border bg-slate-50 px-4 text-base font-bold text-slate-800 outline-none transition-all focus:ring-4 ${showYearError
                        ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                        : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
                        }`}
                />
                {showYearError && (
                    <p id="academic-year-error" className="px-1 text-xs font-semibold leading-5 text-red-500">
                        Gunakan format 2026/2027 dan pastikan tahunnya berurutan.
                    </p>
                )}
            </div>

            <div className="space-y-2">
                <label htmlFor="promotion-semester" className="ml-1 block text-sm font-bold text-slate-700">
                    Semester aktif
                </label>
                <select
                    id="promotion-semester"
                    value={semester}
                    onChange={(event) => onSemesterChange(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base font-bold text-slate-800 outline-none transition-all focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                </select>
            </div>

            <button
                type="submit"
                disabled={!isYearValid}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
                Lanjut
                <ArrowRight size={17} />
            </button>
        </form>
    );
};

export default AcademicYearStep;
