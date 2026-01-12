/**
 * Teacher Data Service (Supabase Version)
 * Manages teacher data via Supabase
 */

import { supabase } from '../lib/supabaseClient';

export const getTeachers = async () => {
    try {
        const { data, error } = await supabase
            .from('users')
            .select(`
                *,
                classes (
                    name
                )
            `)
            .eq('role', 'guru');

        if (error) {
            console.error('Error fetching teachers:', error);
            return [];
        }

        return (data || []).map(teacher => ({
            id: teacher.id,
            name: teacher.name,
            email: teacher.email,
            role: 'guru',
            class: teacher.classes?.name || teacher.className || '-',
            avatar: teacher.photo_url || null,
            initials: teacher.name?.substring(0, 2).toUpperCase()
        }));
    } catch (e) {
        console.error('Exception fetching teachers:', e);
        return [];
    }
};

export const saveTeachers = async (teachers) => {
    console.warn('saveTeachers not fully supported for bulk in Supabase Service. Use Supabase UI or Admin API.');
};

export const ensureTeacherDataSeeded = () => {
    // Migration handled via migrationService
};
