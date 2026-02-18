import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { formatToTitleCase } from '@/utils/textUtils';
import { getActivityConfig, getColorById, getAllWorshipCategories } from '@/utils/worshipConfig';
import ModernTimePicker from './ModernTimePicker';

const EditActivityModal = ({ isOpen, onClose, activity, onSave }) => {
    const [formData, setFormData] = useState({});
    const [isVisible, setIsVisible] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Helper to detect activity type from category/title
    const detectActivityType = (activity) => {
        if (!activity) return null;

        const category = activity.category?.toLowerCase() || '';
        const title = activity.title?.toLowerCase() || '';
        const id = activity.id || '';

        // Try parsing from ID first (legacy format: xxx-xxx-xxx-type-subtype)
        const parts = id.split('-');
        if (parts.length >= 4) {
            const idType = parts[3];
            if (idType === 'prayer') return { type: 'prayer' };
            if (idType === 'tadarus') {
                const subtype = parts[4];
                if (subtype === 'quran') return { type: 'tadarus', subtype: 'quran' };
                if (subtype === 'hijrati') return { type: 'tadarus', subtype: 'hijrati' };
            }
            if (idType === 'additional') return { type: 'additional' };
            if (idType === 'literacy') return { type: 'literacy' };
            if (idType === 'note') return { type: 'note' };
        }

        // Fallback: detect from category/title
        // Fallback: detect from category/title
        if (category.includes('salat') || title.includes('salat')) {
            // Check if it's a mandatory prayer (Wajib)
            const mandatoryPrayers = ['subuh', 'zuhur', 'dzuhur', 'asar', 'ashar', 'magrib', 'maghrib', 'isya', 'jumat'];
            const isMandatory = mandatoryPrayers.some(p => title.toLowerCase().includes(p));

            if (isMandatory) {
                return { type: 'prayer' };
            }
            // If it's Salat but not mandatory (e.g. Duha, Tahajud), treat as additional/sunnah
            return { type: 'additional' };
        }
        if (category.includes("tadarus al-qur'an") || category.includes('tadarus') || title.includes("al-qur'an") || title.includes('alquran') || title.includes('tadarus')) {
            return { type: 'tadarus', subtype: 'quran' };
        }
        if (category.includes('hijrati') || title.includes('hijrati') || title.includes('iqro') || title.includes("tadarus iqro")) {
            return { type: 'tadarus', subtype: 'hijrati' };
        }
        if (category.includes('literasi') || title.includes('literasi') || title.includes('buku')) {
            return { type: 'literacy' };
        }
        if (category.includes('ibadah sunah') || category.includes('ibadah lainnya')) {
            return { type: 'additional' };
        }

        // Default to note type
        return { type: 'note' };
    };

    // Helper to get originalId from activity for icon lookup
    const getOriginalId = (activity) => {
        const idToCheck = activity?.originalId || activity?.id || '';

        if (idToCheck === 'tadarus-quran') return 'alquran';
        if (idToCheck === 'tadarus-hijrati') return 'hijrati';

        if (activity?.originalId) return activity.originalId;

        const title = activity?.title?.toLowerCase() || '';
        // Map common titles to originalId
        if (title.includes('subuh')) return 'subuh';
        if (title.includes('zuhur') || title.includes('dzuhur')) return 'zuhur';
        if (title.includes('asar') || title.includes('ashar')) return 'asar';
        if (title.includes('magrib') || title.includes('maghrib')) return 'magrib';
        if (title.includes('isya')) return 'isya';
        if (title.includes("al-qur'an") || title.includes('alquran') || title.includes('tadarus al')) return 'alquran';
        if (title.includes('hijrati') || title.includes('iqro')) return 'hijrati';
        if (title.includes('literasi') || title.includes('buku')) return 'literasi';
        if (title.includes('duha')) return 'duha';
        if (title.includes('tahajud')) return 'tahajud';
        if (title.includes('rawatib')) return 'rawatib';
        if (title.includes('infaq') || title.includes('sedekah')) return 'infaq';
        if (title.includes('berbakti')) return 'berbakti';
        if (title.includes('bantu')) return 'help_others';

        return null;
    };

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setIsVisible(true));
            if (activity) {
                const activityInfo = detectActivityType(activity);

                if (activityInfo?.type === 'prayer') {
                    const titleParts = activity.title.split(' ');
                    const prayerKey = titleParts[1]?.toLowerCase() || 'subuh';
                    // Added duha and tahajud defaults
                    const defaultTimes = {
                        subuh: '04:45',
                        zuhur: '12:15',
                        asar: '15:30',
                        magrib: '18:10',
                        isya: '19:25',
                        duha: '07:00',
                        dhuha: '07:00',
                        tahajud: '03:00'
                    };
                    const defaultTime = defaultTimes[prayerKey] || '12:00';
                    const subtitle = activity.subtitle || activity.notes || '';
                    const isCongregation = subtitle.includes('Berjamaah') || subtitle.includes('berjamaah');

                    // Detect specific "Alone" phrasing preference
                    let aloneLabel = 'Sendiri';
                    if (subtitle.includes('Munfarid (Sendiri)')) {
                        aloneLabel = 'Munfarid (Sendiri)';
                    } else if (subtitle.includes('Munfarid')) {
                        aloneLabel = 'Munfarid';
                    } else if (subtitle.includes('Sendiri')) {
                        aloneLabel = 'Sendiri';
                    }

                    const timeMatch = subtitle.match(/(\d{1,2}:\d{2})/);
                    setFormData({
                        type: 'prayer',
                        time: timeMatch ? timeMatch[1] : defaultTime,
                        isCongregation,
                        aloneLabel,
                        prayerKey
                    });
                } else if (activityInfo?.type === 'tadarus' && activityInfo?.subtype === 'quran') {
                    const subtitle = activity.subtitle || activity.notes || '';
                    const subtitleParts = subtitle.split('•');
                    const surah = subtitleParts[0]?.replace('Surat ', '').trim() || '';
                    const ayatMatch = subtitleParts[1]?.match(/Ayat (\d+) - (\d+)/);
                    setFormData({ type: 'quran', surah, ayatStart: ayatMatch ? ayatMatch[1] : '', ayatEnd: ayatMatch ? ayatMatch[2] : '' });
                } else if (activityInfo?.type === 'tadarus' && activityInfo?.subtype === 'hijrati') {
                    const subtitle = activity.subtitle || activity.notes || '';
                    const jilidMatch = subtitle.match(/Jilid (\S+)/);
                    const pageMatch = subtitle.match(/Halaman (\S+)/);
                    setFormData({ type: 'hijrati', jilid: jilidMatch ? jilidMatch[1] : '', page: pageMatch ? pageMatch[1] : '' });
                } else if (activityInfo?.type === 'additional') {
                    setFormData({ type: 'additional', note: activity.subtitle || activity.notes || '' });
                } else if (activityInfo?.type === 'literacy') {
                    const subtitle = activity.subtitle || activity.notes || '';
                    const subtitleParts = subtitle.split('•');
                    const title = subtitleParts[0]?.trim() || '';
                    const pageMatch = subtitleParts[1]?.match(/Halaman (\S+)/);
                    setFormData({ type: 'literacy', title, page: pageMatch ? pageMatch[1] : '' });
                } else {
                    // Default: note type
                    setFormData({ type: 'note', notes: activity.subtitle || activity.notes || '' });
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

    const activityInfo = detectActivityType(activity);
    const activityType = activityInfo?.type || 'note';
    const activitySubtype = activityInfo?.subtype;

    // Get icon config using the same function as input page
    const originalId = getOriginalId(activity);
    const iconConfig = getActivityConfig(originalId);
    const IconComponent = iconConfig?.icon;
    const colorConfig = getColorById(iconConfig?.colorName || 'blue');

    // Retrieve placeholder from config
    const categories = getAllWorshipCategories(true); // Include archived
    let activityConfig = null;
    for (const cat of categories) {
        const found = cat.items.find(i => i.id === originalId);
        if (found) {
            activityConfig = found;
            break;
        }
    }
    const placeholder = activityConfig?.placeholder || 'Tulis catatan...';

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
                <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50 bg-white">
                    <button onClick={onClose} className="text-rose-500 font-bold text-sm hover:opacity-70 transition-opacity">Batal</button>
                    <h3 className="text-[16px] font-black text-slate-800 tracking-tight">Edit Aktivitas</h3>
                    <div className="w-8"></div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-5 overflow-y-auto flex-1 scrollbar-hide">
                    {/* Activity Title Display */}
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${colorConfig?.bg || 'bg-blue-500'}`}>
                            {IconComponent && <IconComponent className="text-white text-lg" />}
                        </div>
                        <div className="flex-1 min-w-0 h-10 flex flex-col justify-center">
                            <h4 className="font-black text-slate-800 text-[14px] leading-none truncate mb-1.5">{formatToTitleCase(activity.title)}</h4>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">{activity.category === "Tadarus Al-Qur'an" ? "Tadarus dan Murajaah" : activity.category}</span>
                        </div>
                    </div>

                    {/* Dynamic Form Fields */}
                    {activityType === 'prayer' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Waktu Salat</label>
                                <ModernTimePicker value={formData.time || ''} onChange={(val) => setFormData({ ...formData, time: val })} />
                            </div>
                            {/* Only show Cara Salat for standard prayers (not sunnah munfarid like Duha/Tahajud) */}
                            {!['duha', 'dhuha', 'tahajud'].includes(formData.prayerKey) && (
                                <div>
                                    <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Cara Salat</label>
                                    <div className="flex bg-slate-50 p-1.5 rounded-xl gap-1.5 border border-slate-100">
                                        <button type="button" className={`flex-1 py-2.5 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${formData.isCongregation ? 'bg-emerald-500 text-white shadow-md' : 'bg-transparent text-slate-400'}`} onClick={() => setFormData({ ...formData, isCongregation: true })}>
                                            <span className="material-symbols-outlined text-base notranslate">groups</span>
                                            <span>Berjamaah</span>
                                        </button>
                                        <button type="button" className={`flex-1 py-2.5 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${!formData.isCongregation ? 'bg-blue-500 text-white shadow-md' : 'bg-transparent text-slate-400'}`} onClick={() => setFormData({ ...formData, isCongregation: false })}>
                                            <span className="material-symbols-outlined text-base notranslate">person</span>
                                            <span>Sendiri</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activityType === 'tadarus' && activitySubtype === 'quran' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Nama Surat</label>
                                <input type="text" placeholder="Contoh: Al-Mulk" value={formData.surah || ''} onChange={(e) => setFormData({ ...formData, surah: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-blue-400 transition-all shadow-sm" />
                            </div>
                            <div className="flex gap-3">
                                <div className="flex-1">
                                    <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Ayat Mulai</label>
                                    <input type="number" placeholder="1" value={formData.ayatStart || ''} onChange={(e) => setFormData({ ...formData, ayatStart: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-blue-400 transition-all text-center shadow-sm" />
                                </div>
                                <div className="flex-1">
                                    <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Ayat Selesai</label>
                                    <input type="number" placeholder="10" value={formData.ayatEnd || ''} onChange={(e) => setFormData({ ...formData, ayatEnd: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-blue-400 transition-all text-center shadow-sm" />
                                </div>
                            </div>
                        </div>
                    )}

                    {activityType === 'tadarus' && activitySubtype === 'hijrati' && (
                        <div className="flex gap-3">
                            <div className="flex-1">
                                <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Jilid</label>
                                <input type="text" placeholder="Contoh: 1" value={formData.jilid || ''} onChange={(e) => setFormData({ ...formData, jilid: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-amber-400 transition-all text-center shadow-sm" />
                            </div>
                            <div className="flex-1">
                                <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Halaman</label>
                                <input type="number" placeholder="1" value={formData.page || ''} onChange={(e) => setFormData({ ...formData, page: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-amber-400 transition-all text-center shadow-sm" />
                            </div>
                        </div>
                    )}

                    {activityType === 'additional' && (
                        <div>
                            <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">📝 {placeholder !== 'Tulis catatan...' ? placeholder : 'Catatan'}</label>
                            <textarea placeholder={placeholder} value={formData.note || ''} onChange={(e) => setFormData({ ...formData, note: e.target.value })} rows={3} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:border-blue-400 transition-all resize-none shadow-sm placeholder:font-medium placeholder:text-slate-300" />
                        </div>
                    )}

                    {activityType === 'literacy' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Judul Buku</label>
                                <input type="text" placeholder="Tulis judul buku..." value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-indigo-400 transition-all shadow-sm" />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">Halaman</label>
                                <input type="number" placeholder="Contoh: 10" value={formData.page || ''} onChange={(e) => setFormData({ ...formData, page: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 outline-none focus:border-indigo-400 transition-all text-center shadow-sm" />
                            </div>
                        </div>
                    )}

                    {activityType === 'note' && (
                        <div>
                            <label className="text-[11px] font-bold text-slate-500 mb-2 block tracking-wide">📝 {placeholder !== 'Tulis catatan...' ? placeholder : 'Catatan Tambahan'}</label>
                            <textarea placeholder={placeholder} value={formData.notes || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:border-blue-400 transition-all resize-none shadow-sm placeholder:font-medium placeholder:text-slate-300" />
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
