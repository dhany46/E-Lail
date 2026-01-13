/**
 * Student & Class Data Service (Supabase Version)
 * Manages class and student data via Supabase
 */

import { supabase } from '../lib/supabaseClient';

// Helper to generate initials avatar URL
const getInitialsAvatar = (name) => {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=random&color=fff&bold=true&size=128`;
};

// Legacy seed functions (disabled for Supabase)
export const seedClassAndStudentData = () => ({ classes: [], students: [] });
export const seedAdminDemoData = () => ({ classes: [], students: [] });
export const ensureAdminDemoDataSeeded = () => { };
export const ensureDataSeeded = async () => ({ classes: await getClasses(), students: await getStudents() });
export const isDataSeeded = () => true;
export const clearSeededData = () => { };
export const enableAutoSeeding = () => { };

// =====================================================
// CLASS OPERATIONS
// =====================================================

/**
 * Get all classes from Supabase
 */
export const getClasses = async () => {
    try {
        const { data, error } = await supabase
            .from('classes')
            .select(`
                *,
                profiles:teacher_id (
                    id,
                    name
                )
            `)
            .order('name');

        if (error) {
            console.error('Error fetching classes:', error);
            return [];
        }

        return (data || []).map(cls => ({
            id: cls.id,
            name: cls.name,
            level: cls.grade_level || cls.name?.charAt(0) || '',
            academicYear: cls.academic_year || '',
            teacherId: cls.teacher_id,
            teacher: cls.profiles?.name || 'Belum ada wali',
            studentCount: 0 // Will be calculated separately if needed
        }));
    } catch (e) {
        console.error('Exception fetching classes:', e);
        return [];
    }
};

/**
 * Add a new class
 */
export const addClass = async (classData) => {
    try {
        const { data, error } = await supabase
            .from('classes')
            .insert({
                name: classData.name,
                grade_level: classData.level || null,
                academic_year: classData.academicYear || null,
                teacher_id: classData.teacherId || null
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding class:', error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (e) {
        console.error('Exception adding class:', e);
        return { success: false, error: e.message };
    }
};

/**
 * Update an existing class
 */
export const updateClass = async (id, classData) => {
    try {
        const { data, error } = await supabase
            .from('classes')
            .update({
                name: classData.name,
                grade_level: classData.level || null,
                academic_year: classData.academicYear || null,
                teacher_id: classData.teacherId || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating class:', error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (e) {
        console.error('Exception updating class:', e);
        return { success: false, error: e.message };
    }
};

/**
 * Delete a class
 */
export const deleteClass = async (id) => {
    try {
        // Optionally: Update students in this class to have no class
        await supabase
            .from('users')
            .update({ class_id: null })
            .eq('class_id', id);

        const { error } = await supabase
            .from('classes')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting class:', error);
            return { success: false, error: error.message };
        }

        return { success: true };
    } catch (e) {
        console.error('Exception deleting class:', e);
        return { success: false, error: e.message };
    }
};

// =====================================================
// STUDENT OPERATIONS
// =====================================================

/**
 * Get students from Supabase
 */
export const getStudents = async (classId = null) => {
    try {
        let query = supabase
            .from('users')
            .select(`
                *,
                classes (
                    name
                )
            `)
            .eq('role', 'student');

        if (classId) {
            query = query.eq('class_id', classId);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Error fetching students:', error);
            return [];
        }

        return (data || []).map(student => ({
            id: student.id,
            nis: student.nis,
            name: student.name,
            class: student.classes?.name || '-',
            classId: student.class_id,
            gender: student.gender || '',
            birthDate: student.birth_date || '',
            birthPlace: student.birth_place || '',
            parentPhone: student.parent_phone || '',
            weeklyPoints: student.weekly_points || 0,
            semesterPoints: student.total_points || 0,
            streak: student.streak || 0,
            avatar: student.photo_url || getInitialsAvatar(student.name),
            photo: student.photo_url || null,
            points: student.weekly_points || 0
        }));
    } catch (e) {
        console.error('Exception fetching students:', e);
        return [];
    }
};

/**
 * Get students by class name
 */
export const getStudentsByClassName = async (className) => {
    try {
        const { data: classData } = await supabase
            .from('classes')
            .select('id')
            .eq('name', className)
            .single();

        if (!classData) return [];

        return getStudents(classData.id);
    } catch (e) {
        return [];
    }
};

/**
 * Add a new student
 */
export const addStudent = async (studentData) => {
    try {
        const { data, error } = await supabase
            .from('users')
            .insert({
                nis: studentData.nis,
                name: studentData.name,
                role: 'student',
                class_id: studentData.classId || null,
                gender: studentData.gender || null,
                birth_date: studentData.birthDate || null,
                birth_place: studentData.birthPlace || null,
                parent_phone: studentData.parentPhone || null,
                photo_url: studentData.photo || null,
                password: studentData.nis // Default password = NIS
            })
            .select()
            .single();

        if (error) {
            console.error('Error adding student:', error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (e) {
        console.error('Exception adding student:', e);
        return { success: false, error: e.message };
    }
};

/**
 * Update an existing student
 */
export const updateStudent = async (id, studentData) => {
    try {
        const updateData = {
            name: studentData.name,
            class_id: studentData.classId || null,
            gender: studentData.gender || null,
            birth_date: studentData.birthDate || null,
            birth_place: studentData.birthPlace || null,
            parent_phone: studentData.parentPhone || null,
            updated_at: new Date().toISOString()
        };

        // Only update photo if provided
        if (studentData.photo) {
            updateData.photo_url = studentData.photo;
        }

        // Only update NIS if provided and different
        if (studentData.nis) {
            updateData.nis = studentData.nis;
        }

        const { data, error } = await supabase
            .from('users')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating student:', error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (e) {
        console.error('Exception updating student:', e);
        return { success: false, error: e.message };
    }
};

/**
 * Delete a student
 */
export const deleteStudent = async (id) => {
    try {
        // Also delete related activities
        await supabase
            .from('activities')
            .delete()
            .eq('student_id', id);

        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting student:', error);
            return { success: false, error: error.message };
        }

        return { success: true };
    } catch (e) {
        console.error('Exception deleting student:', e);
        return { success: false, error: e.message };
    }
};

