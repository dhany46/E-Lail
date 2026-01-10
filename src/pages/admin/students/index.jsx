import React from 'react';
import useIsMobile from '../../../hooks/useIsMobile';
import StudentsMobile from './StudentsMobile';
import StudentsDesktop from './StudentsDesktop';

const ManageStudents = () => {
    const isMobile = useIsMobile();
    return isMobile ? <StudentsMobile /> : <StudentsDesktop />;
};

export default ManageStudents;
