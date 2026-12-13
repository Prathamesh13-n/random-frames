import { useJournal } from "../../context/Journal";
import { motion } from "framer-motion";
export const number = (p) => String(p.frame_number).padStart(3, "0");
export const date = (p) =>
  p.date
    ? new Date(p.date + "T12:00").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Undated";
import { ArrowUpRight, Heart } from "lucide-react";
import PrivateImage from "./PrivateImage";
export function Pic({ p, big = false }) {
  return <PrivateImage key={p.id} p={p} big={big} />;
}
export function Tile({ p, list }) {
  const { open, album } = useJournal();
  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="tile"
      onClick={() => open({ id: p.id, list })}
    >
      <div className="crop">
        <Pic p={p} />
        <span className="tile-open">
          <ArrowUpRight size={20} />
        </span>
      </div>
      <small>
        Frame {number(p)} · {album(p)}{" "}
        {p.favorite && (
          <Heart aria-label="Favourite" fill="currentColor" size={12} />
        )}
      </small>
      <div className="flex justify-between items-baseline gap-2 flex-wrap">
        <h3>{p.title}</h3>
        <small>{date(p)}</small>
      </div>
    </motion.button>
  );
}
