import { createContext, useContext, useState } from "react";
import seed from "../data/mockPhotos";
import albums from "../data/mockCollections";
const Context = createContext(null);
export const useJournal = () => useContext(Context);
export function Journal({ children }) {
  const [photos, setPhotos] = useState(seed),
    [collections, setCollections] = useState(albums),
    [view, open] = useState(null);
  const visible = photos.filter((p) => p.visibility === "Public");
  function update(id, changes) {
    setPhotos((list) =>
      list.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    );
  }
  const album = (p) =>
    collections.find((c) => c.id === p.album)?.name || "Unsorted";
  return (
    <Context.Provider
      value={{
        photos,
        setPhotos,
        collections,
        setCollections,
        view,
        open,
        visible,
        update,
        album,
      }}
    >
      {children}
    </Context.Provider>
  );
}
