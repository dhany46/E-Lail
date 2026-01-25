import React, { Suspense, lazy } from 'react';
import PwaLoading from '@/components/ui/common/PwaLoading';

const LeaderboardMobile = lazy(() => import('./LeaderboardMobile'));

const TeacherLeaderboard = () => {
    return (
        <Suspense fallback={<PwaLoading />}>
            <LeaderboardMobile />
        </Suspense>
    );
};

export default TeacherLeaderboard;
