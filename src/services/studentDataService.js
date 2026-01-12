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

// Seed all data (Disabled for Supabase - Managed via Migration)
export const seedClassAndStudentData = () => {
    console.log('Seeding disabled in Supabase mode. Use Migration Service.');
    return { classes: [], students: [] };
};

export const seedAdminDemoData = () => {
    console.log('Admin Demo Seeding disabled in Supabase mode.');
    return { classes: [], students: [] };
};

export const ensureAdminDemoDataSeeded = () => { };
export const ensureDataSeeded = async () => {
    // Just return current data
    return { classes: await getClasses(), students: await getStudents() };
};

export const isDataSeeded = () => true;
export const clearSeededData = () => { };
export const enableAutoSeeding = () => { };

// Get classes from Supabase
export const getClasses = async () => {
    try {
        const { data, error } = await supabase
            .from('classes')
            .select('*')
            .order('name');

        if (error) {
            console.error('Error fetching classes:', error);
            return [];
        }
        return data || [];
    } catch (e) {
        console.error('Exception fetching classes:', e);
        return [];
    }
};

// Get students from Supabase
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

        // Transform to match expected frontend format
        return (data || []).map(student => ({
            id: student.id,
            nis: student.nis,
            name: student.name,
            class: student.classes?.name || '-',
            classId: student.class_id,
            weeklyPoints: student.weekly_points || 0, // Assuming column exists or defaulting
            semesterPoints: student.total_points || 0,
            previousRank: 0, // Calculation complex in SQL, ignoring for now
            streak: student.streak || 0,
            avatar: student.photo_url || getInitialsAvatar(student.name),
            points: student.weekly_points || 0
        }));
    } catch (e) {
        console.error('Exception fetching students:', e);
        return [];
    }
};

// Get students by class name
export const getStudentsByClassName = async (className) => {
    // First get class ID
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
