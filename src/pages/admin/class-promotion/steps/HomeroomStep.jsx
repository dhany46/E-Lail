import React from 'react';
import { AlertTriangle, UserCheck } from 'lucide-react';

const HomeroomStep = ({ classes, teachers, assignments, homeroomAssignments, onChange, onBack, onNext }) => {
    const destinationClassIds = new Set(
        assignments
            .filter(({ destinationType }) => destinationType !== 'graduate')
            .map(({ classId }) => classId)
            .filter(Boolean)
    );
    const destinationClasses = classes
        .filter(({ id }) => destinationClassIds.has(id))
        .sort((a, b) => (Number(a.level) - Number(b.level)) || a.name.localeCompare(b.name, 'id'));
    const selectedTeacherIds = new Set(homeroomAssignments.map(({ teacherId }) => teacherId).filter(Boolean));
    const assignmentByClass = Object.fromEntries(homeroomAssignments.map((item) => [item.classId, item.teacherId]));
    const emptyCount = homeroomAssignments.filter(({ teacherId }) => !teacherId).length;

    return (
        <div className="space-y-5">
            <div>
                <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                    <UserCheck size={23} />
                </div>
                <h1 className="text-xl font-black tracking-tight text-slate-800">Atur wali kelas</h1>
                <p className="mt-1 text-sm leading-6 text-slate-500">Pilih wali untuk kelas yang tetap memiliki siswa setelah kenaikan.</p>
            </div>

            {emptyCount > 0 && (
                <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-700">
                    <AlertTriangle size={19} className="mt-0.5 shrink-0" />
                    <p className="text-xs font-bold leading-5">{emptyCount} kelas belum memiliki wali. Proses tetap dapat dilanjutkan.</p>
                </div>
            )}

            <div className="space-y-3">
                {destinationClasses.map((classItem) => {
                    const selectedTeacherId = assignmentByClass[classItem.id] || '';
                    return (
                        <div key={classItem.id} className="rounded-2xl border border-slate-200 p-4">
                            <div className="mb-3">
                                <p className="text-sm font-black text-slate-800">{classItem.name}</p>
                                <p className="text-[11px] font-semibold text-slate-400">{classItem.level ? `Kelas ${classItem.level}` : 'Level belum diatur'}</p>
                            </div>
                            <select
                                aria-label={`Wali kelas ${classItem.name}`}
                                value={selectedTeacherId}
                                onChange={(event) => onChange(classItem.id, event.target.value || null)}
                                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                            >
                                <option value="">Belum ada wali</option>
                                {teachers.map((teacher) => {
                                    const usedElsewhere = selectedTeacherIds.has(teacher.id) && teacher.id !== selectedTeacherId;
                                    return (
                                        <option key={teacher.id} value={teacher.id} disabled={usedElsewhere}>
                                            {teacher.name}{teacher.niy ? ` • ${teacher.niy}` : ''}{usedElsewhere ? ' • sudah dipilih' : ''}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={onBack} className="h-11 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-600">Kembali</button>
                <button type="button" onClick={onNext} className="h-11 rounded-2xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-100">Tinjau</button>
            </div>
        </div>
    );
};

export default HomeroomStep;
