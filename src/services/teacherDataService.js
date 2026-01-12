/**
 * Teacher Data Service
 * Manages teacher data in localStorage
 */

const DEFAULT_TEACHERS = [];

export const getTeachers = () => {
    const data = localStorage.getItem('teachers_data');
    return data ? JSON.parse(data) : [];
};

export const saveTeachers = (teachers) => {
    localStorage.setItem('teachers_data', JSON.stringify(teachers));
};

export const ensureTeacherDataSeeded = () => {
    const existingDate = localStorage.getItem('teachers_data');
    if (!existingDate) {
        saveTeachers(DEFAULT_TEACHERS);
        return DEFAULT_TEACHERS;
    }
    return JSON.parse(existingDate);
};
