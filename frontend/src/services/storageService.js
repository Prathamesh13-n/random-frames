import { db, result } from "../lib/supabase";
const bucket = () => db.storage.from("random-frames");
const links = new Map();
export const clearLinks = () => links.clear();
export function sign(path, force = false) {
  const cached = links.get(path);
  if (!force && cached?.until > Date.now()) return cached.promise;
  const promise = result(bucket().createSignedUrl(path, 600))
    .then((x) => x.signedUrl)
    .catch((e) => {
      links.delete(path);
      throw e;
    });
  links.set(path, { promise, until: Date.now() + 540000 });
  return promise;
}
export const put = (path, file, contentType) =>
  result(
    bucket().upload(path, file, {
      contentType,
      cacheControl: "300",
      upsert: false,
    }),
  );
export async function removeFiles(paths) {
  await result(bucket().remove(paths));
  paths.forEach((path) => links.delete(path));
}
export async function cleanup() {
  for (;;) {
    const pending = await result(
      db.from("file_cleanup").select("id,paths").limit(100),
    );
    if (!pending.length) return;
    for (const item of pending) {
      await removeFiles(item.paths);
      await result(db.from("file_cleanup").delete().eq("id", item.id));
    }
  }
}
