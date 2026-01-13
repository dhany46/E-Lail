-- =====================================================
-- FIX STORAGE PERMISSIONS (Allow Uploads & Deletes)
-- =====================================================
-- JALANKAN DI: Supabase Dashboard > SQL Editor > New Query
-- =====================================================

-- 1. Pastikan bucket 'student-photos' ada dan public
INSERT INTO storage.buckets (id, name, public) 
VALUES ('student-photos', 'student-photos', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Hapus policy lama (RESET SEMUA)
DROP POLICY IF EXISTS "Public Select" ON storage.objects;
DROP POLICY IF EXISTS "Public Insert" ON storage.objects;
DROP POLICY IF EXISTS "Public Update" ON storage.objects;
DROP POLICY IF EXISTS "Public Delete" ON storage.objects;

-- 3. IZINKAN SEMUA OPERASI (Select, Insert, Update, Delete)
-- (Diperlukan agar fitur Upload & Auto-Delete bekerja)

CREATE POLICY "Public Select"
ON storage.objects FOR SELECT
USING ( bucket_id = 'student-photos' );

CREATE POLICY "Public Insert"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'student-photos' );

CREATE POLICY "Public Update"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'student-photos' );

CREATE POLICY "Public Delete"
ON storage.objects FOR DELETE
USING ( bucket_id = 'student-photos' );
