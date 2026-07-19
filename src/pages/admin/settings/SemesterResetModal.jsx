import React, { useMemo, useState } from 'react';
import { AlertTriangle, CalendarRange, Loader2, ShieldAlert, X } from 'lucide-react';
import { clearSemesterResetCaches, previewSemesterReset, resetSemesterData } from '../../../services/semesterResetService';

const getDefaultPeriod = () => {
    const now = new Date();
    const year = now.getFullYear();
    return now.getMonth() >= 6
        ? { academicYear: `${year - 1}/${year}`, semester: 'Genap' }
        : { academicYear: `${year - 1}/${year}`, semester: 'Ganjil' };
};

const SemesterResetModal = ({ onClose }) => {
    const defaultPeriod = useMemo(getDefaultPeriod, []);
    const [academicYear, setAcademicYear] = useState(defaultPeriod.academicYear);
    const [semester, setSemester] = useState(defaultPeriod.semester);
    const [preview, setPreview] = useState(null);
    const [confirmation, setConfirmation] = useState('');
    const [pin, setPin] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);

    const requiredConfirmation = `HAPUS ${academicYear} ${semester.toUpperCase()}`;
    const yearIsValid = /^(\d{4})\/(\d{4})$/.test(academicYear)
        && Number(academicYear.slice(5)) === Number(academicYear.slice(0, 4)) + 1;

    const handlePreview = async () => {
        if (!yearIsValid || isLoading) return;
        setIsLoading(true);
        setError('');
        setPreview(null);
        setResult(null);
        setConfirmation('');
        try {
            setPreview(await previewSemesterReset(academicYear, semester));
        } catch (previewError) {
            setError(previewError.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = async () => {
        if (!preview || confirmation !== requiredConfirmation || !pin || isResetting) return;
        setIsResetting(true);
        setError('');
        try {
            const resetResult = await resetSemesterData({ academicYear, semester, confirmation, pin });
            clearSemesterResetCaches(resetResult.startDate, resetResult.endDate);
            setResult(resetResult);
            setPreview(null);
            setConfirmation('');
            setPin('');
        } catch (resetError) {
            setError(resetError.message);
        } finally {
            setIsResetting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
                    <div>
                        <h2 className="text-base font-black text-slate-800">Reset Data Semester</h2>
                        <p className="text-[10px] font-semibold text-slate-400">Hanya kegiatan dan pesan pada periode terpilih</p>
                    </div>
                    <button type="button" onClick={onClose} disabled={isResetting} className="flex size-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><X size={18} /></button>
                </div>

                <div className="space-y-4 p-5">
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                        <div className="mb-1 flex items-center gap-2 font-black"><AlertTriangle size={16} /> Penghapusan permanen</div>
                        Identitas siswa, akun, kelas, pengaturan, broadcast, dan foto tidak akan dihapus.
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <label className="text-[11px] font-bold text-slate-600">Tahun ajaran
                            <input value={academicYear} onChange={(event) => { setAcademicYear(event.target.value); setPreview(null); }} placeholder="2025/2026" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold outline-none focus:border-rose-400" />
                        </label>
                        <label className="text-[11px] font-bold text-slate-600">Semester
                            <select value={semester} onChange={(event) => { setSemester(event.target.value); setPreview(null); }} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold outline-none focus:border-rose-400">
                                <option>Ganjil</option>
                                <option>Genap</option>
                            </select>
                        </label>
                    </div>
                    {!yearIsValid && <p className="text-xs font-semibold text-red-500">Gunakan format tahun berurutan, misalnya 2025/2026.</p>}

                    <button type="button" onClick={handlePreview} disabled={!yearIsValid || isLoading || isResetting} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-800 text-xs font-black text-white disabled:opacity-50">
                        {isLoading ? <Loader2 size={16} className="animate-spin" /> : <CalendarRange size={16} />} Periksa Data
                    </button>

                    {preview && (
                        <div className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                            <div className="text-xs text-slate-600">
                                <p className="font-black text-slate-800">{preview.startDate} sampai {preview.endDate}</p>
                                <p className="mt-2">Kegiatan siswa: <strong>{preview.activities}</strong></p>
                                <p>Pesan guru: <strong>{preview.messages}</strong></p>
                            </div>
                            <label className="block text-[11px] font-bold text-slate-600">Ketik <span className="text-rose-600">{requiredConfirmation}</span>
                                <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-rose-200 bg-white px-3 text-sm font-bold outline-none focus:border-rose-400" />
                            </label>
                            <label className="block text-[11px] font-bold text-slate-600">PIN reset semester
                                <input type="password" autoComplete="off" value={pin} onChange={(event) => setPin(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-rose-200 bg-white px-3 text-sm font-bold outline-none focus:border-rose-400" />
                            </label>
                            <button type="button" onClick={handleReset} disabled={confirmation !== requiredConfirmation || !pin || isResetting} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rose-600 text-xs font-black text-white disabled:opacity-40">
                                {isResetting ? <Loader2 size={16} className="animate-spin" /> : <ShieldAlert size={16} />} Hapus Data Semester
                            </button>
                        </div>
                    )}

                    {result && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold leading-5 text-emerald-700">Reset berhasil: {result.activities} kegiatan dan {result.messages} pesan dihapus.</div>}
                    {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">{error}</div>}
                </div>
            </div>
        </div>
    );
};

export default SemesterResetModal;
