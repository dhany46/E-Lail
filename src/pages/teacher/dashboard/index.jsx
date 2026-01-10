import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const TeacherDashboardMobile = lazy(() => import('./DashboardMobile'));
const TeacherDashboardDesktop = lazy(() => import('./DashboardDesktop'));

const TeacherDashboard = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <TeacherDashboardMobile /> : <TeacherDashboardDesktop />}
        </Suspense>
    );
};

export default TeacherDashboard;
