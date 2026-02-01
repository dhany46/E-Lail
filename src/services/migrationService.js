
import { supabase } from '../lib/supabaseClient';

// Helper to read daily reports directly from localStorage
const loadLocalActivities = () => {
    const allActivities = [];
    const prefix = 'daily_report_';

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
            // Parse Key: daily_report_YYYY-MM-DD_NIS
            const keyWithoutPrefix = key.replace(prefix, '');
            const parts = keyWithoutPrefix.split('_');
            const dateStr = parts[0];
            const keyNis = parts.length > 1 ? parts.slice(1).join('_') : null;

            try {
                const data = JSON.parse(localStorage.getItem(key));
                if (!data) continue;

                // 1. PRAYERS
                if (data.prayers && Array.isArray(data.prayers)) {
                    data.prayers.forEach((prayer) => {
                        const isObject = typeof prayer === 'object' && prayer !== null;
                        const prayerId = isObject ? prayer.id : prayer;
                        const submittedAt = isObject && prayer.submittedAt ? prayer.submittedAt : null;
                        const isCongregation = isObject ? prayer.isCongregation : false;

                        allActivities.push({
                            rawDate: dateStr,
                            rawTime: submittedAt ? submittedAt.substring(0, 5) : '00:00',
                            studentNis: keyNis,
                            category: "Salat Wajib",
                            title: `Salat ${prayerId || 'Wajib'} ${isCongregation ? 'Berjamaah' : 'Sendiri'}`,
                            subtitle: `${isCongregation ? 'Dilakukan berjamaah' : 'Munfarid (Sendiri)'}`,
                            status: (isObject && prayer.status) || "Menunggu",
                            points: (isObject && prayer.points !== undefined) ? prayer.points : 10,
                            icon: 'mosque'
                        });
                    });
                }

                // 2. TADARUS
                const tadarusList = Array.isArray(data.tadarus) ? data.tadarus : (data.tadarus ? [data.tadarus] : []);
                tadarusList.forEach((item) => {
                    if (!item) return;
                    if (item.surah || item.ayatStart) {
                        allActivities.push({
                            rawDate: dateStr,
                            rawTime: item.submittedAt ? item.submittedAt.substring(0, 5) : '00:00',
                            studentNis: keyNis,
                            category: "Tadarus Al-Qur'an",
                            title: `Tadarus Al-Qur'an`,
                            subtitle: `Surat ${item.surah || '-'} • Ayat ${item.ayatStart || '-'} - ${item.ayatEnd || '-'}`,
                            status: item.status || "Menunggu",
                            points: item.points || 50,
                            icon: 'book'
                        });
                    } else if (item.iqroPage || item.jilid) {
                        allActivities.push({
                            rawDate: dateStr,
                            rawTime: item.submittedAt ? item.submittedAt.substring(0, 5) : '00:00',
                            studentNis: keyNis,
                            category: "Tadarus Al-Qur'an",
                            title: `Tadarus Iqro`,
                            subtitle: `Jilid ${item.jilid || '-'} • Halaman ${item.iqroPage || '-'}`,
                            status: item.status || "Menunggu",
                            points: item.points || 50,
                            icon: 'book'
                        });
                    }
                });

                // 3. OTHERS (Custom)
                const others = Array.isArray(data.custom_activities) ? data.custom_activities : [];
                others.forEach(act => {
                    allActivities.push({
                        rawDate: dateStr,
                        rawTime: act.submittedAt ? act.submittedAt.substring(0, 5) : '00:00',
                        studentNis: keyNis,
                        category: act.category || "Kebaikan & Karakter",
                        title: act.activityName || act.category,
                        subtitle: act.detail || '-',
                        status: act.status || "Menunggu",
                        points: act.points || 10,
                        icon: 'star'
                    });
                });

            } catch (e) {
                console.error("Error parsing key in migration:", key, e);
            }
        }
    }
    return allActivities;
};

export const migrateDataToSupabase = async (onProgress) => {
    try {
        onProgress('Memulai migrasi...', 0);

        // 1. Load Local Data
        const classesStr = localStorage.getItem('classes_data');
        const studentsStr = localStorage.getItem('students_data');
        const classes = classesStr ? JSON.parse(classesStr) : [];
        const students = studentsStr ? JSON.parse(studentsStr) : [];
        const activities = loadLocalActivities();

        if (!classes.length && !students.length) {
            throw new Error('Tidak ada data lokal untuk dimigrasi.');
        }

        // --- MIGRATE CLASSES ---
        onProgress(`Mengupload ${classes.length} Kelas...`, 10);
        const classMap = new Map(); // legacyId -> uuid

        for (const cls of classes) {
            // Check if exists first (by name) to avoid duplicates if re-run
            const { data: existing } = await supabase
                .from('classes')
                .select('id')
                .eq('name', cls.name)
                .single();

            let classId;
            if (existing) {
                classId = existing.id;
            } else {
                const { data, error } = await supabase
                    .from('classes')
                    .insert({ name: cls.name, grade_level: 'Reguler' }) // Default grade level
                    .select()
                    .single();

                if (error) throw error;
                classId = data.id;
            }
            classMap.set(cls.id, classId);
        }

        // --- MIGRATE TEACHERS ---
        onProgress(`Mengupload Guru/Wali Kelas...`, 20);
        const teachersStr = localStorage.getItem('teachers_data');
        const teachers = teachersStr ? JSON.parse(teachersStr) : [];

        for (const teacher of teachers) {
            // Check if exists by email
            const { data: existing } = await supabase
                .from('users')
                .select('id')
                .eq('email', teacher.email)
                .single();

            if (!existing) {
                const classUuid = teacher.class ? classMap.get(teacher.class) : null;
                // If it's a name, we might need to find the UUID by name
                let finalClassUuid = classUuid;
                if (!finalClassUuid && teacher.class) {
                    const { data: clsData } = await supabase.from('classes').select('id').eq('name', teacher.class).single();
                    finalClassUuid = clsData?.id;
                }

                await supabase.from('users').insert({
                    name: teacher.name,
                    email: teacher.email,
                    role: 'guru',
                    class_id: finalClassUuid,
                    photo_url: teacher.photo || teacher.avatar || null,
                    password: teacher.password || 'guru123' // Default password for migration
                });
            }
        }

        // --- MIGRATE USERS (Students) ---
        onProgress(`Mengupload ${students.length} Siswa...`, 30);
        const userMap = new Map(); // legacyId (or NIS) -> uuid

        // Batch inserts would be faster, but let's do sequential for safety & mapping
        let processedStudents = 0;
        for (const student of students) {
            const classUuid = classMap.get(student.classId);

            // Check if exists by NIS
            const { data: existing } = await supabase
                .from('users')
                .select('id')
                .eq('nis', student.nis)
                .single();

            let userId;
            if (existing) {
                userId = existing.id;
            } else {
                const { data, error } = await supabase
                    .from('users')
                    .insert({
                        name: student.name,
                        nis: student.nis,
                        role: 'student',
                        class_id: classUuid,
                        photo_url: student.avatar || student.photo || null,
                        // We set default password as NIS for migration
                        password: student.nis
                    })
                    .select()
                    .single();

                if (error) {
                    console.error("Failed to insert student:", student.name, error);
                    continue; // Skip failed
                }
                userId = data.id;
            }
            // Map both ID and NIS to the new UUID for flexibility
            userMap.set(student.id, userId);
            userMap.set(student.nis, userId);

            processedStudents++;
            if (processedStudents % 5 === 0) {
                onProgress(`Mengupload Siswa (${processedStudents}/${students.length})...`, 30 + (processedStudents / students.length * 20));
            }
        }

        // --- MIGRATE ACTIVITIES ---
        onProgress(`Mengupload ${activities.length} Aktivitas...`, 50);

        // Prepare bulk insert array
        const activityRows = [];

        for (const act of activities) {
            // act has: id, title, category, points, status, date (formatted), rawDate, time, studentNis, etc.
            // We need to resolve student UUID.
            // studentDataService puts 'studentNis' in the report object.

            const studentUuid = userMap.get(act.studentNis); // Try NIS first

            if (!studentUuid) {
                console.warn("Skipping activity for unknown student NIS:", act.studentNis);
                continue;
            }

            // Parse date properly (act.rawDate is YYYY-MM-DD)
            // act.rawTime is HH:mm
            let submittedAt = new Date().toISOString();
            if (act.rawDate && act.rawTime) {
                try {
                    submittedAt = new Date(`${act.rawDate}T${act.rawTime}:00`).toISOString();
                } catch (e) { }
            }

            activityRows.push({
                student_id: studentUuid,
                type: act.category || 'General',
                title: act.title,
                detail: act.subtitle || act.detail || '',
                status: act.status || 'Menunggu',
                points: parseInt(act.points || 0),
                activity_date: act.rawDate || new Date().toISOString().split('T')[0],
                submitted_at: submittedAt,
                metadata: {
                    original_id: act.id,
                    icon_type: typeof act.icon === 'string' ? act.icon : 'custom'
                }
            });
        }

        // Insert in chunks of 50 to avoid payload limits
        const chunkSize = 50;
        for (let i = 0; i < activityRows.length; i += chunkSize) {
            const chunk = activityRows.slice(i, i + chunkSize);
            const { error } = await supabase.from('activities').insert(chunk);
            if (error) {
                console.error("Error inserting activity batch:", error);
                throw error;
            }
            onProgress(`Mengupload Aktivitas (${Math.min(i + chunkSize, activityRows.length)}/${activities.length})...`, 50 + ((i / activityRows.length) * 40));
        }

        onProgress('Migrasi Selesai!', 100);
        return { success: true, count: activityRows.length };

    } catch (error) {
        console.error("Migration failed:", error);
        onProgress(`Gagal: ${error.message}`, 0);
        throw error;
    }
};
