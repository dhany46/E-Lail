/**
 * Dashboard Service
 * Handles optimized data fetching for the Teacher Dashboard.
 * Uses Server-Side RPC functions for heavy calculations.
 */

import { supabase } from '../lib/supabaseClient';
import { getStudentsByClassName } from './studentDataService';
import { fetchActivitiesForStudents } from './activityService';

// =====================================================
// 1. DASHBOARD STATS (Active Today, Growth, etc)
// =====================================================

export const getDashboardStats = async (className) => {
    try {
        // Use client-side calculation as primary to ensure timezone accuracy (WIB/UTC+7)
        // This ensures the dashboard resets at 12:00 AM local time, not UTC.
        return await calculateStatsClientSide(className);
    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        // Fallback to RPC as last resort (note: RPC uses server UTC time)
        const { data, error } = await supabase
            .rpc('get_dashboard_stats', { p_class_name: className });

        if (!error && data) {
            const currentRate = Math.round((data.active_today / (data.total_students || 1)) * 100);
            return {
                activeToday: data.active_today,
                notActiveToday: (data.total_students - data.active_today),
                totalStudents: data.total_students,
                activityRate: currentRate,
                growth: 0,
                usingRPC: true
            };
        }
        throw err;
    }
};

// Optimized: Client-Side Calculation with High Performance Joins
const calculateStatsClientSide = async (className) => {
    // 1. Get current date range in local timezone (WIB/UTC+7)
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const localToday = new Date(now.getTime() - (offset * 60 * 1000));
    const localYesterday = new Date(localToday.getTime() - (24 * 60 * 60 * 1000));
    const todayStr = localToday.toISOString().split('T')[0];
    const yesterdayStr = localYesterday.toISOString().split('T')[0];

    // 2. Parallel Query: Total Students Count & Activity Data for 2 Days
    // We join activities -> students -> classes to filter by Class Name efficiently
    const [studentsResult, activitiesResult] = await Promise.all([
        // Count total students in this class - Fixed Join Syntax
        supabase
            .from('students')
            .select('id, classes!inner(name)', { count: 'exact', head: true })
            .eq('classes.name', className),

        // Fetch only basic activity info for today/yesterday in this class
        supabase
            .from('activities')
            .select(`
                student_id,
                activity_date,
                students!inner(
                    classes!inner(name)
                )
            `)
            .eq('students.classes.name', className)
            .in('activity_date', [todayStr, yesterdayStr])
            .limit(2000) // Safety limit for very large schools
    ]);

    const totalStudents = studentsResult.count || 0;

    if (totalStudents === 0) {
        return { activeToday: 0, notActiveToday: 0, totalStudents: 0, activityRate: 0, growth: 0, usingRPC: false };
    }

    // 3. Process Activity Data in memory (very fast)
    const activeTodayIds = new Set();
    const activeYesterdayIds = new Set();

    (activitiesResult.data || []).forEach(act => {
        if (act.activity_date === todayStr) activeTodayIds.add(act.student_id);
        else if (act.activity_date === yesterdayStr) activeYesterdayIds.add(act.student_id);
    });

    const activeToday = activeTodayIds.size;
    const activeYesterday = activeYesterdayIds.size;

    // 4. Calculate Rates
    const currentRate = Math.round((activeToday / totalStudents) * 100);
    const prevRate = Math.round((activeYesterday / totalStudents) * 100);

    return {
        activeToday,
        notActiveToday: totalStudents - activeToday,
        totalStudents,
        activityRate: currentRate,
        growth: currentRate - prevRate,
        usingRPC: false
    };
};


// =====================================================
// 2. LEADERBOARD (Top 5)
// =====================================================

export const getDashboardLeaderboard = async (className) => {
    try {
        // 1. Try RPC Call
        // Note: Supabase RPC arguments must match the SQL function parameter names exactly
        const { data, error } = await supabase
            .rpc('get_leaderboard_top_5', { p_class_name: className });

        if (!error && data) {
            return data.map((s, index) => ({
                id: s.student_id || s.id, // Handle potential column name diffs
                name: s.name,
                points: s.points || s.total_points,
                rank: index + 1,
                avatar: s.photo_url,
                initials: s.name?.substring(0, 2).toUpperCase()
            }));
        }

        throw new Error('RPC Failed');
    } catch (err) {
        // 2. Fallback to existing heavy service
        // We import dynamically to avoid circular dependencies if any
        const { getLeaderboard } = await import('./leaderboardService');
        const result = await getLeaderboard('semester', 'class', { class: className }, 5);
        return result.data; // Already formatted
    }
};

// =====================================================
// 3. UNREPORTED STUDENTS (Lazy Load)
// =====================================================

export const getUnreportedStudents = async (className) => {
    // This is always client-side heavy, so we only call it when user clicks "Share"
    const { students } = await getStudentsByClassName(className, { limit: 1000 });

    // Get today's activities
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const localToday = new Date(now.getTime() - (offset * 60 * 1000));
    const todayStr = localToday.toISOString().split('T')[0];

    const activities = await fetchActivitiesForStudents(students.map(s => s.id), {
        dateFrom: todayStr,
        dateTo: todayStr,
        limit: 1000
    });

    const activeIds = new Set(activities.map(a => a.studentId));

    const unreported = students
        .filter(s => !activeIds.has(s.id))
        .map(s => s.name)
        .sort((a, b) => a.localeCompare(b));

    const reported = students
        .filter(s => activeIds.has(s.id))
        .map(s => s.name)
        .sort((a, b) => a.localeCompare(b));

    return { unreported, reported, total: students.length };
};

// =====================================================
// 4. FULL CLASS LEADERBOARD
// =====================================================

export const getClassLeaderboard = async (className) => {
    try {
        // 1. Try RPC Call
        const { data, error } = await supabase
            .rpc('get_class_leaderboard', { p_class_name: className });

        if (!error && data) {
            return {
                data: data.map((s, index) => ({
                    id: s.student_id,
                    name: s.name,
                    points: s.total_points,
                    rank: index + 1,
                    avatar: s.photo_url,
                    initials: s.name?.substring(0, 2).toUpperCase()
                })),
                timestamp: Date.now()
            };
        }

        throw new Error('RPC Failed');
    } catch (err) {
        console.warn('RPC get_class_leaderboard failed, falling back:', err);
        // 2. Fallback to existing heavy service
        const { getLeaderboard } = await import('./leaderboardService');
        // Construct a user object with just the class, as that's what's needed for 'class' scope
        return await getLeaderboard('semester', 'class', { class: className });
    }
};
