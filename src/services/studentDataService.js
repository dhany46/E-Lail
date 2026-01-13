/**
 * Student & Class Data Service (Clean Supabase Version)
 * Simple CRUD operations for classes and students
 */

import { supabase } from '../lib/supabaseClient';

// =====================================================
// CLASS OPERATIONS
// =====================================================

export const getClasses = async () => {
    const { data, error } = await supabase
        .from('classes')
        .select('*')
        .order('name');

    if (error) {
        console.error('Error fetching classes:', error);
        return [];
    }
    return data || [];
};

export const addClass = async (name) => {
    const { data, error } = await supabase
        .from('classes')
        .insert({ name })
        .select()
        .single();

    if (error) {
        console.error('Error adding class:', error);
        return { success: false, error: error.message };
    }
    return { success: true, data };
};

export const updateClass = async (id, name) => {
    const { data, error } = await supabase
        .from('classes')
        .update({ name })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating class:', error);
        return { success: false, error: error.message };
    }
    return { success: true, data };
};

export const deleteClass = async (id) => {
    const { error } = await supabase
        .from('classes')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting class:', error);
        return { success: false, error: error.message };
    }
    return { success: true };
};

// =====================================================
// STUDENT OPERATIONS
// =====================================================

export const getStudents = async () => {
    const { data, error } = await supabase
        .from('students')
        .select(`
            *,
            classes ( name )
        `)
        .order('name');

    if (error) {
        console.error('Error fetching students:', error);
        return [];
    }

    return (data || []).map(s => ({
        id: s.id,
        nis: s.nis,
        name: s.name,
        class: s.classes?.name || '-',
        classId: s.class_id,
        gender: s.gender
    }));
};

export const addStudent = async (studentData) => {
    const { data, error } = await supabase
        .from('students')
        .insert({
            nis: studentData.nis,
            name: studentData.name,
            class_id: studentData.classId,
            gender: studentData.gender || 'Laki-laki'
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding student:', error);
        return { success: false, error: error.message };
    }
    return { success: true, data };
};

export const updateStudent = async (id, studentData) => {
    const { data, error } = await supabase
        .from('students')
        .update({
            nis: studentData.nis,
            name: studentData.name,
            class_id: studentData.classId,
            gender: studentData.gender
        })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating student:', error);
        return { success: false, error: error.message };
    }
    return { success: true, data };
};

export const deleteStudent = async (id) => {
    const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting student:', error);
        return { success: false, error: error.message };
    }
    return { success: true };
};

// Legacy exports (for compatibility - do nothing)
export const getStudentsByClassName = async () => [];
export const seedClassAndStudentData = () => ({});
export const seedAdminDemoData = () => ({});
export const ensureAdminDemoDataSeeded = () => { };
export const ensureDataSeeded = async () => ({});
export const isDataSeeded = () => true;
export const clearSeededData = () => { };
export const enableAutoSeeding = () => { };
