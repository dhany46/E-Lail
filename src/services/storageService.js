import { supabase } from '../lib/supabaseClient';

/**
 * Uploads a Base64 image to Supabase Storage 'student-photos' bucket.
 * @param {string} base64Data - The base64 string of the image (including headers).
 * @param {string} filenamePrefix - Prefix for the filename (usually NIS).
 * @returns {Promise<string>} - The public URL of the uploaded image.
 */
export const uploadStudentPhoto = async (base64Data, filenamePrefix) => {
    try {
        // Validate input
        if (!base64Data || !base64Data.startsWith('data:image')) {
            throw new Error("Invalid format: Not a base64 image");
        }

        // 1. Convert Base64 (DataURL) to Blob
        const byteString = atob(base64Data.split(',')[1]);
        const mimeString = base64Data.split(',')[0].split(':')[1].split(';')[0];

        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);

        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }

        const blob = new Blob([ab], { type: mimeString });

        // 2. Prepare Filename
        const fileExt = mimeString.split('/')[1] || 'jpg';
        const fileName = `${filenamePrefix}-${Date.now()}.${fileExt}`;

        // 3. Upload to Supabase Storage
        const { data, error } = await supabase.storage
            .from('student-photos')
            .upload(fileName, blob, {
                contentType: mimeString,
                upsert: false
            });

        if (error) {
            console.error("Supabase Storage Upload Error:", error);
            throw error;
        }

        // 4. Get Public URL
        const { data: publicUrlData } = supabase.storage
            .from('student-photos')
            .getPublicUrl(fileName);

        return publicUrlData.publicUrl;

    } catch (error) {
        console.error("Storage Service Error:", error);
        throw error;
    }
};

/**
 * Deletes a file from 'student-photos' bucket given its public URL.
 * @param {string} publicUrl - The full public URL of the photo.
 * @returns {Promise<boolean>} - True if deleted or not found, False if error.
 */
export const deleteStudentPhoto = async (publicUrl) => {
    if (!publicUrl) return true;

    try {
        // Extract filename from URL
        // URL format: .../student-photos/FILENAME
        const urlParts = publicUrl.split('student-photos/');
        if (urlParts.length < 2) return false; // Not a storage URL we recognize

        const fileName = urlParts[1];
        if (!fileName) return false;

        const { error } = await supabase.storage
            .from('student-photos')
            .remove([fileName]);

        if (error) {
            console.error("Storage Delete Error:", error);
            return false;
        }

        console.log("Deleted old photo:", fileName);
        return true;
    } catch (error) {
        console.error("Delete Photo Error:", error);
        return false;
    }
};

/**
 * Uploads a Base64 image to Supabase Storage 'teacher-photos' bucket.
 * @param {string} base64Data - The base64 string of the image (including headers).
 * @param {string} filenamePrefix - Prefix for the filename (usually teacher ID).
 * @returns {Promise<string>} - The public URL of the uploaded image.
 */
export const uploadTeacherPhoto = async (base64Data, filenamePrefix) => {
    try {
        // Validate input
        if (!base64Data || !base64Data.startsWith('data:image')) {
            throw new Error("Invalid format: Not a base64 image");
        }

        // 1. Convert Base64 (DataURL) to Blob
        const byteString = atob(base64Data.split(',')[1]);
        const mimeString = base64Data.split(',')[0].split(':')[1].split(';')[0];

        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);

        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }

        const blob = new Blob([ab], { type: mimeString });

        // 2. Prepare Filename
        const fileExt = mimeString.split('/')[1] || 'jpg';
        const fileName = `teacher-${filenamePrefix}-${Date.now()}.${fileExt}`;

        // 3. Upload to Supabase Storage (use same bucket as student photos)
        const { data, error } = await supabase.storage
            .from('student-photos')
            .upload(fileName, blob, {
                contentType: mimeString,
                upsert: false
            });

        if (error) {
            console.error("Supabase Storage Upload Error:", error);
            throw error;
        }

        // 4. Get Public URL
        const { data: publicUrlData } = supabase.storage
            .from('student-photos')
            .getPublicUrl(fileName);

        return publicUrlData.publicUrl;

    } catch (error) {
        console.error("Storage Service Error:", error);
        throw error;
    }
};

/**
 * Deletes a teacher photo from storage given its public URL.
 * @param {string} publicUrl - The full public URL of the photo.
 * @returns {Promise<boolean>} - True if deleted or not found, False if error.
 */
export const deleteTeacherPhoto = async (publicUrl) => {
    if (!publicUrl) return true;

    try {
        // Extract filename from URL
        const urlParts = publicUrl.split('student-photos/');
        if (urlParts.length < 2) return false;

        const fileName = urlParts[1];
        if (!fileName) return false;

        const { error } = await supabase.storage
            .from('student-photos')
            .remove([fileName]);

        if (error) {
            console.error("Storage Delete Error:", error);
            return false;
        }

        console.log("Deleted old teacher photo:", fileName);
        return true;
    } catch (error) {
        console.error("Delete Teacher Photo Error:", error);
        return false;
    }
};
