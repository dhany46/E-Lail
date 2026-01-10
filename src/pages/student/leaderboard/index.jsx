import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const LeaderboardMobile = lazy(() => import('./LeaderboardMobile'));
const LeaderboardDesktop = lazy(() => import('./LeaderboardDesktop'));

const Leaderboard = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <LeaderboardMobile /> : <LeaderboardDesktop />}
        </Suspense>
    );
};

export default Leaderboard;
