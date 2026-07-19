-- PostgREST applies the authenticator role's short default timeout to service-role
-- RPC calls. Keep the longer allowance scoped to this administrative function.
alter function public.reset_semester_data(text, text)
  set statement_timeout to '60s';

comment on function public.reset_semester_data(text, text) is
  'Atomically deletes activities and teacher messages within one validated academic semester. Service-role only, with a 60-second function-scoped timeout.';
