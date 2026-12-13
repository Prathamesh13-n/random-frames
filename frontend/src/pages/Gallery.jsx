import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Heart,
  Grid2X2,
  Columns3,
  Search,
  Star,
  SlidersHorizontal,
} from "lucide-react";
import { Tile } from "../components/gallery/Photo";
import { useJournal } from "../context/Journal";
import { usePhoneLayout } from "../hooks/usePhoneLayout";
import PhoneFeed from "../components/gallery/PhoneFeed";

function MoreFrames({ phone, onMore }) {
  const button = useRef(null);
  useEffect(() => {
    if (!phone || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onMore();
      },
      { rootMargin: "300px" },
    );
    observer.observe(button.current);
    return () => observer.disconnect();
  }, [phone, onMore]);
  return (
    <button ref={button} className="primary" onClick={onMore}>
      Load more
    </button>
  );
}

export function Filter({ items, children, phone = false }) {
  const { id } = useParams();
  const [expanded, toggle] = useState(false);
  const { collections } = useJournal(),
    [q, search] = useState(""),
    [cat, select] = useState(""),
    [category, choose] = useState(""),
    [limit, more] = useState(24),
    [featured, feature] = useState(false),
    [fav, favorite] = useState(false),
    [sort, order] = useState("Newest");
  const list = items
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (!featured || p.featured) &&
        (!fav || p.favorite) &&
        (cat === "" || p.album === cat) &&
        (p.title + " " + p.tags).toLowerCase().includes(q.toLowerCase()),
    )
    .sort(
      (a, b) =>
        (a.date || a.created_at).localeCompare(b.date || b.created_at) *
        (sort === "Newest" ? -1 : 1),
    );
  const filtering = Boolean(q || category || cat || fav || featured);
  function clear() {
    search("");
    choose("");
    select("");
    favorite(false);
    feature(false);
    more(24);
  }
  const searchBar = (
    <div className={phone ? "phone-search" : "search-frames"}>
      <Search size={18} />
      <input
        type="search"
        aria-label="Search"
        placeholder="Search titles or tags"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
    </div>
  );
  const categories = (
    <select
      aria-label="Category"
      value={category}
      onChange={(e) => choose(e.target.value)}
    >
      <option value="">All categories</option>
      {[...new Set(items.map((p) => p.category).filter(Boolean))].map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
  const sortOrder = (
    <select
      aria-label="Order"
      value={sort}
      onChange={(e) => order(e.target.value)}
    >
      <option>Newest</option>
      <option>Oldest</option>
    </select>
  );
  const summary = (
    <div className={phone ? "feed-results" : "result-summary"}>
      <small aria-live="polite">
        {list.length.toString().padStart(2, "0")}{" "}
        {list.length === 1 ? "frame" : "frames"}
      </small>
      {filtering && <button onClick={clear}>Clear filters</button>}
    </div>
  );
  return (
    <>
      {phone ? (
        <div className="phone-controls">
          {searchBar}
          <button
            className="filter-switch"
            aria-label="Filter and sort"
            aria-expanded={expanded}
            data-active={!!category || sort === "Oldest"}
            onClick={() => toggle(!expanded)}
          >
            <SlidersHorizontal size={19} />
          </button>
          {expanded && (
            <div className="phone-options">
              <label>Category{categories}</label>
              <label>Order{sortOrder}</label>
            </div>
          )}
          <div className="feed-tabs" role="group" aria-label="Browse photos">
            <button aria-pressed={!filtering} onClick={clear}>
              All
            </button>
            <button aria-pressed={fav} onClick={() => favorite(!fav)}>
              <Heart size={14} fill={fav ? "currentColor" : "none"} />
              Favourites
            </button>
            <button aria-pressed={featured} onClick={() => feature(!featured)}>
              <Star size={14} fill={featured ? "currentColor" : "none"} />
              Featured
            </button>
            {!id &&
              collections.map((c) => (
                <button
                  key={c.id}
                  aria-pressed={cat === c.id}
                  onClick={() => select(cat === c.id ? "" : c.id)}
                >
                  {c.name}
                </button>
              ))}
          </div>
          {filtering && summary}
        </div>
      ) : (
        <>
          <div className="filters">
            {searchBar}
            {id === undefined && (
              <select
                aria-label="Collection"
                value={cat}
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
            {categories}
            <button
              aria-label="Featured"
              aria-pressed={featured}
              title="Featured"
              onClick={() => feature(!featured)}
            >
              <Star size={17} fill={featured ? "currentColor" : "none"} />{" "}
              <span>Featured</span>{" "}
            </button>
            {sortOrder}
            <button
              aria-label="Favourites"
              aria-pressed={fav}
              onClick={() => favorite(!fav)}
            >
              <Heart size={18} fill={fav ? "currentColor" : "none"} />
            </button>
          </div>
          {summary}
        </>
      )}
      {list.length ? (
        <>
          {children(list.slice(0, limit), list)}
          {list.length > limit && (
            <MoreFrames phone={phone} onMore={() => more(limit + 24)} />
          )}
        </>
      ) : (
        <p className="no-results">
          {items.length
            ? "No matching frames."
            : "No frames yet. Your story starts with the first photograph."}
        </p>
      )}
    </>
  );
}
export default function Gallery() {
  const phone = usePhoneLayout();
  const { id } = useParams(),
    { collections, visible } = useJournal(),
    [grid, set] = useState(false);
  const c = collections.find((c) => c.id === id);
  return (
    <section className="archive">
      {id ? (
        <Link to="/collections" className="back-link">
          ← Collections
        </Link>
      ) : (
        <small className="eyebrow">Photo index</small>
      )}
      <div className="row">
        <h1>
          {c?.name || (
            <>
              The <i>Archive</i>
            </>
          )}
        </h1>
        <div className="view-modes">
          <button
            aria-label="Show masonry"
            title="Masonry"
            aria-pressed={!grid}
            onClick={() => set(false)}
          >
            <Columns3 size={19} />
          </button>
          <button
            aria-label="Show grid"
            title="Grid"
            aria-pressed={grid}
            onClick={() => set(true)}
          >
            <Grid2X2 size={19} />
          </button>
        </div>
      </div>
      <p>{c?.description}</p>
      <Filter
        phone={phone}
        items={id ? visible.filter((p) => p.album === id) : visible}
      >
        {(list, all) =>
          phone ? (
            <PhoneFeed items={list} list={all} grid={grid} />
          ) : (
            <div className={grid ? "gallery uniform" : "gallery"}>
              {list.map((p) => (
                <Tile key={p.id} p={p} list={all} />
              ))}
            </div>
          )
        }
      </Filter>
    </section>
  );
}
