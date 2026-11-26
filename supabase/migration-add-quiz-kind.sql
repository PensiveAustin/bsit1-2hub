-- Run once in Supabase > SQL Editor (only if you ALREADY ran setup.sql before).
-- Lets the Activities calendar hold quizzes: kind 'qz' = quiz (ev = activity, dl = deadline).
-- Existing rows are not touched.
alter table public.events drop constraint if exists events_kind_check;
alter table public.events add constraint events_kind_check check (kind in ('ev','dl','qz'));
