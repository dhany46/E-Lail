import React from 'react';
import useIsMobile from '../../../hooks/useIsMobile';
import SettingsMobile from './SettingsMobile';
import SettingsDesktop from './SettingsDesktop';

const Settings = () => {
    const isMobile = useIsMobile();
    return isMobile ? <SettingsMobile /> : <SettingsDesktop />;
};

export default Settings;
