import { supabase } from '../lib/supabaseClient';

const invokeResetFunction = async (body) => {
    const { data, error } = await supabase.functions.invoke('reset-semester-data', { body });
    if (error) {
        let serverError = null;
        try {
            serverError = await error.context?.json();
        } catch {
            // The response body is unavailable; use the client error below.
        }

        const messages = {
            INVALID_RESET_PIN: 'PIN reset tidak sesuai.',
            RESET_PIN_NOT_CONFIGURED: 'Secret SEMESTER_RESET_PIN belum tersedia atau kurang dari 10 karakter.',
            INVALID_CONFIRMATION: 'Teks konfirmasi tidak sesuai.',
            INVALID_ACADEMIC_YEAR: 'Tahun ajaran tidak valid.',
            INVALID_SEMESTER: 'Semester tidak valid.'
        };
        const errorKey = serverError?.error;
        const message = messages[errorKey]
            || (serverError?.code === '57014' ? 'Penghapusan melewati batas waktu 60 detik. Data dibatalkan dan tetap utuh.' : errorKey)
            || error.message
            || 'Edge Function tidak dapat dihubungi.';
        throw new Error(message);
    }
    if (data?.error) throw new Error(data.error);
    return data?.data;
};

export const previewSemesterReset = (academicYear, semester) => invokeResetFunction({
    action: 'preview',
    academicYear,
    semester
});

export const resetSemesterData = ({ academicYear, semester, confirmation, pin }) => invokeResetFunction({
    action: 'reset',
    academicYear,
    semester,
    confirmation,
    pin
});

export const clearSemesterResetCaches = (startDate, endDate) => {
    const keysToRemove = [];

    for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key) continue;

        const isPeriodReport = key.startsWith('daily_report_')
            && key.slice('daily_report_'.length) >= startDate
            && key.slice('daily_report_'.length) <= endDate;
        const isDerivedCache = ['leaderboard_', 'achievement_', 'first_seen_', 'notification_']
            .some((prefix) => key.startsWith(prefix));

        if (isPeriodReport || isDerivedCache) keysToRemove.push(key);
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
};
