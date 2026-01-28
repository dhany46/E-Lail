import * as XLSX from 'xlsx';

/**
 * Exports data to an Excel file (.xlsx)
 * @param {Array} data - Array of objects to export
 * @param {String} fileName - The name of the file to save (without extension)
 * @param {String} sheetName - The name of the worksheet
 * @param {Array} columnWidths - Optional array of objects defining column widths (e.g., [{ wch: 20 }])
 */
export const exportToExcel = (data, fileName = 'export', sheetName = 'Sheet1', columnWidths = []) => {
    try {
        // Create worksheet
        const worksheet = XLSX.utils.json_to_sheet(data);

        // Apply column widths if provided
        if (columnWidths && columnWidths.length > 0) {
            worksheet['!cols'] = columnWidths;
        }

        // Create workbook
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

        // Export file
        XLSX.writeFile(workbook, `${fileName}.xlsx`);

        return { success: true };
    } catch (error) {
        console.error('Excel export failed:', error);
        return { success: false, error: error.message };
    }
};
