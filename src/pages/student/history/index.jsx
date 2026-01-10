import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const HistoryMobile = lazy(() => import('./HistoryMobile'));
const HistoryDesktop = lazy(() => import('./HistoryDesktop'));

const History = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <HistoryMobile /> : <HistoryDesktop />}
        </Suspense>
    );
};

export default History;
