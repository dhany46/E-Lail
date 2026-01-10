import React, { useState, useEffect } from 'react';
import StudentProfileDesktop from './profile/StudentProfileDesktop';
import StudentProfileMobile from './profile/StudentProfileMobile';

const Profile = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <StudentProfileMobile /> : <StudentProfileDesktop />;
};

export default Profile;
