import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const DashboardMobile = lazy(() => import('./DashboardMobile'));
const DashboardDesktop = lazy(() => import('./DashboardDesktop'));

const Dashboard = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <DashboardMobile /> : <DashboardDesktop />}
        </Suspense>
    );
};

export default Dashboard;
