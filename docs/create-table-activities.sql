-- =====================================================
-- FIX: CREATE MISSING ACTIVITIES TABLE
-- =====================================================

CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- category like 'prayer', 'literacy', etc.
    title TEXT NOT NULL,
    detail TEXT,
    points INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Menunggu',
    activity_date DATE DEFAULT CURRENT_DATE,
    metadata JSONB DEFAULT '{}'::jsonb,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- Allow all access for now (Development Mode)
CREATE POLICY "Allow all on activities" ON public.activities FOR ALL USING (true) WITH CHECK (true);

-- Optional: Create index for performance
CREATE INDEX idx_activities_student_id ON public.activities(student_id);
CREATE INDEX idx_activities_date ON public.activities(activity_date);
