create or replace function public.promote_students(
  p_academic_year text,
  p_semester text,
  p_student_assignments jsonb,
  p_homeroom_assignments jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_current_config jsonb;
  v_active_student_count bigint;
  v_updated_student_count bigint;
  v_promotion_at timestamptz := now();
  v_summary jsonb;
begin
  -- Materialize the singleton before locking it. The unique key makes concurrent
  -- first-time promotions wait here, so the row lock also protects an empty setup.
  insert into public.app_settings (key, value, updated_at)
  values ('academic_year_config', '{}'::jsonb, v_promotion_at)
  on conflict (key) do nothing;

  select settings.value
    into v_current_config
    from public.app_settings as settings
   where settings.key = 'academic_year_config'
   for update;

  -- A promotion must operate on one stable active-student set. The table lock
  -- prevents a concurrent insert or status change from escaping the row locks.
  lock table public.students in share row exclusive mode;

  perform student.id
    from public.students as student
   where student.status = 'active'
   order by student.id
   for update;

  -- Lock current and requested homeroom teachers before validating their roles.
  perform teacher.id
    from public.teachers as teacher
   where teacher.role = 'Wali Kelas'
      or exists (
        select 1
          from jsonb_to_recordset(
            case
              when jsonb_typeof(p_homeroom_assignments) = 'array'
                then p_homeroom_assignments
              else '[]'::jsonb
            end
          ) as requested("classId" uuid, "teacherId" uuid)
         where requested."teacherId" = teacher.id
      )
   order by teacher.id
   for update;

  if p_academic_year is null
     or p_academic_year !~ '^\d{4}/\d{4}$' then
    raise exception using message = 'INVALID_ACADEMIC_YEAR', errcode = '22023';
  end if;

  if split_part(p_academic_year, '/', 2)::integer
       <> split_part(p_academic_year, '/', 1)::integer + 1 then
    raise exception using message = 'INVALID_ACADEMIC_YEAR', errcode = '22023';
  end if;

  if p_semester is null or p_semester not in ('Ganjil', 'Genap') then
    raise exception using message = 'INVALID_SEMESTER', errcode = '22023';
  end if;

  if coalesce(v_current_config ->> 'lastPromotionYear', '') = p_academic_year then
    raise exception using message = 'PROMOTION_ALREADY_EXECUTED', errcode = 'P0001';
  end if;

  if jsonb_typeof(p_student_assignments) is distinct from 'array' then
    raise exception using message = 'INVALID_STUDENT_ASSIGNMENTS', errcode = '22023';
  end if;

  if jsonb_typeof(p_homeroom_assignments) is distinct from 'array' then
    raise exception using message = 'INVALID_HOMEROOM_ASSIGNMENTS', errcode = '22023';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_student_assignments)
        as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
     where assignment."studentId" is null
        or assignment."destinationType" is null
        or assignment."destinationType" not in ('class', 'stay', 'graduate')
        or (
          assignment."destinationType" = 'graduate'
          and assignment."classId" is not null
        )
        or (
          assignment."destinationType" in ('class', 'stay')
          and assignment."classId" is null
        )
  ) then
    raise exception using message = 'INVALID_STUDENT_ASSIGNMENT', errcode = '22023';
  end if;

  if exists (
    select assignment."studentId"
      from jsonb_to_recordset(p_student_assignments)
        as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
     group by assignment."studentId"
    having count(*) <> 1
  ) then
    raise exception using message = 'DUPLICATE_STUDENT_ASSIGNMENT', errcode = '22023';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_student_assignments)
        as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
      left join public.students as student
        on student.id = assignment."studentId"
       and student.status = 'active'
     where student.id is null
  ) then
    raise exception using message = 'UNEXPECTED_STUDENT_ASSIGNMENT', errcode = '22023';
  end if;

  if exists (
    select 1
      from public.students as student
      left join jsonb_to_recordset(p_student_assignments)
        as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
        on assignment."studentId" = student.id
     where student.status = 'active'
       and assignment."studentId" is null
  ) then
    raise exception using message = 'MISSING_STUDENT_ASSIGNMENT', errcode = '22023';
  end if;

  select count(*)
    into v_active_student_count
    from public.students as student
   where student.status = 'active';

  if (select count(*) from jsonb_to_recordset(p_student_assignments)
        as assignment("studentId" uuid, "destinationType" text, "classId" uuid))
       <> v_active_student_count then
    raise exception using message = 'STUDENT_ASSIGNMENT_COUNT_MISMATCH', errcode = '22023';
  end if;

  -- Keep every referenced class alive through student and teacher updates.
  perform class_row.id
    from public.classes as class_row
   where class_row.id in (
     select assignment."classId"
       from jsonb_to_recordset(p_student_assignments)
         as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
      where assignment."destinationType" in ('class', 'stay')
   )
   order by class_row.id
   for key share;

  perform class_row.id
    from public.classes as class_row
   where class_row.id in (
     select assignment."classId"
       from jsonb_to_recordset(p_homeroom_assignments)
         as assignment("classId" uuid, "teacherId" uuid)
   )
   order by class_row.id
   for key share;

  if exists (
    select 1
      from jsonb_to_recordset(p_student_assignments)
        as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
      left join public.classes as class_row on class_row.id = assignment."classId"
     where assignment."destinationType" in ('class', 'stay')
       and class_row.id is null
  ) then
    raise exception using message = 'INVALID_DESTINATION_CLASS', errcode = '23503';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_homeroom_assignments)
        as assignment("classId" uuid, "teacherId" uuid)
     where assignment."classId" is null
  ) then
    raise exception using message = 'INVALID_HOMEROOM_ASSIGNMENT', errcode = '22023';
  end if;

  if exists (
    select assignment."classId"
      from jsonb_to_recordset(p_homeroom_assignments)
        as assignment("classId" uuid, "teacherId" uuid)
     group by assignment."classId"
    having count(*) <> 1
  ) then
    raise exception using message = 'DUPLICATE_HOMEROOM_CLASS', errcode = '22023';
  end if;

  if exists (
    select assignment."teacherId"
      from jsonb_to_recordset(p_homeroom_assignments)
        as assignment("classId" uuid, "teacherId" uuid)
     where assignment."teacherId" is not null
     group by assignment."teacherId"
    having count(*) > 1
  ) then
    raise exception using message = 'DUPLICATE_HOMEROOM_TEACHER', errcode = '22023';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_homeroom_assignments)
        as assignment("classId" uuid, "teacherId" uuid)
      left join public.classes as class_row on class_row.id = assignment."classId"
     where class_row.id is null
  ) then
    raise exception using message = 'INVALID_HOMEROOM_CLASS', errcode = '23503';
  end if;

  if exists (
    select 1
      from jsonb_to_recordset(p_homeroom_assignments)
        as assignment("classId" uuid, "teacherId" uuid)
      left join public.teachers as teacher on teacher.id = assignment."teacherId"
     where assignment."teacherId" is not null
       and (teacher.id is null or teacher.role is distinct from 'Wali Kelas')
  ) then
    raise exception using message = 'INVALID_HOMEROOM_TEACHER', errcode = '22023';
  end if;

  -- Derive moved/stayed from the locked source class versus destination class;
  -- the client-provided destinationType label does not determine this summary.
  select jsonb_build_object(
           'moved', count(*) filter (
             where assignment."destinationType" <> 'graduate'
               and student.class_id is distinct from assignment."classId"
           ),
           'stayed', count(*) filter (
             where assignment."destinationType" <> 'graduate'
               and student.class_id is not distinct from assignment."classId"
           ),
           'graduated', count(*) filter (
             where assignment."destinationType" = 'graduate'
           )
         )
    into v_summary
    from public.students as student
    join jsonb_to_recordset(p_student_assignments)
      as assignment("studentId" uuid, "destinationType" text, "classId" uuid)
      on assignment."studentId" = student.id
   where student.status = 'active';

  update public.students as student
     set class_id = case
                      when assignment.destination_type = 'graduate' then null
                      else assignment.class_id
                    end,
         status = case
                    when assignment.destination_type = 'graduate' then 'graduated'
                    else 'active'
                  end,
         graduated_at = case
                          when assignment.destination_type = 'graduate' then v_promotion_at
                          else null
                        end
    from (
      select source."studentId" as student_id,
             source."destinationType" as destination_type,
             source."classId" as class_id
        from jsonb_to_recordset(p_student_assignments)
          as source("studentId" uuid, "destinationType" text, "classId" uuid)
    ) as assignment
   where student.id = assignment.student_id
     and student.status = 'active';

  get diagnostics v_updated_student_count = row_count;
  if v_updated_student_count <> v_active_student_count then
    raise exception using message = 'STUDENT_UPDATE_COUNT_MISMATCH', errcode = 'P0001';
  end if;

  update public.teachers
     set class_id = null
   where role = 'Wali Kelas';

  update public.teachers as teacher
     set class_id = assignment.class_id
    from (
      select source."classId" as class_id,
             source."teacherId" as teacher_id
        from jsonb_to_recordset(p_homeroom_assignments)
          as source("classId" uuid, "teacherId" uuid)
       where source."teacherId" is not null
    ) as assignment
   where teacher.id = assignment.teacher_id
     and teacher.role = 'Wali Kelas';

  insert into public.app_settings (key, value, updated_at)
  values (
    'academic_year_config',
    jsonb_build_object(
      'academicYear', p_academic_year,
      'semester', p_semester,
      'lastPromotionAt', v_promotion_at,
      'lastPromotionYear', p_academic_year,
      'lastPromotionSummary', v_summary
    ),
    v_promotion_at
  )
  on conflict (key) do update
    set value = excluded.value,
        updated_at = excluded.updated_at;

  return v_summary;
end;
$function$;

-- Deliberate security limitation: this application does not use Supabase Auth,
-- so the RPC cannot verify auth.uid(). The frontend Admin route is not database
-- authorization; anyone with the anon key can attempt this privileged operation.
revoke execute on function public.promote_students(text, text, jsonb, jsonb) from public;
grant execute on function public.promote_students(text, text, jsonb, jsonb) to anon, authenticated;

comment on function public.promote_students(text, text, jsonb, jsonb) is
  'Atomically promotes active students and reassigns Wali Kelas. Callable by anon/authenticated because the app has no Supabase Auth; frontend Admin routing is not database authorization.';
