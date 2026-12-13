import { useState } from "react";
import { savePhoto, upload, deletePhoto } from "../services/photoService";
export function usePhotos(owner) {
  const [photos, setPhotos] = useState([]);
  async function update(id, changes) {
    const saved = await savePhoto(id, changes);
    setPhotos((rows) => rows.map((p) => (p.id === id ? saved : p)));
    return saved;
  }
  async function add(draft, status) {
    const saved = await upload(draft, owner, status);
    setPhotos((rows) => [saved, ...rows]);
  }
  async function remove(id) {
    await deletePhoto(id, owner);
    setPhotos((rows) => rows.filter((x) => x.id !== id));
  }
  return { photos, setPhotos, update, add, remove };
}
