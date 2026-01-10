import React from 'react';
import useIsMobile from '../../../hooks/useIsMobile';
import ActivitiesMobile from './ActivitiesMobile';
import ActivitiesDesktop from './ActivitiesDesktop';

const Activities = () => {
    const isMobile = useIsMobile();
    return isMobile ? <ActivitiesMobile /> : <ActivitiesDesktop />;
};

export default Activities;
