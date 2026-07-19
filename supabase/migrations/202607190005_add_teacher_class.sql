alter table public.classes
  add column if not exists is_teacher_class boolean not null default false;

create unique index if not exists classes_single_teacher_class_idx
  on public.classes (is_teacher_class)
  where is_teacher_class = true;

create or replace function public.set_teacher_class(target_class_id uuid)
returns public.classes
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_class public.classes;
begin
  if not exists (select 1 from public.classes where id = target_class_id) then
    raise exception 'Class % does not exist', target_class_id using errcode = 'P0002';
  end if;

  update public.classes
     set is_teacher_class = false
   where is_teacher_class = true
     and id <> target_class_id;

  update public.classes
     set is_teacher_class = true
   where id = target_class_id
   returning * into selected_class;

  return selected_class;
end;
$$;
