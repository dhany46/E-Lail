import React from 'react';
import { useNavigate } from 'react-router-dom';
import useIsMobile from '../../../hooks/useIsMobile';
import WorshipPointsMobile from './WorshipPointsMobile';
import WorshipPointsDesktop from './WorshipPointsDesktop';

const WorshipPoints = () => {
    const isMobile = useIsMobile();
    const navigate = useNavigate();

    // Pass onBack prop to mobile if needed, though navigate is available inside too.
    // The previous code passed onBack={() => navigate('/admin/settings')}

    return isMobile ? (
        <WorshipPointsMobile onBack={() => navigate('/admin/settings')} />
    ) : (
        <WorshipPointsDesktop />
    );
};

export default WorshipPoints;
