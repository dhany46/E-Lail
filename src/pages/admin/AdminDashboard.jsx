import React, { useState, useEffect } from 'react';
import AdminDashboardMobile from './dashboard/AdminDashboardMobile';
import AdminDashboardDesktop from './dashboard/AdminDashboardDesktop';

const Dashboard = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <AdminDashboardMobile /> : <AdminDashboardDesktop />;
};

export default Dashboard;
