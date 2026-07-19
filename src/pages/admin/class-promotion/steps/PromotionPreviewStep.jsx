import React from 'react';
import { AlertTriangle, CheckCircle2, Download, LoaderCircle, ShieldCheck } from 'lucide-react';

const validationLabels = {
    DUPLICATE_HOMEROOM_TEACHER: 'Satu wali kelas dipilih untuk lebih dari satu kelas.',
    DUPLICATE_STUDENT_ASSIGNMENT: 'Ada siswa yang tercatat lebih dari satu kali.',
    MISSING_STUDENT_ASSIGNMENT: 'Masih ada siswa yang belum memiliki keputusan.',
    UNEXPECTED_STUDENT_ASSIGNMENT: 'Terdapat data siswa yang tidak termasuk siswa aktif.',
    UNRESOLVED_DESTINATION: 'Masih ada tujuan siswa yang belum ditentukan.'
};

const StatCard = ({ label, value, color }) => (
    <div className={`rounded-2xl border p-3 ${color}`}>
        <p className="text-2xl font-black">{value}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-wide">{label}</p>
    </div>
);

const PromotionPreviewStep = ({
    preview,
    classes,
    students,
    homeroomAssignments,
    teachers,
    academicYear,
    confirmation,
    onConfirmationChange,
    onExport,
    onBack,
    onSubmit,
    isSubmitting,
    result,
    processError,
    onFinish
}) => {
    const classNames = Object.fromEntries(classes.map(({ id, name }) => [id, name]));
    const teacherNames = Object.fromEntries(teachers.map(({ id, name }) => [id, name]));
    const studentNames = Object.fromEntries(students.map(({ id, name }) => [id, name]));
    const validationErrors = preview.validation.errors || [];
    const canSubmit = preview.validation.valid && confirmation === academicYear && !isSubmitting;

    if (result) {
        return (
            <div className="space-y-5 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600"><CheckCircle2 size={34} /></div>
                <div>
                    <h1 className="text-xl font-black text-slate-800">Kenaikan kelas berhasil</h1>
                    <p className="mt-1 text-sm text-slate-500">Tahun ajaran {academicYear} sudah aktif.</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-left">
                    <StatCard label="Pindah" value={result.moved ?? 0} color="border-blue-200 bg-blue-50 text-blue-700" />
                    <StatCard label="Tetap" value={result.stayed ?? 0} color="border-amber-200 bg-amber-50 text-amber-700" />
                    <StatCard label="Lulus" value={result.graduated ?? 0} color="border-violet-200 bg-violet-50 text-violet-700" />
                </div>
                <button type="button" onClick={onFinish} className="h-12 w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white">Kembali ke Data Kelas</button>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <div>
                <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600"><ShieldCheck size={23} /></div>
                <h1 className="text-xl font-black tracking-tight text-slate-800">Tinjau perubahan</h1>
                <p className="mt-1 text-sm leading-6 text-slate-500">Pastikan pemetaan siswa dan wali kelas sudah benar sebelum diproses.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <StatCard label="Pindah" value={preview.summary.moved} color="border-blue-200 bg-blue-50 text-blue-700" />
                <StatCard label="Tetap" value={preview.summary.stayed} color="border-amber-200 bg-amber-50 text-amber-700" />
                <StatCard label="Lulus" value={preview.summary.graduated} color="border-violet-200 bg-violet-50 text-violet-700" />
                <StatCard label="Belum ditentukan" value={preview.summary.unresolved} color="border-red-200 bg-red-50 text-red-700" />
            </div>

            {validationErrors.length > 0 && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
                    <div className="flex gap-2"><AlertTriangle size={18} className="shrink-0" /><p className="text-xs font-black">Perbaiki sebelum memproses:</p></div>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs font-semibold">
                        {validationErrors.map((error) => <li key={error}>{validationLabels[error] || error}</li>)}
                    </ul>
                </div>
            )}

            <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Rincian siswa</p>
                {preview.assignments.map((item) => (
                    <div key={item.studentId} className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 last:border-0">
                        <p className="text-xs font-bold text-slate-700">{studentNames[item.studentId] || 'Siswa'}</p>
                        <p className="text-right text-[11px] font-semibold text-slate-500">
                            {classNames[item.sourceClassId] || '-'} → {item.destinationType === 'graduate' ? 'Lulus' : classNames[item.classId] || '-'}
                        </p>
                    </div>
                ))}
            </div>

            <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Wali kelas</p>
                {homeroomAssignments.map(({ classId, teacherId }) => (
                    <div key={classId} className="flex justify-between gap-3 py-1 text-xs">
                        <span className="font-bold text-slate-700">{classNames[classId]}</span>
                        <span className={teacherId ? 'font-semibold text-slate-500' : 'font-bold text-amber-600'}>{teacherId ? teacherNames[teacherId] : 'Belum ada wali'}</span>
                    </div>
                ))}
            </div>

            <button type="button" onClick={onExport} className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 text-sm font-bold text-emerald-700">
                <Download size={17} /> Export Pratinjau
            </button>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <label htmlFor="promotion-confirmation" className="text-xs font-bold text-slate-600">Ketik <span className="text-indigo-600">{academicYear}</span> untuk mengonfirmasi</label>
                <input id="promotion-confirmation" value={confirmation} onChange={(event) => onConfirmationChange(event.target.value)} disabled={isSubmitting} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold outline-none focus:border-indigo-400" placeholder={academicYear} />
            </div>

            {processError && <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-bold leading-5 text-red-700">{processError}</p>}

            <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={onBack} disabled={isSubmitting} className="h-11 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-600 disabled:opacity-50">Kembali</button>
                <button type="button" onClick={onSubmit} disabled={!canSubmit} className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-sm font-bold text-white disabled:bg-slate-300">
                    {isSubmitting && <LoaderCircle size={17} className="animate-spin" />} Proses
                </button>
            </div>
        </div>
    );
};

export default PromotionPreviewStep;
