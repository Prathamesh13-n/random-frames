import { useState, useMemo } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart } from "lucide-react";
import { useJournal } from "../../context/Journal";
import { groupWeeks } from "../../utils/weeks";
import { Pic, number } from "./Photo";
import "../../styles/moments.css";

export default function WeeklyMoments() {
  const { visible, open } = useJournal();
  const weeks = useMemo(() => groupWeeks(visible), [visible]);
  const [selected, select] = useState(null);
  const index = Math.max(
    0,
    weeks.findIndex((week) => week.key === selected),
  );
  if (!weeks.length) return null;
  const { photos, key, label } = weeks[index];
  function view(photo) {
    open({ id: photo.id, list: photos });
  }
  return (
    <section className="weekly" aria-labelledby="weekly-title">
      <div className="weekly-heading">
        <h2 id="weekly-title">
          Moments <i>of the Week</i>
        </h2>
        <div className="week-picker">
          <button
            aria-label="Previous week with photos"
            disabled={index === weeks.length - 1}
            onClick={() => select(weeks[index + 1].key)}
          >
            <ArrowLeft size={18} />
          </button>
          <small aria-live="polite">{label}</small>
          <button
            aria-label="Next week with photos"
            disabled={index === 0}
            onClick={() => select(weeks[index - 1].key)}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <div className="week-prints" key={key}>
        {photos.slice(0, 4).map((p) => (
          <button
            className="week-print"
            key={p.id}
            onClick={() => view(p)}
            aria-label={"Open " + p.title}
          >
            <Pic p={p} />
            <span>
              <small>№ {number(p)}</small>
              {p.favorite && <Heart size={14} fill="currentColor" />}
            </span>
            <strong>{p.title}</strong>
          </button>
        ))}
      </div>
      <button className="week-open" onClick={() => view(photos[0])}>
        {photos.length === 1
          ? "View photograph"
          : "View all " + photos.length + " moments"}{" "}
        <ArrowUpRight size={17} />
      </button>
    </section>
  );
}
