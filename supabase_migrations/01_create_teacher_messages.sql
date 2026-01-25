-- Create teacher_messages table
create table if not exists public.teacher_messages (
  id uuid default uuid_generate_v4() primary key,
  teacher_id uuid references auth.users(id),
  target_type text not null check (target_type in ('class', 'student')),
  target_id text not null, -- Stores Class Name (for broadcast) or Student ID (for personal)
  student_name text, -- Optional: snapshots the student name for easier teacher history view
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Policy: Teachers can insert their own messages
create policy "Teachers can insert their own messages"
  on public.teacher_messages for insert
  with check (auth.uid() = teacher_id);

-- Policy: Teachers can view their own messages
create policy "Teachers can view their own messages"
  on public.teacher_messages for select
  using (auth.uid() = teacher_id);

-- Policy: Students can view messages targeted to them or their class
-- Note: Requires logic matching auth.uid() to target_id (if student) OR auth.jwt() -> class to target_id (if class)
-- This is complex in RLS without custom claims. 
-- For MVP, we might allow public read or authenticated read if RLS is too tricky without direct DB access.
create policy "Students can view relevant messages"
  on public.teacher_messages for select
  using (true); -- Simplified for now, refine in production
