import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { formatToTitleCase } from '@/utils/textUtils';
import ModernTimePicker from './ModernTimePicker';

const EditActivityModal = ({ isOpen, onClose, activity, onSave }) => {
    const [formData, setFormData] = useState({});
    const [isVisible, setIsVisible] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setIsVisible(true));
            if (activity) {
                const activityId = activity.id;
                const parts = activityId.split('-');
                const type = parts[3];

                if (type === 'prayer') {
                    const titleParts = activity.title.split(' ');
                    const prayerKey = titleParts[1]?.toLowerCase() || 'subuh';
                    const defaultTimes = { subuh: '04:45', zuhur: '12:15', asar: '15:30', magrib: '18:10', isya: '19:25' };
                    const defaultTime = defaultTimes[prayerKey] || '12:00';
                    const isCongregation = activity.subtitle?.includes('berjamaah') || false;
                    const timeMatch = activity.subtitle?.match(/(\d{1,2}:\d{2})/);
                    setFormData({ type: 'prayer', time: timeMatch ? timeMatch[1] : defaultTime, isCongregation });
                } else if (type === 'tadarus') {
                    const subtype = parts[4];
                    if (subtype === 'quran') {
                        const subtitleParts = activity.subtitle?.split('•') || [];
                        const surah = subtitleParts[0]?.replace('Surat ', '').trim() || '';
                        const ayatMatch = subtitleParts[1]?.match(/Ayat (\d+) - (\d+)/);
                        setFormData({ type: 'quran', surah, ayatStart: ayatMatch ? ayatMatch[1] : '', ayatEnd: ayatMatch ? ayatMatch[2] : '' });
                    } else if (subtype === 'hijrati') {
                        const jilidMatch = activity.subtitle?.match(/Jilid (\S+)/);
                        const pageMatch = activity.subtitle?.match(/Halaman (\S+)/);
                        setFormData({ type: 'hijrati', jilid: jilidMatch ? jilidMatch[1] : '', page: pageMatch ? pageMatch[1] : '' });
                    }
                } else if (type === 'additional') {
                    setFormData({ type: 'additional', note: activity.subtitle || '' });
                } else if (type === 'literacy') {
                    const subtitleParts = activity.subtitle?.split('•') || [];
                    const title = subtitleParts[0]?.trim() || '';
                    const pageMatch = subtitleParts[1]?.match(/Halaman (\S+)/);
                    setFormData({ type: 'literacy', title, page: pageMatch ? pageMatch[1] : '' });
                } else if (type === 'note') {
                    setFormData({ type: 'note', notes: activity.subtitle || '' });
                }
            }
        } else {
            setIsVisible(false);
            setFormData({});
        }
    }, [isOpen, activity]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const success = await onSave(activity.id, formData);
            if (success) onClose();
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen || !activity) return null;

    const getActivityType = () => {
        const parts = activity.id.split('-');
        return parts[3];
    };
    const activityType = getActivityType();

    return createPortal(
        <div
            className={`fixed inset-0 z-[200] flex items-center justify-center p-6 transition-all duration-300 ${isVisible ? 'bg-black/60 backdrop-blur-md' : 'bg-black/0 pointer-events-none'}`}
            onClick={onClose}
        >
            <div
                className={`w-full max-w-[340px] bg-white rounded-[2rem] transition-all duration-300 shadow-2xl overflow-hidden flex flex-col ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50 bg-white">
                    <button onClick={onClose} className="text-rose-500 font-bold text-sm hover:opacity-70 transition-opacity">Batal</button>
                    <h3 className="text-[15px] font-extrabold text-slate-800">Edit Aktivitas</h3>
                    <div className="w-10"></div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-5 overflow-y-auto flex-1 scrollbar-hide">
                    {/* Activity Title Display */}
                    <div className="flex items-center gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className={`size-8 rounded-lg ${activity.bg} flex items-center justify-center shrink-0`}>
                            <span className={`${activity.color} text-xs`}>{activity.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-extrabold text-slate-800 text-[13px] truncate">{formatToTitleCase(activity.title)}</h4>
                            <span className="text-[9px] text-slate-400 font-bold">{activity.category}</span>
                        </div>
                    </div>

                    {/* Dynamic Form Fields */}
                    {activityType === 'prayer' && (
                        <div className="space-y-3.5">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Waktu Salat</label>
                                <ModernTimePicker value={formData.time || ''} onChange={(val) => setFormData({ ...formData, time: val })} />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Cara Salat</label>
                                <div className="flex bg-slate-50 p-1 rounded-xl gap-1 border border-slate-100">
                                    <button type="button" className={`flex-1 py-2 rounded-lg text-[13px] font-extrabold transition-all flex items-center justify-center gap-1.5 ${formData.isCongregation ? 'bg-emerald-500 text-white shadow-md' : 'bg-transparent text-slate-400'}`} onClick={() => setFormData({ ...formData, isCongregation: true })}>
                                        <span className="material-symbols-outlined text-base notranslate">groups</span>
                                        <span>Berjamaah</span>
                                    </button>
                                    <button type="button" className={`flex-1 py-2 rounded-lg text-[13px] font-extrabold transition-all flex items-center justify-center gap-1.5 ${!formData.isCongregation ? 'bg-blue-500 text-white shadow-md' : 'bg-transparent text-slate-400'}`} onClick={() => setFormData({ ...formData, isCongregation: false })}>
                                        <span className="material-symbols-outlined text-base notranslate">person</span>
                                        <span>Sendiri</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activityType === 'tadarus' && formData.type === 'quran' && (
                        <div className="space-y-3.5">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Nama Surat</label>
                                <input type="text" placeholder="Contoh: Al-Mulk" value={formData.surah || ''} onChange={(e) => setFormData({ ...formData, surah: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-blue-400 transition-all" />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Ayat Mulai</label>
                                    <input type="number" placeholder="1" value={formData.ayatStart || ''} onChange={(e) => setFormData({ ...formData, ayatStart: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-blue-400 transition-all text-center" />
                                </div>
                                <div className="flex-1">
                                    <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Ayat Selesai</label>
                                    <input type="number" placeholder="10" value={formData.ayatEnd || ''} onChange={(e) => setFormData({ ...formData, ayatEnd: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-blue-400 transition-all text-center" />
                                </div>
                            </div>
                        </div>
                    )}

                    {activityType === 'tadarus' && formData.type === 'hijrati' && (
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Jilid</label>
                                <input type="text" placeholder="Contoh: 1" value={formData.jilid || ''} onChange={(e) => setFormData({ ...formData, jilid: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-amber-400 transition-all text-center" />
                            </div>
                            <div className="flex-1">
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Halaman</label>
                                <input type="number" placeholder="1" value={formData.page || ''} onChange={(e) => setFormData({ ...formData, page: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-amber-400 transition-all text-center" />
                            </div>
                        </div>
                    )}

                    {activityType === 'additional' && (
                        <div>
                            <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Catatan</label>
                            <textarea placeholder="Tulis catatan..." value={formData.note || ''} onChange={(e) => setFormData({ ...formData, note: e.target.value })} rows={2} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 transition-all resize-none" />
                        </div>
                    )}

                    {activityType === 'literacy' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Judul Buku</label>
                                <input type="text" placeholder="Tulis judul buku..." value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-indigo-400 transition-all" />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Halaman</label>
                                <input type="number" placeholder="Contoh: 10" value={formData.page || ''} onChange={(e) => setFormData({ ...formData, page: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800 outline-none focus:border-indigo-400 transition-all text-center" />
                            </div>
                        </div>
                    )}

                    {activityType === 'note' && (
                        <div>
                            <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">Catatan Tambahan</label>
                            <textarea placeholder="Tulis catatan..." value={formData.notes || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={2} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 transition-all resize-none" />
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 pb-4 pt-0">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`w-full py-3 rounded-2xl font-extrabold text-sm transition-all ${isSaving ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-lg shadow-blue-200 active:scale-[0.98]'}`}
                    >
                        {isSaving ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Menyimpan...
                            </span>
                        ) : 'Simpan Perubahan'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default EditActivityModal;
