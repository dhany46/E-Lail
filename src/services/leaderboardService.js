/**
 * Service to handle Leaderboard data operations.
 * Uses caching to reduce database load.
 */

import { getStudents, getClasses, ensureDataSeeded } from './studentDataService';
import { fetchActivities } from './activityService';
import { formatToTitleCase } from '../utils/textUtils';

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

// Calculate actual points from VERIFIED activity reports for a specific student
const calculateActualPoints = async (studentId = null) => {
    try {
        const result = await fetchActivities(studentId, { limit: 1000, offset: 0 });
        const activities = result.activities || [];
        // Only count verified activities
        const verifiedActivities = activities.filter(a =>
            a.status === 'Terverifikasi' || a.status === 'Disetujui'
        );
        return verifiedActivities.reduce((sum, activity) => sum + (activity.points || 0), 0);
    } catch (e) {
        console.error("Error calculating points for", studentId, e);
        return 0;
    }
};

// Get leaderboard data - uses cache if available
const getLeaderboardData = async () => {
    // Check cache first
    const cachedData = getCachedData();
    if (cachedData) {
        // console.log('[Leaderboard] Using cached data, expires in', getCacheInfo().expiresIn, 'minutes');
        return cachedData;
    }

    // console.log('[Leaderboard] Cache expired or empty, fetching fresh data...');

    const students = await getStudents();

    // Calculate actual points for each student based on their UUID (id)
    // Use Promise.all for parallel fetching
    const freshData = await Promise.all(students.map(async (student) => {
        const actualPoints = await calculateActualPoints(student.id);
        return {
            ...student,
            weeklyPoints: actualPoints,
            semesterPoints: actualPoints
        };
    }));

    // Save to cache
    setCacheData(freshData);
    // console.log('[Leaderboard] Data cached for 15 minutes');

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
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 400));

    // Determine metadata
    let periodLabel = '';
    if (period === 'semester') {
        periodLabel = getSemesterLabel();
    } else {
        periodLabel = getWeeklyLabel(); // Default 'weekly'
    }

    // Skip cache for now to ensure fresh photo data
    // In production, we would listen for photo update events to clear specific cache entries
    const cacheKey = `leaderboard_cache_${period}_${scope}_${userContext?.class || 'global'}_v8`;
    // Cache disabled temporarily to always get fresh data with updated photos
    // This ensures photos update in real-time when changed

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

    // Save to cache
    localStorage.setItem(cacheKey, JSON.stringify(result));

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
