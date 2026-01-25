-- Fix RLS for teacher_messages table

-- First, enable RLS on the table (required for policies to work)
ALTER TABLE public.teacher_messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Teachers can insert their own messages" ON public.teacher_messages;
DROP POLICY IF EXISTS "Teachers can view their own messages" ON public.teacher_messages;
DROP POLICY IF EXISTS "Students can view relevant messages" ON public.teacher_messages;

-- Policy: Allow authenticated users to insert (for teachers)
CREATE POLICY "Allow authenticated insert" 
  ON public.teacher_messages FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

-- Policy: Allow ALL users to read messages (including anon for now)
CREATE POLICY "Allow public read" 
  ON public.teacher_messages FOR SELECT 
  TO public 
  USING (true);

-- If still having issues, you can temporarily disable RLS for testing:
-- ALTER TABLE public.teacher_messages DISABLE ROW LEVEL SECURITY;
