import { useState, useRef, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useJournal } from "../../context/Journal";
import { useAuth } from "../../hooks/useAuth";
import { Pic } from "../../components/gallery/Photo";
import { Filter } from "../Gallery";
import { prepare } from "../../utils/imageMetadata";
import { message } from "../../lib/supabase";

function Editor({ p, change }) {
  const { collections } = useJournal();
  return (
    <div className="editor">
      <Pic p={p} />
      {Object.entries({
        title: "Title",
        description: "Description",
        date: "Capture date",
        location: "Location",
        camera: "Camera or device",
        tags: "Tags (comma separated)",
        category: "Category",
      }).map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            required={key === "title"}
            maxLength={key === "title" ? 250 : undefined}
            type={key === "date" ? "date" : "text"}
            value={p[key]}
            onChange={(e) => change({ [key]: e.target.value })}
          />
        </label>
      ))}
      <label>
        Collection
        <select
          value={p.album}
          onChange={(e) => change({ album: e.target.value })}
        >
          <option value="">Unsorted</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {["featured", "favorite"].map((key) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={p[key]}
            onChange={(e) => change({ [key]: e.target.checked })}
          />{" "}
          {key === "favorite" ? "Favourite" : "Featured"}
        </label>
      ))}
      <small>Private · Only you</small>
    </div>
  );
}
function Upload() {
  const { add } = useJournal();
  const [drafts, set] = useState([]),
    [busy, lock] = useState(false),
    [errors, warn] = useState([]),
    [note, notify] = useState("");
  const urls = useRef(new Set()),
    mounted = useRef(true);
  useEffect(
    () => () => {
      mounted.current = false;
      urls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );
  function discard(p) {
    URL.revokeObjectURL(p.url);
    urls.current.delete(p.url);
    set((all) => all.filter((x) => x.id !== p.id));
  }
  async function select(files) {
    if (busy) return;
    lock(true);
    warn([]);
    notify("Reading photographs…");
    for (const file of files) {
      try {
        const item = await prepare(file);
        if (!mounted.current) {
          URL.revokeObjectURL(item.url);
          return;
        }
        urls.current.add(item.url);
        set((old) => [...old, item]);
      } catch (e) {
        warn((old) => [...old, file.name + " · " + message(e)]);
      }
    }
    notify("");
    lock(false);
  }
  function patch(id, v) {
    set((all) => all.map((p) => (p.id === id ? { ...p, ...v } : p)));
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    lock(true);
    let count = 0;
    for (const p of drafts) {
      if (!mounted.current) break;
      try {
        await add(p, (status) => patch(p.id, { status }));
        discard(p);
        count++;
      } catch (err) {
        patch(p.id, { status: message(err) });
      }
    }
    notify(
      count +
        " of " +
        drafts.length +
        " uploaded. " +
        (count < drafts.length ? "Review the remaining files and retry." : ""),
    );
    lock(false);
  }
  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <label
          className="drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            select([...e.dataTransfer.files]);
          }}
        >
          Drop photographs here or choose files
          <small>JPEG, PNG or WebP · 20 MiB each</small>
          <input
            multiple
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              select([...e.target.files]);
              e.target.value = "";
            }}
          />
        </label>
        <p>
          Originals retain embedded metadata. Only camera model and capture date
          are read. Stay here until uploads finish.
        </p>
        {errors.map((s, i) => (
          <p role="alert" key={i}>
            {s}
          </p>
        ))}
        {drafts.map((p) => (
          <div key={p.id}>
            <Editor p={p} change={(v) => patch(p.id, v)} />
            <p role="status">{p.status}</p>
            <button type="button" onClick={() => discard(p)}>
              Remove
            </button>
          </div>
        ))}
        <div className="tools">
          <button
            className="primary"
            disabled={!drafts.length || drafts.some((p) => !p.title.trim())}
          >
            Upload photographs
          </button>
          <button
            type="button"
            onClick={() => {
              drafts.forEach(discard);
              notify("");
              warn([]);
            }}
          >
            Cancel
          </button>
        </div>
      </fieldset>
      <p role="status">{note}</p>
    </form>
  );
}
function Album({ item, run, busy }) {
  const { photos, save, drop } = useJournal(),
    [draft, set] = useState(item);
  const list = photos.filter((p) => p.album === item.id);
  return (
    <form
      className="tools"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => save(draft), "Collection saved.");
      }}
    >
      <input
        aria-label="Collection name"
        required
        maxLength={150}
        value={draft.name}
        onChange={(e) => set({ ...draft, name: e.target.value })}
      />
      <input
        aria-label="Description"
        placeholder="Description"
        value={draft.description}
        onChange={(e) => set({ ...draft, description: e.target.value })}
      />
      <select
        aria-label="Cover photo"
        value={draft.cover_photo_id || ""}
        onChange={(e) => set({ ...draft, cover_photo_id: e.target.value })}
      >
        <option value="">Latest frame as cover</option>
        {list.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>
      <span>{list.length} frames</span>
      <button disabled={busy || !draft.name.trim()}>Save</button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (confirm("Remove this collection and keep the photographs?"))
            run(() => drop(item.id), "Collection removed.");
        }}
      >
        Remove
      </button>
    </form>
  );
}
export default function Studio() {
  const page = useLocation().pathname.split("/")[2],
    { signOut } = useAuth();
  const { photos, collections, album, update, remove, create } = useJournal(),
    [edit, set] = useState(null),
    [busy, lock] = useState(false),
    [note, notify] = useState("");
  async function run(job, success) {
    if (busy) return;
    lock(true);
    notify("");
    try {
      await job();
      notify(success);
      return true;
    } catch (e) {
      notify(message(e));
      return false;
    } finally {
      lock(false);
    }
  }
  const rows = (list) =>
    list.map((p) =>
      edit?.id === p.id ? (
        <form
          key={p.id}
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run(() => update(p.id, edit), "Photograph saved."))
              set(null);
          }}
        >
          <Editor p={edit} change={(v) => set({ ...edit, ...v })} />
          <div className="tools">
            <button disabled={busy || !edit.title.trim()}>Save</button>
            <button type="button" onClick={() => set(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="manage" key={p.id}>
          <Pic p={p} />
          <div className="grow">
            {p.title}
            <small className="block">{album(p)} · Private</small>
          </div>
          <button disabled={busy} onClick={() => set(p)}>
            Edit
          </button>
          <button
            disabled={busy}
            onClick={() => {
              if (
                confirm("Permanently delete “" + p.title + "” and its files?")
              )
                run(() => remove(p.id), "Photograph removed.");
            }}
          >
            Delete
          </button>
        </div>
      ),
    );
  return (
    <section className="studio">
      <div className="row">
        <h1>Studio</h1>
        <button onClick={signOut}>Sign out</button>
      </div>
      <div className="tools studio-nav">
        {["", "upload", "photos", "collections"].map((s, i) => (
          <NavLink end key={s} to={"/studio" + (s ? "/" + s : "")}>
            {["Dashboard", "Upload new photograph", "Photos", "Collections"][i]}
          </NavLink>
        ))}
      </div>
      <p role="status">{note}</p>
      {page === "upload" ? (
        <Upload />
      ) : page === "collections" ? (
        <>
          <form
            className="tools"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                name = form.elements.album.value.trim();
              if (
                name &&
                (await run(() => create(name), "Collection created."))
              )
                form.reset();
            }}
          >
            <input
              name="album"
              required
              maxLength={150}
              placeholder="Collection name"
            />
            <button disabled={busy}>Add collection</button>
          </form>
          <p>Assign or move frames using Edit in Photos.</p>
          {collections.map((c) => (
            <Album item={c} run={run} busy={busy} key={c.id} />
          ))}
        </>
      ) : page === "photos" ? (
        <Filter items={photos}>{rows}</Filter>
      ) : (
        <>
          <dl className="journal-stats">
            {Object.entries({
              Photographs: photos.length,
              Collections: collections.length,
              Favourites: photos.filter((p) => p.favorite).length,
              Featured: photos.filter((p) => p.featured).length,
            }).map(([name, value]) => (
              <div key={name}>
                <dt>
                  <small>{name}</small>
                </dt>
                <dd>{String(value).padStart(2, "0")}</dd>
              </div>
            ))}
          </dl>
          <p>
            Originals ·{" "}
            {(photos.reduce((n, p) => n + p.file_size, 0) / 1048576).toFixed(2)}{" "}
            MiB
          </p>
          <h2>Recent uploads</h2>
          {photos.length ? (
            rows(photos.slice(0, 4))
          ) : (
            <p>No frames yet. Your story starts with the first photograph.</p>
          )}
        </>
      )}
    </section>
  );
}
