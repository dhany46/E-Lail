import React, { useState, useEffect } from 'react';
import AdminActivitiesMobile from './activities/AdminActivitiesMobile';
import AdminActivitiesDesktop from './activities/AdminActivitiesDesktop';

const Activities = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <AdminActivitiesMobile /> : <AdminActivitiesDesktop />;
};

export default Activities;
