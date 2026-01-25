-- Remove FK constraint from teacher_messages to allow flexible ID usage
ALTER TABLE public.teacher_messages
DROP CONSTRAINT IF EXISTS teacher_messages_teacher_id_fkey;

-- Also try dropping generic name if specific one doesn't exist (just in case)
-- ALTER TABLE public.teacher_messages DROP CONSTRAINT IF EXISTS teacher_messages_teacher_id_fkey;
