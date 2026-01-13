-- =====================================================
-- SUPABASE DATABASE SCHEMA FOR E-LAIL APPLICATION
-- =====================================================
-- Run this SQL in Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- =====================================================

-- =====================================================
-- 1. TABEL CLASSES (Kelas)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,           -- Contoh: "4A", "4B", "5A"
    grade_level VARCHAR(20),                     -- Contoh: "4", "5", "6"
    academic_year VARCHAR(20),                   -- Contoh: "2025/2026"
    teacher_id UUID,                             -- FK ke profiles (wali kelas)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian kelas
CREATE INDEX IF NOT EXISTS idx_classes_name ON public.classes(name);

-- =====================================================
-- 2. TABEL PROFILES (Admin & Guru - Login via Email)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,          -- Email untuk login
    name VARCHAR(255) NOT NULL,                  -- Nama lengkap
    role VARCHAR(50) NOT NULL DEFAULT 'guru',    -- 'admin' atau 'guru' atau 'Guru'
    niy VARCHAR(50),                             -- Nomor Induk Yayasan (untuk guru)
    class_id UUID REFERENCES public.classes(id), -- Kelas yang diajar (untuk wali kelas)
    phone VARCHAR(20),                           -- Nomor telepon
    photo_url TEXT,                              -- URL foto profil
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk login via email
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- =====================================================
-- 3. TABEL USERS (Siswa - Login via NIS)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nis VARCHAR(50) NOT NULL UNIQUE,             -- Nomor Induk Siswa (untuk login)
    name VARCHAR(255) NOT NULL,                  -- Nama lengkap siswa
    role VARCHAR(50) NOT NULL DEFAULT 'student', -- Selalu 'student' untuk tabel ini
    class_id UUID REFERENCES public.classes(id), -- FK ke kelas
    photo_url TEXT,                              -- URL foto profil
    password VARCHAR(255),                       -- Password (default = NIS)
    weekly_points INTEGER DEFAULT 0,             -- Poin mingguan
    total_points INTEGER DEFAULT 0,              -- Total poin semester
    streak INTEGER DEFAULT 0,                    -- Streak harian
    last_activity_date DATE,                     -- Tanggal aktivitas terakhir
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk login via NIS
CREATE INDEX IF NOT EXISTS idx_users_nis ON public.users(nis);
CREATE INDEX IF NOT EXISTS idx_users_class_id ON public.users(class_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- =====================================================
-- 4. TABEL ACTIVITIES (Aktivitas Ibadah Siswa)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,                  -- Kategori: "Salat Wajib", "Sunnah", dll
    title VARCHAR(255) NOT NULL,                 -- Judul aktivitas: "Salat Subuh", dll
    detail TEXT,                                 -- Detail tambahan
    points INTEGER DEFAULT 0,                    -- Poin yang didapat
    status VARCHAR(50) DEFAULT 'Menunggu',       -- 'Menunggu', 'Disetujui', 'Ditolak'
    activity_date DATE NOT NULL,                 -- Tanggal aktivitas (YYYY-MM-DD)
    submitted_at TIMESTAMPTZ DEFAULT NOW(),      -- Waktu submit
    verified_by UUID,                            -- ID guru yang memverifikasi
    verified_at TIMESTAMPTZ,                     -- Waktu verifikasi
    metadata JSONB DEFAULT '{}',                 -- Data tambahan (icon, original_id, dll)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query aktivitas
CREATE INDEX IF NOT EXISTS idx_activities_student_id ON public.activities(student_id);
CREATE INDEX IF NOT EXISTS idx_activities_date ON public.activities(activity_date);
CREATE INDEX IF NOT EXISTS idx_activities_status ON public.activities(status);
CREATE INDEX IF NOT EXISTS idx_activities_type ON public.activities(type);

-- =====================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (for now, since we use custom auth)
-- WARNING: Adjust these policies for production!

CREATE POLICY "Allow public read on classes"
    ON public.classes FOR SELECT
    USING (true);

CREATE POLICY "Allow public read on profiles"
    ON public.profiles FOR SELECT
    USING (true);

CREATE POLICY "Allow public read on users"
    ON public.users FOR SELECT
    USING (true);

CREATE POLICY "Allow public read on activities"
    ON public.activities FOR SELECT
    USING (true);

-- Policy: Allow insert for activities (students can submit)
CREATE POLICY "Allow public insert on activities"
    ON public.activities FOR INSERT
    WITH CHECK (true);

-- Policy: Allow update on activities (for verification)
CREATE POLICY "Allow public update on activities"
    ON public.activities FOR UPDATE
    USING (true);

-- Policy: Allow delete on activities
CREATE POLICY "Allow public delete on activities"
    ON public.activities FOR DELETE
    USING (true);

-- =====================================================
-- 6. DATA AWAL (SEED DATA)
-- =====================================================
-- PENTING: Jalankan bagian ini HANYA jika data belum ada!
-- Cek dulu dengan: SELECT * FROM public.profiles;
-- =====================================================

-- Insert Admin User (JALANKAN TERPISAH jika belum ada)
INSERT INTO public.profiles (email, name, role)
SELECT 'admin@admin.com', 'Administrator', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM public.profiles WHERE email = 'admin@admin.com');

-- Insert Sample Classes (JALANKAN TERPISAH jika belum ada)
INSERT INTO public.classes (name)
SELECT '4A' WHERE NOT EXISTS (SELECT 1 FROM public.classes WHERE name = '4A');
INSERT INTO public.classes (name)
SELECT '4B' WHERE NOT EXISTS (SELECT 1 FROM public.classes WHERE name = '4B');
INSERT INTO public.classes (name)
SELECT '5A' WHERE NOT EXISTS (SELECT 1 FROM public.classes WHERE name = '5A');
INSERT INTO public.classes (name)
SELECT '5B' WHERE NOT EXISTS (SELECT 1 FROM public.classes WHERE name = '5B');
INSERT INTO public.classes (name)
SELECT '6A' WHERE NOT EXISTS (SELECT 1 FROM public.classes WHERE name = '6A');
INSERT INTO public.classes (name)
SELECT '6B' WHERE NOT EXISTS (SELECT 1 FROM public.classes WHERE name = '6B');

-- Insert Sample Guru (JALANKAN TERPISAH jika belum ada)
INSERT INTO public.profiles (email, name, role, niy)
SELECT 'guru@sekolah.com', 'Ust. Ahmad Hidayat', 'Guru', 'NIY001'
WHERE NOT EXISTS (SELECT 1 FROM public.profiles WHERE email = 'guru@sekolah.com');

-- =====================================================
-- 7. FUNCTIONS (Optional - for point calculations)
-- =====================================================

-- Function to update user points when activity is approved
CREATE OR REPLACE FUNCTION update_user_points()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Disetujui' AND (OLD.status IS NULL OR OLD.status != 'Disetujui') THEN
        UPDATE public.users
        SET 
            total_points = total_points + NEW.points,
            weekly_points = weekly_points + NEW.points,
            updated_at = NOW()
        WHERE id = NEW.student_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-updating points
DROP TRIGGER IF EXISTS trigger_update_points ON public.activities;
CREATE TRIGGER trigger_update_points
    AFTER UPDATE ON public.activities
    FOR EACH ROW
    EXECUTE FUNCTION update_user_points();

-- =====================================================
-- SELESAI! 
-- =====================================================
-- Setelah menjalankan script ini:
-- 1. Pastikan data admin ada di tabel 'profiles'
-- 2. Tambahkan data siswa ke tabel 'users' (dengan NIS)
-- 3. Tambahkan data guru ke tabel 'profiles' (dengan email)
-- =====================================================
