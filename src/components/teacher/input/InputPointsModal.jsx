import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';
import { clearLeaderboardCache } from '@/services/leaderboardService';
import Toast from '@/components/ui/feedback/Toast';

const InputPointsModal = ({ isOpen, onClose, preSelectedStudent = null }) => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [type, setType] = useState('prestasi'); // 'prestasi' | 'pelanggaran'
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [description, setDescription] = useState('');
    const [points, setPoints] = useState(''); // String for input, convert to number
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState(null);

    // Load Students
    useEffect(() => {
        if (user?.class && isOpen) {
            const loadStudents = async () => {
                setLoading(true);
                setLoading(true);
                const { students: data } = await getStudentsByClassName(user.class, { limit: 1000 });
                setStudents(data);
                setLoading(false);
            };
            loadStudents();
        }
    }, [user, isOpen]);

    // Auto-select preSelectedStudent when provided
    useEffect(() => {
        if (preSelectedStudent && isOpen) {
            setSelectedStudentId(preSelectedStudent.id);
            setSearchQuery(preSelectedStudent.name);
        }
    }, [preSelectedStudent, isOpen]);

    // Body class for scroll lock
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

    const formatPoints = (val) => {
        // Enforce number
        return val.replace(/[^0-9]/g, '');
    };

    const handlePointChange = (e) => {
        setPoints(formatPoints(e.target.value));
    };

    const handleSubmit = async () => {
        if (submitting) return;

        // Validation
        if (!selectedStudentId) {
            setToast({ type: 'error', message: 'Pilih siswa terlebih dahulu' });
            return;
        }
        if (!description.trim()) {
            setToast({ type: 'error', message: 'Isi keterangan nilai' });
            return;
        }
        if (!points || parseInt(points) <= 0) {
            setToast({ type: 'error', message: 'Poin harus lebih dari 0' });
            return;
        }

        setSubmitting(true);

        try {
            const pointValue = parseInt(points);
            const finalPoints = type === 'prestasi' ? pointValue : -pointValue;
            // Use local date (not UTC) to avoid timezone issues
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            const student = students.find(s => s.id === selectedStudentId);

            if (!student) throw new Error("Student not found");

            // Direct Insert using Supabase Client logic
            const { supabase } = await import('@/lib/supabaseClient');

            const { error } = await supabase.from('activities').insert({
                student_id: student.id,
                type: type === 'prestasi' ? 'Prestasi' : 'Pelanggaran',
                title: type === 'prestasi' ? 'Prestasi' : 'Pelanggaran',
                detail: description,
                points: finalPoints,
                status: 'Disetujui', // Auto-approve manual input
                activity_date: today,
                submitted_at: new Date().toISOString(),
                metadata: {
                    icon_type: type === 'prestasi' ? 'emoji_events' : 'warning',
                    manual_input: true,
                    teacher_id: user.id
                }
            });

            if (error) throw error;

            setToast({ type: 'success', message: 'Nilai berhasil disimpan!' });
            clearLeaderboardCache(); // Invalidate so leaderboard reflects new points

            setTimeout(() => {
                // Reset form
                setDescription('');
                setPoints('');
                setSelectedStudentId('');
                setSearchQuery('');
                onClose();
            }, 1000);

        } catch (e) {
            console.error('Error submitting points:', e);
            setToast({ type: 'error', message: 'Gagal menyimpan nilai' });
        } finally {
            setSubmitting(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-indigo-50 flex flex-col max-h-[85vh] animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">

                {/* Header */}
                <div className="bg-white px-4 pt-5 pb-3 border-b border-indigo-50/50 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-2">
                        <div className="size-9 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                            <span className="material-symbols-outlined text-indigo-500 text-lg">edit_note</span>
                        </div>
                        <div>
                            <h3 className="font-black text-gray-800 text-base leading-none">Input Nilai</h3>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">TAMBAHAN / PENGURANGAN POIN</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="size-7 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-400">
                        <span className="material-symbols-outlined text-base font-bold">close</span>
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 overflow-y-auto custom-scrollbar flex-1 space-y-3">

                    {/* Type Toggle */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setType('prestasi')}
                            className={`flex-1 py-2.5 rounded-xl border-2 flex flex-col items-center gap-0.5 transition-all ${type === 'prestasi'
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                                : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
                                }`}
                        >
                            <span className={`material-symbols-outlined text-xl ${type === 'prestasi' ? 'filled' : ''}`}>emoji_events</span>
                            <span className="text-[9px] font-black uppercase tracking-wider">Prestasi</span>
                        </button>
                        <button
                            onClick={() => setType('pelanggaran')}
                            className={`flex-1 py-2.5 rounded-xl border-2 flex flex-col items-center gap-0.5 transition-all ${type === 'pelanggaran'
                                ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm'
                                : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
                                }`}
                        >
                            <span className={`material-symbols-outlined text-xl ${type === 'pelanggaran' ? 'filled' : ''}`}>warning</span>
                            <span className="text-[9px] font-black uppercase tracking-wider">Pelanggaran</span>
                        </button>
                    </div>

                    {/* Student Select (Always Visible) */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 block">Pilih Siswa</label>
                        <div className="relative group">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400 text-lg group-focus-within:text-indigo-500 transition-colors">search</span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama siswa..."
                                className="w-full pl-9 pr-4 py-3 rounded-xl bg-white border-2 border-gray-100 text-xs font-bold text-gray-700 focus:outline-none focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50 transition-all placeholder:font-medium placeholder:text-gray-400"
                            />
                        </div>

                        <div className="max-h-[150px] overflow-y-auto pr-1 space-y-1.5 custom-scrollbar bg-gray-50/50 p-1.5 rounded-xl border border-gray-100/50">
                            {loading ? (
                                <div className="flex justify-center py-4"><div className="animate-spin size-5 border-2 border-indigo-500 border-t-transparent rounded-full"></div></div>
                            ) : filteredStudents.length > 0 ? (
                                filteredStudents.map(student => (
                                    <div
                                        key={student.id}
                                        onClick={() => setSelectedStudentId(student.id)}
                                        className={`flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer ${selectedStudentId === student.id
                                            ? 'bg-indigo-50 border-indigo-200 shadow-sm ring-1 ring-indigo-200'
                                            : 'bg-white border-transparent hover:border-gray-200'
                                            }`}
                                    >
                                        <div className={`size-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm ${selectedStudentId === student.id ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-400'}`}>
                                            {student.photo || student.avatar ? <img src={student.photo || student.avatar} className="size-full rounded-full object-cover" /> : student.name.substring(0, 2)}
                                        </div>
                                        <p className={`text-xs font-bold truncate flex-1 ${selectedStudentId === student.id ? 'text-indigo-900' : 'text-gray-700'}`}>{student.name}</p>
                                        {selectedStudentId === student.id && <span className="material-symbols-outlined text-indigo-500 text-lg">check_circle</span>}
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-[10px] text-gray-400 py-3">Tidak ada siswa</p>
                            )}
                        </div>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-2.5">
                        <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Keterangan</label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder={type === 'prestasi' ? 'Mis: Juara 1 Lomba Adzan' : 'Mis: Terlambat Datang'}
                                className="w-full p-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-indigo-500/10 font-medium text-gray-700 text-xs focus:outline-none focus:ring-0 focus:bg-white transition-all shadow-inner placeholder:text-gray-400"
                            />
                        </div>
                        <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Poin {type === 'prestasi' ? '(+)' : '(-)'}</label>
                            <input
                                type="tel"
                                value={points}
                                onChange={handlePointChange}
                                placeholder="0"
                                className={`w-full p-3 rounded-xl border-2 font-black text-base focus:outline-none focus:ring-0 transition-all shadow-inner ${type === 'prestasi'
                                    ? 'bg-emerald-50/50 border-emerald-100 text-emerald-600 focus:bg-emerald-50 focus:border-emerald-200'
                                    : 'bg-rose-50/50 border-rose-100 text-rose-600 focus:bg-rose-50 focus:border-rose-200'
                                    }`}
                            />
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-4 bg-white border-t border-indigo-50 mt-auto">
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="w-full py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-indigo-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:scale-100 hover:shadow-indigo-300 hover:-translate-y-0.5"
                    >
                        {submitting ? (
                            <>
                                <span className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                <span>Menyimpan...</span>
                            </>
                        ) : (
                            <>
                                <span>Simpan Nilai</span>
                                <span className="material-symbols-outlined text-lg">save</span>
                            </>
                        )}
                    </button>
                    {toast && (
                        <div className={`mt-3 text-center text-[10px] font-black py-3 rounded-xl uppercase tracking-wide animate-in slide-in-from-bottom-2 ${toast.type === 'error' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                            {toast.message}
                        </div>
                    )}
                </div>

            </div>
        </div>,
        document.body
    );
};

export default InputPointsModal;
