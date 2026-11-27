-- =====================================================================
-- Announcement attachments (images + files)
-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again.
-- =====================================================================

-- 1) Where each announcement remembers its files: [{name, path, type, size}, ...]
alter table public.announcements
  add column if not exists attachments jsonb not null default '[]'::jsonb;

alter table public.announcements drop constraint if exists ann_att;
alter table public.announcements add constraint ann_att
  check (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 6) not valid;

-- 2) Storage bucket (public so everyone on the site can see the files).
--    Limit: 10 MB per file, only safe types (no .html / .js / .exe).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'announcements', 'announcements', true, 10485760,
  array[
    'image/png','image/jpeg','image/webp','image/gif',
    'application/pdf',
    'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain'
  ]
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 3) Only admins can upload / replace / delete files in that bucket.
--    (Anyone can still open a file if they have its link; they just can't list or change them.)
drop policy if exists "ann files admin select" on storage.objects;
drop policy if exists "ann files admin insert" on storage.objects;
drop policy if exists "ann files admin update" on storage.objects;
drop policy if exists "ann files admin delete" on storage.objects;

create policy "ann files admin select" on storage.objects for select to authenticated
  using (bucket_id = 'announcements' and (select public.is_admin()));
create policy "ann files admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'announcements' and (select public.is_admin()));
create policy "ann files admin update" on storage.objects for update to authenticated
  using (bucket_id = 'announcements' and (select public.is_admin()))
  with check (bucket_id = 'announcements' and (select public.is_admin()));
create policy "ann files admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'announcements' and (select public.is_admin()));
