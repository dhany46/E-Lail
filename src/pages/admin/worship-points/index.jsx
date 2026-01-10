import React, { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const WorshipPointsMobile = lazy(() => import('./WorshipPointsMobile'));
const WorshipPointsDesktop = lazy(() => import('./WorshipPointsDesktop'));

const WorshipPoints = () => {
    const isMobile = useIsMobile();
    const navigate = useNavigate();

    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? (
                <WorshipPointsMobile onBack={() => navigate('/admin/settings')} />
            ) : (
                <WorshipPointsDesktop />
            )}
        </Suspense>
    );
};

export default WorshipPoints;
