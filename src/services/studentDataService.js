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
            level: level,
            is_teacher_class: classData.isTeacherClass === true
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

    if (classData.isTeacherClass !== undefined) {
        updatePayload.is_teacher_class = classData.isTeacherClass;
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

export const mapStudentRow = (s) => ({
    id: s.id,
    nis: s.nis,
    name: s.name,
    class: s.status === 'graduated' ? 'Lulus' : s.classes?.name || '-',
    classId: s.class_id,
    gender: s.gender,
    birthPlace: s.birth_place,
    birthDate: s.birth_date,
    parentPhone: s.parent_phone,
    photo: s.photo_url,
    status: s.status || 'active',
    graduatedAt: s.graduated_at || null
});

export const getStudents = async ({ status = 'active' } = {}) => {
    let query = supabase
        .from('students')
        .select(`
            *,
            classes!class_id ( name )
        `)
        .order('name');

    if (status !== 'all') query = query.eq('status', status);
    const { data, error } = await query;

    if (error) {
        console.error('Error fetching students:', error);
        return [];
    }

    return (data || []).map(mapStudentRow);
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
            photo_url: studentData.photo,
            status: 'active'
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
    if (studentData.status !== undefined) updates.status = studentData.status;
    if (studentData.graduatedAt !== undefined) updates.graduated_at = studentData.graduatedAt;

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

export const reactivateStudent = async (studentId, classId) => updateStudent(studentId, {
    classId,
    status: 'active',
    graduatedAt: null
});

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
    if (!classId) return { students: [], total: 0, counts: { pending: 0, approved: 0 } };

    // 2. Get ALL student IDs in class (needed for filter + counts)
    const { data: allClassStudents } = await supabase
        .from('students')
        .select('id')
        .eq('class_id', classId)
        .eq('status', 'active');

    const allIds = (allClassStudents || []).map(s => s.id);
    const totalClassStudents = allIds.length;

    // 3. Two lightweight parallel queries — only fetch student_id (not full rows)
    let pendingStudentIds = new Set();
    let approvedStudentIds = new Set();

    if (allIds.length > 0) {
        // Run both queries in parallel for speed
        // Increased limit to 5000 to ensure we catch all students/activities in larger datasets
        const [pendingResult, approvedResult] = await Promise.all([
            supabase.from('activities').select('student_id').in('student_id', allIds).eq('status', 'Menunggu').limit(5000),
            supabase.from('activities').select('student_id', { count: 'exact' }).in('student_id', allIds).in('status', ['Disetujui', 'Terverifikasi', 'Ditolak']).limit(5000)
        ]);

        const pendingData = pendingResult.data || [];
        const approvedData = approvedResult.data || [];

        pendingData.forEach(a => pendingStudentIds.add(a.student_id));
        approvedData.forEach(a => approvedStudentIds.add(a.student_id));

    }

    // 4. Calculate counts
    const counts = {
        pending: pendingStudentIds.size, // Number of students with pending reports
        approved: totalClassStudents // Total number of students in the class (history view shows all)
    };

    // Safety: If requesting a page beyond available data, return empty immediately
    // This prevents Supabase 416 Range Not Satisfiable error
    let effectiveTotal = totalClassStudents;
    if (filterStatus === 'pending') effectiveTotal = pendingStudentIds.size;
    else if (filterStatus === 'approved') effectiveTotal = approvedStudentIds.size;

    if (from >= effectiveTotal && effectiveTotal > 0 && !cursor) {
        return { students: [], total: effectiveTotal, counts };
    }
    if (effectiveTotal === 0 && from > 0) {
        return { students: [], total: 0, counts };
    }

    // 5. Build filtered student query
    let studentQuery = supabase
        .from('students')
        .select('id, nis, name, class_id, gender, birth_place, birth_date, parent_phone, photo_url', { count: 'exact' })
        .eq('class_id', classId)
        .eq('status', 'active');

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

    // 6. Apply pagination (Composite Cursor: Name + ID)
    // Always sort by name then ID for stable pagination
    studentQuery = studentQuery.order('name', { ascending: true }).order('id', { ascending: true });

    if (cursor && typeof cursor === 'object' && cursor.name && cursor.id) {
        // Advanced logic to handle duplicate names: 
        // Get records where (name > cursorName) OR (name == cursorName AND id > cursorId)
        studentQuery = studentQuery.or(`name.gt."${cursor.name}",and(name.eq."${cursor.name}",id.gt."${cursor.id}")`);
        studentQuery = studentQuery.limit(limit);
    } else if (typeof cursor === 'string') {
        // Fallback for older string-only cursor (less robust)
        studentQuery = studentQuery.gt('name', cursor);
        studentQuery = studentQuery.limit(limit);
    } else {
        // Only apply range if no cursor (first page)
        studentQuery = studentQuery.range(from, to);
    }

    const { data: students, count, error: studentError } = await studentQuery;

    if (studentError) {
        console.error('Error fetching students by class:', studentError);
        return { students: [], total: 0, counts };
    }

    // 7. Get semester points & pending counts (only for returned page of students)
    const studentIds = (students || []).map(s => s.id);
    let pointsMap = {};
    let approvedCountMap = {};
    let studentPendingCounts = {};
    let latestPendingMap = {};

    if (studentIds.length > 0) {
        // Parallel fetch for points and pending counts
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const semesterStart = month >= 6 ? `${year}-07-01` : `${year}-01-01`;
        const semesterEnd = month >= 6 ? `${year}-12-31` : `${year}-06-30`;

        const [pointsResult, pendingCountResult] = await Promise.all([
            // Paginated fetch to bypass Supabase 1000-row limit
            (async () => {
                const PAGE_SIZE = 1000;
                let allData = [];
                let from = 0;
                let hasMore = true;
                while (hasMore) {
                    const { data, error } = await supabase
                        .from('activities')
                        .select('student_id, points')
                        .in('student_id', studentIds)
                        .in('status', ['Disetujui', 'Terverifikasi'])
                        .gte('activity_date', semesterStart)
                        .lte('activity_date', semesterEnd)
                        .order('id', { ascending: true })
                        .range(from, from + PAGE_SIZE - 1);
                    if (error) return { data: null, error };
                    const rows = data || [];
                    allData = allData.concat(rows);
                    hasMore = rows.length === PAGE_SIZE;
                    from += PAGE_SIZE;
                }
                return { data: allData, error: null };
            })(),
            supabase
                .from('activities')
                .select('student_id, created_at')
                .in('student_id', studentIds)
                .eq('status', 'Menunggu')
                .order('created_at', { ascending: true })
        ]);

        if (!pointsResult.error && pointsResult.data) {
            pointsResult.data.forEach(act => {
                pointsMap[act.student_id] = (pointsMap[act.student_id] || 0) + (act.points || 0);
                approvedCountMap[act.student_id] = (approvedCountMap[act.student_id] || 0) + 1;
            });
        }

        if (!pendingCountResult.error && pendingCountResult.data) {
            pendingCountResult.data.forEach(act => {
                const sid = act.student_id;
                studentPendingCounts[sid] = (studentPendingCounts[sid] || 0) + 1;
                // Since it's ordered ascending, the first one encountered for each student is the oldest
                if (!latestPendingMap[sid]) {
                    latestPendingMap[sid] = act.created_at;
                }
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
        totalPoints: pointsMap[s.id] || 0,
        pendingCount: studentPendingCounts[s.id] || 0,
        approvedCount: approvedCountMap[s.id] || 0,
        latestPendingTimestamp: latestPendingMap[s.id] || null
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
