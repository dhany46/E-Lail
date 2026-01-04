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
