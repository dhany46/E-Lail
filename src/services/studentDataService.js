/**
 * Student & Class Data Service
 * Manages class and student data in localStorage
 */

// Helper to generate initials avatar URL (using UI Avatars service)
const getInitialsAvatar = (name) => {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=random&color=fff&bold=true&size=128`;
};

// Indonesian first and last names for random generation
const FIRST_NAMES = [
    'Muhammad', 'Ahmad', 'Abdul', 'Andi', 'Budi', 'Dimas', 'Rizky', 'Fajar', 'Gilang', 'Hendra',
    'Siti', 'Dewi', 'Putri', 'Aisyah', 'Fatimah', 'Nurul', 'Rina', 'Sarah', 'Nadia', 'Wulan',
    'Raden', 'Bagus', 'Eko', 'Joko', 'Umar'
];

const LAST_NAMES = [
    'Santoso', 'Wijaya', 'Pratama', 'Ramadhan', 'Setiawan', 'Hidayat', 'Rahman', 'Putra', 'Kusuma', 'Hartono',
    'Lestari', 'Wati', 'Sari', 'Amelia', 'Zahra', 'Safitri', 'Marlina', 'Susanti', 'Nurhaliza', 'Anggraini'
];

// Generate random name
const generateRandomName = () => {
    const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    return `${firstName} ${lastName}`;
};

// Generate random points
const generateRandomPoints = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Class definitions
const CLASS_DEFINITIONS = [
    { id: 1, name: '1 Ar-Rahman', studentCount: 10 },
    { id: 2, name: '2 Ar-Rahim', studentCount: 10 },
    { id: 3, name: '3 Al-Malik', studentCount: 5 },
    { id: 4, name: '4 Al-Quddus', studentCount: 10 },
    { id: 5, name: '5 Al-Haqq', studentCount: 8 },
    { id: 6, name: '6 Al-Mughni', studentCount: 5 },
];

const ADMIN_DEMO_CLASSES = [
    {
        id: 101,
        name: '1 Ar-Rahman',
        level: '1',
        students: 3,
        teacher: 'Belum ada wali',
        teacherId: null,
        guruKelas: '',
        guruKelasId: null,
        color: 'from-blue-500 to-indigo-600'
    },
    {
        id: 102,
        name: '2 Ar-Rahim',
        level: '2',
        students: 3,
        teacher: 'Belum ada wali',
        teacherId: null,
        guruKelas: '',
        guruKelasId: null,
        color: 'from-emerald-500 to-teal-600'
    },
    {
        id: 103,
        name: '3 Al-Malik',
        level: '3',
        students: 3,
        teacher: 'Belum ada wali',
        teacherId: null,
        guruKelas: '',
        guruKelasId: null,
        color: 'from-amber-500 to-orange-500'
    }
];

const ADMIN_DEMO_STUDENTS = [
    {
        nis: '10101',
        name: 'Ahmad Fikri',
        class: '1 Ar-Rahman',
        gender: 'Laki-laki',
        birthPlace: 'Bandung',
        birthDate: '2014-02-14',
        parentPhone: '081200000001',
        weeklyPoints: 320,
        semesterPoints: 4200,
        previousRank: 2,
        streak: 5,
        color: 'from-emerald-400 to-emerald-600'
    },
    {
        nis: '10102',
        name: 'Siti Nur Aini',
        class: '1 Ar-Rahman',
        gender: 'Perempuan',
        birthPlace: 'Bekasi',
        birthDate: '2014-07-09',
        parentPhone: '081200000002',
        weeklyPoints: 280,
        semesterPoints: 3900,
        previousRank: 1,
        streak: 8,
        color: 'from-rose-400 to-rose-600'
    },
    {
        nis: '10103',
        name: 'Rafi Pratama',
        class: '1 Ar-Rahman',
        gender: 'Laki-laki',
        birthPlace: 'Depok',
        birthDate: '2014-11-21',
        parentPhone: '081200000003',
        weeklyPoints: 210,
        semesterPoints: 3400,
        previousRank: 3,
        streak: 3,
        color: 'from-blue-400 to-blue-600'
    },
    {
        nis: '20101',
        name: 'Budi Santoso',
        class: '2 Ar-Rahim',
        gender: 'Laki-laki',
        birthPlace: 'Jakarta',
        birthDate: '2013-03-18',
        parentPhone: '081200000004',
        weeklyPoints: 260,
        semesterPoints: 4100,
        previousRank: 2,
        streak: 6,
        color: 'from-amber-400 to-amber-600'
    },
    {
        nis: '20102',
        name: 'Dewi Lestari',
        class: '2 Ar-Rahim',
        gender: 'Perempuan',
        birthPlace: 'Tangerang',
        birthDate: '2013-08-30',
        parentPhone: '081200000005',
        weeklyPoints: 300,
        semesterPoints: 4300,
        previousRank: 1,
        streak: 9,
        color: 'from-indigo-400 to-indigo-600'
    },
    {
        nis: '20103',
        name: 'Fajar Hidayat',
        class: '2 Ar-Rahim',
        gender: 'Laki-laki',
        birthPlace: 'Bogor',
        birthDate: '2013-12-05',
        parentPhone: '081200000006',
        weeklyPoints: 190,
        semesterPoints: 3300,
        previousRank: 3,
        streak: 2,
        color: 'from-purple-400 to-purple-600'
    },
    {
        nis: '30101',
        name: 'Nadia Zahra',
        class: '3 Al-Malik',
        gender: 'Perempuan',
        birthPlace: 'Cimahi',
        birthDate: '2012-04-22',
        parentPhone: '081200000007',
        weeklyPoints: 310,
        semesterPoints: 4400,
        previousRank: 1,
        streak: 7,
        color: 'from-cyan-400 to-cyan-600'
    },
    {
        nis: '30102',
        name: 'Gilang Prasetyo',
        class: '3 Al-Malik',
        gender: 'Laki-laki',
        birthPlace: 'Bandung',
        birthDate: '2012-09-15',
        parentPhone: '081200000008',
        weeklyPoints: 240,
        semesterPoints: 3600,
        previousRank: 2,
        streak: 4,
        color: 'from-emerald-400 to-emerald-600'
    },
    {
        nis: '30103',
        name: 'Rina Amelia',
        class: '3 Al-Malik',
        gender: 'Perempuan',
        birthPlace: 'Cirebon',
        birthDate: '2012-01-10',
        parentPhone: '081200000009',
        weeklyPoints: 200,
        semesterPoints: 3200,
        previousRank: 3,
        streak: 1,
        color: 'from-rose-400 to-rose-600'
    }
];

// Generate students for a class
const generateStudentsForClass = (classInfo, startId) => {
    const students = [];
    for (let i = 0; i < classInfo.studentCount; i++) {
        const name = generateRandomName();
        students.push({
            id: startId + i,
            name: name,
            class: classInfo.name,
            classId: classInfo.id,
            weeklyPoints: generateRandomPoints(50, 400),
            semesterPoints: generateRandomPoints(1000, 10000),
            previousRank: generateRandomPoints(1, classInfo.studentCount),
            streak: generateRandomPoints(0, 14),
            avatar: getInitialsAvatar(name),
        });
    }
    return students;
};

// Seed all data to localStorage
export const seedClassAndStudentData = () => {
    // Generate classes
    const classes = CLASS_DEFINITIONS.map(c => ({
        id: c.id,
        name: c.name,
        studentCount: c.studentCount,
    }));

    // Generate all students
    let allStudents = [];
    let currentId = 1;
    CLASS_DEFINITIONS.forEach(classInfo => {
        const students = generateStudentsForClass(classInfo, currentId);
        allStudents = [...allStudents, ...students];
        currentId += classInfo.studentCount;
    });

    // Save to localStorage
    localStorage.setItem('classes_data', JSON.stringify(classes));
    localStorage.setItem('students_data', JSON.stringify(allStudents));
    localStorage.setItem('lail_data_seeded', 'true');
    localStorage.setItem('lail_data_version', '1');

    console.log('✅ Data seeded successfully!');
    console.log(`   - ${classes.length} classes`);
    console.log(`   - ${allStudents.length} students`);

    return { classes, students: allStudents };
};

export const seedAdminDemoData = () => {
    const classes = ADMIN_DEMO_CLASSES.map(cls => ({ ...cls }));
    const students = ADMIN_DEMO_STUDENTS.map((student, index) => ({
        id: 1001 + index,
        ...student,
        photo: '',
        points: typeof student.weeklyPoints === 'number' ? student.weeklyPoints : 0,
        initials: student.name.substring(0, 2).toUpperCase()
    }));

    localStorage.setItem('classes_data', JSON.stringify(classes));
    localStorage.setItem('students_data', JSON.stringify(students));
    localStorage.setItem('lail_data_seeded', 'true');
    localStorage.setItem('lail_data_version', 'admin-demo-1');

    return { classes, students };
};

const hasSeedArray = (key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0;
    } catch (e) {
        return false;
    }
};

export const ensureAdminDemoDataSeeded = () => {
    if (hasSeedArray('classes_data') && hasSeedArray('students_data')) return;
    seedAdminDemoData();
};

// Get classes from localStorage
export const getClasses = () => {
    const data = localStorage.getItem('classes_data');
    return data ? JSON.parse(data) : [];
};

// Get students from localStorage
export const getStudents = (classId = null) => {
    const data = localStorage.getItem('students_data');
    if (!data) return [];

    const students = JSON.parse(data);
    if (classId) {
        return students.filter(s => s.classId === classId);
    }
    return students;
};

// Get students by class name
export const getStudentsByClassName = (className) => {
    const data = localStorage.getItem('students_data');
    if (!data) return [];

    const students = JSON.parse(data);
    return students.filter(s => s.class === className);
};

// Check if data is seeded
export const isDataSeeded = () => {
    return localStorage.getItem('lail_data_seeded') === 'true';
};

// Clear all seeded data
export const clearSeededData = () => {
    localStorage.removeItem('classes_data');
    localStorage.removeItem('students_data');
    localStorage.removeItem('lail_data_seeded');
    localStorage.removeItem('lail_data_version');
    console.log('🗑️ Seeded data cleared');
};

// Auto-seed if not already done
export const ensureDataSeeded = () => {
    if (!isDataSeeded()) {
        return seedClassAndStudentData();
    }
    return { classes: getClasses(), students: getStudents() };
};
