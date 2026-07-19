import { supabase } from '../lib/supabaseClient';
import { getPrayers, getSunnahWorships, getAdditionalWorships, getAllWorshipCategories } from '../utils/worshipConfig';

// --- Helper Functions (Pure Logic) ---

export const getActivityConfig = (categoryId) => {
    const allCategories = getAllWorshipCategories();
    // Search in main categories
    let category = allCategories.find(c => c.id === categoryId);
    if (category) return category;

    // Search in items of categories
    for (const cat of allCategories) {
        if (cat.items) {
            const item = cat.items.find(i => i.id === categoryId);
            if (item) return item;
        }
    }
    return null;
};

export const getActivityInfo = (activityId, audience = 'student') => {
    const prayers = getPrayers(audience);
    const sunnah = getSunnahWorships(audience);
    const additional = getAdditionalWorships(audience);
    const allCategories = getAllWorshipCategories(false, audience);

    // Check if it's a prayer
    const prayer = prayers.find(p => p.id === activityId);
    if (prayer) return { ...prayer, type: 'prayer', category: 'Salat Wajib' };

    // Check Sunnah
    const sunnahItem = sunnah.find(s => s.id === activityId);
    if (sunnahItem) return { ...sunnahItem, type: 'sunnah', category: 'Amalan Sunnah' };

    // Check Additional
    const additionalItem = additional.find(a => a.id === activityId);
    if (additionalItem) return { ...additionalItem, category: 'Kebaikan & Karakter' };

    // Check Tadarus category items (includes alquran, hijrati, literasi)
    // This reads from admin-configured points via getWorshipCategories
    const tadarusCat = allCategories.find(c => c.id === 'tadarus');
    if (tadarusCat) {
        const tadarusItem = tadarusCat.items.find(item => item.id === activityId);
        if (tadarusItem) {
            return {
                id: tadarusItem.id,
                label: tadarusItem.label,
                points: tadarusItem.points,
                category: activityId === 'literasi' || activityId === 'literacy' ? 'Literasi' : "Tadarus Al-Qur'an",
                icon: activityId === 'literasi' || activityId === 'literacy' ? 'book_2' : 'book'
            };
        }
    }

    // Fallback for legacy activity IDs
    if (activityId === 'tadarus' || activityId === 'alquran' || activityId === 'hijrati') {
        const tadarusConfig = tadarusCat?.items.find(i => i.id === 'alquran' || i.id === activityId);
        return {
            id: 'tadarus',
            label: "Tadarus Al-Qur'an",
            points: tadarusConfig?.points || 10,
            category: "Tadarus Al-Qur'an",
            icon: 'book'
        };
    }

    if (activityId === 'literasi' || activityId === 'literacy') {
        const literasiConfig = tadarusCat?.items.find(i => i.id === 'literasi');
        return {
            id: 'literacy',
            label: "Literasi",
            points: literasiConfig?.points || 10,
            category: "Literasi",
            icon: 'book_2'
        };
    }

    // Check in all custom categories for any custom items
    for (const cat of allCategories) {
        if (cat.items) {
            const customItem = cat.items.find(item => item.id === activityId);
            if (customItem) {
                return {
                    id: customItem.id,
                    label: customItem.label,
                    points: customItem.points,
                    category: cat.title || 'Lainnya',
                    icon: customItem.icon || 'star'
                };
            }
        }
    }

    return { id: activityId, label: activityId, points: 10, category: 'Lainnya' };
};

export const getActivityDisplayConfig = (category, title) => {
    // Default configs
    let config = {
        bg: 'bg-blue-100',
        color: 'text-blue-600',
        icon: 'star',
        categoryBg: 'bg-blue-100',
        categoryColor: 'text-blue-600'
    };

    const lowerCat = category?.toLowerCase() || '';
    const lowerTitle = title?.toLowerCase() || '';

    if (lowerCat.includes('sunnah') || lowerCat.includes('sunah') || lowerTitle.includes('dhuha') || lowerTitle.includes('tahajud') || lowerTitle.includes('tarawih') || lowerTitle.includes('witir')) {
        config = {
            bg: 'bg-amber-100',
            color: 'text-amber-600',
            icon: 'volunteer_activism',
            categoryBg: 'bg-amber-100',
            categoryColor: 'text-amber-600'
        };
    } else if (lowerCat.includes('salat') || lowerCat.includes('wajib') || lowerTitle.includes('salat')) {
        config = {
            bg: 'bg-emerald-100',
            color: 'text-emerald-600',
            icon: 'mosque',
            categoryBg: 'bg-emerald-100',
            categoryColor: 'text-emerald-600'
        };
    } else if (lowerCat.includes('kebaikan') || lowerCat.includes('karakter')) {
        config = {
            bg: 'bg-rose-100',
            color: 'text-rose-600',
            icon: 'favorite',
            categoryBg: 'bg-rose-100',
            categoryColor: 'text-rose-600'
        };
    } else if (lowerCat.includes('puasa') || lowerTitle.includes('puasa')) {
        config = {
            bg: 'bg-blue-100',
            color: 'text-blue-600',
            icon: 'no_food',
            categoryBg: 'bg-blue-100',
            categoryColor: 'text-blue-600'
        };
    } else if (lowerCat.includes('qur') || lowerTitle.includes('qur') || lowerTitle.includes('iqro')) {
        config = {
            bg: 'bg-emerald-100',
            color: 'text-emerald-600',
            icon: 'book',
            categoryBg: 'bg-emerald-100',
            categoryColor: 'text-emerald-600'
        };
    } else if (lowerCat.includes('literasi') || lowerTitle.includes('buku')) {
        config = {
            bg: 'bg-indigo-100',
            color: 'text-indigo-600',
            icon: 'menu_book',
            categoryBg: 'bg-indigo-100',
            categoryColor: 'text-indigo-600'
        };
    } else if (lowerCat.includes('bantu') || lowerTitle.includes('bantu')) {
        config = {
            bg: 'bg-orange-100',
            color: 'text-orange-600',
            icon: 'handshake',
            categoryBg: 'bg-orange-100',
            categoryColor: 'text-orange-600'
        };
    } else if (lowerCat.includes('prestasi') || lowerTitle.includes('prestasi')) {
        config = {
            bg: 'bg-blue-100',
            color: 'text-blue-600',
            icon: 'trophy',
            categoryBg: 'bg-blue-100',
            categoryColor: 'text-blue-600'
        };
    } else if (lowerCat.includes('pelanggaran') || lowerTitle.includes('pelanggaran')) {
        config = {
            bg: 'bg-red-100',
            color: 'text-red-600',
            icon: 'report_problem',
            categoryBg: 'bg-red-100',
            categoryColor: 'text-red-600'
        };
    }

    return config;
};

// --- Async Data Services with Supabase ---

/**
 * Fetch activities for a student (by ID or NIS) with pagination support.
 * @param {string} studentIdentifier - Student UUID or NIS
 * @param {Object} options - Pagination options
 * @param {number} options.limit - Max records per page (default: 10)
 * @param {number} options.offset - Number of records to skip (default: 0)
 * @param {string} options.category - Filter by category/type
 * @param {string} options.dateFilter - Filter by specific date (YYYY-MM-DD)
 * @returns {Object} { activities: [], totalCount: number }
 */
export const fetchActivities = async (studentIdentifier, options = {}) => {
    if (!studentIdentifier) return { activities: [], totalCount: 0 };

    const { limit = 10, offset = 0, category = null, dateFilter = null } = options;

    let userId = studentIdentifier;

    // Quick check if UUID or NIS (simple heuristic)
    const isUuid = studentIdentifier.length > 20 && studentIdentifier.includes('-');

    if (!isUuid) {
        // Assume NIS, resolve to UUID
        const { data: userData, error: userError } = await supabase
            .from('students')
            .select('id')
            .eq('nis', studentIdentifier)
            .eq('status', 'active')
            .single();

        if (userError || !userData) {
            console.error("Could not resolve student NIS to UUID:", studentIdentifier);
            return { activities: [], totalCount: 0 };
        }
        userId = userData.id;
    }

    // Build query
    let query = supabase
        .from('activities')
        .select('id, student_id, title, type, detail, points, status, activity_date, submitted_at, metadata', { count: 'exact' })
        .eq('student_id', userId);

    // Apply category filter
    if (category && category !== 'Semua') {
        query = query.ilike('type', `%${category}%`);
    }

    // Apply date filter
    if (dateFilter) {
        query = query.eq('activity_date', dateFilter);
    }

    // Apply ordering and pagination
    query = query
        .order('activity_date', { ascending: false })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    try {
        const { data, error, count } = await query;

        if (error) {
            console.error("Error fetching activities:", error);
            return { activities: [], totalCount: 0 };
        }

        // Map Supabase rows to Frontend Activity Model
        const activities = data.map(row => {
            const metadata = row.metadata || {};

            // Determine Config/Style
            const style = getActivityDisplayConfig(row.type, row.title);

            return {
                id: row.id, // UUID
                originalId: metadata.original_id || row.id,

                // Core Display Data
                title: row.title?.replace(/^Ibadah (Subuh|Zuhur|Asar|Magrib|Isya)/i, 'Salat $1'),
                category: (row.type === 'Ibadah Wajib' || row.type === 'ibadah wajib') ? 'Salat Wajib' : (row.type || 'Lainnya'),
                subtitle: row.detail || '',
                notes: row.detail || '', // Alias for some components

                // Status & Points
                status: row.status,
                points: row.points,
                verified_by: metadata.verified_by || row.verified_by,

                // Dates
                date: row.activity_date, // YYYY-MM-DD
                rawDate: row.activity_date,
                time: row.submitted_at ? new Date(row.submitted_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '00:00',
                timestamp: row.submitted_at,

                // Styling
                bg: style.bg,
                color: style.color,
                icon: metadata.icon_type || style.icon,
                categoryBg: style.categoryBg,
                categoryColor: style.categoryColor
            };
        });

        return { activities, totalCount: count || 0 };
    } catch (err) {
        console.error("Unexpected error in fetchActivities:", err);
        return { activities: [], totalCount: 0 };
    }
};

/**
 * Fetch simplified activity stats (Counts & Points)
 * Optimized to avoid fetching full rows for simple metrics.
 */
export const fetchActivityStats = async (studentIdentifier) => {

    if (!studentIdentifier) return { totalPoints: 0, todayCount: 0, monthCount: 0, pendingCount: 0, dailyCounts: {} };

    let userId = studentIdentifier;

    // Quick check if UUID or NIS
    const isUuid = studentIdentifier.length > 20 && studentIdentifier.includes('-');

    if (!isUuid) {

        const { data: userData } = await supabase
            .from('students')
            .select('id')
            .eq('nis', studentIdentifier)
            .eq('status', 'active')
            .single();
        if (userData) {
            userId = userData.id;
        } else {
            console.warn("Could not resolve NIS:", studentIdentifier);
            return { totalPoints: 0, todayCount: 0, monthCount: 0, pendingCount: 0, dailyCounts: {} };
        }
    }

    try {
        // 1. Try RPC (fastest — single DB call, aggregation on server)
        const { data: rpcData, error: rpcError } = await supabase
            .rpc('get_student_activity_stats_full', { p_student_id: userId });

        if (!rpcError && rpcData) {
            return {
                totalPoints: rpcData.totalPoints || 0,
                todayCount: rpcData.todayCount || 0,
                monthCount: rpcData.monthCount || 0,
                pendingCount: rpcData.pendingCount || 0,
                dailyCounts: rpcData.dailyCounts || {}
            };
        }

        console.warn('RPC get_student_activity_stats_full failed, falling back to client-side:', rpcError);

        // 2. Fallback: Client-side (old approach)
        const { data: activities, error } = await supabase
            .from('activities')
            .select('points, activity_date, status')
            .eq('student_id', userId);

        if (error) {
            console.error("fetchActivityStats DB Error:", error);
            throw error;
        }

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;
        const currentMonthPrefix = `${year}-${month}`;

        let totalPoints = 0;
        let monthCount = 0;
        let todayCount = 0;
        let pendingCount = 0;
        const dailyCounts = {};

        activities.forEach(act => {
            if (act.status === 'Ditolak') return;
            totalPoints += (act.points || 0);
            if (act.status === 'Menunggu') pendingCount++;
            if (act.activity_date.startsWith(currentMonthPrefix)) monthCount++;
            if (act.activity_date === today) todayCount++;
            dailyCounts[act.activity_date] = (dailyCounts[act.activity_date] || 0) + 1;
        });

        return { totalPoints, monthCount, todayCount, pendingCount, dailyCounts };

    } catch (err) {
        console.error("Error fetching activity stats:", err);
        return { totalPoints: 0, todayCount: 0, monthCount: 0, pendingCount: 0, dailyCounts: {} };
    }
};

/**
 * Fetch ALL activities (Admin View).
 * Limits to 500 recent activities to prevent overload.
 */
export const fetchAllActivities = async () => {
    try {
        // Default: only fetch last 7 days to reduce payload
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const dateFrom = sevenDaysAgo.toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('activities')
            .select('id, student_id, title, type, detail, points, status, activity_date, submitted_at, metadata')
            .gte('activity_date', dateFrom)
            .order('activity_date', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(500);

        if (error) {
            console.error("Error fetching all activities:", error);
            return [];
        }

        return data.map(row => {
            const metadata = row.metadata || {};
            const style = getActivityDisplayConfig(row.type, row.title);

            // Infer originalId from title if missing (critical for icon lookup)
            let resolvedOriginalId = metadata.original_id;
            if (!resolvedOriginalId) {
                const lowerTitle = row.title?.toLowerCase() || '';
                const lowerCat = row.type?.toLowerCase() || '';

                if (lowerTitle.includes("qur'an") || lowerTitle.includes('alquran') || lowerTitle.includes('iqro')) {
                    resolvedOriginalId = 'alquran';
                } else if (lowerTitle.includes('buku') || lowerCat.includes('literasi')) {
                    resolvedOriginalId = 'literasi';
                } else if (lowerTitle.includes('hijrati')) {
                    resolvedOriginalId = 'hijrati';
                } else {
                    resolvedOriginalId = row.id;
                }
            }

            return {
                id: row.id,
                originalId: resolvedOriginalId,
                studentId: row.student_id,
                title: row.title,
                category: row.type || 'Lainnya',
                subtitle: row.detail || '',
                notes: row.detail || '',
                status: row.status,
                points: row.points,
                verified_by: metadata.verified_by || row.verified_by,
                date: row.activity_date,
                rawDate: row.activity_date,
                time: row.submitted_at ? new Date(row.submitted_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '00:00',
                bg: style.bg,
                color: style.color,
                icon: metadata.icon_type || style.icon,
                categoryBg: style.categoryBg,
                categoryColor: style.categoryColor
            };
        });
    } catch (err) {
        console.error("Unexpected error in fetchAllActivities:", err);
        return [];
    }
};

/**
 * Fetch activities for a list of student IDs.
 * Useful for Teacher Reports to load class activities in one go.
 * 
 * @param {string[]} studentIds - Array of student IDs
 * @param {Object} options - Query options
 * @param {string} options.dateFrom - Filter from date (YYYY-MM-DD)
 * @param {string} options.dateTo - Filter to date (YYYY-MM-DD)
 * @param {number} options.limit - Max records to return (default: 100)
 * @param {string} options.status - Filter by status (e.g., 'Pending', 'Disetujui')
 */
export const fetchActivitiesForStudents = async (studentIds, options = {}) => {
    if (!studentIds || studentIds.length === 0) return [];

    const {
        dateFrom = null,
        dateTo = null,
        limit = 1000,
        status = null
    } = options;

    let query = supabase
        .from('activities')
        .select('id, student_id, title, type, detail, points, status, activity_date, submitted_at, metadata')
        .in('student_id', studentIds);

    // Apply date filters
    if (dateFrom) query = query.gte('activity_date', dateFrom);
    if (dateTo) query = query.lte('activity_date', dateTo);

    // Apply status filter
    if (status) query = query.eq('status', status);

    // Apply ordering and limit
    query = query
        .order('activity_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

    try {
        const { data, error } = await query;

        if (error) {
            console.error("Error fetching class activities:", error);
            return [];
        }

        // Map to Frontend Model (Reuse logic if possible, repeating for safety/independence)
        return data.map(row => {
            const metadata = row.metadata || {};
            const style = getActivityDisplayConfig(row.type, row.title);

            return {
                id: row.id,
                originalId: metadata.original_id || row.id,
                studentId: row.student_id, // Important for mapping back to student
                title: row.title,
                category: row.type || 'Lainnya',
                subtitle: row.detail || '',
                notes: row.detail || '',
                status: row.status,
                points: row.points,
                verified_by: metadata.verified_by || row.verified_by,
                date: row.activity_date,
                rawDate: row.activity_date,
                time: row.submitted_at ? new Date(row.submitted_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '00:00',
                timestamp: row.submitted_at,
                bg: style.bg,
                color: style.color,
                icon: metadata.icon_type || style.icon,
                categoryBg: style.categoryBg,
                categoryColor: style.categoryColor
            };
        });
    } catch (err) {
        console.error("Unexpected error in fetchActivitiesForStudents:", err);
        return [];
    }
};

// Backward compatibility alias (but async now)
export const loadAllActivities = fetchActivities;

/**
 * Save a single updated activity (Upsert).
 * Useful for editing an activity from the Dashboard/History.
 */
export const saveActivity = async (activityId, updateData) => {
    // Prepare update payload
    // Note: We only map fields that are allowed to change via "Edit"
    const payload = {};
    if (updateData.status) payload.status = updateData.status;
    if (updateData.points !== undefined) payload.points = updateData.points;
    // Verified_by is handled separately in metadata, do NOT add to payload here

    // Reconstruct detail based on activity type from form data
    if (updateData.type === 'prayer') {
        // Prayer activity: format "Berjamaah • 04:45" or "Sendiri/Munfarid • 12:15"
        const method = updateData.isCongregation ? 'Berjamaah' : (updateData.aloneLabel || 'Sendiri');
        const time = updateData.time || '12:00';
        payload.detail = `${method} • ${time}`;
    } else if (updateData.type === 'quran') {
        // Quran tadarus: format "Surat Al-Fatihah • Ayat 1 - 7"
        const surah = updateData.surah || '';
        const ayatStart = updateData.ayatStart || '1';
        const ayatEnd = updateData.ayatEnd || '1';
        payload.detail = `Surat ${surah} • Ayat ${ayatStart} - ${ayatEnd}`;
    } else if (updateData.type === 'hijrati') {
        // Hijrati/Iqro: format "Jilid 1 • Halaman 5"
        const jilid = updateData.jilid || '1';
        const page = updateData.page || '1';
        payload.detail = `Jilid ${jilid} • Halaman ${page}`;
    } else if (updateData.type === 'literacy') {
        // Literacy: format "Judul Buku • Halaman 10"
        const title = updateData.title || '';
        const page = updateData.page || '1';
        payload.detail = `${title} • Halaman ${page}`;
    } else if (updateData.type === 'additional') {
        // Additional worship with note
        payload.detail = updateData.note || '';
    } else if (updateData.type === 'note') {
        // Note type
        payload.detail = updateData.notes || '';
    } else if (updateData.detail) {
        // Direct detail provided
        payload.detail = updateData.detail;
    } else if (updateData.subtitle) {
        // Alias for detail
        payload.detail = updateData.subtitle;
    }

    // Only proceed if there's something to update (or if we have verified_by to process)
    if (Object.keys(payload).length === 0 && !updateData.verified_by) {
        console.warn("No valid fields to update");
        return false;
    }

    // Handle verified_by storage in metadata
    if (updateData.verified_by) {
        try {
            const { data: currentData, error: fetchError } = await supabase
                .from('activities')
                .select('metadata')
                .eq('id', activityId)
                .single();

            if (!fetchError && currentData) {
                const currentMetadata = currentData.metadata || {};
                payload.metadata = { ...currentMetadata, verified_by: updateData.verified_by };
            }
        } catch (err) {
            console.error("Error fetching metadata for update:", err);
        }
    }

    // Safety: Ensure verified_by is NOT in payload (it causes DB error)
    delete payload.verified_by;

    const { error } = await supabase
        .from('activities')
        .update(payload)
        .eq('id', activityId);

    if (error) {
        console.error("Error updating activity:", error);
        return false;
    }
    return true;
};

// Compatibility alias for update
export const updateActivity = saveActivity;

/**
 * Delete an activity.
 */
export const deleteActivity = async (activityId) => {
    const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', activityId);

    if (error) {
        console.error("Error deleting activity:", error);
        return false;
    }
    return true;
};

/**
 * Batch submit new activities (e.g. from Input page).
 * Takes an array of standardized activity objects.
 */
export const submitActivitiesBatch = async (userId, activities, dateStr) => {
    if (!activities || activities.length === 0) return true;

    const rows = activities.map(act => ({
        student_id: userId,
        type: act.category,
        title: act.title,
        detail: act.subtitle || '',
        points: act.points || 0,
        status: 'Menunggu', // Default for new inputs
        activity_date: dateStr, // YYYY-MM-DD
        submitted_at: new Date().toISOString(), // Force usage of actual submission timestamp
        metadata: {
            original_id: act.id,
            icon_type: act.icon || 'star'
        }
    }));

    const { error } = await supabase
        .from('activities')
        .insert(rows);

    if (error) {
        console.error("Error submitting batch activities:", error);
        throw error;
    }
    return true;
};
