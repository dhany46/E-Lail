/**
 * Clean Supabase Auth Adapter
 * Connects directly to 'teachers' and 'students' tables.
 * Uses simple session management via localStorage.
 */

import { supabase } from '../../lib/supabaseClient';

// Subscribers for auth state changes
let authSubscribers = [];

// Notify subscribers
const notifyAuthChange = (event, session) => {
    authSubscribers.forEach(cb => {
        try { cb(event, session); } catch (e) { console.error(e); }
    });
};

// Session Management
const saveSession = (session) => {
    if (session) localStorage.setItem('auth_session', JSON.stringify(session));
    else localStorage.removeItem('auth_session');
};

const getStoredSession = () => {
    try {
        const session = localStorage.getItem('auth_session');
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

            // Simple role logic
            const role = email.toLowerCase() === 'admin@admin.com' ? 'Admin' : 'Guru';

            // Map class name from joined data
            const user = {
                ...data,
                role,
                photo: data.photo_url || data.photo || null,  // Map photo_url to photo
                class: data.classes?.name || null  // Add class NAME for teacher reports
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
