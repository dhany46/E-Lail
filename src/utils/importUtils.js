import * as XLSX from 'xlsx';
import { addStudent } from '../services/studentDataService';
import { formatToTitleCase } from './textUtils';

/**
 * Parse an Excel file and return array of row objects.
 * Handles both .xlsx and .xls formats.
 */
const parseExcelFile = (file) => {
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
            } catch (err) {
                reject(new Error('Gagal membaca file Excel: ' + err.message));
            }
        };
        reader.onerror = () => reject(new Error('Gagal membaca file'));
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Normalize column name by removing whitespace, converting to lowercase,
 * and mapping common variations to standard keys.
 */
const normalizeColumnName = (col) => {
    const cleaned = col.toString().trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const mapping = {
        'nis': 'nis',
        'nomorinduk': 'nis',
        'nisn': 'nis',
        'nama': 'name',
        'namasiswa': 'name',
        'namalengkap': 'name',
        'kelas': 'class',
        'jeniskelamin': 'gender',
        'gender': 'gender',
        'jk': 'gender',
        'lp': 'gender',
        'tempatlahir': 'birthPlace',
        'tmptlahir': 'birthPlace',
        'tanggallahir': 'birthDate',
        'tgllahir': 'birthDate',
        'nohportu': 'parentPhone',
        'nohporangtua': 'parentPhone',
        'whatsapp': 'parentPhone',
        'whatsappwali': 'parentPhone',
        'notelepon': 'parentPhone',
        'nohp': 'parentPhone',
        'notelp': 'parentPhone',
        'telepon': 'parentPhone',
        'phone': 'parentPhone',
    };
    return mapping[cleaned] || null;
};

/**
 * Normalize gender value to 'Laki-laki' or 'Perempuan'
 */
const normalizeGender = (value) => {
    if (!value) return 'Laki-laki';
    const cleaned = value.toString().trim().toLowerCase();
    if (['l', 'laki-laki', 'laki laki', 'lakilaki', 'pria', 'cowok'].includes(cleaned)) return 'Laki-laki';
    if (['p', 'perempuan', 'wanita', 'cewek'].includes(cleaned)) return 'Perempuan';
    return 'Laki-laki'; // Default
};

/**
 * Parse date from Excel value (could be serial number, string, or Date object).
 * Returns ISO date string (yyyy-mm-dd) or null.
 */
const parseDate = (value) => {
    if (!value) return null;

    // If it's a number (Excel serial date)
    if (typeof value === 'number') {
        try {
            // Excel date serial number to JS Date
            const date = new Date((value - 25569) * 86400 * 1000);
            if (!isNaN(date.getTime())) {
                return date.toISOString().split('T')[0];
            }
        } catch {
            return null;
        }
    }

    // If it's a string, try various formats
    const str = value.toString().trim();

    // Try yyyy-mm-dd
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(str)) {
        const d = new Date(str);
        if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
    }

    // Try dd/mm/yyyy or dd-mm-yyyy
    const ddmmyyyy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (ddmmyyyy) {
        const d = new Date(`${ddmmyyyy[3]}-${ddmmyyyy[2].padStart(2, '0')}-${ddmmyyyy[1].padStart(2, '0')}`);
        if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
    }

    return null;
};

/**
 * Map raw Excel row to student data object using normalized column names.
 */
const mapRowToStudent = (row, columnMap) => {
    const student = {};
    for (const [originalCol, normalizedKey] of Object.entries(columnMap)) {
        if (normalizedKey && row[originalCol] !== undefined) {
            student[normalizedKey] = row[originalCol];
        }
    }
    return student;
};

/**
 * Import students from an Excel file into the database.
 * 
 * @param {File} file - The Excel file to import
 * @param {Array} classes - Array of class objects from database { id, name, level }
 * @param {Array} existingStudents - Array of existing students to check duplicate NIS
 * @param {Function} onProgress - Callback for progress updates (current, total)
 * @returns {Object} { success, imported, skipped, failed, errors }
 */
export const importFromExcel = async (file, classes, existingStudents = [], onProgress = null) => {
    const result = {
        success: false,
        imported: 0,
        skipped: 0,
        failed: 0,
        errors: [],
        total: 0,
    };

    try {
        // 1. Parse Excel
        const rows = await parseExcelFile(file);

        if (!rows || rows.length === 0) {
            result.errors.push('File Excel kosong atau format tidak sesuai.');
            return result;
        }

        result.total = rows.length;

        // 2. Build column mapping from the first row's keys
        const columns = Object.keys(rows[0]);
        const columnMap = {};
        for (const col of columns) {
            const normalized = normalizeColumnName(col);
            if (normalized) {
                columnMap[col] = normalized;
            }
        }

        // Check required columns
        const mappedFields = Object.values(columnMap);
        if (!mappedFields.includes('nis') || !mappedFields.includes('name')) {
            result.errors.push('Kolom wajib tidak ditemukan. Pastikan file memiliki kolom "NIS" dan "Nama".');
            return result;
        }

        // 3. Build existing NIS set for duplicate check
        const existingNIS = new Set(existingStudents.map(s => s.nis?.toString()));

        // 4. Build class name → id map
        const classMap = {};
        for (const c of classes) {
            classMap[c.name.toLowerCase()] = c.id;
        }

        // 5. Process each row
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const rowNum = i + 2; // +2 because Excel is 1-indexed and row 1 is header

            try {
                const mapped = mapRowToStudent(row, columnMap);

                // Validate required fields
                const nis = mapped.nis?.toString().trim();
                const name = mapped.name?.toString().trim();

                if (!nis || !name) {
                    result.failed++;
                    result.errors.push(`Baris ${rowNum}: NIS atau Nama kosong, dilewati.`);
                    continue;
                }

                // Check duplicate NIS
                if (existingNIS.has(nis)) {
                    result.skipped++;
                    result.errors.push(`Baris ${rowNum}: NIS ${nis} (${name}) sudah ada, dilewati.`);
                    continue;
                }

                // Resolve class
                const className = mapped.class?.toString().trim();
                let classId = null;
                if (className) {
                    classId = classMap[className.toLowerCase()] || null;
                    if (!classId) {
                        result.failed++;
                        result.errors.push(`Baris ${rowNum}: Kelas "${className}" tidak ditemukan di database.`);
                        continue;
                    }
                }

                // Prepare student data
                const studentData = {
                    nis: nis,
                    name: formatToTitleCase(name),
                    classId: classId,
                    gender: normalizeGender(mapped.gender),
                    birthPlace: mapped.birthPlace ? formatToTitleCase(mapped.birthPlace.toString().trim()) : '',
                    birthDate: parseDate(mapped.birthDate) || null,
                    parentPhone: mapped.parentPhone?.toString().trim() || '',
                    photo: '',
                };

                // Insert to database
                const addResult = await addStudent(studentData);

                if (addResult.success) {
                    result.imported++;
                    existingNIS.add(nis); // prevent duplicate within same import batch
                } else {
                    if (addResult.code === '23505') {
                        result.skipped++;
                        result.errors.push(`Baris ${rowNum}: NIS ${nis} duplikat di database, dilewati.`);
                    } else {
                        result.failed++;
                        result.errors.push(`Baris ${rowNum}: ${addResult.error}`);
                    }
                }
            } catch (rowError) {
                result.failed++;
                result.errors.push(`Baris ${rowNum}: ${rowError.message}`);
            }

            // Progress callback
            if (onProgress) {
                onProgress(i + 1, rows.length);
            }
        }

        result.success = result.imported > 0;
        return result;
    } catch (error) {
        result.errors.push(error.message);
        return result;
    }
};

/**
 * Generate and download a template Excel file for student import.
 */
export const downloadImportTemplate = () => {
    const templateData = [
        {
            'NIS': '10001',
            'Nama': 'Ahmad Fauzi',
            'Kelas': '1A',
            'Jenis Kelamin': 'L',
            'Tempat Lahir': 'Jakarta',
            'Tanggal Lahir': '2018-05-15',
            'No HP Ortu': '081234567890',
        },
        {
            'NIS': '10002',
            'Nama': 'Siti Nurhaliza',
            'Kelas': '2B',
            'Jenis Kelamin': 'P',
            'Tempat Lahir': 'Bandung',
            'Tanggal Lahir': '2017-03-20',
            'No HP Ortu': '089876543210',
        },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    worksheet['!cols'] = [
        { wch: 10 },  // NIS
        { wch: 25 },  // Nama
        { wch: 8 },   // Kelas
        { wch: 15 },  // Jenis Kelamin
        { wch: 15 },  // Tempat Lahir
        { wch: 15 },  // Tanggal Lahir
        { wch: 18 },  // No HP Ortu
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Import');
    XLSX.writeFile(workbook, 'Template_Import_Siswa.xlsx');
};
