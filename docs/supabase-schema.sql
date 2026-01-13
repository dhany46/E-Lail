-- =====================================================
-- FRESH SUPABASE SCHEMA FOR E-LAIL
-- =====================================================
-- JALANKAN DI: Supabase Dashboard > SQL Editor > New Query
-- =====================================================

-- Drop existing tables (clean slate)
DROP TABLE IF EXISTS public.activities CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.teachers CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.classes CASCADE;

-- =====================================================
-- 1. TABEL CLASSES (Kelas)
-- =====================================================
CREATE TABLE public.classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 2. TABEL TEACHERS (Guru)
-- =====================================================
CREATE TABLE public.teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    niy TEXT,
    class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 3. TABEL STUDENTS (Siswa)
-- =====================================================
CREATE TABLE public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nis TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
    gender TEXT DEFAULT 'Laki-laki',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- RLS (Row Level Security)
-- =====================================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Allow all operations (development mode - adjust for production)
CREATE POLICY "Allow all on classes" ON public.classes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on teachers" ON public.teachers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on students" ON public.students FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- SEED DATA (Data Awal)
-- =====================================================
INSERT INTO public.classes (name) VALUES 
    ('4A'), ('4B'), ('5A'), ('5B'), ('6A'), ('6B');

-- Admin account (optional - for login)
INSERT INTO public.teachers (name, email, niy) VALUES 
    ('Administrator', 'admin@admin.com', 'ADMIN001');

-- =====================================================
-- SELESAI! Cek di Table Editor untuk memastikan berhasil
-- =====================================================
