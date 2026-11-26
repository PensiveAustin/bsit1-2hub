-- Run once in Supabase > SQL Editor (only if you ALREADY ran setup.sql before).
-- 1) To-do calendar kinds: ev = activity, dl = deadline, qz = quiz, ex = exam, pj = project.
-- 2) To-bring list (the old Reminders table): the admin form no longer sends a "List" value, so give it a default.
-- Existing rows are not touched. Safe to run again (also covers the earlier quiz-only migration).
-- NOTE: if you already added any rows with another kind (like 'br'), change or delete them first or step 1 will fail.
alter table public.events drop constraint if exists events_kind_check;
alter table public.events add constraint events_kind_check check (kind in ('ev','dl','qz','ex','pj'));
alter table public.reminders alter column grp set default 2;
