import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const ActivitiesMobile = lazy(() => import('./ActivitiesMobile'));
const ActivitiesDesktop = lazy(() => import('./ActivitiesDesktop'));

const Activities = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <ActivitiesMobile /> : <ActivitiesDesktop />}
        </Suspense>
    );
};

export default Activities;
