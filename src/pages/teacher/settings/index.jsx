import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const SettingsMobile = lazy(() => import('./SettingsMobile'));

const TeacherSettings = () => {
    const isMobile = useIsMobile();

    // For now, if desktop, we can display a placeholder or the mobile view in a container
    // Since the request was specifically for mobile settings updates
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? (
                <SettingsMobile />
            ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                    Desktop View Coming Soon
                </div>
            )}
        </Suspense>
    );
};

export default TeacherSettings;
