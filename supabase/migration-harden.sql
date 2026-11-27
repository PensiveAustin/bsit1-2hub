-- Run once in Supabase > SQL Editor. Safe to run again. Extra locks on top of setup.sql.
-- 1) The public (anon) role can only READ. Take away every write right, even TRUNCATE (which RLS does not cover).
revoke insert, update, delete, truncate, references, trigger
  on public.announcements, public.events, public.reminders, public.settings,
     public.class_cancellations, public.class_changes, public.class_suspensions
  from anon;
revoke truncate, references, trigger
  on public.announcements, public.events, public.reminders, public.settings,
     public.class_cancellations, public.class_changes, public.class_suspensions
  from authenticated;

-- 2) Size limits, so nobody (even with a stolen login) can stuff huge text into the tables.
-- NOT VALID = only checks new/edited rows, so old rows can never block this script.
alter table public.announcements drop constraint if exists ann_len;
alter table public.announcements add constraint ann_len check (char_length(title)<=200 and char_length(body)<=3000 and char_length(posted_by)<=100) not valid;
alter table public.events drop constraint if exists ev_len;
alter table public.events add constraint ev_len check (char_length(title)<=200) not valid;
alter table public.reminders drop constraint if exists rem_len;
alter table public.reminders add constraint rem_len check (char_length(title)<=200 and char_length(note)<=1000) not valid;
alter table public.class_cancellations drop constraint if exists cx_len;
alter table public.class_cancellations add constraint cx_len check (char_length(subject)<=120 and char_length(note)<=300) not valid;
alter table public.class_changes drop constraint if exists ch_len;
alter table public.class_changes add constraint ch_len check (char_length(subject)<=120 and char_length(new_room)<=80 and char_length(note)<=300) not valid;
alter table public.class_suspensions drop constraint if exists sp_len;
alter table public.class_suspensions add constraint sp_len check (char_length(note)<=300) not valid;

-- 3) Only these setting keys can exist, and the quiz link must be a normal http(s) link (never javascript:).
alter table public.settings drop constraint if exists settings_safe;
alter table public.settings add constraint settings_safe check (key in ('quiz_url') and char_length(value)<=500 and (value='' or value ~* '^https?://')) not valid;
