import React, { useMemo, useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, GraduationCap, Users } from 'lucide-react';
import { getStudentDestination } from '@/features/classPromotion/promotionWizardState';

const destinationToValue = (destination) => {
    if (destination?.type === 'class') return `class:${destination.classId}`;
    return destination?.type ?? '';
};

const valueToDestination = (value) => {
    if (value.startsWith('class:')) {
        return { type: 'class', classId: value.slice(6) };
    }
    return { type: value, classId: null };
};

const DestinationSelect = ({ value, sourceClass, classes, onChange, label, allowUnresolved = false }) => (
    <select
        aria-label={label}
        value={destinationToValue(value)}
        onChange={(event) => onChange(valueToDestination(event.target.value))}
        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-700 outline-none transition-all focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
    >
        {allowUnresolved ? (
            <option value="unresolved">Belum ditentukan</option>
        ) : (
            <option value="" disabled>Pilih tujuan siswa</option>
        )}
        <option value="stay">Tetap di kelas ini</option>
        <option value="graduate">Lulus</option>
        {classes
            .filter((item) => item.id !== sourceClass.id)
            .map((item) => (
                <option key={item.id} value={`class:${item.id}`}>
                    Pindah ke {item.name}{item.level ? ` • Kelas ${item.level}` : ''}
                </option>
            ))}
    </select>
);

const ClassMappingStep = ({
    classes,
    students,
    mappings,
    exceptions,
    unresolvedCount,
    onClassMappingChange,
    onStudentExceptionChange,
    onBack,
    onNext
}) => {
    const [expandedClasses, setExpandedClasses] = useState({});
    const studentsByClass = useMemo(() => students.reduce((groups, student) => {
        if (!groups[student.classId]) groups[student.classId] = [];
        groups[student.classId].push(student);
        return groups;
    }, {}), [students]);

    const sourceClasses = useMemo(() => classes
        .filter((item) => studentsByClass[item.id]?.length)
        .sort((left, right) => {
            const levelDifference = Number(left.level) - Number(right.level);
            return levelDifference || left.name.localeCompare(right.name, 'id');
        }), [classes, studentsByClass]);

    const toggleClass = (classId) => {
        setExpandedClasses((current) => ({ ...current, [classId]: !current[classId] }));
    };

    return (
        <div className="space-y-5">
            <div>
                <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                    <GraduationCap size={23} />
                </div>
                <h1 className="text-xl font-black tracking-tight text-slate-800">Pemetaan kelas</h1>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                    Pilih tujuan tiap kelas. Buka daftar siswa bila ada keputusan khusus.
                </p>
            </div>

            <div className={`flex items-center gap-3 rounded-2xl border p-4 ${unresolvedCount > 0
                ? 'border-amber-200 bg-amber-50 text-amber-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}>
                <AlertCircle size={19} className="shrink-0" />
                <p className="text-xs font-bold leading-5">
                    {unresolvedCount > 0
                        ? `${unresolvedCount} siswa masih belum memiliki tujuan.`
                        : 'Semua siswa sudah memiliki tujuan.'}
                </p>
            </div>

            {sourceClasses.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
                    <Users size={30} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-bold text-slate-600">Tidak ada siswa aktif untuk dipetakan</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {sourceClasses.map((sourceClass) => {
                        const classStudents = studentsByClass[sourceClass.id];
                        const classMapping = mappings[sourceClass.id];
                        const isExpanded = Boolean(expandedClasses[sourceClass.id]);

                        return (
                            <section key={sourceClass.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                                <div className="p-4">
                                    <div className="mb-3 flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h2 className="truncate text-sm font-black text-slate-800">{sourceClass.name}</h2>
                                            <p className="mt-1 text-xs font-semibold text-slate-400">
                                                {sourceClass.level ? `Kelas ${sourceClass.level} • ` : ''}{classStudents.length} siswa aktif
                                            </p>
                                        </div>
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                            <Users size={17} />
                                        </div>
                                    </div>

                                    <DestinationSelect
                                        label={`Tujuan kelas ${sourceClass.name}`}
                                        value={classMapping}
                                        sourceClass={sourceClass}
                                        classes={classes}
                                        allowUnresolved
                                        onChange={(destination) => onClassMappingChange(sourceClass.id, classStudents, destination)}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => toggleClass(sourceClass.id)}
                                        aria-expanded={isExpanded}
                                        className="mt-3 flex w-full items-center justify-between rounded-xl px-1 py-2 text-xs font-bold text-indigo-600"
                                    >
                                        Atur pengecualian siswa
                                        {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                                    </button>
                                </div>

                                {isExpanded && (
                                    <div className="space-y-3 border-t border-slate-100 bg-slate-50/80 p-4">
                                        {classStudents.map((student) => (
                                            <div key={student.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                                                <div className="mb-2 min-w-0">
                                                    <p className="truncate text-sm font-bold text-slate-700">{student.name}</p>
                                                    <p className="text-[11px] font-semibold text-slate-400">NIS {student.nis || '-'}</p>
                                                </div>
                                                <DestinationSelect
                                                    label={`Tujuan siswa ${student.name}`}
                                                    value={getStudentDestination({
                                                        exception: exceptions[student.id],
                                                        classMapping
                                                    })}
                                                    sourceClass={sourceClass}
                                                    classes={classes}
                                                    onChange={(destination) => onStudentExceptionChange(student.id, sourceClass.id, destination)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        );
                    })}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={onBack} className="h-11 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-600 transition-all active:scale-[0.98]">Kembali</button>
                <button type="button" onClick={onNext} disabled={unresolvedCount > 0} className="h-11 rounded-2xl bg-indigo-600 text-sm font-bold text-white disabled:bg-slate-300">Atur Wali</button>
            </div>
        </div>
    );
};

export default ClassMappingStep;
