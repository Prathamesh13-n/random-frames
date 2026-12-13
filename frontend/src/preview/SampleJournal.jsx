import { useEffect, useState } from "react";
import { localAlbum, restoreFavourites, saveFavourite } from "./localAlbum";
import App from "../App";
import { JournalContext } from "../context/Journal";
import { covers } from "../components/layout/covers";
import rain from "./rain.webp";
import tea from "./tea.webp";
import train from "./train.webp";
import shore from "./shore.webp";
import city from "./city.webp";
import lane from "./lane.webp";

const sampleAlbums = [
  {
    id: "nature",
    name: "Nature",
    description: "The hills just before the mist lifts.",
  },
  {
    id: "streets",
    name: "Streets",
    description: "Small detours on the way home.",
  },
  {
    id: "travel",
    name: "Travel",
    description: "From the water to the window seat.",
  },
];
const frames = [
  [covers[0], "travel", "river, sunrise, boat", "Varanasi, India"],
  [
    {
      title: "Rain check",
      url: rain,
      description: "An umbrella under the shop signs.",
      dims: [640, 800],
    },
    "streets",
    "neon, street, rain",
  ],
  [
    {
      title: "Before the mist lifts",
      url: tea,
      description: "A narrow path through the tea fields.",
      dims: [640, 427],
    },
    "nature",
    "fields, tea",
  ],
  [
    {
      title: "Window seat",
      url: train,
      description: "One more hour on the train.",
      dims: [640, 427],
    },
    "travel",
    "train, window",
  ],
  [covers[1], "nature", "mountains, forest, mist"],
  [
    {
      title: "Under the moon",
      url: shore,
      description: "A crescent moon on a quiet shore.",
      dims: [640, 960],
    },
    "nature",
    "moon, beach",
  ],
  [covers[2], "travel", "beach, sunset"],
  [
    {
      title: "Blue fare",
      url: city,
      description: "A late taxi in the rain.",
      dims: [640, 462],
    },
    "streets",
    "taxi, night",
  ],
  [
    {
      title: "Shade to shade",
      url: lane,
      description: "A glimpse down a narrow street.",
      dims: [640, 960],
    },
    "streets",
    "architecture, lane",
  ],
].map(([p, album, tags, location = ""], i) => ({
  ...p,
  id: String(128 - i),
  frame_number: 128 - i,
  album,
  tags,
  location,
  category: sampleAlbums.find((c) => c.id === album).name,
  date: "2026-11-" + (23 - i),
  camera: "",
  featured: covers.includes(p),
  favorite: i === 1,
}));
export default function SampleJournal({ exit }) {
  const [photos, set] = useState(null),
    [collections, setCollections] = useState(sampleAlbums),
    [view, open] = useState(null),
    [error, warn] = useState("");
  useEffect(() => {
    let active = true;
    localAlbum()
      .then((local) => {
        if (!active) return;
        if (local) setCollections([local.album, ...sampleAlbums]);
        set(restoreFavourites(local ? [...local.frames, ...frames] : frames));
      })
      .catch((e) => {
        if (!active) return;
        warn(e.message);
        set(restoreFavourites(frames));
      });
    return () => {
      active = false;
    };
  }, []);
  if (!photos) return null;
  function update(id, { favorite }) {
    saveFavourite(id, favorite);
    set((list) => list.map((x) => (x.id === id ? { ...x, favorite } : x)));
  }
  return (
    <JournalContext.Provider
      value={{
        photos,
        visible: photos,
        collections,
        view,
        open,
        update,
        album: (p) => p.category,
        exitPreview: exit,
      }}
    >
      {error && <p role="alert">{error}</p>}
      <App />
    </JournalContext.Provider>
  );
}
