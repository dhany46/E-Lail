import React, { useState, useEffect } from 'react';
import AdminClassesMobile from './classes/AdminClassesMobile';
import AdminClassesDesktop from './classes/AdminClassesDesktop';

const ManageClasses = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <AdminClassesMobile /> : <AdminClassesDesktop />;
};

export default ManageClasses;
