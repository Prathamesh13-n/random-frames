import { createContext, useContext, useEffect, useState } from "react";
import { usePhotos } from "../hooks/usePhotos";
import { useCollections } from "../hooks/useCollections";
import { useAuth } from "../hooks/useAuth";
import { fetchPhotos } from "../services/photoService";
import { fetchCollections } from "../services/collectionService";
import { cleanup } from "../services/storageService";
import { message } from "../lib/supabase";
export const JournalContext = createContext(null);
export const useJournal = () => useContext(JournalContext);
export function Journal({ children }) {
  const { user, signOut } = useAuth(),
    frames = usePhotos(user.id),
    albums = useCollections();
  const [view, open] = useState(null),
    [ready, set] = useState(false),
    [error, warn] = useState(""),
    [pending, flag] = useState(false),
    [revision, retry] = useState(0);
  async function flush() {
    try {
      await cleanup();
      flag(false);
    } catch {
      flag(true);
    }
  }
  useEffect(() => {
    let active = true;
    warn("");
    Promise.all([fetchPhotos(), fetchCollections()])
      .then(([photos, collections]) => {
        if (!active) return;
        frames.setPhotos(photos);
        albums.setCollections(collections);
        set(true);
        flush();
      })
      .catch((e) => {
        if (active) warn(message(e));
      });
    return () => {
      active = false;
    };
  }, [revision]);
  function clearCover(id) {
    albums.setCollections((list) =>
      list.map((c) =>
        c.cover_photo_id === id ? { ...c, cover_photo_id: null } : c,
      ),
    );
  }
  async function remove(id) {
    await frames.remove(id);
    clearCover(id);
    await flush();
  }
  async function update(id, changes) {
    const saved = await frames.update(id, changes);
    if (saved.album !== frames.photos.find((p) => p.id === id)?.album)
      clearCover(id);
  }
  async function drop(id) {
    await albums.drop(id);
    frames.setPhotos((list) =>
      list.map((p) =>
        p.album === id ? { ...p, album: "", collection_id: null } : p,
      ),
    );
  }
  const album = (p) =>
    albums.collections.find((c) => c.id === p.album)?.name ||
    p.category ||
    "Unsorted";
  if (error)
    return (
      <section role="alert">
        {error}
        <div className="tools">
          <button onClick={() => retry(revision + 1)}>Retry</button>
          <button onClick={signOut}>Sign out</button>
        </div>
      </section>
    );
  return (
    <JournalContext.Provider
      value={{
        ...frames,
        ...albums,
        update,
        remove,
        drop,
        open,
        view,
        album,
        visible: frames.photos,
      }}
    >
      {pending && (
        <div className="tools" role="alert">
          File cleanup pending. <button onClick={flush}>Retry cleanup</button>
        </div>
      )}
      {ready && children}
    </JournalContext.Provider>
  );
}
