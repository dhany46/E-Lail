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
// OPTIMIZED: cached class ID, combined queries, inline counts
const classIdCache = {};

const getCachedClassId = async (className) => {
    if (classIdCache[className]) return classIdCache[className];
    const { data, error } = await supabase
        .from('classes')
        .select('id')
        .eq('name', className)
        .single();
    if (error || !data) return null;
    classIdCache[className] = data.id;
    return data.id;
};

export const getStudentsByClassName = async (className, { page = 1, limit = 10, search = '', filterStatus = 'all', cursor = null } = {}) => {
    if (!className) return { students: [], total: 0, counts: { pending: 0, approved: 0 } };

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // 1. Get class ID (cached after first call)
    const classId = await getCachedClassId(className);
    if (!classId) return { students: [], total: 0, counts: { pending: 0, unreported: 0 } };

    // 2. Get ALL student IDs in class (needed for filter + counts)
    const { data: allClassStudents } = await supabase
        .from('students')
        .select('id')
        .eq('class_id', classId);

    const allIds = (allClassStudents || []).map(s => s.id);
    const totalClassStudents = allIds.length;

    // 3. Two lightweight parallel queries — only fetch student_id (not full rows)
    let pendingStudentIds = new Set();
    let approvedStudentIds = new Set();

    if (allIds.length > 0) {
        // Run both queries in parallel for speed
        const [pendingResult, approvedResult] = await Promise.all([
            supabase.from('activities').select('student_id').in('student_id', allIds).eq('status', 'Menunggu'),
            supabase.from('activities').select('student_id').in('student_id', allIds).in('status', ['Disetujui', 'Terverifikasi'])
        ]);

        (pendingResult.data || []).forEach(a => pendingStudentIds.add(a.student_id));
        (approvedResult.data || []).forEach(a => approvedStudentIds.add(a.student_id));
    }

    // 4. Calculate counts (inline, no separate function needed)
    const counts = {
        pending: pendingStudentIds.size,
        approved: approvedStudentIds.size
    };

    // Safety: If requesting a page beyond available data, return empty immediately
    // This prevents Supabase 416 Range Not Satisfiable error
    let effectiveTotal = totalClassStudents;
    if (filterStatus === 'pending') effectiveTotal = pendingStudentIds.size;
    else if (filterStatus === 'approved') effectiveTotal = approvedStudentIds.size;

    if (from >= effectiveTotal && effectiveTotal > 0) {
        return { students: [], total: effectiveTotal, counts };
    }
    if (effectiveTotal === 0 && from > 0) {
        return { students: [], total: 0, counts };
    }

    // 5. Build filtered student query
    let studentQuery = supabase
        .from('students')
        .select('*', { count: 'exact' })
        .eq('class_id', classId);

    // Apply search
    if (search && search.trim() !== '') {
        const searchTerm = `%${search.trim()}%`;
        studentQuery = studentQuery.or(`name.ilike.${searchTerm},nis.ilike.${searchTerm}`);
    }

    // Apply filter using already-fetched data (no extra queries!)
    if (filterStatus === 'pending') {
        const ids = [...pendingStudentIds];
        studentQuery = studentQuery.in('id', ids.length > 0 ? ids : ['00000000-0000-0000-0000-000000000000']);
    } else if (filterStatus === 'approved') {
        const ids = [...approvedStudentIds];
        studentQuery = studentQuery.in('id', ids.length > 0 ? ids : ['00000000-0000-0000-0000-000000000000']);
    }

    // 6. Apply pagination (Cursor-based priority, fallback to offset)
    studentQuery = studentQuery.order('name', { ascending: true });

    if (cursor) {
        studentQuery = studentQuery.gt('name', cursor);
    } else {
        // Only apply range if no cursor (first page)
        studentQuery = studentQuery.range(from, to);
    }

    // Always limit if cursor is used or just to be safe
    if (cursor) {
        studentQuery = studentQuery.limit(limit);
    }

    const { data: students, count, error: studentError } = await studentQuery;

    if (studentError) {
        console.error('Error fetching students by class:', studentError);
        return { students: [], total: 0, counts };
    }

    // 7. Get semester points (only for returned page of students)
    const studentIds = (students || []).map(s => s.id);
    let pointsMap = {};

    if (studentIds.length > 0) {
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
            activities.forEach(act => {
                if (!pointsMap[act.student_id]) pointsMap[act.student_id] = 0;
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
        total: count || 0,
        counts
    };
};

export const seedClassAndStudentData = () => ({});
export const seedAdminDemoData = () => ({});
export const ensureAdminDemoDataSeeded = () => { };
export const ensureDataSeeded = async () => ({});
export const isDataSeeded = () => true;
export const clearSeededData = () => { };
export const enableAutoSeeding = () => { };
