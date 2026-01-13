-- =====================================================
-- UPDATE SCHEMA: ADD LEVEL TO CLASSES
-- =====================================================
-- JALANKAN DI: Supabase Dashboard > SQL Editor > New Query
-- =====================================================

ALTER TABLE public.classes 
ADD COLUMN IF NOT EXISTS level TEXT;

-- Optional: Update existing classes to have a default level if needed
-- UPDATE public.classes SET level = '1' WHERE level IS NULL;
