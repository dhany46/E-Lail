/**
 * Teacher Data Service (Clean Supabase Version)
 * Simple CRUD operations for teachers
 */

import { supabase } from '../lib/supabaseClient';

export const getTeachers = async () => {
    const { data, error } = await supabase
        .from('teachers')
        .select(`
            *,
            classes ( name )
        `)
        .order('name');

    if (error) {
        console.error('Error fetching teachers:', error);
        return [];
    }

    return (data || []).map(t => ({
        id: t.id,
        name: t.name,
        email: t.email,
        niy: t.niy || '',
        class: t.classes?.name || '-',
        classId: t.class_id,
        role: t.role || 'Guru',
        photo: t.photo_url || '',
        gender: t.gender || '', // Added gender
        initials: t.name?.substring(0, 2).toUpperCase()
    }));
};

export const addTeacher = async (teacherData) => {
    const { data, error } = await supabase
        .from('teachers')
        .insert({
            name: teacherData.name,
            email: teacherData.email,
            niy: teacherData.niy,
            class_id: teacherData.classId || null,
            role: teacherData.role || 'Guru',
            photo_url: teacherData.photo,
            gender: teacherData.gender // Added gender
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding teacher:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true, data };
};

export const updateTeacher = async (id, teacherData) => {
    const updates = {};
    if (teacherData.name !== undefined) updates.name = teacherData.name;
    if (teacherData.email !== undefined) updates.email = teacherData.email;
    if (teacherData.niy !== undefined) updates.niy = teacherData.niy;
    if (teacherData.classId !== undefined) updates.class_id = teacherData.classId;
    if (teacherData.role !== undefined) updates.role = teacherData.role;
    if (teacherData.photo !== undefined) updates.photo_url = teacherData.photo;
    if (teacherData.gender !== undefined) updates.gender = teacherData.gender; // Added gender

    if (Object.keys(updates).length === 0) return { success: true };

    const { data, error } = await supabase
        .from('teachers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating teacher:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true, data };
};

export const deleteTeacher = async (id) => {
    const { error } = await supabase
        .from('teachers')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting teacher:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true };
};

// =====================================================
// CLASS SUBJECTS OPERATIONS (GURU MAPEL)
// =====================================================

export const getClassSubjects = async (classId) => {
    const { data, error } = await supabase
        .from('class_subjects')
        .select(`
            id,
            subject_name,
            teachers ( id, name, niy )
        `)
        .eq('class_id', classId)
        .order('subject_name');

    if (error) {
        console.error('Error fetching class subjects:', error);
        return [];
    }
    return data.map(item => ({
        id: item.id,
        subject: item.subject_name,
        teacherName: item.teachers?.name,
        teacherId: item.teachers?.id,
        classId: classId
    }));
};

export const addClassSubject = async (classId, teacherId, subjectName) => {
    const { data, error } = await supabase
        .from('class_subjects')
        .insert({
            class_id: classId,
            teacher_id: teacherId,
            subject_name: subjectName
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding class subject:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true, data };
};

export const deleteClassSubject = async (id) => {
    const { error } = await supabase
        .from('class_subjects')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting class subject:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true };
};

// Legacy exports
export const saveTeachers = async () => { };
export const ensureTeacherDataSeeded = () => { };
