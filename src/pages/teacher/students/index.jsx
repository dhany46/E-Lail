import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const StudentDetailMobile = lazy(() => import('./StudentsMobile'));
const StudentDetailDesktop = lazy(() => import('./StudentsDesktop'));

const StudentDetail = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <StudentDetailMobile /> : <StudentDetailDesktop />}
        </Suspense>
    );
};

export default StudentDetail;
