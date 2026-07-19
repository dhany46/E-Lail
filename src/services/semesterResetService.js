import { supabase } from '../lib/supabaseClient';

const invokeResetFunction = async (body) => {
    const { data, error } = await supabase.functions.invoke('reset-semester-data', { body });
    if (error) throw new Error(error.message || 'Edge Function tidak dapat dihubungi.');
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
