/**
 * Service to handle Leaderboard data operations.
 * Uses caching to reduce database load.
 */

import { getStudents, getClasses, ensureDataSeeded } from './studentDataService';
import { supabase } from '../lib/supabaseClient';

// ==============================================
// CACHE CONFIGURATION
// ==============================================
const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 minutes in milliseconds

// In-memory cache for leaderboard data
let leaderboardCache = {
    data: null,           // The cached leaderboard data (all students with points)
    timestamp: null,      // When the cache was last updated
    expiresAt: null       // When the cache expires
};

// Check if cache is still valid
const isCacheValid = () => {
    if (!leaderboardCache.data || !leaderboardCache.expiresAt) {
        return false;
    }
    return Date.now() < leaderboardCache.expiresAt;
};

// Get cached data or null if expired
const getCachedData = () => {
    if (isCacheValid()) {
        return leaderboardCache.data;
    }
    return null;
};

// Save data to cache
const setCacheData = (data) => {
    const now = Date.now();
    leaderboardCache = {
        data,
        timestamp: now,
        expiresAt: now + CACHE_DURATION_MS
    };
};

// Clear cache (useful when activities are verified/updated)
export const clearLeaderboardCache = () => {
    leaderboardCache = {
        data: null,
        timestamp: null,
        expiresAt: null
    };
};

// Get cache info for display
export const getCacheInfo = () => {
    if (!leaderboardCache.timestamp) {
        return { isCached: false, lastUpdate: null, expiresIn: null };
    }
    const now = Date.now();
    const expiresIn = Math.max(0, leaderboardCache.expiresAt - now);
    return {
        isCached: isCacheValid(),
        lastUpdate: leaderboardCache.timestamp,
        expiresIn: Math.round(expiresIn / 1000 / 60) // minutes remaining
    };
};

// ==============================================
// CORE FUNCTIONS
// ==============================================

/**
 * Get current semester date range.
 * Matches the logic used in student dashboard (index.jsx) and profile (ProfileMobile.jsx).
 * Jul-Dec = Semester 1, Jan-Jun = Semester 2.
 */
const getCurrentSemesterRange = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-11

    if (month >= 6) { // Jul - Dec (Semester 1)
        return { start: `${year}-07-01`, end: `${year}-12-31` };
    } else { // Jan - Jun (Semester 2)
        return { start: `${year}-01-01`, end: `${year}-06-30` };
    }
};

/**
 * Batch calculate points for ALL students in a single query.
 * Filters by current semester to match student dashboard/profile views.
 * 
 * Old: 470 students × 1 query each = 470 API calls
 * New: 1 single query → group by student_id client-side
 */
const calculateAllStudentPointsBatch = async () => {
    try {
        const { start, end } = getCurrentSemesterRange();

        // 1. Try RPC (fastest — single query, GROUP BY on server)
        const { data: rpcData, error: rpcError } = await supabase
            .rpc('get_all_student_points', { p_start: start, p_end: end });

        if (!rpcError && rpcData) {
            const pointsMap = new Map();
            for (const row of rpcData) {
                pointsMap.set(row.student_id, row.total_points || 0);
            }
            console.log(`[Leaderboard] RPC: ${pointsMap.size} students with points`);
            return pointsMap;
        }

        console.warn('[Leaderboard] RPC get_all_student_points failed, falling back:', rpcError);

        // 2. Fallback: Client-side pagination (old approach)
        const PAGE_SIZE = 1000;
        let allData = [];
        let from = 0;
        let hasMore = true;

        while (hasMore) {
            const { data, error } = await supabase
                .from('activities')
                .select('student_id, points')
                .in('status', ['Terverifikasi', 'Disetujui'])
                .gte('activity_date', start)
                .lte('activity_date', end)
                .order('id', { ascending: true })
                .range(from, from + PAGE_SIZE - 1);

            if (error) {
                console.error('[Leaderboard] Error fetching batch points:', error);
                return new Map();
            }

            const rows = data || [];
            allData = allData.concat(rows);
            hasMore = rows.length === PAGE_SIZE;
            from += PAGE_SIZE;
        }

        const pointsMap = new Map();
        for (const row of allData) {
            const current = pointsMap.get(row.student_id) || 0;
            pointsMap.set(row.student_id, current + (row.points || 0));
        }

        console.log(`[Leaderboard] Fallback: Fetched ${allData.length} activities for ${pointsMap.size} students`);

        return pointsMap;
    } catch (e) {
        console.error('[Leaderboard] Batch points calculation failed:', e);
        return new Map();
    }
};

/**
 * Calculate points for a single student (fallback, used only when student
 * is not found in the batch result, e.g. for currentUser lookup).
 * Uses same semester filter as batch function for consistency.
 */
const calculateActualPoints = async (studentId) => {
    if (!studentId) return 0;
    try {
        const { start, end } = getCurrentSemesterRange();

        const { data, error } = await supabase
            .from('activities')
            .select('points')
            .eq('student_id', studentId)
            .in('status', ['Terverifikasi', 'Disetujui'])
            .gte('activity_date', start)
            .lte('activity_date', end);

        if (error) return 0;
        return (data || []).reduce((sum, row) => sum + (row.points || 0), 0);
    } catch (e) {
        console.error('Error calculating points for', studentId, e);
        return 0;
    }
};

// Get leaderboard data - uses cache if available
const getLeaderboardData = async () => {
    // Check cache first
    const cachedData = getCachedData();
    if (cachedData) {
        return cachedData;
    }

    // Fetch students and all points in parallel (2 queries instead of 470+)
    const [students, pointsMap] = await Promise.all([
        getStudents(),
        calculateAllStudentPointsBatch()
    ]);

    // Merge points into student data
    const freshData = students.map(student => ({
        ...student,
        weeklyPoints: pointsMap.get(student.id) || 0,
        semesterPoints: pointsMap.get(student.id) || 0
    }));

    // Save to cache (15 minutes)
    setCacheData(freshData);

    return freshData;
};

// Helper to get avatar - prioritize actual photo over generated avatar
const getStudentAvatar = (student) => {
    // Priority: photo (user uploaded) > avatar (generated) > null
    return student.photo || student.avatar || null;
};

/**
 * Helper to get 3 PM timestamp for cache validation
 */
const getLast3PMTimestamp = () => {
    const now = new Date();
    const target = new Date(now);
    target.setHours(15, 0, 0, 0);
    if (now < target) {
        target.setDate(target.getDate() - 1);
    }
    return target.getTime();
};

/**
 * Get Academic Semester Label
 */
const getSemesterLabel = () => {
    const now = new Date();
    const month = now.getMonth(); // 0-11
    const year = now.getFullYear();

    // July (6) to December (11) = Ganjil (Start Year / Start Year + 1)
    if (month >= 6) {
        return `Semester Ganjil ${year}/${year + 1}`;
    }
    // January (0) to June (5) = Genap (Start Year - 1 / Start Year)
    else {
        return `Semester Genap ${year - 1}/${year}`;
    }
};

/**
 * Get Weekly Label (Date Range)
 */
const getWeeklyLabel = () => {
    const now = new Date();
    const day = now.getDay(); // 0 is Sunday
    // Adjust to Monday as start
    const diffToMon = now.getDate() - day + (day === 0 ? -6 : 1);

    const monday = new Date(now.setDate(diffToMon));
    const sunday = new Date(now.setDate(monday.getDate() + 6));

    const options = { day: 'numeric', month: 'short' };
    return `${monday.toLocaleDateString('id-ID', options)} - ${sunday.toLocaleDateString('id-ID', options)}`;
};

/**
 * Fetches leaderboard data.
 * @param {string} period - 'weekly' or 'semester'
 * @param {string} scope - 'global' or 'class' (Default: 'global')
 * @param {Object} userContext - Current logged in user object (required for 'class' scope)
 * @param {number|null} limit - Maximum number of students to return (null = all students)
 * @returns {Promise<{data: Array, currentUser: Object, lastUpdated: number, meta: Object, hasMore: boolean, totalCount: number}>}
 */
export const getLeaderboard = async (period = 'weekly', scope = 'global', userContext = null, limit = null) => {
    // Determine metadata
    let periodLabel = '';
    if (period === 'semester') {
        periodLabel = getSemesterLabel();
    } else {
        periodLabel = getWeeklyLabel(); // Default 'weekly'
    }

    // Filter Data based on Scope
    const allData = await getLeaderboardData();
    let filteredData = allData;

    if (scope === 'global') {
        // For global/school scope, exclude guru-level class students
        const classes = await getClasses();
        const guruClassNames = classes
            .filter(c => c.level === 'guru')
            .map(c => c.name.toLowerCase().trim());
        filteredData = allData.filter(student => {
            const studentClass = (student.class || '').toLowerCase().trim();
            return !guruClassNames.includes(studentClass);
        });
    } else if (scope === 'class') {
        // For class scope, show only students in the same class (including guru classes)
        const targetClass = (userContext?.class || '1 Ar-Rahman').toLowerCase().trim();
        filteredData = allData.filter(student => {
            const studentClass = (student.class || '').toLowerCase().trim();
            return studentClass === targetClass;
        });
    }

    // Process Points & Rank
    // Note: In real app, we would query DB for range. Here we map properties.
    const data = filteredData.map(student => ({
        ...student,
        points: period === 'semester' ? student.semesterPoints : student.weeklyPoints,
        avatar: getStudentAvatar(student), // Use actual photo if available
        initials: student.initials || student.name?.substring(0, 2).toUpperCase()
    }));

    // Sort descending
    data.sort((a, b) => b.points - a.points);

    // Add Rank (before limiting)
    const rankedData = data.map((student, index) => ({
        ...student,
        rank: index + 1
    }));

    // Store total count before limiting
    const totalCount = rankedData.length;

    // Apply limit if specified (for lazy loading)
    const limitedData = limit ? rankedData.slice(0, limit) : rankedData;
    const hasMore = limit ? rankedData.length > limit : false;

    // Find current user in the FULL ranked data (not limited)
    let currentUser = null;
    if (userContext) {
        // Try to find by ID first (most reliable)
        currentUser = rankedData.find(s => s.id === userContext.id);
        // Fallback: find by name
        if (!currentUser) {
            currentUser = rankedData.find(s => s.name === userContext.name);
        }
    }

    // If user not found in ranked data but userContext exists, create entry for them
    if (!currentUser && userContext) {
        // Calculate points for current user if they have an ID
        let userPoints = 0;
        if (userContext.id) {
            userPoints = await calculateActualPoints(userContext.id);
        }

        currentUser = {
            id: userContext.id,
            name: userContext.name,
            class: userContext.class,
            rank: rankedData.length + 1,
            points: userPoints,
            weeklyPoints: userPoints,
            semesterPoints: userPoints,
            avatar: userContext.photo || null,
            initials: userContext.name?.substring(0, 2).toUpperCase()
        };

        // Add user to rankedData if scope is 'class' and data is empty
        // This ensures the user sees themselves even if they're the only one in the class
        if (rankedData.length === 0) {
            rankedData.push({ ...currentUser, rank: 1 });
            currentUser.rank = 1;
        }
    } else if (currentUser && userContext?.photo) {
        // Ensure currentUser has proper avatar from userContext if logged in
        currentUser = { ...currentUser, avatar: userContext.photo };
    }

    const result = {
        data: limitedData,
        currentUser,
        timestamp: Date.now(),
        meta: {
            periodLabel
        },
        hasMore,
        totalCount
    };

    return result;
};

/**
 * Format timestamp to readable string
 * @param {number} timestamp 
 * @returns {string}
 */
export const formatLastUpdate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).format(date).replace('.', ':') + ' WIB';
};
