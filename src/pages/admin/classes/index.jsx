import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const ClassesMobile = lazy(() => import('./ClassesMobile'));
const ClassesDesktop = lazy(() => import('./ClassesDesktop'));

const ManageClasses = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <ClassesMobile /> : <ClassesDesktop />}
        </Suspense>
    );
};

export default ManageClasses;
