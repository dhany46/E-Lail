import React from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import TeacherDashboardMobile from './DashboardMobile';
import TeacherDashboardDesktop from './DashboardDesktop';

const TeacherDashboard = () => {
    const isMobile = useIsMobile();
    return isMobile ? <TeacherDashboardMobile /> : <TeacherDashboardDesktop />;
};

export default TeacherDashboard;
