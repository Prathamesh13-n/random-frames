import { useState } from "react";
import { Link, useNavigate, useLocation, NavLink } from "react-router-dom";
import { useJournal } from "../../context/Journal";
import { Pic } from "../../components/gallery/Photo";
import { Filter } from "../Gallery";
function Editor({ p, close, onChange }) {
  const { collections, update: save } = useJournal();
  const update = onChange || save;
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <Pic p={p} />
      {Object.entries({
        title: "Title",
        description: "Description",
        date: "Capture date",
        location: "Location",
        camera: "Camera or device",
        tags: "Tags",
      }).map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            required={key === "title"}
            type={key === "date" ? "date" : "text"}
            value={p[key]}
            onChange={(e) => update(p.id, { [key]: e.target.value })}
          />
        </label>
      ))}
      <label>
        Category / collection
        <select
          value={p.album}
          onChange={(e) => update(p.id, { album: +e.target.value })}
        >
          <option value="-1">Unsorted</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Visibility
        <select
          value={p.visibility}
          onChange={(e) => update(p.id, { visibility: e.target.value })}
        >
          <option>Public</option>
          <option>Private</option>
        </select>
      </label>
      {["featured", "favorite"].map((key) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={p[key]}
            onChange={(e) => update(p.id, { [key]: e.target.checked })}
          />{" "}
          {key === "favorite" ? "Favourite" : "Featured"}
        </label>
      ))}
      {close && <button className="primary">Done</button>}
    </form>
  );
}
function Upload() {
  const { photos, setPhotos, collections } = useJournal(),
    [drafts, set] = useState([]),
    [error, warn] = useState(""),
    go = useNavigate();
  async function add(files) {
    const items = await Promise.all(
      Array.from(files).map(async (file) => {
        if (!file.type.startsWith("image/")) return null;
        const img = new Image();
        img.src = URL.createObjectURL(file);
        try {
          await img.decode();
        } catch {
          return null;
        }
        return {
          id: crypto.randomUUID(),
          url: img.src,
          dims: [img.width, img.height],
          title: file.name.replace(/\.[^.]+$/, ""),
          album: collections[0]?.id ?? -1,
          visibility: "Public",
          featured: false,
          favorite: false,
          date: "",
          camera: "",
          location: "",
          tags: "",
          description: "",
        };
      }),
    );
    warn(items.includes(null) ? "Some files were unreadable." : "");
    set((old) => old.concat(items.filter(Boolean)));
  }

  return (
    <>
      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.files);
        }}
      >
        Drop photographs here or choose files
        <input
          multiple
          type="file"
          accept="image/*"
          onChange={(e) => add(e.target.files)}
        />
      </label>
      {error}
      {drafts.map((p) => (
        <div key={p.id}>
          <Editor
            p={p}
            onChange={(id, v) =>
              set((all) => all.map((x) => (x.id === id ? { ...x, ...v } : x)))
            }
          />
          <button onClick={() => set(drafts.filter((x) => x !== p))}>
            Remove
          </button>
        </div>
      ))}
      <div className="tools">
        <button
          className="primary"
          disabled={!drafts.length || drafts.some((p) => !p.title.trim())}
          onClick={() => {
            let i = Math.max(0, ...photos.map((p) => p.id));
            setPhotos([...drafts.map((p) => ({ ...p, id: ++i })), ...photos]);
            go("/studio/photos");
          }}
        >
          Upload for this session
        </button>
        <Link to="/studio">Cancel</Link>
      </div>
    </>
  );
}
function Albums() {
  const { collections, setCollections, photos, setPhotos } = useJournal();
  return (
    <>
      <form
        className="tools"
        onSubmit={(e) => {
          e.preventDefault();
          const name = e.target.elements.album.value.trim();
          if (name) {
            setCollections([
              ...collections,
              { id: Date.now(), name, description: "" },
            ]);
            e.target.reset();
          }
        }}
      >
        <input name="album" required placeholder="Collection name" />
        <button>Add collection</button>
      </form>
      {collections.map((c) => (
        <div className="tools" key={c.id}>
          {["name", "description"].map((k) => (
            <input
              key={k}
              aria-label={k}
              value={c[k]}
              placeholder={k}
              onChange={(e) =>
                setCollections(
                  collections.map((a) =>
                    a === c ? { ...c, [k]: e.target.value } : a,
                  ),
                )
              }
            />
          ))}
          <span>{photos.filter((p) => p.album === c.id).length} frames</span>
          <button
            onClick={() => {
              if (confirm("Remove collection and keep photos as unsorted?")) {
                setCollections(collections.filter((a) => a !== c));
                setPhotos(
                  photos.map((p) =>
                    p.album === c.id ? { ...p, album: -1 } : p,
                  ),
                );
              }
            }}
          >
            Remove
          </button>
        </div>
      ))}
    </>
  );
}
export default function Studio() {
  const route = useLocation().pathname.split("/")[2],
    go = useNavigate(),
    { photos, setPhotos, collections, album } = useJournal(),
    [edit, set] = useState(null);
  const rows = (list) =>
    list.map((p) =>
      edit === p.id ? (
        <Editor key={p.id} p={p} close={() => set(null)} />
      ) : (
        <div className="manage" key={p.id}>
          <Pic p={p} />
          <div className="grow">
            {p.title}
            <small className="block">
              {album(p)} · {p.visibility}
            </small>
          </div>
          <button onClick={() => set(p.id)}>Edit</button>
          <button
            onClick={() => {
              if (confirm("Delete this frame for this session?"))
                setPhotos(photos.filter((x) => x !== p));
            }}
          >
            Delete
          </button>
        </div>
      ),
    );
  return (
    <section className="studio">
      <h1>Studio</h1>
      <p>
        Frontend preview only. No authentication or permanent storage.
        Refreshing resets all changes.
      </p>
      {route === "login" ? (
        <form
          className="login"
          onSubmit={(e) => {
            e.preventDefault();
            go("/studio");
          }}
        >
          <label>
            Email
            <input required type="email" placeholder="Use a sample email" />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              placeholder="Use a dummy password"
            />
          </label>
          <button className="primary">Sign in</button>
          <Link to="/gallery">Back to gallery</Link>
        </form>
      ) : (
        <>
          <div className="tools">
            {["", "upload", "photos", "collections"].map((s, i) => (
              <NavLink end key={s} to={"/studio" + (s ? "/" + s : "")}>
                {
                  [
                    "Dashboard",
                    "Upload new photograph",
                    "Photos",
                    "Collections",
                  ][i]
                }
              </NavLink>
            ))}
          </div>
          {route === "upload" ? (
            <Upload />
          ) : route === "collections" ? (
            <Albums />
          ) : route === "photos" ? (
            <Filter items={photos}>{rows}</Filter>
          ) : (
            <>
              <h3>
                {photos.length} photographs · {collections.length} collections ·{" "}
                {photos.filter((x) => x.favorite).length} favourites
              </h3>
              <h2>Recent uploads</h2>
              {rows(photos.slice(0, 4))}
            </>
          )}
        </>
      )}
    </section>
  );
}
