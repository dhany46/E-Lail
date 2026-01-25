import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';
import { sendMessage } from '@/services/messageService';
import Toast from '@/components/ui/feedback/Toast';

const MessageModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Form State
    const [targetType, setTargetType] = useState('class'); // 'class' or 'student'
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [messageContent, setMessageContent] = useState('');
    const [searchQuery, setSearchQuery] = useState(''); // New: Search state
    const [toast, setToast] = useState(null);

    // Load Students on Mount (if class teacher)
    useEffect(() => {
        const loadStudents = async () => {
            if (user?.class && isOpen) {
                setLoading(true);
                const data = await getStudentsByClassName(user.class);
                setStudents(data);
                setLoading(false);
            }
        };
        loadStudents();
    }, [user, isOpen]);

    // Cleanup on close
    useEffect(() => {
        if (!isOpen) {
            // Optional: reset state on close if desired, 
            // but keeping it might be nice if user accidentally closes it.
            // For now, we reset only on successful send.
        }
    }, [isOpen]);

    const handleSend = async () => {
        if (!messageContent.trim()) {
            setToast({ type: 'error', message: 'Tulis pesan terlebih dahulu' });
            return;
        }

        if (targetType === 'student' && !selectedStudentId) {
            setToast({ type: 'error', message: 'Pilih siswa penerima' });
            return;
        }

        setSending(true);

        const targetId = targetType === 'class' ? user.class : selectedStudentId;
        const studentName = targetType === 'student' ? students.find(s => s.id === selectedStudentId)?.name : null;

        const result = await sendMessage({
            teacher_id: user.id || user.uid,
            target_type: targetType,
            target_id: targetId,
            content: messageContent,
            student_name: studentName
        });

        setSending(false);

        if (result.success) {
            setToast({ type: 'success', message: 'Pesan berhasil dikirim!' });
            setTimeout(() => {
                setMessageContent('');
                setTargetType('class');
                setSelectedStudentId('');
                setSearchQuery('');
                onClose();
            }, 1000);
        } else {
            setToast({ type: 'error', message: 'Gagal mengirim pesan' });
        }
    };

    // Filter students for search
    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden border border-indigo-50 flex flex-col max-h-[85vh] animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 cubic-bezier(0.32, 0.72, 0, 1)">
                {/* Header */}
                <div className="bg-white p-5 pt-6 pb-2 flex justify-between items-center relative z-10 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-2xl bg-indigo-50 flex items-center justify-center">
                            <span className="material-symbols-outlined text-indigo-500 text-xl">volunteer_activism</span>
                        </div>
                        <div>
                            <h3 className="font-black text-gray-800 text-lg leading-none">Kirim Pesan</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Semangati Siswa</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="size-8 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors active:scale-90">
                        <span className="material-symbols-outlined text-gray-400 text-lg font-bold">close</span>
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="p-5 pt-2 space-y-4 overflow-y-auto custom-scrollbar">

                    {/* Recipient Tabs */}
                    <div className="bg-gray-50 p-1.5 rounded-2xl flex relative">
                        <button
                            onClick={() => { setTargetType('class'); setSelectedStudentId(''); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all relative z-10 ${targetType === 'class'
                                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5'
                                : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <span className={`material-symbols-outlined text-lg ${targetType === 'class' ? 'filled' : ''}`}>groups</span>
                            Semua Siswa
                        </button>
                        <button
                            onClick={() => setTargetType('student')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all relative z-10 ${targetType === 'student'
                                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5'
                                : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <span className={`material-symbols-outlined text-lg ${targetType === 'student' ? 'filled' : ''}`}>person</span>
                            Pilih Siswa
                        </button>
                    </div>

                    {/* Student Selector List (Only shown when 'student' is active) */}
                    {targetType === 'student' && (
                        <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
                            {/* Search Input */}
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400 text-lg">search</span>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari nama siswa..."
                                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-xs font-bold text-gray-700 focus:outline-none focus:border-indigo-300 focus:bg-white transition-all placeholder:font-medium"
                                />
                            </div>

                            {/* Scrollable List */}
                            <div className="max-h-[180px] overflow-y-auto pr-1 space-y-1.5 custom-scrollbar bg-gray-50/50 p-1.5 rounded-xl border border-gray-100">
                                {loading ? (
                                    <p className="text-center text-xs text-gray-400 py-4">Memuat siswa...</p>
                                ) : filteredStudents.length > 0 ? (
                                    filteredStudents.map(student => {
                                        const isSelected = selectedStudentId === student.id;
                                        return (
                                            <div
                                                key={student.id}
                                                onClick={() => setSelectedStudentId(student.id)}
                                                className={`flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer ${isSelected
                                                    ? 'bg-indigo-50 border-indigo-200 shadow-sm'
                                                    : 'bg-white border-transparent hover:border-gray-200'
                                                    }`}
                                            >
                                                {/* Mini Avatar */}
                                                <div className={`size-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-400'
                                                    }`}>
                                                    {student.photo || student.avatar ? (
                                                        <img src={student.photo || student.avatar} alt={student.name} className="size-full rounded-full object-cover" />
                                                    ) : (
                                                        student.name.substring(0, 2).toUpperCase()
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-xs font-bold truncate ${isSelected ? 'text-indigo-900' : 'text-gray-700'}`}>
                                                        {student.name}
                                                    </p>
                                                </div>

                                                {isSelected && (
                                                    <span className="material-symbols-outlined text-indigo-500 text-lg">check_circle</span>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-center text-[10px] text-gray-400 py-4">Siswa tidak ditemukan</p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Message Input */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Isi Pesan</label>
                        <div className="relative">
                            <textarea
                                rows={4}
                                value={messageContent}
                                onChange={(e) => setMessageContent(e.target.value)}
                                placeholder={`Tulis pesan untuk ${targetType === 'class' ? 'Semua Siswa' : (students.find(s => s.id === selectedStudentId)?.name || 'Siswa')}...`}
                                className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-indigo-500/20 font-medium text-gray-700 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-0 focus:bg-white transition-all resize-none shadow-inner"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button
                            onClick={handleSend}
                            disabled={sending}
                            className="w-full py-4 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-indigo-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:scale-100"
                        >
                            {sending ? (
                                <>
                                    <span className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    <span>Mengirim...</span>
                                </>
                            ) : (
                                <>
                                    <span>Kirim Sekarang</span>
                                    <span className="material-symbols-outlined text-lg">send</span>
                                </>
                            )}
                        </button>
                    </div>

                    {toast && (
                        <div className={`text-center text-[10px] font-black py-3 rounded-xl uppercase tracking-wide animate-in slide-in-from-bottom-2 ${toast.type === 'error' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                            {toast.message}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessageModal;
