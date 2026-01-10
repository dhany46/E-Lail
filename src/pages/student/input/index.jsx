import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const InputMobile = lazy(() => import('./InputMobile'));
const InputDesktop = lazy(() => import('./InputDesktop'));

const Input = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <InputMobile /> : <InputDesktop />}
        </Suspense>
    );
};

export default Input;
