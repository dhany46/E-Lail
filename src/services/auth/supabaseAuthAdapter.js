/**
 * Clean Supabase Auth Adapter
 * Connects directly to 'teachers' and 'students' tables.
 * Uses sessionStorage for browser-close auto logout.
 * Includes idle timeout (30 minutes).
 */

import { supabase } from '../../lib/supabaseClient';

// Subscribers for auth state changes
let authSubscribers = [];

// Idle timeout duration (30 minutes in milliseconds)
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;

// Notify subscribers
const notifyAuthChange = (event, session) => {
    authSubscribers.forEach(cb => {
        try { cb(event, session); } catch (e) { console.error(e); }
    });
};

// Session Management - Using sessionStorage for browser close detection
const saveSession = (session) => {
    if (session) {
        sessionStorage.setItem('auth_session', JSON.stringify(session));
        // Track last activity time
        sessionStorage.setItem('last_activity', Date.now().toString());
    } else {
        sessionStorage.removeItem('auth_session');
        sessionStorage.removeItem('last_activity');
    }
};

// Update last activity timestamp
export const updateLastActivity = () => {
    if (sessionStorage.getItem('auth_session')) {
        sessionStorage.setItem('last_activity', Date.now().toString());
    }
};

// Check if session is expired due to idle timeout
const isSessionExpired = () => {
    const lastActivity = sessionStorage.getItem('last_activity');
    if (!lastActivity) return false;

    const elapsed = Date.now() - parseInt(lastActivity, 10);
    return elapsed > IDLE_TIMEOUT_MS;
};

const getStoredSession = () => {
    try {
        // Check idle timeout first
        if (isSessionExpired()) {
            sessionStorage.removeItem('auth_session');
            sessionStorage.removeItem('last_activity');
            return null;
        }

        const session = sessionStorage.getItem('auth_session');
        return session ? JSON.parse(session) : null;
    } catch { return null; }
};

export const supabaseAuthAdapter = {
    initialize: () => {
        const session = getStoredSession();
        if (session) notifyAuthChange('INITIAL_SESSION', session);
    },

    signInWithEmail: async ({ email }) => {
        try {
            // Check 'teachers' table with class join
            const { data, error } = await supabase
                .from('teachers')
                .select(`
                    *,
                    classes ( name )
                `)
                .eq('email', email)
                .single();

            if (error || !data) {
                return { data: { user: null }, error: new Error('Email tidak ditemukan.') };
            }

            // Map DB role to app role for routing
            // DB has: 'Admin', 'Wali Kelas', 'Guru Kelas', etc.
            // App routing expects: 'Admin' or 'Guru'
            const dbRole = data.role || '';
            const role = dbRole === 'Admin' ? 'Admin' : 'Guru';

            // Map class name from joined data
            const user = {
                ...data,
                role,
                dbRole, // Keep original DB role for display (e.g., 'Wali Kelas')
                photo: data.photo_url || data.photo || null,
                class: data.classes?.name || null
            };
            const session = {
                user,
                access_token: `simple_${Date.now()}_${user.id}`,
                expires_at: Date.now() + (24 * 60 * 60 * 1000)
            };

            saveSession(session);
            notifyAuthChange('SIGNED_IN', session);
            return { data: { user, session }, error: null };

        } catch (e) {
            return { data: { user: null }, error: e };
        }
    },

    signInWithNIS: async ({ nis }) => {
        try {
            // Check 'students' table with class join
            const { data, error } = await supabase
                .from('students')
                .select(`
                    *,
                    classes ( name )
                `)
                .eq('nis', nis)
                .single();

            if (error || !data) {
                return { data: { user: null }, error: new Error('NIS tidak ditemukan.') };
            }

            if ((data.status || 'active') !== 'active') {
                return { data: { user: null }, error: new Error('Akun siswa sudah berstatus lulus.') };
            }

            // Map class name from joined data
            const user = {
                ...data,
                photo: data.photo_url || data.photo,
                role: 'Siswa',
                class: data.classes?.name || null  // Add class NAME for leaderboard filtering
            };
            const session = {
                user,
                access_token: `simple_${Date.now()}_${user.id}`,
                expires_at: Date.now() + (24 * 60 * 60 * 1000)
            };

            saveSession(session);
            notifyAuthChange('SIGNED_IN', session);
            return { data: { user, session }, error: null };
        } catch (e) {
            return { data: { user: null }, error: e };
        }
    },

    signOut: async () => {
        saveSession(null);
        notifyAuthChange('SIGNED_OUT', null);
        return { error: null };
    },

    getSession: () => ({ data: { session: getStoredSession() }, error: null }),

    getUser: () => ({ data: { user: getStoredSession()?.user || null }, error: null }),

    onAuthStateChange: (callback) => {
        authSubscribers.push(callback);
        const session = getStoredSession();
        if (session) callback('INITIAL_SESSION', session);
        return { data: { subscription: { unsubscribe: () => { authSubscribers = authSubscribers.filter(cb => cb !== callback); } } } };
    },

    // Legacy/Unused
    updateUser: async () => ({ error: new Error("Not implemented") }),
    signUp: async () => ({ error: new Error("Not implemented") })
};
