import { useLayoutEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useJournal } from "../../context/Journal";
import { message } from "../../lib/supabase";
import { Pic } from "./Photo";

function PhoneFrame({ p, list }) {
  const { open, update } = useJournal();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function favourite() {
    setPending(true);
    setError("");
    try {
      await update(p.id, { favorite: !p.favorite });
    } catch (e) {
      setError(message(e));
    } finally {
      setPending(false);
    }
  }
  return (
    <motion.article
      className="phone-frame"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "160px" }}
      transition={{ duration: 0.28 }}
    >
      <button
        className="tile"
        aria-label={"View " + p.title}
        onClick={() => open({ id: p.id, list })}
      >
        <div className="crop" style={{ "--ratio": p.dims.join(" / ") }}>
          <Pic p={p} />
        </div>
        <span className="frame-label">{p.title}</span>
      </button>
      <button
        className="frame-heart"
        disabled={pending}
        aria-label={"Favourite " + p.title}
        aria-pressed={p.favorite}
        onClick={favourite}
      >
        <Heart size={17} fill={p.favorite ? "currentColor" : "none"} />
      </button>
      {error && <p role="alert">{error}</p>}
    </motion.article>
  );
}

export default function PhoneFeed({ items, list, grid = false }) {
  const feed = useRef(null);
  const layoutKey = items.map((p) => p.id).join(",");
  // Keep the DOM in viewer order. Short grid tracks place each new frame
  // at the first available spot without rebalancing previous pages.
  useLayoutEffect(() => {
    const root = feed.current;
    if (grid || !window.ResizeObserver) return;
    const cards = Array.from(root.children);
    const track = 2;
    function fit(card, height) {
      card.style.gridRowEnd = "span " + Math.ceil(height / track);
    }
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries)
        fit(entry.target, entry.target.getBoundingClientRect().height);
    });
    const heights = cards.map((card) => card.getBoundingClientRect().height);
    cards.forEach((card, i) => {
      fit(card, heights[i]);
      observer.observe(card);
    });
    root.style.gridAutoRows = track + "px";
    return () => {
      observer.disconnect();
      root.style.removeProperty("grid-auto-rows");
      cards.forEach((card) => card.style.removeProperty("grid-row-end"));
    };
  }, [grid, layoutKey]);
  return (
    <div className={"phone-feed" + (grid ? " square-feed" : "")} ref={feed}>
      {items.map((p) => (
        <PhoneFrame key={p.id} p={p} list={list} />
      ))}
    </div>
  );
}
