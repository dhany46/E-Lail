import React, { lazy, Suspense, useEffect } from 'react';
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

    useEffect(() => {
        if (!loading && user) {
            const role = user.role?.toLowerCase();
            if (role === 'admin') navigate('/admin/dashboard', { replace: true });
            else if (role === 'guru') navigate('/teacher/dashboard', { replace: true });
            else if (role === 'siswa' || role === 'student') navigate('/student/dashboard', { replace: true });
        }
    }, [user, loading, navigate]);

    if (loading) return <PwaLoading />;

    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <LoginMobile /> : <LoginDesktop />}
        </Suspense>
    );
};

export default Login;
