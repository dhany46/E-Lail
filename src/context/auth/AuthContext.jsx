import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PwaLoading from '../../components/ui/common/PwaLoading';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    // Compute initial loading state synchronously to prevent flash
    const getInitialLoadingState = () => {
        if (typeof window === 'undefined') return false;
        const isPwa = window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const splashAlreadyShown = sessionStorage.getItem('splashShown');
        return isPwa && isMobile && !splashAlreadyShown;
    };

    const [loading, setLoading] = useState(getInitialLoadingState);
    const [isExiting, setIsExiting] = useState(false);

    // Detect if app is running as installed PWA on mobile
    const isPwaOnMobile = () => {
        const isPwa = window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        return isPwa && isMobile;
    };

    // Initialize auth state from localStorage on mount
    useEffect(() => {
        const checkAuth = () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch (error) {
                    console.error("Failed to parse user from localStorage", error);
                    localStorage.removeItem('user');
                }
            }
        };

        // Only show splash screen in PWA mode on mobile (and only once per session)
        const splashAlreadyShown = sessionStorage.getItem('splashShown');

        if (isPwaOnMobile() && !splashAlreadyShown) {
            // Mark splash as shown for this session
            sessionStorage.setItem('splashShown', 'true');

            // Minimum splash screen time for "native" feel
            const splashTimer = setTimeout(() => {
                checkAuth();
                // Start fade-out animation
                setIsExiting(true);

                // After fade-out completes, switch to children
                setTimeout(() => {
                    setLoading(false);
                }, 500); // Match animation duration
            }, 2000);

            return () => clearTimeout(splashTimer);
        } else {
            // Regular browser or splash already shown: skip splash, directly check auth
            checkAuth();
            setLoading(false);
        }
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const updateUserPhoto = (photoBase64) => {
        if (!user) return;

        const updatedUser = { ...user, photo: photoBase64 };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));

        // Also update in students_data if exists
        const studentsData = localStorage.getItem('students_data');
        if (studentsData) {
            try {
                const students = JSON.parse(studentsData);
                const updatedStudents = students.map(s =>
                    s.nis === user.nis ? { ...s, photo: photoBase64 } : s
                );
                localStorage.setItem('students_data', JSON.stringify(updatedStudents));
            } catch (e) {
                console.error('Failed to update student photo in students_data', e);
            }
        }
    };

    const value = {
        user,
        login,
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
