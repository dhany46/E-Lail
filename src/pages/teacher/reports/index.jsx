import React from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import ReportManagementMobile from './ReportsMobile';
import ReportManagementDesktop from './ReportsDesktop';

const ReportManagement = () => {
    const isMobile = useIsMobile();
    return isMobile ? <ReportManagementMobile /> : <ReportManagementDesktop />;
};

export default ReportManagement;
