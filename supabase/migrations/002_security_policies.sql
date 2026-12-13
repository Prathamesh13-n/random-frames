begin;
-- Takes no user input. The singleton is populated only by the project administrator.
create function public.is_journal_owner() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from private.journal_owner where user_id=(select auth.uid()))
$$;
revoke all on function public.is_journal_owner() from public,anon;
grant execute on function public.is_journal_owner() to authenticated;
grant select,insert,delete on public.photos,public.collections to authenticated;
grant update(title,description,collection_id,category,tags,location,camera,captured_at,is_featured,is_favourite,visibility) on public.photos to authenticated;
grant update(name,description,cover_photo_id) on public.collections to authenticated;
grant select,delete on public.file_cleanup to authenticated;
create policy owner_only on public.photos for all to authenticated
 using ((select public.is_journal_owner()) and owner_id=(select auth.uid()))
 with check ((select public.is_journal_owner()) and owner_id=(select auth.uid()));
create policy owner_only on public.collections for all to authenticated
 using ((select public.is_journal_owner()) and owner_id=(select auth.uid()))
 with check ((select public.is_journal_owner()) and owner_id=(select auth.uid()));
create policy owner_only on public.file_cleanup for all to authenticated
 using ((select public.is_journal_owner()) and owner_id=(select auth.uid()))
 with check ((select public.is_journal_owner()) and owner_id=(select auth.uid()));
commit;
