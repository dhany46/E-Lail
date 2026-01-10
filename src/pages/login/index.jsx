import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const LoginMobile = lazy(() => import('./LoginMobile'));
const LoginDesktop = lazy(() => import('./LoginDesktop'));

const Login = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <LoginMobile /> : <LoginDesktop />}
        </Suspense>
    );
};

export default Login;
