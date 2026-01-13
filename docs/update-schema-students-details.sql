-- =====================================================
-- UPDATE SCHEMA: ADD DETAILS TO STUDENTS
-- =====================================================
-- JALANKAN DI: Supabase Dashboard > SQL Editor > New Query
-- =====================================================

ALTER TABLE public.students 
ADD COLUMN IF NOT EXISTS birth_place TEXT,
ADD COLUMN IF NOT EXISTS birth_date DATE,
ADD COLUMN IF NOT EXISTS parent_phone TEXT,
ADD COLUMN IF NOT EXISTS photo_url TEXT;
