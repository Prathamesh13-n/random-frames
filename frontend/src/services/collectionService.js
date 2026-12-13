import { db, result, pages } from "../lib/supabase";
export const fetchCollections = () => pages("collections", "created_at");
export const createAlbum = (name) =>
  result(
    db
      .from("collections")
      .insert({
        name,
        slug:
          (name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "album") +
          "-" +
          crypto.randomUUID(),
      })
      .select()
      .single(),
  );
export const saveAlbum = ({ id, name, description, cover_photo_id }) =>
  result(
    db
      .from("collections")
      .update({
        name: name.trim(),
        description,
        cover_photo_id: cover_photo_id || null,
      })
      .eq("id", id)
      .select()
      .single(),
  );
export const deleteAlbum = (id) =>
  result(db.from("collections").delete().eq("id", id).select("id").single());
