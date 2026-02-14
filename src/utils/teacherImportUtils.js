import * as XLSX from 'xlsx';
import { addTeacher } from '../services/teacherDataService';
import { formatToTitleCase } from './textUtils';

/**
 * Parse an Excel file and return array of row objects.
 */
export const parseExcelFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
                resolve(jsonData);
            } catch (error) {
                reject(new Error('Gagal membaca file Excel: ' + error.message));
            }
        };
        reader.onerror = () => reject(new Error('Gagal membaca file'));
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Normalize column name to standard key for teacher data.
 */
const normalizeColumnName = (col) => {
    const cleaned = col.toString().toLowerCase().trim().replace(/[^a-z0-9]/g, '');

    const map = {
        'niy': 'niy', 'nomorindukyanayasan': 'niy', 'nomorinduk': 'niy', 'nip': 'niy', 'id': 'niy',
        'nama': 'name', 'namaguru': 'name', 'name': 'name', 'namalengkap': 'name', 'fullname': 'name',
        'email': 'email', 'emaillogin': 'email', 'mail': 'email', 'emailguru': 'email',
        'role': 'role', 'peran': 'role', 'jabatan': 'role', 'posisi': 'role',
        'gender': 'gender', 'jeniskelamin': 'gender', 'jk': 'gender', 'kelamin': 'gender',
    };

    return map[cleaned] || null;
};

/**
 * Normalize gender value.
 */
const normalizeGender = (value) => {
    if (!value) return '';
    const v = value.toString().toLowerCase().trim();
    if (v === 'l' || v === 'laki-laki' || v === 'lakilaki' || v === 'laki' || v === 'pria' || v === 'male') return 'Laki-laki';
    if (v === 'p' || v === 'perempuan' || v === 'wanita' || v === 'female') return 'Perempuan';
    return value;
};

/**
 * Normalize role value.
 */
const normalizeRole = (value) => {
    if (!value) return 'Guru';
    const v = value.toString().toLowerCase().trim();
    if (v.includes('wali')) return 'Wali Kelas';
    if (v.includes('mapel') || v.includes('mata pelajaran')) return 'Guru Mapel';
    if (v.includes('guru')) return 'Guru';
    return value;
};

/**
 * Import teachers from an Excel file into the database.
 */
export const importTeachersFromExcel = async (file, existingTeachers = [], onProgress = null) => {
    const results = {
        success: true,
        imported: 0,
        skipped: 0,
        failed: 0,
        errors: []
    };

    try {
        // 1. Parse file
        const rows = await parseExcelFile(file);
        if (!rows || rows.length === 0) {
            return { ...results, success: false, errors: ['File kosong atau format tidak sesuai'] };
        }

        // 2. Build column map
        const columns = Object.keys(rows[0]);
        const columnMap = {};
        columns.forEach(col => {
            const normalized = normalizeColumnName(col);
            if (normalized) columnMap[col] = normalized;
        });

        // Check required columns
        const mappedKeys = Object.values(columnMap);
        if (!mappedKeys.includes('name')) {
            return { ...results, success: false, errors: ['Kolom "Nama" tidak ditemukan di file Excel'] };
        }

        // 3. Build existing NIY set for duplicate detection
        const existingNIYs = new Set(existingTeachers.map(t => t.niy?.toString().trim()).filter(Boolean));

        // 4. Process each row
        const total = rows.length;
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];

            // Map row to teacher data
            const teacherData = {};
            Object.entries(columnMap).forEach(([originalCol, normalizedKey]) => {
                teacherData[normalizedKey] = row[originalCol]?.toString().trim() || '';
            });

            // Skip empty rows
            if (!teacherData.name) {
                results.skipped++;
                continue;
            }

            // Format name
            teacherData.name = formatToTitleCase(teacherData.name);

            // Normalize gender
            if (teacherData.gender) {
                teacherData.gender = normalizeGender(teacherData.gender);
            }

            // Normalize role
            teacherData.role = normalizeRole(teacherData.role);

            // Check duplicate NIY
            if (teacherData.niy && existingNIYs.has(teacherData.niy)) {
                results.skipped++;
                results.errors.push(`Baris ${i + 2}: NIY "${teacherData.niy}" sudah ada (${teacherData.name})`);
                continue;
            }

            // Add to database
            try {
                const result = await addTeacher({
                    name: teacherData.name,
                    niy: teacherData.niy || '',
                    email: teacherData.email || '',
                    role: teacherData.role || 'Guru',
                    gender: teacherData.gender || '',
                });

                if (result.success) {
                    results.imported++;
                    if (teacherData.niy) existingNIYs.add(teacherData.niy);
                } else {
                    results.failed++;
                    if (result.code === '23505') {
                        results.errors.push(`Baris ${i + 2}: NIY duplikat - ${teacherData.name}`);
                    } else {
                        results.errors.push(`Baris ${i + 2}: ${result.error} - ${teacherData.name}`);
                    }
                }
            } catch (err) {
                results.failed++;
                results.errors.push(`Baris ${i + 2}: ${err.message} - ${teacherData.name}`);
            }

            // Progress callback
            if (onProgress) onProgress(i + 1, total);
        }

        return results;
    } catch (error) {
        return { ...results, success: false, errors: [error.message] };
    }
};

/**
 * Generate and download a template Excel file for teacher import.
 */
export const downloadTeacherImportTemplate = () => {
    const templateData = [
        {
            'NIY': '12345',
            'Nama': 'Contoh: Ahmad Fauzi',
            'Email': 'ahmad@email.com',
            'Jabatan': 'Wali Kelas',
            'Jenis Kelamin': 'Laki-laki',
        },
        {
            'NIY': '12346',
            'Nama': 'Contoh: Siti Aminah',
            'Email': 'siti@email.com',
            'Jabatan': 'Guru Mapel',
            'Jenis Kelamin': 'Perempuan',
        }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    worksheet['!cols'] = [
        { wch: 15 }, // NIY
        { wch: 30 }, // Nama
        { wch: 30 }, // Email
        { wch: 15 }, // Jabatan
        { wch: 15 }, // Jenis Kelamin
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Guru');
    XLSX.writeFile(workbook, 'Template_Import_Guru.xlsx');
};
