-- Quick Fix: Disable RLS entirely for teacher_messages table
-- This allows all operations without security restrictions (for development only)

ALTER TABLE public.teacher_messages DISABLE ROW LEVEL SECURITY;

-- For production, you should re-enable RLS with proper policies
-- ALTER TABLE public.teacher_messages ENABLE ROW LEVEL SECURITY;
