import React, { useState, useEffect } from 'react';
import StudentMenuDesktop from './menu/StudentMenuDesktop';
import StudentMenuMobile from './menu/StudentMenuMobile';

// Force HMR update
const Menu = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <StudentMenuMobile /> : <StudentMenuDesktop />;
};

export default Menu;
