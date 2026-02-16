import React, { lazy, Suspense, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useIsMobile from '@/hooks/useIsMobile';
import { useAuth } from '@/context/auth/AuthContext';

const LoginMobile = lazy(() => import('./LoginMobile'));
const LoginDesktop = lazy(() => import('./LoginDesktop'));

const Login = () => {
    const isMobile = useIsMobile();
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && user) {
            const role = user.role?.toLowerCase();
            if (role === 'admin') navigate('/admin/dashboard', { replace: true });
            else if (role === 'guru') navigate('/teacher/dashboard', { replace: true });
            else if (role === 'siswa' || role === 'student') navigate('/student/dashboard', { replace: true });
        }
    }, [user, loading, navigate]);

    // AuthContext already handles the PWA splash/loading screen
    // No need for additional PwaLoading here — go straight to Suspense
    return isMobile ? (
        <Suspense fallback={null}>
            <LoginMobile />
        </Suspense>
    ) : (
        <Suspense fallback={null}>
            <LoginDesktop />
        </Suspense>
    );
};

export default Login;
