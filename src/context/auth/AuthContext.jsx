import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../../services/auth';
import PwaLoading from '../../components/ui/common/PwaLoading';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    // Initialize user from localStorage synchronously to prevent flash redirect
    const getInitialUser = () => {
        if (typeof window === 'undefined') return null;
        try {
            const session = localStorage.getItem('auth_session');
            return session ? JSON.parse(session)?.user : null;
        } catch { return null; }
    };

    const [user, setUser] = useState(getInitialUser);

    // Compute if we need PWA splash screen
    const needsPwaSplash = () => {
        if (typeof window === 'undefined') return false;
        const isPwa = window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const splashAlreadyShown = sessionStorage.getItem('splashShown');
        return isPwa && isMobile && !splashAlreadyShown;
    };

    const [loading, setLoading] = useState(needsPwaSplash);
    const [isExiting, setIsExiting] = useState(false);

    // Detect if app is running as installed PWA on mobile
    const isPwaOnMobile = () => {
        const isPwa = window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        return isPwa && isMobile;
    };

    // Initialize auth state from session on mount
    useEffect(() => {
        const initializeAuth = () => {
            // Call initialize to trigger INITIAL_SESSION event
            auth.initialize?.();

            // Also directly restore session for immediate routing
            const { data, error } = auth.getSession();
            if (!error && data.session?.user) {
                setUser(data.session.user);
            }
        };

        // Only show splash screen in PWA mode on mobile (and only once per session)
        const splashAlreadyShown = sessionStorage.getItem('splashShown');

        if (isPwaOnMobile() && !splashAlreadyShown) {
            sessionStorage.setItem('splashShown', 'true');
            const splashTimer = setTimeout(() => {
                initializeAuth();
                setIsExiting(true);
                setTimeout(() => {
                    setLoading(false);
                }, 500);
            }, 2000);

            return () => clearTimeout(splashTimer);
        } else {
            initializeAuth();
            setLoading(false);
        }
    }, []);

    // Subscribe to auth state changes
    useEffect(() => {
        const { data } = auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
                setUser(session?.user || null);
            } else if (event === 'SIGNED_OUT') {
                setUser(null);
            }
        });

        return () => {
            data.subscription.unsubscribe();
        };
    }, []);

    /**
     * Login with email (Admin/Guru)
     */
    const signInWithEmail = async (email) => {
        const { data, error } = await auth.signInWithEmail({ email });
        if (error) {
            throw error;
        }
        setUser(data.user);
        return data;
    };

    /**
     * Login with NIS (Siswa)
     */
    const signInWithNIS = async (nis) => {
        const { data, error } = await auth.signInWithNIS({ nis });
        if (error) {
            throw error;
        }
        setUser(data.user);
        return data;
    };

    /**
     * Legacy login function for backward compatibility
     */
    const login = (userData) => {
        setUser(userData);
        // Save to session for compatibility
        const session = {
            user: userData,
            access_token: `legacy_${Date.now()}`,
            expires_at: Date.now() + (24 * 60 * 60 * 1000)
        };
        localStorage.setItem('auth_session', JSON.stringify(session));
        // Also keep legacy key
        localStorage.setItem('user', JSON.stringify(userData));
    };

    /**
     * Logout
     */
    const logout = async () => {
        await auth.signOut();
        setUser(null);
    };

    /**
     * Update user photo
     */
    const updateUserPhoto = async (photoUrl) => {
        if (!user) return;

        // Update local state
        const updatedUser = { ...user, photo: photoUrl };
        setUser(updatedUser);

        // Update session in localStorage to persist across reloads
        try {
            const sessionStr = localStorage.getItem('auth_session');
            if (sessionStr) {
                const session = JSON.parse(sessionStr);
                if (session.user) {
                    session.user.photo = photoUrl;
                    // Also update photo_url if that's what we use in session
                    if (session.user.photo_url) session.user.photo_url = photoUrl;
                    localStorage.setItem('auth_session', JSON.stringify(session));
                }
            }
        } catch (e) {
            console.error("Failed to update local session", e);
        }
    };

    const value = {
        user,
        login,           // Legacy support
        signInWithEmail, // New Supabase-like API
        signInWithNIS,   // New Supabase-like API
        logout,
        loading,
        updateUserPhoto
    };

    return (
        <AuthContext.Provider value={value}>
            {loading ? <PwaLoading isExiting={isExiting} /> : children}
        </AuthContext.Provider>
    );
};
