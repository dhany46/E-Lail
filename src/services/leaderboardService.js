/**
 * Service to handle Leaderboard data operations.
 * Simulates API calls with local processing for now.
 */

import { getStudents, ensureDataSeeded } from './studentDataService';
import { loadAllActivities } from './activityService';
import { formatToTitleCase } from '../utils/textUtils';

/**
 * Format name with Indonesian abbreviations (EYD)
 * Examples: Muhammad Alvaro → M. Alvaro, Abdul Rahman → A. Rahman
 */
const ABBREVIATED_PREFIXES = [
    { full: 'Muhammad', abbr: 'M.' },
    { full: 'Mohammad', abbr: 'M.' },
    { full: 'Muhamad', abbr: 'M.' },
    { full: 'Abdul', abbr: 'A.' },
    { full: 'Abdur', abbr: 'A.' },
    { full: 'Siti', abbr: 'St.' },
    { full: 'Nyai', abbr: 'Ny.' },
    { full: 'Raden', abbr: 'R.' },
];

export const formatName = (name) => {
    if (!name) return '';

    // First, format to Title Case (EYD)
    const formattedTitleCase = formatToTitleCase(name);
    const parts = formattedTitleCase.split(' ');

    if (parts.length <= 1) return formattedTitleCase;

    const firstWord = parts[0];
    const prefix = ABBREVIATED_PREFIXES.find(p =>
        p.full.toLowerCase() === firstWord.toLowerCase()
    );

    if (prefix) {
        return `${prefix.abbr} ${parts.slice(1).join(' ')}`;
    }
    return formattedTitleCase;
};

// Calculate actual points from VERIFIED activity reports for a specific student
const calculateActualPoints = (studentNis = null) => {
    const activities = loadAllActivities(studentNis);
    // Only count verified activities
    const verifiedActivities = activities.filter(a =>
        a.status === 'Terverifikasi' || a.status === 'Disetujui'
    );
    return verifiedActivities.reduce((sum, activity) => sum + (activity.points || 0), 0);
};

// Get leaderboard data from localStorage (seeded by studentDataService)
const getLeaderboardData = () => {
    ensureDataSeeded(); // Auto-seed if not done
    const students = getStudents();

    // Calculate actual points for each student based on their NIS
    return students.map(student => {
        // Use student's NIS or ID to calculate their individual points
        const studentNis = student.nis || student.id?.toString();
        const actualPoints = calculateActualPoints(studentNis);

        return {
            ...student,
            weeklyPoints: actualPoints,
            semesterPoints: actualPoints
        };
    });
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
 * @returns {Promise<{data: Array, currentUser: Object, lastUpdated: number, meta: Object}>}
 */
export const getLeaderboard = async (period = 'weekly', scope = 'global', userContext = null) => {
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
    const allData = getLeaderboardData();
    let filteredData = allData;
    if (scope === 'class') {
        // Use userContext.class if available, otherwise fallback to first class for demo
        const targetClass = userContext?.class || '1 Ar-Rahman';
        filteredData = allData.filter(student => student.class === targetClass);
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

    // Add Rank
    const rankedData = data.map((student, index) => ({
        ...student,
        rank: index + 1
    }));

    // Find current user
    let currentUser = rankedData.find(s => s.name.includes("Dani"));
    if (!currentUser && userContext) {
        currentUser = rankedData.find(s => s.name === userContext.name);
    }
    if (!currentUser && userContext) {
        currentUser = {
            ...userContext,
            rank: '-',
            points: 0,
            avatar: userContext.photo || null, // Use user photo, fallback to null for initials
            initials: userContext.name?.substring(0, 2).toUpperCase()
        };
    } else if (!currentUser) {
        currentUser = rankedData[rankedData.length - 1];
    } else {
        // Ensure currentUser has proper avatar from userContext if logged in
        if (userContext && userContext.photo && currentUser.name === userContext.name) {
            currentUser = { ...currentUser, avatar: userContext.photo };
        }
    }

    const result = {
        data: rankedData,
        currentUser,
        timestamp: Date.now(),
        meta: {
            periodLabel
        }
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
