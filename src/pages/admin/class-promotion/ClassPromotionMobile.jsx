import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, LoaderCircle, RefreshCw } from 'lucide-react';
import { buildPromotionPreview, executePromotion, getPromotionSetup } from '@/services/academicPromotionService';
import { exportToExcel } from '@/utils/exportUtils';
import {
    createInitialMappings,
    updateClassMapping,
    updateStudentException
} from '@/features/classPromotion/promotionWizardState';
import AcademicYearStep from './steps/AcademicYearStep';
import ClassMappingStep from './steps/ClassMappingStep';
import HomeroomStep from './steps/HomeroomStep';
import PromotionPreviewStep from './steps/PromotionPreviewStep';

const stepLabels = ['Tahun', 'Kelas', 'Wali', 'Tinjau'];

const ClassPromotionMobile = () => {
    const navigate = useNavigate();
    const [setup, setSetup] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [currentStep, setCurrentStep] = useState(1);
    const [academicYear, setAcademicYear] = useState('');
    const [semester, setSemester] = useState('Ganjil');
    const [mappings, setMappings] = useState({});
    const [exceptions, setExceptions] = useState({});
    const [initialMappings, setInitialMappings] = useState({});
    const [homeroomAssignments, setHomeroomAssignments] = useState([]);
    const [confirmation, setConfirmation] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [processError, setProcessError] = useState('');
    const [result, setResult] = useState(null);
    const submitLockRef = useRef(false);

    const loadSetup = async () => {
        setIsLoading(true);
        setLoadError('');

        try {
            const result = await getPromotionSetup();
            const nextMappings = createInitialMappings(result);
            setSetup(result);
            setMappings(nextMappings);
            setInitialMappings(nextMappings);
            setExceptions({});
        } catch (error) {
            console.error('[ClassPromotion] Failed to load setup:', error);
            setLoadError('Data kenaikan kelas belum dapat dimuat. Periksa koneksi lalu coba lagi.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadSetup();
    }, []);

    const preview = useMemo(() => {
        if (!setup) return null;
        return buildPromotionPreview({
            students: setup.students,
            mappings,
            exceptions,
            homeroomAssignments
        });
    }, [setup, mappings, exceptions, homeroomAssignments]);

    const hasUnsavedChanges = useMemo(() => (
        !result && (
            JSON.stringify(mappings) !== JSON.stringify(initialMappings)
            || Object.keys(exceptions).length > 0
            || homeroomAssignments.length > 0
        )
    ), [mappings, initialMappings, exceptions, homeroomAssignments, result]);

    useEffect(() => {
        const handleBeforeUnload = (event) => {
            if (!hasUnsavedChanges) return;
            event.preventDefault();
            event.returnValue = '';
        };
        const handleExitRequest = (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }
            if (hasUnsavedChanges && !window.confirm('Perubahan kenaikan kelas belum diproses. Tetap keluar?')) {
                event.preventDefault();
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        window.addEventListener('class-promotion-request-exit', handleExitRequest);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            window.removeEventListener('class-promotion-request-exit', handleExitRequest);
        };
    }, [hasUnsavedChanges, isSubmitting]);

    const handleClassMappingChange = (classId, classStudents, destination) => {
        const nextState = updateClassMapping({
            mappings,
            exceptions,
            classId,
            studentIds: classStudents.map(({ id }) => id),
            destination
        });
        setMappings(nextState.mappings);
        setExceptions(nextState.exceptions);
    };

    const handleStudentExceptionChange = (studentId, classId, destination) => {
        setExceptions((current) => updateStudentException({
            exceptions: current,
            studentId,
            destination,
            classMapping: mappings[classId]
        }));
    };

    const handleOpenHomeroomStep = () => {
        const activeClassIds = new Set(
            preview.assignments
                .filter(({ destinationType }) => destinationType !== 'graduate')
                .map(({ classId }) => classId)
                .filter(Boolean)
        );
        setHomeroomAssignments((current) => {
            const currentByClass = Object.fromEntries(current.map((item) => [item.classId, item.teacherId]));
            return setup.classes
                .filter(({ id }) => activeClassIds.has(id))
                .map(({ id }) => ({
                    classId: id,
                    teacherId: Object.hasOwn(currentByClass, id)
                        ? currentByClass[id]
                        : setup.homeroomTeachers.find(({ classId }) => classId === id)?.id || null
                }));
        });
        setCurrentStep(3);
    };

    const handleHomeroomChange = (classId, teacherId) => {
        setHomeroomAssignments((current) => current.map((item) => (
            item.classId === classId ? { ...item, teacherId } : item
        )));
    };

    const handleExport = () => {
        const studentsById = Object.fromEntries(setup.students.map((student) => [student.id, student]));
        const classesById = Object.fromEntries(setup.classes.map((item) => [item.id, item.name]));
        const rows = preview.assignments.map((assignment) => {
            const student = studentsById[assignment.studentId];
            const decision = assignment.destinationType === 'graduate'
                ? 'Lulus'
                : assignment.destinationType === 'stay'
                    ? 'Tetap'
                    : 'Pindah';
            return {
                NIS: student?.nis || '-',
                'Nama Siswa': student?.name || 'Siswa',
                'Kelas Asal': classesById[assignment.sourceClassId] || '-',
                Keputusan: decision,
                'Kelas Tujuan': assignment.destinationType === 'graduate' ? 'Lulus' : classesById[assignment.classId] || '-'
            };
        });
        exportToExcel(rows, `Pratinjau_Kenaikan_Kelas_${academicYear.replace('/', '-')}`, 'Kenaikan Kelas', [
            { wch: 16 }, { wch: 28 }, { wch: 18 }, { wch: 14 }, { wch: 18 }
        ]);
    };

    const handleSubmit = async () => {
        if (submitLockRef.current || !preview.validation.valid || confirmation !== academicYear) return;
        submitLockRef.current = true;
        setIsSubmitting(true);
        setProcessError('');
        try {
            const response = await executePromotion({
                academicYear,
                semester,
                studentAssignments: preview.assignments,
                homeroomAssignments
            });
            if (!response.success) {
                if (response.error?.includes('PROMOTION_ALREADY_EXECUTED')) {
                    const previous = setup.config?.lastPromotionSummary;
                    setProcessError(previous
                        ? `Kenaikan ${academicYear} sudah pernah diproses: ${previous.moved || 0} pindah, ${previous.stayed || 0} tetap, ${previous.graduated || 0} lulus.`
                        : `Kenaikan untuk ${academicYear} sudah pernah diproses.`);
                } else {
                    setProcessError(response.error || 'Proses kenaikan kelas gagal. Data belum diubah.');
                }
                return;
            }
            setResult(response.data || preview.summary);
        } catch (error) {
            console.error('[ClassPromotion] Promotion failed:', error);
            setProcessError(error.message || 'Proses kenaikan kelas gagal. Data belum diubah.');
        } finally {
            submitLockRef.current = false;
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[65vh] flex items-center justify-center px-5">
                <div className="text-center">
                    <LoaderCircle size={34} className="mx-auto animate-spin text-indigo-500" />
                    <p className="mt-3 text-sm font-bold text-slate-500">Menyiapkan data kelas...</p>
                </div>
            </div>
        );
    }

    if (loadError || !setup) {
        return (
            <div className="min-h-[65vh] flex items-center justify-center px-5">
                <div className="w-full max-w-sm rounded-3xl border border-red-100 bg-white p-6 text-center shadow-sm">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                        <AlertTriangle size={24} />
                    </div>
                    <p className="mt-4 text-sm font-bold leading-6 text-slate-700">{loadError}</p>
                    <button
                        type="button"
                        onClick={loadSetup}
                        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-sm font-bold text-white"
                    >
                        <RefreshCw size={16} />
                        Coba lagi
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-gradient-to-br from-slate-50 via-slate-50 to-indigo-50/60 px-5 pb-8 pt-3 font-sans">
            <div className="mx-auto max-w-lg">
                <div className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="grid grid-cols-4 gap-2">
                        {stepLabels.map((label, index) => {
                            const step = index + 1;
                            const isActive = step === currentStep;
                            const isComplete = step < currentStep;

                            return (
                                <div key={label} className="text-center">
                                    <div className={`mx-auto flex size-8 items-center justify-center rounded-xl text-xs font-black transition-colors ${isActive
                                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                        : isComplete
                                            ? 'bg-emerald-100 text-emerald-600'
                                            : 'bg-slate-100 text-slate-400'
                                        }`}>
                                        {step}
                                    </div>
                                    <p className={`mt-1.5 text-[10px] font-bold ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                                        {label}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50">
                    {currentStep === 1 && (
                        <AcademicYearStep
                            academicYear={academicYear}
                            semester={semester}
                            currentConfig={setup.config}
                            onAcademicYearChange={setAcademicYear}
                            onSemesterChange={setSemester}
                            onNext={() => setCurrentStep(2)}
                        />
                    )}
                    {currentStep === 2 && (
                        <ClassMappingStep
                            classes={setup.classes}
                            students={setup.students}
                            mappings={mappings}
                            exceptions={exceptions}
                            unresolvedCount={preview?.summary.unresolved ?? 0}
                            onClassMappingChange={handleClassMappingChange}
                            onStudentExceptionChange={handleStudentExceptionChange}
                            onBack={() => setCurrentStep(1)}
                            onNext={handleOpenHomeroomStep}
                        />
                    )}
                    {currentStep === 3 && (
                        <HomeroomStep
                            classes={setup.classes}
                            teachers={setup.homeroomTeachers}
                            assignments={preview.assignments}
                            homeroomAssignments={homeroomAssignments}
                            onChange={handleHomeroomChange}
                            onBack={() => setCurrentStep(2)}
                            onNext={() => setCurrentStep(4)}
                        />
                    )}
                    {currentStep === 4 && (
                        <PromotionPreviewStep
                            preview={preview}
                            classes={setup.classes}
                            students={setup.students}
                            homeroomAssignments={homeroomAssignments}
                            teachers={setup.homeroomTeachers}
                            academicYear={academicYear}
                            confirmation={confirmation}
                            onConfirmationChange={setConfirmation}
                            onExport={handleExport}
                            onBack={() => setCurrentStep(3)}
                            onSubmit={handleSubmit}
                            isSubmitting={isSubmitting}
                            result={result}
                            processError={processError}
                            onFinish={() => navigate('/admin/classes')}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClassPromotionMobile;
