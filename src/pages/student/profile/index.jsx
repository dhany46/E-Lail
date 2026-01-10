import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const ProfileMobile = lazy(() => import('./ProfileMobile'));
const ProfileDesktop = lazy(() => import('./ProfileDesktop'));

const Profile = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <ProfileMobile /> : <ProfileDesktop />}
        </Suspense>
    );
};

export default Profile;
