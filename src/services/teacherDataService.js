/**
 * Teacher Data Service (Supabase Version)
 * Manages teacher data via Supabase profiles table
 */

import { supabase } from '../lib/supabaseClient';

/**
 * Get all teachers from profiles table
 */
export const getTeachers = async () => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select(`
                *,
                classes (
                    id,
                    name
                )
            `)
            .in('role', ['guru', 'Guru']);

        if (error) {
            console.error('Error fetching teachers:', error);
            return [];
        }

        return (data || []).map(teacher => ({
            id: teacher.id,
            name: teacher.name,
            email: teacher.email,
            niy: teacher.niy || '',
            role: 'Guru',
            class: teacher.classes?.name || '-',
            classId: teacher.class_id,
            phone: teacher.phone || '',
            avatar: teacher.photo_url || null,
            initials: teacher.name?.substring(0, 2).toUpperCase()
        }));
    } catch (e) {
        console.error('Exception fetching teachers:', e);
        return [];
    }
};

/**
 * Add a new teacher to profiles table
 */
export const addTeacher = async (teacherData) => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .insert({
                name: teacherData.name,
                email: teacherData.email,
                niy: teacherData.niy || null,
                role: 'Guru',
                class_id: teacherData.classId || null,
                phone: teacherData.phone || null,
                photo_url: teacherData.avatar || null
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding teacher:', error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (e) {
        console.error('Exception adding teacher:', e);
        return { success: false, error: e.message };
    }
};

/**
 * Update an existing teacher in profiles table
 */
export const updateTeacher = async (id, teacherData) => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .update({
                name: teacherData.name,
                email: teacherData.email,
                niy: teacherData.niy || null,
                class_id: teacherData.classId || null,
                phone: teacherData.phone || null,
                photo_url: teacherData.avatar || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating teacher:', error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (e) {
        console.error('Exception updating teacher:', e);
        return { success: false, error: e.message };
    }
};

/**
 * Delete a teacher from profiles table
 */
export const deleteTeacher = async (id) => {
    try {
        // First, remove teacher from any classes they're assigned to
        await supabase
            .from('classes')
            .update({ teacher_id: null })
            .eq('teacher_id', id);

        const { error } = await supabase
            .from('profiles')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting teacher:', error);
            return { success: false, error: error.message };
        }

        return { success: true };
    } catch (e) {
        console.error('Exception deleting teacher:', e);
        return { success: false, error: e.message };
    }
};

// Legacy functions for compatibility
export const saveTeachers = async () => {
    console.warn('saveTeachers deprecated. Use addTeacher/updateTeacher instead.');
};

export const ensureTeacherDataSeeded = () => {
    // Migration handled via SQL
};

