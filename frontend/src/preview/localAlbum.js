const key = "random-frames.preview.favourites";
export function restoreFavourites(frames) {
  let choices;
  try {
    choices = JSON.parse(localStorage.getItem(key));
  } catch {
    return frames;
  }
  return frames.map((p) =>
    typeof choices?.[p.id] === "boolean"
      ? { ...p, favorite: choices[p.id] }
      : p,
  );
}

export function saveFavourite(id, favourite) {
  let choices;
  try {
    choices = JSON.parse(localStorage.getItem(key));
  } catch {
    choices = {};
  }
  localStorage.setItem(key, JSON.stringify({ ...choices, [id]: favourite }));
}

export async function localAlbum() {
  if (!["127.0.0.1", "localhost", "[::1]"].includes(location.hostname))
    return null;
  const response = await fetch("/__preview/album", {
    method: "POST",
    headers: { "X-Journal-Preview": "local" },
    cache: "no-store",
  });
  if ([204, 403, 404].includes(response.status)) return null;
  if (!response.ok) throw Error("Could not open the local photo collection.");
  const { name, date, photos } = await response.json();
  const album = {
    id: "beyond-the-code",
    name,
    description:
      "Late nights at the keyboard, walks outside and the moments in between.",
  };
  const frames = photos.map((photo, i) => ({
    ...photo,
    id: photo.asset,
    frame_number: 138 - i,
    album: album.id,
    category: album.name,
    date,
    location: "",
    camera: "",
    featured: false,
    favorite: false,
  }));
  return { album, frames };
}
