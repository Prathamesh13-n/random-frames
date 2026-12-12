import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart, Grid2X2, Columns3 } from "lucide-react";
import { Tile } from "../components/gallery/Photo";
import { useJournal } from "../context/Journal";
export function Filter({ items, children }) {
  const { id } = useParams();
  const { collections } = useJournal(),
    [q, search] = useState(""),
    [cat, select] = useState(""),
    [fav, favorite] = useState(false),
    [sort, order] = useState("Newest");
  const list = items
    .filter(
      (p) =>
        (!fav || p.favorite) &&
        (cat === "" || p.album === +cat) &&
        (p.title + " " + p.tags).toLowerCase().includes(q.toLowerCase()),
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) * (sort === "Newest" ? -1 : 1),
    );
  return (
    <>
      <div className="tools">
        <input
          type="search"
          aria-label="Search"
          placeholder="Search titles or tags"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {id === undefined && (
          <select
            aria-label="Collection"
            onChange={(e) => select(e.target.value)}
          >
            <option value="">All collections</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <select aria-label="Order" onChange={(e) => order(e.target.value)}>
          <option>Newest</option>
          <option>Oldest</option>
        </select>
        <button
          aria-label="Favourites"
          aria-pressed={fav}
          onClick={() => favorite(!fav)}
        >
          <Heart />
        </button>
      </div>
      {list.length ? children(list) : <p>No matching frames.</p>}
    </>
  );
}
export default function Gallery() {
  const { id } = useParams(),
    { collections, visible } = useJournal(),
    [grid, set] = useState(false);
  const c = collections.find((c) => c.id === +id);
  return (
    <section>
      {id && <Link to="/collections">← Collections</Link>}
      <div className="row">
        <h1>{c?.name || "The Archive"}</h1>
        <button
          aria-label={grid ? "Show masonry" : "Show grid"}
          onClick={() => set(!grid)}
        >
          {grid ? <Columns3 /> : <Grid2X2 />}
        </button>
      </div>
      <p>{c?.description}</p>
      <Filter items={id ? visible.filter((p) => p.album === +id) : visible}>
        {(list) => (
          <div className={grid ? "gallery uniform" : "gallery"}>
            {list.map((p) => (
              <Tile key={p.id} p={p} list={list} />
            ))}
          </div>
        )}
      </Filter>
    </section>
  );
}
