import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, LoaderCircle, RefreshCw } from 'lucide-react';
import { buildPromotionPreview, getPromotionSetup } from '@/services/academicPromotionService';
import {
    createInitialMappings,
    updateClassMapping,
    updateStudentException
} from '@/features/classPromotion/promotionWizardState';
import AcademicYearStep from './steps/AcademicYearStep';
import ClassMappingStep from './steps/ClassMappingStep';

const stepLabels = ['Tahun', 'Kelas', 'Wali', 'Tinjau'];

const ClassPromotionMobile = () => {
    const [setup, setSetup] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [currentStep, setCurrentStep] = useState(1);
    const [academicYear, setAcademicYear] = useState('');
    const [semester, setSemester] = useState('Ganjil');
    const [mappings, setMappings] = useState({});
    const [exceptions, setExceptions] = useState({});
    const [homeroomAssignments] = useState([]);

    const loadSetup = async () => {
        setIsLoading(true);
        setLoadError('');

        try {
            const result = await getPromotionSetup();
            setSetup(result);
            setMappings(createInitialMappings(result));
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
                    {currentStep === 1 ? (
                        <AcademicYearStep
                            academicYear={academicYear}
                            semester={semester}
                            currentConfig={setup.config}
                            onAcademicYearChange={setAcademicYear}
                            onSemesterChange={setSemester}
                            onNext={() => setCurrentStep(2)}
                        />
                    ) : (
                        <ClassMappingStep
                            classes={setup.classes}
                            students={setup.students}
                            mappings={mappings}
                            exceptions={exceptions}
                            unresolvedCount={preview?.summary.unresolved ?? 0}
                            onClassMappingChange={handleClassMappingChange}
                            onStudentExceptionChange={handleStudentExceptionChange}
                            onBack={() => setCurrentStep(1)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClassPromotionMobile;
