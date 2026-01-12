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
// Class definitions - Empty by default for production
const CLASS_DEFINITIONS = [];

// Admin demo data - Empty by default for production
const ADMIN_DEMO_CLASSES = [];

const ADMIN_DEMO_STUDENTS = [];

// Generate students for a class
const generateStudentsForClass = (classInfo, startId) => {
    const students = [];
    for (let i = 0; i < classInfo.studentCount; i++) {
        const name = generateRandomName();
        students.push({
            id: startId + i,
            nis: String(startId + i),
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
    // If user has explicitly cleared data, do not auto-re-seed
    if (localStorage.getItem('lail_manual_clear') === 'true') return;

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
    return students.filter(s => String(s.class).trim().toLowerCase() === String(className).trim().toLowerCase());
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
    localStorage.setItem('lail_manual_clear', 'true');
    console.log('🗑️ Seeded data cleared and auto-seeding disabled');
};

// Function to re-enable auto-seeding if the user wants to start over with demo data
export const enableAutoSeeding = () => {
    localStorage.removeItem('lail_manual_clear');
    console.log('🔄 Auto-seeding re-enabled');
};

// Auto-seed if not already done AND no existing data
export const ensureDataSeeded = () => {
    // If user has explicitly cleared data, do not auto-re-seed
    if (localStorage.getItem('lail_manual_clear') === 'true') {
        return { classes: getClasses(), students: getStudents() };
    }

    // If data already exists (manually added by admin), don't overwrite
    if (hasSeedArray('students_data') || hasSeedArray('classes_data')) {
        return { classes: getClasses(), students: getStudents() };
    }

    // Only seed if no data exists at all
    if (!isDataSeeded()) {
        return seedClassAndStudentData();
    }

    return { classes: getClasses(), students: getStudents() };
};

