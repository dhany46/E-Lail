import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';
import { useAuth } from '@/context/auth/AuthContext';

const LoginMobile = lazy(() => import('./LoginMobile'));
const LoginDesktop = lazy(() => import('./LoginDesktop'));

const Login = () => {
    const isMobile = useIsMobile();
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        if (!loading && user) {
            const role = user.role?.toLowerCase();
            if (role === 'admin') navigate('/admin/dashboard', { replace: true });
            else if (role === 'guru') navigate('/teacher/dashboard', { replace: true });
            else if (role === 'siswa' || role === 'student') navigate('/student/dashboard', { replace: true });
        }
        // Only show content after auth check is done
        if (!loading) {
            setShowContent(true);
        }
    }, [user, loading, navigate]);

    // Single unified loading — covers auth check AND lazy import
    if (!showContent) return <PwaLoading />;

    return isMobile ? (
        <Suspense fallback={<PwaLoading />}>
            <LoginMobile />
        </Suspense>
    ) : (
        <Suspense fallback={<PwaLoading />}>
            <LoginDesktop />
        </Suspense>
    );
};

export default Login;
