alter table public.students
  add column if not exists status text not null default 'active',
  add column if not exists graduated_at timestamptz;

alter table public.students drop constraint if exists students_status_check;
alter table public.students add constraint students_status_check
  check (status in ('active', 'graduated'));

do $$
declare
  invalid_legacy_student_count integer;
begin
  select count(*)
    into invalid_legacy_student_count
    from public.students
   where status = 'active'
     and class_id is null;

  if invalid_legacy_student_count > 0 then
    raise exception
      'Cannot add students_status_class_check: % legacy active student row(s) have NULL class_id. Assign a class before rerunning this migration; rows are not automatically graduated.',
      invalid_legacy_student_count;
  end if;
end
$$;

alter table public.students drop constraint if exists students_status_class_check;
alter table public.students add constraint students_status_class_check check (
  (status = 'active' and class_id is not null and graduated_at is null)
  or
  (status = 'graduated' and class_id is null and graduated_at is not null)
);

create index if not exists students_active_class_idx
  on public.students (class_id)
  where status = 'active';

do $$
begin
  if exists (
    select 1
      from public.students
     where (status = 'active' and (class_id is null or graduated_at is not null))
        or (status = 'graduated' and (class_id is not null or graduated_at is null))
  ) then
    raise exception
      'Post-migration assertion failed: students contain an invalid status, class_id, or graduated_at combination.';
  end if;
end
$$;
