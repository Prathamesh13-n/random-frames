import { useState } from "react";
import {
  createAlbum,
  saveAlbum,
  deleteAlbum,
} from "../services/collectionService";
export function useCollections() {
  const [collections, setCollections] = useState([]);
  async function create(name) {
    const item = await createAlbum(name);
    setCollections((old) => [item, ...old]);
  }
  async function save(album) {
    const item = await saveAlbum(album);
    setCollections((old) => old.map((c) => (c.id === item.id ? item : c)));
  }
  async function drop(id) {
    await deleteAlbum(id);
    setCollections((old) => old.filter((c) => c.id !== id));
  }
  return { collections, setCollections, create, save, drop };
}
