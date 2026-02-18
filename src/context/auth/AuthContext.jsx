import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { auth } from '../../services/auth';
import { updateLastActivity } from '../../services/auth/supabaseAuthAdapter';
import PwaLoading from '../../components/ui/common/PwaLoading';

const AuthContext = createContext(null);

// Idle timeout duration (30 minutes in milliseconds)
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    // Initialize user from sessionStorage synchronously to prevent flash redirect
    const getInitialUser = () => {
        if (typeof window === 'undefined') return null;
        try {
            const session = sessionStorage.getItem('auth_session');
            if (!session) return null;

            // Check if session expired due to idle
            const lastActivity = sessionStorage.getItem('last_activity');
            if (lastActivity) {
                const elapsed = Date.now() - parseInt(lastActivity, 10);
                if (elapsed > IDLE_TIMEOUT_MS) {
                    sessionStorage.removeItem('auth_session');
                    sessionStorage.removeItem('last_activity');
                    return null;
                }
            }

            return JSON.parse(session)?.user;
        } catch { return null; }
    };

    const [user, setUser] = useState(getInitialUser);
    const idleTimerRef = useRef(null);

    // Compute if we need PWA splash screen
    const needsPwaSplash = () => {
        if (typeof window === 'undefined') return false;
        // ?splash=1 → force splash for testing
        const forceTest = new URLSearchParams(window.location.search).get('splash') === '1';
        if (forceTest) return true;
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

    // Handle user activity - reset idle timer
    const handleUserActivity = useCallback(() => {
        if (!user) return;

        // Update last activity timestamp
        updateLastActivity();

        // Reset idle timer
        if (idleTimerRef.current) {
            clearTimeout(idleTimerRef.current);
        }

        idleTimerRef.current = setTimeout(async () => {
            // Auto logout after idle timeout
            console.log('[Auth] Idle timeout reached, logging out...');
            await auth.signOut();
            setUser(null);
            window.location.href = '/login';
        }, IDLE_TIMEOUT_MS);
    }, [user]);

    // Throttled activity handler to prevent main thread blocking
    const handleUserActivityThrottled = useCallback(() => {
        if (!user) return;

        // Limit checks to once per second
        const now = Date.now();
        if (handleUserActivityThrottled.lastRun && now - handleUserActivityThrottled.lastRun < 1000) {
            return;
        }
        handleUserActivityThrottled.lastRun = now;

        handleUserActivity();
    }, [user, handleUserActivity]);

    // Set up activity listeners for idle detection
    useEffect(() => {
        if (!user) return;

        const activityEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];

        // Start idle timer initially
        handleUserActivity();

        // Add event listeners with throttled handler
        activityEvents.forEach(event => {
            window.addEventListener(event, handleUserActivityThrottled, { passive: true });
        });

        return () => {
            // Cleanup
            activityEvents.forEach(event => {
                window.removeEventListener(event, handleUserActivityThrottled);
            });
            if (idleTimerRef.current) {
                clearTimeout(idleTimerRef.current);
            }
        };
    }, [user, handleUserActivity, handleUserActivityThrottled]);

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
        const forceTest = new URLSearchParams(window.location.search).get('splash') === '1';

        if (forceTest || (isPwaOnMobile() && !splashAlreadyShown)) {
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
        // Save to sessionStorage for browser-close auto logout
        const session = {
            user: userData,
            access_token: `legacy_${Date.now()}`,
            expires_at: Date.now() + (24 * 60 * 60 * 1000)
        };
        sessionStorage.setItem('auth_session', JSON.stringify(session));
        sessionStorage.setItem('last_activity', Date.now().toString());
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

        // Update session in sessionStorage
        try {
            const sessionStr = sessionStorage.getItem('auth_session');
            if (sessionStr) {
                const session = JSON.parse(sessionStr);
                if (session.user) {
                    session.user.photo = photoUrl;
                    if (session.user.photo_url) session.user.photo_url = photoUrl;
                    sessionStorage.setItem('auth_session', JSON.stringify(session));
                }
            }
        } catch (e) {
            console.error("Failed to update session", e);
        }
    };

    // Memoize the context value to prevent unnecessary re-renders
    const value = React.useMemo(() => ({
        user,
        login,           // Legacy support
        signInWithEmail, // New Supabase-like API
        signInWithNIS,   // New Supabase-like API
        logout,
        loading,
        updateUserPhoto
    }), [user, loading]); // Only re-create if user or loading state changes

    return (
        <AuthContext.Provider value={value}>
            {loading ? <PwaLoading isExiting={isExiting} /> : children}
        </AuthContext.Provider>
    );
};
