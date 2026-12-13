import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const owner = "00000000-0000-4000-8000-000000000001",
  other = owner.replace(/1$/, "2"),
  id = owner.replace(/1$/, "3");
const path = owner + "/originals/" + id + ".jpg";
await db.exec(`
create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users(id uuid primary key);
insert into auth.users values ('${owner}'),('${other}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant usage on schema auth,storage to anon,authenticated;
grant all on storage.objects to anon,authenticated;
`);
for (const name of [
  "001_initial_schema",
  "002_security_policies",
  "003_storage_policies",
]) {
  try {
    await db.exec(
      readFileSync(
        new URL("../../supabase/migrations/" + name + ".sql", import.meta.url),
        "utf8",
      ),
    );
  } catch (e) {
    throw Error(name + " " + e.message + " " + e.position);
  }
}
const query = async (sql) => (await db.query(sql)).rows;
await db.exec(
  "insert into private.journal_owner(user_id) values ('" + owner + "')",
);
async function role(uid) {
  await db.exec(
    "reset role; set role " +
      (uid ? "authenticated" : "anon") +
      "; set request.jwt.claim.sub='" +
      uid +
      "'",
  );
}
const upload =
  "insert into storage.objects values ('random-frames','" + path + "')";
await role(owner);
await query(upload);
assert.equal((await query("select * from storage.objects")).length, 1);
await assert.rejects(query(upload.replace(owner, other)), /row-level security/);
await query(
  "insert into public.collections(name,slug) values('Walks','walks')",
);
await query(
  `insert into public.photos(id,title,storage_path,width,height,file_size,mime_type,collection_id) select '${id}','Test','${path}',640,480,900,'image/jpeg',id from public.collections`,
);
await query("update public.collections set cover_photo_id='" + id + "'");
await query(
  "update public.photos set is_favourite=true,is_featured=true,title='Morning'",
);
await assert.rejects(
  query("update public.photos set owner_id='" + other + "'"),
  /permission denied/,
);
await role(other);
assert.equal(
  (await query("select public.is_journal_owner() as allowed"))[0].allowed,
  false,
);
for (const t of ["public.photos", "public.collections", "storage.objects"]) {
  assert.deepEqual(await query("select * from " + t), []);
  assert.deepEqual(await query("delete from " + t + " returning *"), []);
}
await assert.rejects(query(upload.replace(owner, other)), /row-level security/);
await assert.rejects(
  query("insert into public.collections(name,slug) values('x','x')"),
  /row-level security/,
);
await role("");
await assert.rejects(query("select * from public.photos"), /permission denied/);
assert.deepEqual(await query("select * from storage.objects"), []);
await assert.rejects(query(upload), /row-level security|permission denied/);
await role(owner);
await query("delete from public.collections");
assert.deepEqual(
  await query(
    "select visibility,collection_id,is_favourite from public.photos",
  ),
  [{ visibility: "private", collection_id: null, is_favourite: true }],
);
await query("delete from public.photos");
assert.deepEqual(await query("select paths from public.file_cleanup"), [
  { paths: [path] },
]);
await db.close();
console.log(
  "Owner, non-owner, anonymous access, storage paths, collection unlink and cleanup passed",
);
