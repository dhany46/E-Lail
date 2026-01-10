import React from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import HistoryMobile from './HistoryMobile';
import HistoryDesktop from './HistoryDesktop';

const History = () => {
    const isMobile = useIsMobile();
    return isMobile ? <HistoryMobile /> : <HistoryDesktop />;
};

export default History;
