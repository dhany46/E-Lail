import React from 'react';
import { FaMosque, FaStar, FaBookOpen, FaStickyNote, FaHeart, FaSmileWink, FaMagic, FaCommentSlash, FaHandHoldingHeart, FaCloudSun } from 'react-icons/fa';
import { BiSolidDonateHeart } from 'react-icons/bi';
import { MdNightsStay, MdNoFood } from 'react-icons/md';
import { getActivityConfig, getAllWorshipCategories } from '../utils/worshipConfig';

/**
 * Centralized function to get activity display configuration (icon, colors, etc.)
 * Used by both DashboardMobile and HistoryMobile for consistent styling
 * @param {string} category - Activity category name
 * @param {string} title - Activity title
 * @returns {Object} Display config with bg, color, icon, categoryBg, categoryColor
 */
export const getActivityDisplayConfig = (category, title) => {
    const t = title ? title.toLowerCase() : '';
    const c = category ? category.toLowerCase() : '';

    // Salat Wajib
    if (c.includes('salat wajib') || c.includes('shalat wajib') ||
        (t.includes('salat') && (t.includes('subuh') || t.includes('dzuhur') || t.includes('zuhur') || t.includes('ashar') || t.includes('asar') || t.includes('maghrib') || t.includes('magrib') || t.includes('isya')))) {
        return { bg: 'bg-blue-50', color: 'text-blue-600', icon: <FaMosque className="text-xl" />, categoryBg: 'bg-blue-100', categoryColor: 'text-blue-600' };
    }

    // Tadarus Al-Qur'an
    if (c.includes('tadarus') || c.includes("al-qur'an") || c.includes('al-quran')) {
        return { bg: 'bg-emerald-50', color: 'text-emerald-600', icon: <FaBookOpen className="text-xl" />, categoryBg: 'bg-emerald-100', categoryColor: 'text-emerald-600' };
    }

    // Hijrati
    if (c.includes('hijrati')) {
        return { bg: 'bg-amber-50', color: 'text-amber-600', icon: <FaBookOpen className="text-xl" />, categoryBg: 'bg-amber-100', categoryColor: 'text-amber-600' };
    }

    // Salat Duha
    if (t.includes('duha') || t.includes('dhuha')) {
        return { bg: 'bg-amber-50', color: 'text-amber-600', icon: <FaCloudSun className="text-xl" />, categoryBg: 'bg-amber-100', categoryColor: 'text-amber-600' };
    }

    // Salat Tahajud
    if (t.includes('tahajud')) {
        return { bg: 'bg-indigo-50', color: 'text-indigo-600', icon: <MdNightsStay className="text-xl" />, categoryBg: 'bg-indigo-100', categoryColor: 'text-indigo-600' };
    }

    // Salat Rawatib
    if (t.includes('rawatib')) {
        return { bg: 'bg-cyan-50', color: 'text-cyan-600', icon: <FaMosque className="text-xl" />, categoryBg: 'bg-cyan-100', categoryColor: 'text-cyan-600' };
    }

    // Puasa
    if (t.includes('puasa')) {
        if (t.includes('daud')) return { bg: 'bg-purple-50', color: 'text-purple-600', icon: <MdNoFood className="text-xl" />, categoryBg: 'bg-purple-100', categoryColor: 'text-purple-600' };
        return { bg: 'bg-rose-50', color: 'text-rose-600', icon: <MdNoFood className="text-xl" />, categoryBg: 'bg-rose-100', categoryColor: 'text-rose-600' };
    }

    // Ibadah Sunah (general)
    if (c.includes('ibadah sunah') || c.includes('shalat sunnah')) {
        return { bg: 'bg-amber-50', color: 'text-amber-600', icon: <FaStar className="text-xl" />, categoryBg: 'bg-amber-100', categoryColor: 'text-amber-600' };
    }

    // Infaq / Sedekah
    if (t.includes('infaq') || t.includes('infak') || t.includes('sedekah') || t.includes('shodaqoh')) {
        return { bg: 'bg-green-50', color: 'text-green-600', icon: <BiSolidDonateHeart className="text-xl" />, categoryBg: 'bg-green-100', categoryColor: 'text-green-600' };
    }

    // Bantu Orang Tua
    if (t.includes('bantu orang tua') || t.includes('ortu')) {
        return { bg: 'bg-rose-50', color: 'text-rose-600', icon: <FaHeart className="text-xl" />, categoryBg: 'bg-rose-100', categoryColor: 'text-rose-600' };
    }

    // Bantu Sesama
    if (t.includes('bantu sesama')) {
        return { bg: 'bg-blue-50', color: 'text-blue-600', icon: <FaHandHoldingHeart className="text-xl" />, categoryBg: 'bg-blue-100', categoryColor: 'text-blue-600' };
    }

    // Melakukan 5S
    if (t.includes('5s') || t.includes('melakukan 5s')) {
        return { bg: 'bg-amber-50', color: 'text-amber-600', icon: <FaSmileWink className="text-xl" />, categoryBg: 'bg-amber-100', categoryColor: 'text-amber-600' };
    }

    // 5 Kata Ajaib
    if (t.includes('kata ajaib') || t.includes('5 kata')) {
        return { bg: 'bg-purple-50', color: 'text-purple-600', icon: <FaMagic className="text-xl" />, categoryBg: 'bg-purple-100', categoryColor: 'text-purple-600' };
    }

    // Tidak Berkata Kasar
    if (t.includes('tidak berkata') || t.includes('kasar')) {
        return { bg: 'bg-teal-50', color: 'text-teal-600', icon: <FaCommentSlash className="text-xl" />, categoryBg: 'bg-teal-100', categoryColor: 'text-teal-600' };
    }

    // Catatan
    if (t.includes('catatan') || c === 'catatan') {
        return { bg: 'bg-blue-50', color: 'text-blue-600', icon: <FaStickyNote className="text-xl" />, categoryBg: 'bg-blue-100', categoryColor: 'text-blue-600' };
    }

    // Literasi
    if (c.includes('literasi') || t.includes('literasi')) {
        return { bg: 'bg-indigo-50', color: 'text-indigo-600', icon: <FaBookOpen className="text-xl" />, categoryBg: 'bg-indigo-100', categoryColor: 'text-indigo-600' };
    }

    // Kebaikan & Karakter
    if (c.includes('kebaikan') || c.includes('karakter')) {
        return { bg: 'bg-pink-100', color: 'text-pink-600', icon: <FaHeart className="text-xl" />, categoryBg: 'bg-pink-100', categoryColor: 'text-pink-600' };
    }

    // Ibadah Lainnya (general)
    if (c.includes('ibadah lainnya')) {
        return { bg: 'bg-pink-100', color: 'text-pink-600', icon: <FaHeart className="text-xl" />, categoryBg: 'bg-pink-100', categoryColor: 'text-pink-600' };
    }

    // Fallback - Pink for unrecognized activities
    return { bg: 'bg-pink-100', color: 'text-pink-600', icon: <FaStar className="text-xl" />, categoryBg: 'bg-pink-100', categoryColor: 'text-pink-600' };
};

// Helper function to get activity info from worshipConfig
export const getActivityInfo = (activityId) => {
    // Ensure fresh config is loaded every time, INCLUDING archived items
    const allWorshipCategories = getAllWorshipCategories(true);

    // Normalize ID for comparison
    const targetId = String(activityId).trim();

    for (const cat of allWorshipCategories) {
        // Robust find with string normalization
        const foundItem = cat.items.find(item => String(item.id).trim() === targetId);

        if (foundItem) {
            const actConfig = getActivityConfig(targetId);
            const colorName = actConfig.colorName || 'blue';
            const IconComp = actConfig.icon || FaStar;

            // Determine category colors safely
            let catColorName = 'pink';
            if (cat.color) {
                // Try to extract color name from class like 'bg-amber-500' or default to pink
                const match = cat.color.match(/bg-([a-z]+)-/);
                if (match) catColorName = match[1];
            }

            return {
                label: foundItem.label,
                points: foundItem.points,
                category: cat.title,
                icon: <IconComp className="text-xl" />,
                color: `text-${colorName}-600`,
                bg: `bg-${colorName}-50`,
                categoryColor: `text-${catColorName}-600`,
                categoryBg: `bg-${catColorName}-100`
            };
        }
    }

    // Fallback for unknown/deleted activities
    return {
        label: activityId,
        points: 10,
        category: 'Kebaikan & Karakter',
        icon: <FaStar className="text-xl" />,
        color: 'text-pink-600',
        bg: 'bg-pink-50',
        categoryColor: 'text-pink-600',
        categoryBg: 'bg-pink-100'
    };
};

// Storage helper - abstracts localStorage access for future migration
// Uses sync pattern for backward compatibility
// @param {string} studentNis - Optional student NIS to filter reports
const getAllDailyReportsSync = (studentNis = null) => {
    const reports = [];
    const prefix = 'daily_report_';
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
            // New key format: daily_report_YYYY-MM-DD_NIS
            // Old key format: daily_report_YYYY-MM-DD
            const keyWithoutPrefix = key.replace(prefix, '');

            // Split by underscore - but date uses dashes, so:
            // '2026-01-13' → parts = ['2026-01-13']
            // '2026-01-13_12345' → parts = ['2026-01-13', '12345']
            const parts = keyWithoutPrefix.split('_');

            // First part is always the date (YYYY-MM-DD)
            const dateStr = parts[0];
            // NIS is the second part if it exists
            const keyNis = parts.length > 1 ? parts.slice(1).join('_') : null;

            // Filter by student NIS if provided
            // If studentNis is specified, ONLY include reports that:
            // 1. Have a matching NIS in the key
            // Reports without NIS (old format) are NOT included when filtering by student
            if (studentNis) {
                if (!keyNis || keyNis !== studentNis) {
                    continue; // Skip reports without NIS or not belonging to this student
                }
            }

            try {
                const data = JSON.parse(localStorage.getItem(key));
                reports.push({
                    date: dateStr,
                    studentNis: keyNis,
                    data
                });
            } catch (e) {
                console.error("Error parsing data for key:", key, e);
            }
        }
    }
    return reports;
};

/**
 * Load all activities from daily reports
 * @param {string} studentNis - Optional student NIS to filter reports (for multi-user)
 */
export const loadAllActivities = (studentNis = null) => {
    const allActivities = [];

    // Use abstracted storage access with optional student filter
    const reports = getAllDailyReportsSync(studentNis);

    for (const { date: dateStr, studentNis: reportNis, data } of reports) {
        if (!data) continue;

        // Create ID prefix that includes student NIS for unique identification
        // Format: YYYY-MM-DD_NIS or YYYY-MM-DD (for old format without NIS)
        const idPrefix = reportNis ? `${dateStr}_${reportNis}` : dateStr;

        const dateObj = new Date(`${dateStr}T00:00:00`); // Force Local Time
        const todayNow = new Date();
        const todayStr = `${todayNow.getFullYear()}-${String(todayNow.getMonth() + 1).padStart(2, '0')}-${String(todayNow.getDate()).padStart(2, '0')}`;
        const isToday = dateStr === todayStr;
        const formattedDate = dateObj.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
        const relativeDate = isToday ? 'Hari ini' : dateObj.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short'
        });

        // Process prayers
        if (data.prayers && Array.isArray(data.prayers)) {
            data.prayers.forEach((prayer, idx) => {
                const isObject = typeof prayer === 'object' && prayer !== null;
                const prayerId = isObject ? prayer.id : prayer;
                const prayerTime = isObject && prayer.time ? prayer.time : null;
                const isCongregation = isObject ? prayer.isCongregation : false;
                const submittedAt = isObject && prayer.submittedAt ? prayer.submittedAt : null;
                const displayTime = submittedAt ? submittedAt.substring(0, 5) : (prayerTime || '-');
                const descTime = prayerTime ? prayerTime.replace(' WIB', '').replace('WIB', '') : (submittedAt ? submittedAt.substring(0, 5) : '-');

                // Get style from config
                const info = getActivityInfo(prayerId);

                allActivities.push({
                    id: `${idPrefix}-prayer-${idx}`,
                    date: formattedDate,
                    relativeDate: relativeDate,
                    rawDate: dateStr,
                    rawTime: submittedAt || prayerTime || '00:00',
                    time: `${displayTime} WIB`,
                    displayTime: `${relativeDate} • ${displayTime} WIB`,
                    title: `Salat ${prayerId || 'Wajib'} ${isCongregation ? 'Berjamaah' : 'Sendiri'}`,
                    subtitle: `${isCongregation ? 'Dilakukan berjamaah' : 'Munfarid (Sendiri)'} • ${descTime} WIB`,
                    category: "Salat Wajib",
                    status: (isObject && prayer.status) || "Menunggu",
                    // Use stored points if available, fallback to current settings
                    points: (isObject && prayer.points !== undefined) ? prayer.points : info.points,
                    icon: info.icon,
                    color: info.color,
                    bg: info.bg,
                    studentNis: reportNis // Inject Student NIS
                });
            });
        }

        // Process tadarus
        const tadarusList = Array.isArray(data.tadarus)
            ? data.tadarus
            : (data.tadarus ? [data.tadarus] : []);

        tadarusList.forEach((item, idx) => {
            if (!item) return;

            const isQuran = item.surah || item.ayatStart || item.ayatEnd;
            if (isQuran) {
                const info = getActivityInfo('alquran');
                allActivities.push({
                    id: `${idPrefix}-tadarus-quran-${idx}`,
                    date: formattedDate,
                    relativeDate: relativeDate,
                    rawDate: dateStr,
                    rawTime: item.submittedAt || '23:59:59',
                    time: item.submittedAt ? `${item.submittedAt.substring(0, 5)} WIB` : '-',
                    displayTime: item.submittedAt ? `${relativeDate} • ${item.submittedAt.substring(0, 5)} WIB` : '-',
                    title: `Tadarus Al-Qur'an`,
                    subtitle: `Surat ${item.surah || '-'} • Ayat ${item.ayatStart || '-'} - ${item.ayatEnd || '-'}`,
                    category: "Tadarus Al-Qur'an",
                    status: item.status || "Menunggu",
                    // Use stored points if available, fallback to current settings
                    points: item.points !== undefined ? item.points : info.points,
                    icon: info.icon,
                    color: info.color,
                    bg: info.bg,
                    categoryColor: info.categoryColor,
                    categoryBg: info.categoryBg,
                    studentNis: reportNis // Inject Student NIS
                });
            }

            const isHijrati = item.page || item.jilid;
            if (isHijrati) {
                const info = getActivityInfo('hijrati');
                allActivities.push({
                    id: `${idPrefix}-tadarus-hijrati-${idx}`,
                    date: formattedDate,
                    relativeDate: relativeDate,
                    rawDate: dateStr,
                    rawTime: item.submittedAt || '23:59:59',
                    time: item.submittedAt ? `${item.submittedAt.substring(0, 5)} WIB` : '-',
                    displayTime: item.submittedAt ? `${relativeDate} • ${item.submittedAt.substring(0, 5)} WIB` : '-',
                    title: `Hijrati`,
                    subtitle: `Jilid ${item.jilid || '-'} • Halaman ${item.page || '-'}`,
                    category: "Hijrati",
                    status: item.status || "Menunggu",
                    // Use stored points if available, fallback to current settings
                    points: item.points !== undefined ? item.points : info.points,
                    icon: info.icon,
                    color: info.color,
                    bg: info.bg,
                    categoryColor: info.categoryColor,
                    categoryBg: info.categoryBg,
                    studentNis: reportNis // Inject Student NIS
                });
            }
        });

        // Process additional worships
        if (data.additional && Array.isArray(data.additional)) {
            data.additional.forEach((item, idx) => {
                const isObject = typeof item === 'object' && item !== null;
                const itemId = isObject ? item.id : item;
                const itemTime = isObject && item.submittedAt ? item.submittedAt : null;

                const info = getActivityInfo(itemId);
                allActivities.push({
                    id: `${idPrefix}-additional-${idx}`,
                    date: formattedDate,
                    relativeDate: relativeDate,
                    rawDate: dateStr,
                    rawTime: itemTime || '23:59:59',
                    time: itemTime ? `${itemTime.substring(0, 5)} WIB` : '-',
                    displayTime: itemTime ? `${relativeDate} • ${itemTime.substring(0, 5)} WIB` : '-',
                    title: info.label,
                    subtitle: (isObject && item.note) ? item.note : 'Ibadah tambahan hari ini',
                    category: info.category,
                    status: (isObject && item.status) || "Menunggu",
                    // Use stored points if available, fallback to current settings
                    points: (isObject && item.points !== undefined) ? item.points : info.points,
                    icon: info.icon,
                    color: info.color || 'text-pink-600',
                    bg: info.bg || 'bg-pink-50',
                    categoryColor: info.categoryColor || 'text-pink-600',
                    categoryBg: info.categoryBg || 'bg-pink-100',
                    studentNis: reportNis // Inject Student NIS
                });
            });
        }

        // Process Literacy
        if (data.literacy && typeof data.literacy === 'object') {
            const info = getActivityInfo('literasi');
            allActivities.push({
                id: `${idPrefix}-literacy`,
                date: formattedDate,
                relativeDate: relativeDate,
                rawDate: dateStr,
                rawTime: data.literacy.submittedAt || '23:59:59',
                time: data.literacy.submittedAt ? `${data.literacy.submittedAt.substring(0, 5)} WIB` : '-',
                displayTime: data.literacy.submittedAt ? `${relativeDate} • ${data.literacy.submittedAt.substring(0, 5)} WIB` : '-',
                title: `Literasi`,
                subtitle: `${data.literacy.title} • Halaman ${data.literacy.page || '-'}`,
                category: "Literasi",
                status: data.literacy.status || "Menunggu",
                // Use stored points if available, fallback to current settings
                points: data.literacy.points !== undefined ? data.literacy.points : info.points,
                icon: info.icon,
                color: info.color,
                bg: info.bg,
                categoryColor: info.categoryColor,
                categoryBg: info.categoryBg,
                studentNis: reportNis // Inject Student NIS
            });
        }

        // Process General Notes
        if (data.notes) {
            allActivities.push({
                id: `${idPrefix}-note`,
                date: formattedDate,
                relativeDate: relativeDate,
                rawDate: dateStr,
                rawTime: data.submittedAt || '23:59:59',
                time: data.submittedAt ? `${data.submittedAt.substring(0, 5)} WIB` : '-',
                displayTime: data.submittedAt ? `${relativeDate} • ${data.submittedAt.substring(0, 5)} WIB` : '-',
                title: 'Catatan Tambahan',
                subtitle: data.notes,
                category: "Catatan",
                status: data.noteStatus || "Disetujui",
                points: 0,
                icon: <FaStickyNote className="text-xl" />,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
                studentNis: reportNis // Inject Student NIS
            });
        }
    }

    // Sort by date and time (newest first - latest input on top)
    allActivities.sort((a, b) => {
        const dateCompare = new Date(b.rawDate) - new Date(a.rawDate);
        if (dateCompare !== 0) return dateCompare;
        return b.rawTime.localeCompare(a.rawTime);
    });

    return allActivities;
};

/**
 * Update a specific activity in localStorage
 * @param {string} activityId - The activity ID (e.g., "2026-01-12_12345-prayer-0" or "2026-01-12-prayer-0")
 * @param {object} updatedData - The updated fields for the activity
 * @returns {boolean} - Success status
 */
export const updateActivity = (activityId, updatedData) => {
    try {
        // Parse the activity ID to get date, optional NIS, and type
        // New format: YYYY-MM-DD_NIS-type-idx (underscore separates date from NIS)
        // Old format: YYYY-MM-DD-type-idx

        // First, split by underscore to separate date_nis from the rest
        const underscoreParts = activityId.split('_');
        let dateStr, studentNis, restOfId;

        if (underscoreParts.length >= 2 && underscoreParts[0].match(/^\d{4}-\d{2}-\d{2}$/)) {
            // New format: 2026-01-12_12345-prayer-0
            dateStr = underscoreParts[0]; // YYYY-MM-DD
            // Rest is NIS-type-idx, split by dash
            const restParts = underscoreParts.slice(1).join('_').split('-');
            studentNis = restParts[0]; // NIS
            restOfId = restParts.slice(1); // [type, idx] or [type, subtype, idx]
        } else {
            // Old format: 2026-01-12-prayer-0
            const parts = activityId.split('-');
            if (parts.length < 4) return false;
            dateStr = `${parts[0]}-${parts[1]}-${parts[2]}`; // YYYY-MM-DD
            studentNis = null;
            restOfId = parts.slice(3); // [type, idx] or [type, subtype, idx]
        }

        const type = restOfId[0]; // prayer, tadarus, additional, literacy, note

        // Build the exact storage key
        let storageKey;
        if (studentNis) {
            storageKey = `daily_report_${dateStr}_${studentNis}`;
        } else {
            // For old format, search for matching key
            storageKey = `daily_report_${dateStr}`;
            // If not found, try to find any key starting with this prefix
            if (!localStorage.getItem(storageKey)) {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith(storageKey + '_')) {
                        storageKey = key;
                        break;
                    }
                }
            }
        }

        if (!storageKey) return false;

        const existingData = localStorage.getItem(storageKey);
        if (!existingData) return false;

        const data = JSON.parse(existingData);

        if (type === 'prayer') {
            const idx = parseInt(restOfId[1], 10);
            if (data.prayers && data.prayers[idx]) {
                // Update prayer data
                if (updatedData.time !== undefined) data.prayers[idx].time = updatedData.time;
                if (updatedData.isCongregation !== undefined) data.prayers[idx].isCongregation = updatedData.isCongregation;
                if (updatedData.status !== undefined) data.prayers[idx].status = updatedData.status;
            }
        } else if (type === 'tadarus') {
            const subtype = restOfId[1]; // quran or hijrati
            const idx = parseInt(restOfId[2], 10);

            // Ensure tadarus is an array
            const tadarusList = Array.isArray(data.tadarus)
                ? data.tadarus
                : (data.tadarus ? [data.tadarus] : []);

            if (tadarusList[idx]) {
                if (updatedData.status !== undefined) tadarusList[idx].status = updatedData.status;

                if (subtype === 'quran') {
                    // Update Al-Qur'an fields
                    if (updatedData.surah !== undefined) tadarusList[idx].surah = updatedData.surah;
                    if (updatedData.ayatStart !== undefined) tadarusList[idx].ayatStart = updatedData.ayatStart;
                    if (updatedData.ayatEnd !== undefined) tadarusList[idx].ayatEnd = updatedData.ayatEnd;
                } else if (subtype === 'hijrati') {
                    // Update Hijrati fields
                    if (updatedData.jilid !== undefined) tadarusList[idx].jilid = updatedData.jilid;
                    if (updatedData.page !== undefined) tadarusList[idx].page = updatedData.page;
                }
                data.tadarus = tadarusList;
            }
        } else if (type === 'additional') {
            const idx = parseInt(restOfId[1], 10);
            if (data.additional && data.additional[idx]) {
                // Update additional worship note
                if (updatedData.note !== undefined) data.additional[idx].note = updatedData.note;
                if (updatedData.status !== undefined) data.additional[idx].status = updatedData.status;
            }
        } else if (type === 'literacy') {
            if (data.literacy) {
                // Update literacy fields
                if (updatedData.title !== undefined) data.literacy.title = updatedData.title;
                if (updatedData.page !== undefined) data.literacy.page = updatedData.page;
                if (updatedData.status !== undefined) data.literacy.status = updatedData.status;
            }
        } else if (type === 'note') {
            // Update general notes
            if (updatedData.notes !== undefined) data.notes = updatedData.notes;
            if (updatedData.status !== undefined) data.noteStatus = updatedData.status; // Correct field for note status
        }

        // Save updated data back to localStorage
        localStorage.setItem(storageKey, JSON.stringify(data));

        // Dispatch storage event to notify other components
        window.dispatchEvent(new Event('storage'));

        return true;
    } catch (error) {
        console.error('Error updating activity:', error);
        return false;
    }
};
