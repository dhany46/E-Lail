create or replace function public.get_semester_reset_period(
  p_academic_year text,
  p_semester text
)
returns table (start_date date, end_date date)
language plpgsql
immutable
set search_path = public
as $function$
declare
  v_start_year integer;
begin
  if p_academic_year is null
     or p_academic_year !~ '^\d{4}/\d{4}$'
     or split_part(p_academic_year, '/', 2)::integer
          <> split_part(p_academic_year, '/', 1)::integer + 1 then
    raise exception using message = 'INVALID_ACADEMIC_YEAR', errcode = '22023';
  end if;

  if p_semester not in ('Ganjil', 'Genap') then
    raise exception using message = 'INVALID_SEMESTER', errcode = '22023';
  end if;

  v_start_year := split_part(p_academic_year, '/', 1)::integer;

  if p_semester = 'Ganjil' then
    return query select make_date(v_start_year, 7, 1), make_date(v_start_year, 12, 31);
  else
    return query select make_date(v_start_year + 1, 1, 1), make_date(v_start_year + 1, 6, 30);
  end if;
end;
$function$;

create or replace function public.preview_semester_reset(
  p_academic_year text,
  p_semester text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_start_date date;
  v_end_date date;
  v_activity_count bigint;
  v_message_count bigint;
begin
  select period.start_date, period.end_date
    into v_start_date, v_end_date
    from public.get_semester_reset_period(p_academic_year, p_semester) as period;

  select count(*) into v_activity_count
    from public.activities
   where activity_date between v_start_date and v_end_date;

  select count(*) into v_message_count
    from public.teacher_messages
   where (created_at at time zone 'Asia/Jakarta')::date between v_start_date and v_end_date;

  return jsonb_build_object(
    'academicYear', p_academic_year,
    'semester', p_semester,
    'startDate', v_start_date,
    'endDate', v_end_date,
    'activities', v_activity_count,
    'messages', v_message_count
  );
end;
$function$;

create or replace function public.reset_semester_data(
  p_academic_year text,
  p_semester text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_start_date date;
  v_end_date date;
  v_activity_count bigint;
  v_message_count bigint;
begin
  select period.start_date, period.end_date
    into v_start_date, v_end_date
    from public.get_semester_reset_period(p_academic_year, p_semester) as period;

  lock table public.activities in share row exclusive mode;
  lock table public.teacher_messages in share row exclusive mode;

  delete from public.activities
   where activity_date between v_start_date and v_end_date;
  get diagnostics v_activity_count = row_count;

  delete from public.teacher_messages
   where (created_at at time zone 'Asia/Jakarta')::date between v_start_date and v_end_date;
  get diagnostics v_message_count = row_count;

  return jsonb_build_object(
    'academicYear', p_academic_year,
    'semester', p_semester,
    'startDate', v_start_date,
    'endDate', v_end_date,
    'activities', v_activity_count,
    'messages', v_message_count
  );
end;
$function$;

revoke all on function public.get_semester_reset_period(text, text) from public, anon, authenticated;
revoke all on function public.preview_semester_reset(text, text) from public, anon, authenticated;
revoke all on function public.reset_semester_data(text, text) from public, anon, authenticated;

grant execute on function public.get_semester_reset_period(text, text) to service_role;
grant execute on function public.preview_semester_reset(text, text) to service_role;
grant execute on function public.reset_semester_data(text, text) to service_role;

comment on function public.reset_semester_data(text, text) is
  'Atomically deletes activities and teacher messages within one validated academic semester. Service-role only.';
