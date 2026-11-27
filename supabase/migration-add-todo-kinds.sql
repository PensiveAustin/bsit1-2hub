-- Run once in Supabase > SQL Editor (only if you ALREADY ran setup.sql before).
-- To-do calendar kinds: ev = activity, gc = GCR activity, qz = quiz, ex = exam, pj = project.
-- The old "Deadline" kind becomes "GCR Activity"; its old date becomes the item's deadline.
-- Any item can have an optional deadline date/time, and the Date can now be left empty (no date).
-- Also gives the To-bring list (old Reminders table) a default so the admin form can save it.
-- Safe to run again. Covers all earlier migrations. Existing rows are kept.
alter table public.events add column if not exists deadline_date date;
alter table public.events add column if not exists deadline_time time;
alter table public.events alter column event_date drop not null;
alter table public.events drop constraint if exists events_kind_check;
update public.events set deadline_date = coalesce(deadline_date, event_date), deadline_time = coalesce(deadline_time, event_time), kind = 'gc' where kind = 'dl';
alter table public.events add constraint events_kind_check check (kind in ('ev','gc','qz','ex','pj'));
alter table public.reminders alter column grp set default 2;
