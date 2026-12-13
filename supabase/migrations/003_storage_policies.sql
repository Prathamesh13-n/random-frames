begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('random-frames','random-frames',false,20971520,array['image/jpeg','image/png','image/webp']);
-- Restrictive guard also applies when another bucket has a broad permissive policy.
create policy journal_boundary on storage.objects as restrictive for all to public
using (bucket_id <> 'random-frames' or (case when (select auth.uid()) is null then false else
 (select public.is_journal_owner()) and split_part(name,'/',1)=(select auth.uid())::text
 and split_part(name,'/',2) in ('originals','thumbnails') end))
with check (bucket_id <> 'random-frames' or (case when (select auth.uid()) is null then false else
 (select public.is_journal_owner()) and split_part(name,'/',1)=(select auth.uid())::text
 and name ~ '^[0-9a-f-]+/(originals|thumbnails)/[0-9a-f-]{36}[.](jpg|png|webp)$' end));
create policy journal_select on storage.objects for select to authenticated using
 (bucket_id='random-frames' and (select public.is_journal_owner()) and split_part(name,'/',1)=(select auth.uid())::text);
create policy journal_insert on storage.objects for insert to authenticated with check
 (bucket_id='random-frames' and (select public.is_journal_owner()) and split_part(name,'/',1)=(select auth.uid())::text);
create policy journal_delete on storage.objects for delete to authenticated using
 (bucket_id='random-frames' and (select public.is_journal_owner()) and split_part(name,'/',1)=(select auth.uid())::text);
commit;
