import { useJournal } from "../../context/Journal";
import { Pic, date, number } from "./Photo";
import { motion } from "framer-motion";
import { X, Heart, ArrowLeft, ArrowRight, ZoomIn, ZoomOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { message } from "../../lib/supabase";
export default function Viewer() {
  const { view, photos, open, update, album } = useJournal(),
    [zoom, set] = useState(false),
    dialog = useRef(),
    start = useRef();
  const [issue, warn] = useState("");
  const p = photos.find((x) => x.id === view?.id);
  function move(n) {
    let { list, id } = view;
    set(false);
    open({
      list,
      id: list[
        (list.findIndex((x) => x.id === id) + n + list.length) % list.length
      ].id,
    });
  }
  useEffect(() => {
    if (!view) {
      set(false);
      return;
    }
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [!!view]);
  if (!p) return null;
  return (
    <motion.dialog
      ref={dialog}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onCancel={() => open(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="row">
        <small>
          Frame {number(p)} / {album(p)}
        </small>
        <div className="actions">
          <button
            aria-label="Favourite"
            aria-pressed={p.favorite}
            onClick={async () => {
              warn("");
              try {
                await update(p.id, { favorite: !p.favorite });
              } catch (e) {
                warn(message(e));
              }
            }}
          >
            <Heart fill={p.favorite ? "currentColor" : "none"} />
          </button>
          <button aria-label="Zoom" onClick={() => set(!zoom)}>
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button aria-label="Close" onClick={() => open(null)}>
            <X />
          </button>
        </div>
      </div>
      <div
        className={"stage " + (zoom ? "zoom" : "")}
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let d = e.changedTouches[0].clientX - start.current;
          if (!zoom && Math.abs(d) > 55) move(d < 0 ? 1 : -1);
        }}
      >
        <motion.div
          key={p.id}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 1 }}
          onClick={() => set(!zoom)}
        >
          <Pic p={p} big />
        </motion.div>
      </div>
      <div className="row">
        <button aria-label="Previous" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <div className="text-center">
          {issue && <p role="alert">{issue}</p>}
          <h3>{p.title}</h3>
          {p.description}
          <small className="block">
            {[date(p), p.location, p.camera].filter(Boolean).join(" · ")}
          </small>
        </div>
        <button aria-label="Next" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
    </motion.dialog>
  );
}
