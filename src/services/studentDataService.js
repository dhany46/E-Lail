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

export const addClass = async (classData) => {
    // Determine level if not provided (fallback)
    let level = classData.level;

    // If level is NOT provided, try to extract from name (e.g. "4A" -> "4")
    if (!level && classData.name) {
        const match = classData.name.match(/\d+/);
        level = match ? match[0] : 'Lainnya';
    }

    const { data, error } = await supabase
        .from('classes')
        .insert({
            name: classData.name,
            level: level
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding class:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true, data };
};

export const updateClass = async (id, classData) => {
    const updatePayload = {
        name: classData.name
    };

    if (classData.level) {
        updatePayload.level = classData.level;
    }

    const { data, error } = await supabase
        .from('classes')
        .update(updatePayload)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating class:', error);
        return { success: false, error: error.message, code: error.code };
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
        return { success: false, error: error.message, code: error.code };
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
            classes!class_id ( name )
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
        gender: s.gender,
        birthPlace: s.birth_place,
        birthDate: s.birth_date,
        parentPhone: s.parent_phone,
        photo: s.photo_url
    }));
};

export const addStudent = async (studentData) => {
    const { data, error } = await supabase
        .from('students')
        .insert({
            nis: studentData.nis,
            name: studentData.name,
            class_id: studentData.classId,
            gender: studentData.gender || 'Laki-laki',
            birth_place: studentData.birthPlace,
            birth_date: studentData.birthDate || null,
            parent_phone: studentData.parentPhone,
            photo_url: studentData.photo
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding student:', error);
        return { success: false, error: error.message, code: error.code };
    }
    return { success: true, data };
};

export const updateStudent = async (id, studentData) => {
    const updates = {};
    if (studentData.nis !== undefined) updates.nis = studentData.nis;
    if (studentData.name !== undefined) updates.name = studentData.name;
    if (studentData.classId !== undefined) updates.class_id = studentData.classId;
    if (studentData.gender !== undefined) updates.gender = studentData.gender;
    if (studentData.birthPlace !== undefined) updates.birth_place = studentData.birthPlace;
    if (studentData.birthDate !== undefined) updates.birth_date = studentData.birthDate;
    if (studentData.parentPhone !== undefined) updates.parent_phone = studentData.parentPhone;
    if (studentData.photo !== undefined) updates.photo_url = studentData.photo;

    if (Object.keys(updates).length === 0) return { success: true };

    const { data, error } = await supabase
        .from('students')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating student:', error);
        return { success: false, error: error.message, code: error.code };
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

// Fetch students by class name (for Teacher Reports)
// Fetch students by class name (for Teacher Reports)
// Now supports pagination
// Now supports pagination and search
export const getStudentsByClassName = async (className, { page = 1, limit = 10, search = '' } = {}) => {
    if (!className) return { students: [], total: 0 };

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // First, get the class ID by name
    const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('id')
        .eq('name', className)
        .single();

    if (classError || !classData) {
        console.error('Error finding class:', classError);
        return { students: [], total: 0 };
    }

    // Build Student Query
    let studentQuery = supabase
        .from('students')
        .select('*', { count: 'exact' })
        .eq('class_id', classData.id);

    // Apply Search if provided (ILIKE for Name or NIS)
    if (search && search.trim() !== '') {
        const searchTerm = `%${search.trim()}%`;
        // Supabase "or" syntax: "column.operator.value,column.operator.value"
        studentQuery = studentQuery.or(`name.ilike.${searchTerm},nis.ilike.${searchTerm}`);
    }

    // Apply Order and Pagination
    studentQuery = studentQuery
        .order('name')
        .range(from, to);

    const { data: students, count, error: studentError } = await studentQuery;

    if (studentError) {
        console.error('Error fetching students by class:', studentError);
        return { students: [], total: 0 };
    }

    // Get activities for these students to calculate total points
    const studentIds = (students || []).map(s => s.id);

    let pointsMap = {};
    if (studentIds.length > 0) {
        // Determine current semester date range (same as leaderboard)
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const semesterStart = month >= 6 ? `${year}-07-01` : `${year}-01-01`;
        const semesterEnd = month >= 6 ? `${year}-12-31` : `${year}-06-30`;

        const { data: activities, error: actError } = await supabase
            .from('activities')
            .select('student_id, points, status')
            .in('student_id', studentIds)
            .in('status', ['Disetujui', 'Terverifikasi'])
            .gte('activity_date', semesterStart)
            .lte('activity_date', semesterEnd);

        if (!actError && activities) {
            // Calculate total points per student
            activities.forEach(act => {
                if (!pointsMap[act.student_id]) {
                    pointsMap[act.student_id] = 0;
                }
                pointsMap[act.student_id] += (act.points || 0);
            });
        }
    }

    const formattedStudents = (students || []).map(s => ({
        id: s.id,
        nis: s.nis,
        name: s.name,
        class: className,
        classId: s.class_id,
        gender: s.gender,
        birthPlace: s.birth_place,
        birthDate: s.birth_date,
        parentPhone: s.parent_phone,
        photo: s.photo_url,
        avatar: s.photo_url,
        totalPoints: pointsMap[s.id] || 0
    }));

    return {
        students: formattedStudents,
        total: count || 0
    };
};
export const seedClassAndStudentData = () => ({});
export const seedAdminDemoData = () => ({});
export const ensureAdminDemoDataSeeded = () => { };
export const ensureDataSeeded = async () => ({});
export const isDataSeeded = () => true;
export const clearSeededData = () => { };
export const enableAutoSeeding = () => { };
