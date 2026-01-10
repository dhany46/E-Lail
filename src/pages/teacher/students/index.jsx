import React from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import StudentDetailMobile from './StudentsMobile';
import StudentDetailDesktop from './StudentsDesktop';

const StudentDetail = () => {
    const isMobile = useIsMobile();
    return isMobile ? <StudentDetailMobile /> : <StudentDetailDesktop />;
};

export default StudentDetail;
