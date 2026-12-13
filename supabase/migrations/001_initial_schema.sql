begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.journal_owner (
 singleton boolean primary key default true check(singleton),
 user_id uuid unique not null references auth.users(id) on delete restrict
);
alter table private.journal_owner enable row level security;

create table public.collections (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references private.journal_owner(user_id),
 name text not null check(length(trim(name)) between 1 and 150),
 slug text unique not null check(length(slug)>0),
 description text not null default '',
 cover_photo_id uuid,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.photos (
 id uuid primary key default gen_random_uuid(),
 frame_number bigint generated always as identity unique,
 owner_id uuid not null default auth.uid() references private.journal_owner(user_id),
 title text not null check(length(trim(title)) between 1 and 250),
 description text not null default '',
 storage_path text not null unique,
 thumbnail_path text unique,
 width integer not null check(width>0),
 height integer not null check(height>0),
 file_size bigint not null check(file_size between 1 and 20971520),
 mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
 collection_id uuid references public.collections(id) on delete set null,
 category text not null default '',
 tags text[] not null default '{}',
 location text not null default '',
 camera text not null default '',
 captured_at timestamptz,
 is_featured boolean not null default false,
 is_favourite boolean not null default false,
 visibility text not null default 'private' check(visibility in ('private','public')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(storage_path = owner_id::text || '/originals/' || id::text || case mime_type when 'image/jpeg' then '.jpg' when 'image/png' then '.png' else '.webp' end),
 check(thumbnail_path = owner_id::text || '/thumbnails/' || id::text || '.webp')
);
alter table public.collections add constraint cover_fk foreign key (cover_photo_id) references public.photos(id) on delete set null;
create index photos_recent on public.photos(owner_id,frame_number desc);
create index photos_album on public.photos(collection_id);
create index photos_capture on public.photos(captured_at desc);
create index photos_tags on public.photos using gin(tags);
create index photos_favourites on public.photos(owner_id) where is_favourite;
create index photos_featured on public.photos(owner_id) where is_featured;
create index collection_owner on public.collections(owner_id);
create index collection_cover on public.collections(cover_photo_id);

-- Durable outbox for storage cleanup, in the same transaction as the delete.
create table public.file_cleanup (
 id uuid primary key,
 owner_id uuid not null references private.journal_owner(user_id),
 paths text[] not null
);
create function private.touch_row() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at=now();
 return new;
end $$;
create trigger photos_touch before update on public.photos for each row execute function private.touch_row();
create trigger collections_touch before update on public.collections for each row execute function private.touch_row();
create function private.photo_changed() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='DELETE' then
   insert into public.file_cleanup values(old.id,old.owner_id,array_remove(array[old.storage_path,old.thumbnail_path],null));
 elsif old.collection_id is distinct from new.collection_id then
   update public.collections set cover_photo_id=null where cover_photo_id=old.id;
 end if;
 return null;
end $$;
create trigger photo_changed after delete or update of collection_id on public.photos for each row execute function private.photo_changed();
create function private.check_cover() returns trigger language plpgsql set search_path='' as $$
begin
 if new.cover_photo_id is not null and not exists(select 1 from public.photos where id=new.cover_photo_id and collection_id=new.id and owner_id=new.owner_id)
 then raise exception 'Choose a photograph from this collection.'; end if;
 return new;
end $$;
create trigger cover_check before insert or update of cover_photo_id on public.collections for each row execute function private.check_cover();
alter table public.collections enable row level security;
alter table public.photos enable row level security;
alter table public.file_cleanup enable row level security;
revoke all on public.collections,public.photos,public.file_cleanup from public,anon,authenticated;
commit;
