import { useJournal } from "../../context/Journal";
import { motion } from "framer-motion";
export const number = (p) => String(p.id).padStart(3, "0");
export const date = (p) =>
  p.date
    ? new Date(p.date + "T12:00").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Undated";
export function Pic({ p, big = false }) {
  const full = typeof p.asset === "string" ? "/" + p.asset + ".webp" : "/" + p.asset + "-1920.webp";
  const width = typeof p.asset === "string" ? p.dims[0] : 1920;
  return (
    <img
      loading={big ? "eager" : "lazy"}
      width={p.dims[0]}
      height={p.dims[1]}
      alt={p.title + " — " + p.description}
      src={p.url || full}
      srcSet={
        p.url
          ? undefined
          : "/" + p.asset + "-640.webp 640w, " + full + " " + width + "w"
      }
      sizes={big ? "100vw" : "(max-width:700px) 95vw, 40vw"}
      onError={(e) => {
        e.currentTarget.removeAttribute("srcset");
        e.currentTarget.src = "/fallback.svg";
      }}
    />
  );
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
      </div>
      <small>
        Frame {number(p)} · {album(p)}
      </small>
      <div className="flex justify-between items-baseline gap-2 flex-wrap">
        <h3>{p.title}</h3>
        <small>{date(p)}</small>
      </div>
    </motion.button>
  );
}
