import React, { useState, useEffect } from 'react';
import StudentLeaderboardDesktop from './leaderboard/StudentLeaderboardDesktop';
import StudentLeaderboardMobile from './leaderboard/StudentLeaderboardMobile';

const Leaderboard = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <StudentLeaderboardMobile /> : <StudentLeaderboardDesktop />;
};

export default Leaderboard;
