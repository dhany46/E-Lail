import React, { useState, useEffect } from 'react';
import { IoArrowBack, IoAdd, IoTrash, IoCreateOutline, IoCheckmarkCircle, IoInformationCircle } from "react-icons/io5";
import { useNavigate } from 'react-router-dom';
import { ConfigRepositorySync } from '../../../services/storage/repositories/configRepository';
import { useToast } from '../../../context/ui/ToastContext';

const NotificationMobile = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const [messages, setMessages] = useState([]);
    const [config, setConfig] = useState({ speed: 30 });
    const [isAddMode, setIsAddMode] = useState(false);
    const [editingIndex, setEditingIndex] = useState(null);
    const [inputText, setInputText] = useState('');

    useEffect(() => {
        const savedMessages = ConfigRepositorySync.getBroadcastMessages();
        const savedConfig = ConfigRepositorySync.getBroadcastConfig();
        setMessages(savedMessages || []);
        setConfig(savedConfig);
    }, []);

    const handleSpeedChange = (newSpeed) => {
        const newConfig = { ...config, speed: newSpeed };
        setConfig(newConfig);
        ConfigRepositorySync.saveBroadcastConfig(newConfig);

        let label = 'Normal';
        if (newSpeed === 50) label = 'Lambat';
        if (newSpeed === 20) label = 'Cepat';

        toast.success(`Kecepatan diatur ke ${label}`);
    };

    const handleSave = () => {
        if (!inputText.trim()) {
            toast.error('Pesan tidak boleh kosong');
            return;
        }

        let newMessages;
        if (editingIndex !== null) {
            newMessages = [...messages];
            newMessages[editingIndex] = inputText.trim();
        } else {
            newMessages = [...messages, inputText.trim()];
        }

        setMessages(newMessages);
        ConfigRepositorySync.saveBroadcastMessages(newMessages);

        // Trigger storage event for same-window updates
        window.dispatchEvent(new Event('storage'));

        toast.success(editingIndex !== null ? 'Pesan diperbarui' : 'Pesan ditambahkan');
        resetForm();
    };

    const handleDelete = (index) => {
        if (window.confirm('Hapus pesan ini?')) {
            const newMessages = messages.filter((_, i) => i !== index);
            setMessages(newMessages);
            ConfigRepositorySync.saveBroadcastMessages(newMessages);
            toast.success('Pesan dihapus');
        }
    };

    const startEdit = (index) => {
        setEditingIndex(index);
        setInputText(messages[index]);
        setIsAddMode(true);
    };

    const resetForm = () => {
        setIsAddMode(false);
        setEditingIndex(null);
        setInputText('');
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <div className="p-5 space-y-4">
                {/* Info Card */}
                <div className="bg-blue-600 rounded-2xl p-4 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-1">
                            <IoInformationCircle size={20} />
                            <h3 className="font-bold text-sm">Informasi Broadcast</h3>
                        </div>
                        <p className="text-[11px] text-blue-100 opacity-90 leading-relaxed">
                            Pesan yang Anda buat di sini akan tampil sebagai running text (teks berjalan) di dashboard semua siswa.
                        </p>
                    </div>
                    <div className="absolute -right-4 -bottom-4 size-24 bg-white/10 rounded-full blur-2xl"></div>
                </div>

                {/* Speed Settings */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">speed</span>
                        ATUR KECEPATAN
                    </h4>
                    <div className="flex gap-2">
                        {[
                            { label: 'Lambat', value: 50, icon: 'timer_3' },
                            { label: 'Normal', value: 30, icon: 'timer' },
                            { label: 'Cepat', value: 20, icon: 'bolt' }
                        ].map((s) => (
                            <button
                                key={s.value}
                                onClick={() => handleSpeedChange(s.value)}
                                className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all active:scale-95 ${config.speed === s.value
                                    ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm'
                                    : 'bg-white border-slate-100 text-slate-400 opacity-60'
                                    }`}
                            >
                                <span className={`material-symbols-outlined notranslate text-lg ${config.speed === s.value ? 'text-blue-500' : 'text-slate-300'}`}>
                                    {s.icon}
                                </span>
                                <span className="text-[10px] font-bold uppercase tracking-tight">{s.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Add Section */}
                {!isAddMode ? (
                    <button
                        onClick={() => setIsAddMode(true)}
                        className="w-full h-14 bg-white border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center gap-2 text-slate-400 font-bold text-sm active:scale-[0.98] transition-all"
                    >
                        <IoAdd size={20} />
                        Tambah Pesan Baru
                    </button>
                ) : (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                            {editingIndex !== null ? 'EDIT PESAN' : 'PESAN BARU'}
                        </label>
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Tuliskan pesan broadcast..."
                            className="w-full min-h-[100px] p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none font-medium"
                        />
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <button
                                onClick={resetForm}
                                className="h-11 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm active:scale-95 transition-all"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleSave}
                                className="h-11 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-100 active:scale-95 transition-all"
                            >
                                Simpan
                            </button>
                        </div>
                    </div>
                )}

                {/* List Section */}
                <div className="space-y-3">
                    <h4 className="px-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">Daftar Pesan ({messages.length})</h4>

                    {messages.length === 0 ? (
                        <div className="bg-white rounded-2xl p-10 flex flex-col items-center justify-center text-center border border-slate-100">
                            <div className="size-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-4">
                                <IoInformationCircle size={32} />
                            </div>
                            <p className="text-slate-400 text-xs font-medium">Belum ada pesan yang dibuat</p>
                        </div>
                    ) : (
                        messages.map((msg, index) => (
                            <div key={index} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col gap-3 group">
                                <p className="text-[13px] text-slate-700 font-medium leading-relaxed italic border-l-4 border-blue-500 pl-3">
                                    "{msg}"
                                </p>
                                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-50">
                                    <button
                                        onClick={() => startEdit(index)}
                                        className="size-9 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center hover:bg-blue-50 hover:text-blue-600 transition-colors active:scale-90"
                                    >
                                        <IoCreateOutline size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(index)}
                                        className="size-9 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors active:scale-90"
                                    >
                                        <IoTrash size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="pt-4 text-center">
                    <p className="text-[10px] text-slate-400 font-medium px-4">
                        Pesan akan otomatis muncul di halaman depan siswa secara berurutan.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NotificationMobile;
