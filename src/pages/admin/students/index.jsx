import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const StudentsMobile = lazy(() => import('./StudentsMobile'));
const StudentsDesktop = lazy(() => import('./StudentsDesktop'));

const ManageStudents = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <StudentsMobile /> : <StudentsDesktop />}
        </Suspense>
    );
};

export default ManageStudents;
