import React, { useState, useEffect } from 'react';
import AdminStudentsMobile from './students/AdminStudentsMobile';
import AdminStudentsDesktop from './students/AdminStudentsDesktop';

const ManageStudents = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile ? <AdminStudentsMobile /> : <AdminStudentsDesktop />;
};

export default ManageStudents;
