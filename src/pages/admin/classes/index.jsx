import React from 'react';
import useIsMobile from '../../../hooks/useIsMobile';
import ClassesMobile from './ClassesMobile';
import ClassesDesktop from './ClassesDesktop';

const ManageClasses = () => {
    const isMobile = useIsMobile();
    return isMobile ? <ClassesMobile /> : <ClassesDesktop />;
};

export default ManageClasses;
