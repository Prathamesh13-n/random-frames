import { db, pages, result } from "../lib/supabase";
import { put, removeFiles } from "./storageService";
import { thumbnail } from "../utils/imageCompression";
function frame(row) {
  return {
    ...row,
    album: row.collection_id || "",
    tags: row.tags.join(", "),
    date: row.captured_at?.slice(0, 10) || "",
    dims: [row.width, row.height],
    favorite: row.is_favourite,
    featured: row.is_featured,
  };
}
function fields(p) {
  return {
    title: p.title?.trim(),
    description: p.description,
    category: p.category,
    collection_id: p.album === undefined ? undefined : p.album || null,
    tags: p.tags
      ?.split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    location: p.location,
    camera: p.camera,
    captured_at:
      p.date === undefined ? undefined : p.date ? p.date + "T12:00:00Z" : null,
    is_featured: p.featured,
    is_favourite: p.favorite,
  };
}
export const fetchPhotos = async () =>
  (await pages("photos", "frame_number")).map(frame);
export const savePhoto = async (id, p) =>
  frame(
    await result(
      db.from("photos").update(fields(p)).eq("id", id).select().single(),
    ),
  );
export const deletePhoto = (id, owner) =>
  result(
    db
      .from("photos")
      .delete()
      .eq("owner_id", owner)
      .eq("id", id)
      .select("id")
      .single(),
  );
export async function upload(p, owner, status) {
  const id = crypto.randomUUID(),
    ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[
      p.type
    ];
  const storage_path = owner + "/originals/" + id + "." + ext,
    thumbnail_path = owner + "/thumbnails/" + id + ".webp";
  status("Preparing thumbnail");
  const thumb = await thumbnail(p.file);
  let inserting = false;
  try {
    status("Uploading original");
    await put(storage_path, p.file, p.type);
    status("Uploading thumbnail");
    await put(thumbnail_path, thumb, "image/webp");
    status("Saving details");
    inserting = true;
    const row = await result(
      db
        .from("photos")
        .insert({
          ...fields(p),
          id,
          storage_path,
          thumbnail_path,
          width: p.dims[0],
          height: p.dims[1],
          file_size: p.file.size,
          mime_type: p.type,
        })
        .select()
        .single(),
    );
    return frame(row);
  } catch (e) {
    if (inserting) {
      let row;
      try {
        row = await result(
          db.from("photos").select("*").eq("id", id).maybeSingle(),
        );
      } catch {
        throw Error(
          "Could not confirm upload. Reconnect and check the gallery before retrying. Reference " +
            id,
        );
      }
      if (row) return frame(row);
    }
    try {
      await removeFiles([storage_path, thumbnail_path]);
    } catch {
      throw Error(
        "Upload interrupted. Check Storage for unmatched files with ID " + id,
      );
    }
    throw e;
  }
}
