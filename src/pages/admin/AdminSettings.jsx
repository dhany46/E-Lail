import React, { useState, useEffect } from 'react';
import AdminSettingsMobile from './settings/AdminSettingsMobile';
import AdminSettingsDesktop from './settings/AdminSettingsDesktop';

const Settings = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <AdminSettingsMobile /> : <AdminSettingsDesktop />;
};

export default Settings;
