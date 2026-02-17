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
        // 1. Try RPC Call (Fastest)
        const { data, error } = await supabase
            .rpc('get_dashboard_stats', { p_class_name: className });

        if (!error && data) {
            // Calculate derived stats
            const currentRate = Math.round((data.active_today / (data.total_students || 1)) * 100);
            const prevRate = Math.round((data.active_yesterday / (data.total_students || 1)) * 100);
            const growth = currentRate - prevRate;

            return {
                activeToday: data.active_today,
                notActiveToday: (data.total_students - data.active_today),
                totalStudents: data.total_students,
                activityRate: currentRate,
                growth: growth,
                usingRPC: true
            };
        }

        console.warn('RPC get_dashboard_stats failed, falling back to client-side calc:', error);
        throw new Error('RPC Failed');

    } catch (err) {
        // 2. Fallback: Client-Side Calculation (The old heavy way)
        return await calculateStatsClientSide(className);
    }
};

// Fallback logic (Copied from old DashboardMobile.jsx)
const calculateStatsClientSide = async (className) => {
    // Fetch students
    const { students } = await getStudentsByClassName(className, { limit: 1000 });
    const totalStudents = students.length;

    if (totalStudents === 0) {
        return {
            activeToday: 0,
            notActiveToday: 0,
            totalStudents: 0,
            activityRate: 0,
            growth: 0,
            usingRPC: false
        };
    }

    // Fetch activities for Today & Yesterday
    const studentIds = students.map(s => s.id);
    const now = new Date();
    // Adjust to local date string yyyy-mm-dd
    const offset = now.getTimezoneOffset();
    const localToday = new Date(now.getTime() - (offset * 60 * 1000));
    const localYesterday = new Date(localToday.getTime() - (24 * 60 * 60 * 1000));
    const todayStr = localToday.toISOString().split('T')[0];
    const yesterdayStr = localYesterday.toISOString().split('T')[0];

    // We can't filter by date effectively in one simple query without RPC complexity, 
    // so we fetch range and filter in JS (as before)
    const activities = await fetchActivitiesForStudents(studentIds, {
        dateFrom: yesterdayStr,
        dateTo: todayStr,
        limit: 1000
    });

    // Count Active Today
    const activeTodayIds = new Set(
        activities
            .filter(a => (a.rawDate || a.date) === todayStr)
            .map(a => a.studentId)
    );
    const activeToday = activeTodayIds.size;

    // Count Active Yesterday
    const activeYesterdayIds = new Set(
        activities
            .filter(a => (a.rawDate || a.date) === yesterdayStr)
            .map(a => a.studentId)
    );
    const activeYesterday = activeYesterdayIds.size;

    // Rates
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
