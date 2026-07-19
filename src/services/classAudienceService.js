import { supabase } from '../lib/supabaseClient';

export const WORSHIP_AUDIENCE = Object.freeze({
    STUDENT: 'student',
    TEACHER: 'teacher'
});

export const audienceFromClass = (classData) => (
    classData?.is_teacher_class === true
        ? WORSHIP_AUDIENCE.TEACHER
        : WORSHIP_AUDIENCE.STUDENT
);

export const getStudentWorshipAudience = async (studentId) => {
    if (!studentId) return WORSHIP_AUDIENCE.STUDENT;

    try {
        const { data, error } = await supabase
            .from('students')
            .select('classes!class_id(is_teacher_class)')
            .eq('id', studentId)
            .single();

        if (error) throw error;
        return audienceFromClass(data?.classes);
    } catch (error) {
        console.error('[ClassAudience] Failed to resolve student class:', error);
        return WORSHIP_AUDIENCE.STUDENT;
    }
};

export const setTeacherClass = async (classId) => {
    try {
        const { data, error } = await supabase.rpc('set_teacher_class', {
            target_class_id: classId
        });

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('[ClassAudience] Failed to set teacher class:', error);
        return { success: false, error: error.message };
    }
};
