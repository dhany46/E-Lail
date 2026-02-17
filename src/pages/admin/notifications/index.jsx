import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const NotificationMobile = lazy(() => import('./NotificationMobile'));

const AdminNotifications = () => {
    const isMobile = useIsMobile();

    // For now, only mobile is implemented as per user requirement focus
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <NotificationMobile /> : <NotificationMobile />}
        </Suspense>
    );
};

export default AdminNotifications;
