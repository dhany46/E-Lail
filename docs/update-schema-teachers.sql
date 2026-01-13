-- =====================================================
-- UPDATE TEACHERS SCHEMA
-- Menambahkan kolom foto dan peran sesuai form edit
-- =====================================================

-- 1. Tambah kolom photo_url
ALTER TABLE public.teachers 
ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- 2. Tambah kolom role (Peran)
ALTER TABLE public.teachers 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'Guru';

-- 3. Update RLS (Jika perlu, tapi RLS sebelumnya sudah Allow ALL)
-- (Tidak ada perubahan policy yang diperlukan untuk kolom baru jika policy exist adalah 'true')

-- =====================================================
-- SELESAI
-- =====================================================
