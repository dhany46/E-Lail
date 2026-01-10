import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const ReportManagementMobile = lazy(() => import('./ReportsMobile'));
const ReportManagementDesktop = lazy(() => import('./ReportsDesktop'));

const ReportManagement = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <ReportManagementMobile /> : <ReportManagementDesktop />}
        </Suspense>
    );
};

export default ReportManagement;
