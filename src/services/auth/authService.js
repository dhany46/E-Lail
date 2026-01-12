/**
 * Auth Service
 * 
 * Main auth service with Supabase-like API.
 * Currently uses localAuthAdapter, can be swapped to supabaseAuthAdapter later.
 */

import { supabaseAuthAdapter } from './supabaseAuthAdapter.js';

// Use supabase adapter
const authAdapter = supabaseAuthAdapter;

/**
 * Auth Service - Supabase-compatible API
 */
export const auth = {
    /**
     * Sign in with email (Admin/Guru)
     */
    signInWithEmail: (credentials) => authAdapter.signInWithEmail(credentials),

    /**
     * Sign in with NIS (Siswa)
     */
    signInWithNIS: (credentials) => authAdapter.signInWithNIS(credentials),

    /**
     * Sign up new user
     */
    signUp: (data) => authAdapter.signUp(data),

    /**
     * Sign out
     */
    signOut: () => authAdapter.signOut(),

    /**
     * Get current session
     */
    getSession: () => authAdapter.getSession(),

    /**
     * Get current user
     */
    getUser: () => authAdapter.getUser(),

    /**
     * Subscribe to auth state changes
     */
    onAuthStateChange: (callback) => authAdapter.onAuthStateChange(callback),

    /**
     * Update current user data
     */
    updateUser: (updates) => authAdapter.updateUser(updates),

    /**
     * Initialize auth system
     */
    initialize: () => authAdapter.initialize?.()
};

export default auth;
