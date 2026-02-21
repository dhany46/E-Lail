import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/auth/AuthContext';
import { getStudentsByClassName } from '@/services/studentDataService';
import { sendMessage, getTeacherMessages, deleteMessage } from '@/services/messageService';
import { formatToTitleCase } from '@/utils/textUtils';

import ReactDOM from 'react-dom';

const MessageModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Form State
    const [targetType, setTargetType] = useState('class'); // 'class' or 'student'
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [messageContent, setMessageContent] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState(null);

    // History State
    const [sentMessages, setSentMessages] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    // Load Students on Mount (if class teacher)
    useEffect(() => {
        if (user?.class && isOpen) {
            const loadStudents = async () => {
                setLoading(true);
                const { students: data } = await getStudentsByClassName(user.class, { limit: 1000 });
                setStudents(data);
                setLoading(false);
            };
            loadStudents();
        }
    }, [user, isOpen]);

    // Load sent messages
    const loadHistory = useCallback(async () => {
        const teacherId = user?.id || user?.uid;
        if (!teacherId) return;
        setLoadingHistory(true);
        const msgs = await getTeacherMessages(teacherId);
        setSentMessages(msgs);
        setLoadingHistory(false);
    }, [user]);

    useEffect(() => {
        if (isOpen) {
            loadHistory();
        }
    }, [isOpen, loadHistory]);

    // Body class logic for preventing background scroll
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

    // Reset state on close
    useEffect(() => {
        if (!isOpen) {
            setConfirmDeleteId(null);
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
            content: formatToTitleCase(messageContent),
            student_name: studentName
        });

        setSending(false);

        if (result.success) {
            setToast({ type: 'success', message: 'Pesan berhasil dikirim!' });
            loadHistory();
            setMessageContent('');
            setTimeout(() => setToast(null), 3000);
        } else {
            setToast({ type: 'error', message: 'Gagal mengirim pesan' });
        }
    };

    const handleDelete = async (msgId) => {
        setDeletingId(msgId);
        const result = await deleteMessage(msgId);
        if (result.success) {
            setSentMessages(prev => prev.filter(m => m.id !== msgId));
            setToast({ type: 'success', message: 'Pesan berhasil dihapus' });
            setTimeout(() => setToast(null), 2000);
        } else {
            setToast({ type: 'error', message: 'Gagal menghapus pesan' });
            setTimeout(() => setToast(null), 2000);
        }
        setDeletingId(null);
        setConfirmDeleteId(null);
    };

    // Filter students for search
    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    // Filter messages based on currently selected target
    const currentMessages = sentMessages.filter(msg => {
        if (targetType === 'class') {
            return msg.target_type === 'class';
        } else {
            return msg.target_type === 'student' && msg.target_id === selectedStudentId;
        }
    });

    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop with clearer blur */}
            <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity duration-300"
                onClick={onClose}
            />

            {/* Modal Content - Refined Border Radius and Depth */}
            <div className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden border border-slate-100 flex flex-col max-h-[90vh] animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 ease-out">
                {/* Clean Header */}
                <div className="bg-white px-6 pt-7 pb-4 flex justify-between items-center relative z-10 shrink-0 border-b border-slate-50">
                    <div className="flex items-center gap-4">
                        <div className="size-11 rounded-2xl bg-indigo-50/50 flex items-center justify-center border border-indigo-100/50 shadow-sm">
                            <span className="material-symbols-outlined text-indigo-500 text-xl filled">auto_awesome</span>
                        </div>
                        <div>
                            <h3 className="font-extrabold text-slate-800 text-lg tracking-tight leading-none">Motivasi Siswa</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em] mt-1.5 opacity-80">Berikan Dukungan Positif</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="size-9 rounded-full bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition-all active:scale-90 text-slate-400 hover:text-slate-600 border border-slate-100/50 shadow-sm mb-auto"
                    >
                        <span className="material-symbols-outlined text-lg font-bold">close</span>
                    </button>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1 overscroll-contain">
                    {/* Professional Segmented Control Tabs */}
                    <div className="space-y-3">
                        <div className="bg-slate-100/60 p-1.5 rounded-[1.25rem] flex relative border border-slate-200/40">
                            <button
                                onClick={() => { setTargetType('class'); setSelectedStudentId(''); }}
                                className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 rounded-[1rem] text-[11px] font-bold transition-all duration-300 relative z-10 ${targetType === 'class'
                                    ? 'bg-white text-indigo-600 shadow-md shadow-indigo-100/50 ring-1 ring-slate-200/30'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                <span className={`material-symbols-outlined text-[17px] ${targetType === 'class' ? 'filled' : ''}`}>groups</span>
                                Semua Siswa
                            </button>
                            <button
                                onClick={() => setTargetType('student')}
                                className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 rounded-[1rem] text-[11px] font-bold transition-all duration-300 relative z-10 ${targetType === 'student'
                                    ? 'bg-white text-indigo-600 shadow-md shadow-indigo-100/50 ring-1 ring-slate-200/30'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                <span className={`material-symbols-outlined text-[17px] ${targetType === 'student' ? 'filled' : ''}`}>person</span>
                                Pilih Siswa
                            </button>
                        </div>
                        <p className="px-1 text-[10px] text-slate-400 font-medium italic leading-relaxed text-center opacity-70">
                            {targetType === 'class'
                                ? 'Pesan akan terkirim ke dashboard seluruh siswa di kelas Anda.'
                                : 'Pilih salah satu siswa untuk mengirimkan pesan dukungan pribadi.'}
                        </p>
                    </div>

                    {/* Student Selector - Minimalist & Clean */}
                    {targetType === 'student' && (
                        <div className="space-y-2.5 animate-in fade-in slide-in-from-top-4 duration-300 border-t border-slate-50 pt-4">
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-lg group-focus-within:text-indigo-500 transition-colors">search</span>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari nama siswa..."
                                    className="w-full pl-11 pr-5 py-3 rounded-[1.1rem] bg-slate-50 border-2 border-transparent text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-100/50 focus:bg-white transition-all placeholder:font-medium placeholder:text-slate-400"
                                />
                            </div>
                            <div className="max-h-[160px] overflow-y-auto pr-2 space-y-1.5 custom-scrollbar bg-slate-50/30 p-2 rounded-[1.1rem] border border-slate-100">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-6 gap-3">
                                        <div className="size-5 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
                                        <p className="text-[10px] font-bold text-slate-400 tracking-wider">MENGAMBIL DATA...</p>
                                    </div>
                                ) : filteredStudents.length > 0 ? (
                                    filteredStudents.map(student => {
                                        const isSelected = selectedStudentId === student.id;
                                        return (
                                            <div
                                                key={student.id}
                                                onClick={() => setSelectedStudentId(student.id)}
                                                className={`flex items-center gap-3 p-2 rounded-[0.9rem] border transition-all cursor-pointer ${isSelected
                                                    ? 'bg-indigo-50/80 border-indigo-100 shadow-sm ring-1 ring-indigo-200/30'
                                                    : 'bg-white border-transparent hover:bg-slate-50/50 hover:border-slate-200/50'
                                                    }`}
                                            >
                                                <div className={`size-9 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 shadow-sm border ${isSelected ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-slate-100 text-slate-400 border-slate-200'
                                                    }`}>
                                                    {student.photo || student.avatar ? (
                                                        <img src={student.photo || student.avatar} alt={student.name} className="size-full rounded-full object-cover" />
                                                    ) : (
                                                        student.name.substring(0, 2).toUpperCase()
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-[12.5px] font-bold truncate ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>
                                                        {student.name}
                                                    </p>
                                                </div>
                                                {isSelected && (
                                                    <div className="size-5 bg-indigo-500 rounded-full flex items-center justify-center shadow-md shadow-indigo-200">
                                                        <span className="material-symbols-outlined text-white text-[13px] font-black">check</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-6 text-slate-300 italic">
                                        <span className="material-symbols-outlined text-2xl mb-1 opacity-40">person_off</span>
                                        <p className="text-[10px] font-medium uppercase tracking-widest">Tidak ditemukan</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Minimalist History Log */}
                    {((targetType === 'student' && selectedStudentId) || targetType === 'class') && (
                        <div className="space-y-3.5 animate-in fade-in duration-500 border-t border-slate-50 pt-4">
                            <div className="flex items-center justify-between px-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.12em] opacity-80 shrink-0">
                                    {targetType === 'class' ? 'Riwayat Pesan Kelas' : `Pesan untuk ${students.find(s => s.id === selectedStudentId)?.name?.split(' ')[0] || 'Siswa'}`}
                                </label>
                                {currentMessages.length > 0 && (
                                    <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[9px] font-black border border-slate-200/50 shrink-0 ml-2">{currentMessages.length} Pesan</span>
                                )}
                            </div>

                            {currentMessages.length > 0 ? (
                                <div className="max-h-[180px] overflow-y-auto custom-scrollbar pr-2.5 space-y-2.5">
                                    {currentMessages.map(msg => {
                                        const isDeleting = deletingId === msg.id;
                                        const isConfirming = confirmDeleteId === msg.id;

                                        return (
                                            <div
                                                key={msg.id}
                                                className={`group rounded-[1.1rem] border p-3.5 transition-all duration-300 ${isDeleting ? 'opacity-30 scale-95 blur-[1px]' : 'opacity-100 hover:border-slate-200 hover:shadow-sm'} ${isConfirming ? 'border-rose-200 bg-rose-50/30' : 'border-slate-50 bg-slate-50/40'}`}
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="size-1.5 rounded-full bg-indigo-400 opacity-40"></div>
                                                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{formatDate(msg.created_at)}</span>
                                                    </div>

                                                    <div className="transition-all">
                                                        {isConfirming ? (
                                                            <div className="flex items-center gap-1 animate-in slide-in-from-right-2 duration-300">
                                                                <button
                                                                    onClick={() => handleDelete(msg.id)}
                                                                    disabled={isDeleting}
                                                                    className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[7px] font-black uppercase active:scale-95 transition-all shadow-sm shadow-rose-200"
                                                                >
                                                                    Hapus
                                                                </button>
                                                                <button
                                                                    onClick={() => setConfirmDeleteId(null)}
                                                                    className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[7px] font-black uppercase active:scale-95 transition-all"
                                                                >
                                                                    Batal
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => setConfirmDeleteId(msg.id)}
                                                                className="size-7 rounded-full text-slate-400/60 hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-90 flex items-center justify-center border border-transparent hover:border-rose-100"
                                                                title="Hapus Pesan"
                                                            >
                                                                <span className="material-symbols-outlined text-[12px]">
                                                                    delete
                                                                </span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                <p className="text-xs text-slate-600 font-medium leading-relaxed pr-1">
                                                    {msg.content}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-5 px-4 bg-slate-50/40 rounded-[1.1rem] border border-dashed border-slate-200">
                                    <p className="text-[10px] text-slate-400 font-medium italic">Belum ada riwayat pesan untuk {targetType === 'class' ? 'seluruh kelas' : 'siswa ini'}.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Integrated Message Input */}
                    <div className="space-y-3 border-t border-slate-50 pt-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.12em] ml-1 opacity-80">
                            {targetType === 'class' ? 'Kirim Pesan ke Seluruh Kelas' : `Kirim Pesan ke ${students.find(s => s.id === selectedStudentId)?.name || 'Siswa'}`}
                        </label>
                        <div className="relative group">
                            <textarea
                                rows={3}
                                value={messageContent}
                                onChange={(e) => setMessageContent(e.target.value)}
                                placeholder={`Tulis pesan penyemangat untuk ${targetType === 'class' ? 'Semua Siswa' : (students.find(s => s.id === selectedStudentId)?.name || 'Siswa')}...`}
                                className="w-full p-4.5 rounded-[1.25rem] bg-slate-50/80 border-2 border-transparent focus:border-indigo-100/50 font-medium text-slate-700 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-0 focus:bg-white transition-all duration-300 resize-none shadow-inner"
                            />
                            <div className="absolute bottom-3 right-3 opacity-20 group-focus-within:opacity-40 transition-opacity">
                                <span className="material-symbols-outlined text-indigo-500 text-lg">auto_awesome</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Refined Footer Actions */}
                <div className="p-6 pt-3 bg-white/80 backdrop-blur-sm border-t border-slate-50">
                    <button
                        onClick={handleSend}
                        disabled={sending}
                        className="w-full py-4 bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 text-white rounded-[1.25rem] font-bold text-xs uppercase tracking-[0.12em] shadow-[0_12px_30px_-5px_rgba(99,102,241,0.3)] active:scale-[0.97] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-60 disabled:scale-100 hover:shadow-[0_15px_35px_-5px_rgba(99,102,241,0.4)] hover:-translate-y-0.5 border-t border-white/20"
                    >
                        {sending ? (
                            <>
                                <div className="size-3.5 border-[2.5px] border-white/30 border-t-white rounded-full animate-spin"></div>
                                <span>Mengirim...</span>
                            </>
                        ) : (
                            <>
                                <span>Kirim Sekarang</span>
                                <span className="material-symbols-outlined text-[17px] filled">send</span>
                            </>
                        )}
                    </button>

                    {toast && (
                        <div className={`mt-4 text-center text-[10px] font-black py-3.5 rounded-[1.1rem] uppercase tracking-[0.1em] shadow-sm animate-in slide-in-from-bottom-3 duration-500 ${toast.type === 'error' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                            {toast.message}
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default MessageModal;
