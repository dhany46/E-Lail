import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const SettingsMobile = lazy(() => import('./SettingsMobile'));
const SettingsDesktop = lazy(() => import('./SettingsDesktop'));

const Settings = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <SettingsMobile /> : <SettingsDesktop />}
        </Suspense>
    );
};

export default Settings;
