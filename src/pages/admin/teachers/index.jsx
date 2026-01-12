import React, { lazy, Suspense } from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const TeachersMobile = lazy(() => import('./TeachersMobile'));
const TeachersDesktop = lazy(() => import('./TeachersDesktop'));

const ManageTeachers = () => {
    const isMobile = useIsMobile();
    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <TeachersMobile /> : <TeachersDesktop />}
        </Suspense>
    );
};

export default ManageTeachers;
