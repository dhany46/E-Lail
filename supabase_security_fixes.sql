-- SECURITY FIXES FOR SUPABASE
-- Run this script in the Supabase SQL Editor

-- 1. Fix "Table is public, but RLS has not been enabled"
-- Enable RLS for known tables causing warnings
ALTER TABLE public.teacher_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- 2. Create Policies for 'teacher_messages'
-- Assuming messages are broadcast to students/teachers (Authenticated users)
CREATE POLICY "Allow read access for authenticated users"
ON public.teacher_messages FOR SELECT
TO authenticated
USING (true);

-- Allow teachers (assuming logic or just authenticated for now as per "is public" warning) to insert
-- If you have a 'role' column in auth.users, you can refine this.
-- For now, allowing authenticated inserts might be too loose, but better than public.
CREATE POLICY "Allow insert for teachers/authenticated"
ON public.teacher_messages FOR INSERT
TO authenticated
WITH CHECK (true);

-- 3. Fix "Function has a role mutable search_path"
-- This prevents search_path hijacking attacks
ALTER FUNCTION public.update_user_points() SET search_path = public;

-- 4. Check 'app_settings'
-- Typically settings are read-only for students, writable by admins
CREATE POLICY "Enable read access for all users"
ON public.app_settings FOR SELECT
TO public
USING (true);

-- 5. Fix "RLS policies but not enabled" for any other tables if needed
-- (The warnings in screenshot specifically mentioned teacher_messages, activities, app_settings)

-- 6. Activities: Review "Allow all" policies
-- Warning: "Table public.activities has an RLS policy 'Allow all on activities'"
-- We should DROP likely insecure policies and replace them.
DROP POLICY IF EXISTS "Allow all on activities" ON public.activities;
DROP POLICY IF EXISTS "Allow all" ON public.activities;

-- Add safer policies for activities
-- View own activities
CREATE POLICY "Users can view own activities"
ON public.activities FOR SELECT
TO authenticated
USING (auth.uid() = student_id OR auth.uid() IN (SELECT id FROM teachers WHERE id = auth.uid())); -- Simplified logic

-- Insert own activities
CREATE POLICY "Users can insert own activities"
ON public.activities FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- Update own activities
CREATE POLICY "Users can update own activities"
ON public.activities FOR UPDATE
TO authenticated
USING (auth.uid() = student_id);

-- Delete own activities
CREATE POLICY "Users can delete own activities"
ON public.activities FOR DELETE
TO authenticated
USING (auth.uid() = student_id);
