import { supabase } from '../../lib/supabaseClient';

/**
 * Supabase Auth Adapter
 * 
 * Implements auth interface using Supabase 'users' table.
 */

// Subscribers for auth state changes
let authSubscribers = [];

// Helper to notify subscribers
const notifyAuthChange = (event, session) => {
    authSubscribers.forEach(callback => {
        try {
            callback(event, session);
        } catch (e) {
            console.error('[Auth] Subscriber error:', e);
        }
    });
};

/**
 * Save session to localStorage (for persistence across refreshes)
 * We still use localStorage for the *session token*, but the source of truth is Supabase
 */
const saveSession = (session) => {
    if (session) {
        localStorage.setItem('auth_session', JSON.stringify(session));
    } else {
        localStorage.removeItem('auth_session');
    }
};

const getStoredSession = () => {
    try {
        const session = localStorage.getItem('auth_session');
        return session ? JSON.parse(session) : null;
    } catch (e) {
        return null;
    }
};

export const supabaseAuthAdapter = {
    initialize: () => {
        // Check if session exists on load
        const session = getStoredSession();
        if (session) {
            // Optionally verify token validity here if needed
            notifyAuthChange('INITIAL_SESSION', session);
        }
    },

    signInWithEmail: async ({ email }) => {
        try {
            // Query profiles table which has email column
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('email', email)
                .single();

            if (error || !data) {
                console.error("Supabase login error:", error);
                return { data: { user: null }, error: new Error('Email tidak ditemukan.') };
            }

            const user = {
                ...data,
                role: data.role || 'admin' // Default role if not set
            };

            const session = {
                user,
                access_token: `sb_${Date.now()}_${user.id}`,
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
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('nis', nis)
                .single();

            if (error || !data) {
                return {
                    data: { user: null },
                    error: new Error(`NIS "${nis}" tidak ditemukan di database.`)
                };
            }

            const user = data;
            const session = {
                user,
                access_token: `sb_${Date.now()}_${user.id}`,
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

    getSession: () => {
        const session = getStoredSession();
        return { data: { session }, error: null };
    },

    getUser: () => {
        const session = getStoredSession();
        return { data: { user: session?.user || null }, error: null };
    },

    onAuthStateChange: (callback) => {
        authSubscribers.push(callback);
        const session = getStoredSession();
        if (session) {
            callback('INITIAL_SESSION', session);
        }
        return {
            data: {
                subscription: {
                    unsubscribe: () => {
                        authSubscribers = authSubscribers.filter(cb => cb !== callback);
                    }
                }
            }
        };
    },

    updateUser: async ({ data: updates }) => {
        // Updates user in Supabase
        const session = getStoredSession();
        if (!session || !session.user) return { error: new Error("No session") };

        const userId = session.user.id;

        // Map frontend fields to DB columns if needed
        // e.g. photo -> photo_url
        const dbUpdates = {};
        if (updates.photo) dbUpdates.photo_url = updates.photo;
        // Add other fields as necessary

        const { data, error } = await supabase
            .from('users')
            .update(dbUpdates)
            .eq('id', userId)
            .select()
            .single();

        if (error) return { error };

        // Update local session
        const updatedUser = { ...session.user, ...data };
        const updatedSession = { ...session, user: updatedUser };
        saveSession(updatedSession);
        notifyAuthChange('USER_UPDATED', updatedSession);

        return { data: { user: updatedUser }, error: null };
    },

    signUp: async (data) => {
        // Admin only feature usually, implement insert
        // For now, return not implemented or basic insert
        return { error: new Error("Sign up not implemented in this version") };
    }
};
