-- Add gender column to teachers table
-- Run this in Supabase SQL Editor

ALTER TABLE public.teachers
ADD COLUMN IF NOT EXISTS gender VARCHAR(50); -- 'Laki-laki', 'Perempuan'
