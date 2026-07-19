import React, { useState, useEffect, lazy, Suspense } from 'react';
import { getAppConfig } from '@/utils/constants';
import { useAuth } from '@/context/auth/AuthContext';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

// Helper function to load all activities from localStorage
// Keeping this here for shared access
// Use fetchActivities from Supabase service
import { fetchActivities } from '@/services/activityService.jsx';
import { ConfigRepository } from '@/services/storage/repositories/configRepository';

const StudentDashboardDesktop = lazy(() => import('./DashboardDesktop'));
const StudentDashboardMobile = lazy(() => import('./DashboardMobile'));

const Dashboard = () => {
    const { user } = useAuth();
    const [activities, setActivities] = useState([]);
    const [academicYearConfig, setAcademicYearConfig] = useState(null);
    const isMobile = useIsMobile();

    const loadAllActivitiesForStudent = async (studentKey) => {
        const PAGE_SIZE = 200;
        let offset = 0;
        let allActivities = [];
        let totalCount = Infinity;

        while (offset < totalCount) {
            const result = await fetchActivities(studentKey, { limit: PAGE_SIZE, offset });
            const pageActivities = result.activities || [];
            totalCount = typeof result.totalCount === 'number' ? result.totalCount : pageActivities.length;

            allActivities = allActivities.concat(pageActivities);
            if (pageActivities.length < PAGE_SIZE) break;
            offset += PAGE_SIZE;
        }

        return allActivities;
    };

    // Load data for current student
    useEffect(() => {
        const loadData = async () => {
            if (user?.id || user?.nis) {
                try {
                    // Prefer ID, fallback to NIS. Load all pages to avoid truncated points.
                    const allActivities = await loadAllActivitiesForStudent(user.id || user.nis);
                    setActivities(allActivities);
                } catch (error) {
                    console.error("Failed to load activities:", error);
                }
            } else {
                setActivities([]);
            }
        };
        loadData();
    }, [user]);

    useEffect(() => {
        let isMounted = true;

        ConfigRepository.getAcademicYearConfig().then((config) => {
            if (isMounted) setAcademicYearConfig(config);
        });

        return () => {
            isMounted = false;
        };
    }, []);

    // Calculate stats (Semester Based)
    const stats = React.useMemo(() => {
        const todayNow = new Date();
        const year = todayNow.getFullYear();
        const month = todayNow.getMonth(); // 0-11
        const today = `${year}-${String(month + 1).padStart(2, '0')}-${String(todayNow.getDate()).padStart(2, '0')}`;

        // Semester & Academic Year Logic
        let semesterStart, semesterEnd, semesterLabel, academicYearLabel;

        if (month >= 6) { // Jul - Dec (Semester 1)
            semesterStart = new Date(`${year}-07-01`);
            semesterEnd = new Date(`${year}-12-31`);
            semesterLabel = "Semester 1";
            academicYearLabel = `${year}/${year + 1}`;
        } else { // Jan - Jun (Semester 2)
            semesterStart = new Date(`${year}-01-01`);
            semesterEnd = new Date(`${year}-06-30`);
            semesterLabel = "Semester 2";
            academicYearLabel = `${year - 1}/${year}`;
        }

        academicYearLabel = academicYearConfig?.academicYear || academicYearLabel;
        if (academicYearConfig?.semester === 'Ganjil') semesterLabel = 'Semester 1';
        if (academicYearConfig?.semester === 'Genap') semesterLabel = 'Semester 2';

        // Filter activities for CURRENT SEMESTER only
        const semesterActivities = activities.filter(a => {
            const activityDate = new Date(a.rawDate);
            return activityDate >= semesterStart && activityDate <= semesterEnd;
        });

        // Filter for verified/approved activities for points
        const verifiedSemesterActivities = semesterActivities.filter(a => a.status === 'Terverifikasi' || a.status === 'Disetujui');
        const totalPoints = verifiedSemesterActivities.reduce((sum, a) => sum + a.points, 0);

        // Today stats
        const todayActivities = activities.filter(a => a.rawDate === today);
        const verifiedTodayActivities = todayActivities.filter(a => a.status === 'Terverifikasi' || a.status === 'Disetujui');

        const todayPoints = verifiedTodayActivities.reduce((sum, a) => sum + a.points, 0);
        const pendingCount = activities.filter(a => a.status === 'Menunggu').length;
        // Exclude Prestasi/Pelanggaran from daily target count (only student worship activities)
        const todayCount = todayActivities.filter(a =>
            a.category !== 'Prestasi' && a.category !== 'Pelanggaran' &&
            a.type !== 'Prestasi' && a.type !== 'Pelanggaran' &&
            a.status !== 'Ditolak'
        ).length;

        const currentMonth = todayNow.getMonth(); const currentYear = todayNow.getFullYear(); const monthlyActivities = activities.filter(a => { const date = new Date(a.rawDate); return date.getMonth() === currentMonth && date.getFullYear() === currentYear && (a.status === 'Terverifikasi' || a.status === 'Disetujui'); }); const monthlyPoints = monthlyActivities.reduce((sum, a) => sum + a.points, 0); return { totalPoints, monthlyPoints, todayPoints, pendingCount, todayCount, targetDaily: getAppConfig().dailyTarget, semesterLabel, academicYearLabel, monthLabel: new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(todayNow) };
    }, [activities, academicYearConfig]);

    const props = {
        activities,
        stats,
        studentInfo: user, // Pass user data from AuthContext as studentInfo
    };

    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? <StudentDashboardMobile {...props} /> : <StudentDashboardDesktop {...props} />}
        </Suspense>
    );
};

export default Dashboard;
