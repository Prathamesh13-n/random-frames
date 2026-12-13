import WeeklyMoments from "../components/gallery/WeeklyMoments";
import PhoneFeed from "../components/gallery/PhoneFeed";
import { usePhoneLayout } from "../hooks/usePhoneLayout";
import { useRandomPhoto } from "../hooks/useRandomPhoto";
import { useState, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowLeft, ArrowRight, Shuffle } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useJournal } from "../context/Journal";
import { Pic, Tile, date, number } from "../components/gallery/Photo";
import Collections from "./Collections";
import FilmRoll from "./FilmRoll";
gsap.registerPlugin(ScrollTrigger);
export function Heading({ children, to, label }) {
  return (
    <div className="row heading">
      <h2>{children}</h2>
      {to && (
        <Link className="inline-flex items-center gap-2" to={to}>
          {label}
          <ArrowUpRight size={17} />
        </Link>
      )}
    </div>
  );
}
export default function Home() {
  const phone = usePhoneLayout();
  const { visible, open } = useJournal(),
    [i, set] = useState(0),
    [r, random] = useRandomPhoto(visible);
  useLayoutEffect(() => {
    if (!visible.length) return;
    let mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.to(".scene", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.utils.toArray(".heading,.album").forEach((el) =>
        gsap.from(el, {
          y: 25,
          opacity: 0,
          duration: 0.7,
          scrollTrigger: { trigger: el, start: "top 98%", once: true },
        }),
      );
    });
    return () => mm.revert();
  }, []);
  if (!visible.length)
    return (
      <section className="first-frame">
        <small className="eyebrow">A personal photo journal</small>
        <h1>
          Life through
          <br />
          <i>
            my lens<span>.</span>
          </i>
        </h1>
        <p>No frames yet. Your story starts with the first photograph.</p>
        <Link className="primary" to="/studio/upload">
          Upload photograph <ArrowUpRight size={19} />
        </Link>
      </section>
    );
  const featured = visible.filter((x) => x.featured),
    slides = featured.length ? featured : visible,
    recentStart =
      phone && visible.length > 2 && visible[0].id === slides[0].id ? 1 : 0,
    p = slides[i],
    start = Math.min(i, Math.max(0, slides.length - 3)),
    n = slides.length;
  return (
    <>
      <div className="hero">
        <div className="scene">
          <motion.div
            key={p.id}
            initial={{ scale: 1.06, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2 }}
          >
            <Pic p={p} big />
          </motion.div>
        </div>
        <div className="copy">
          <small className="eyebrow">A personal photo journal</small>
          <h1>
            Life through
            <br />
            <i>
              my lens<span>.</span>
            </i>
          </h1>
          <p>Not every moment is planned. Some are just captured.</p>
          <Link className="primary" to="/gallery">
            Explore Archive <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="row base">
          <button
            className="hero-credit"
            aria-label={"View " + p.title}
            onClick={() => open({ id: p.id, list: slides })}
          >
            <small>
              <b>Frame {number(p)}</b> <span /> {date(p)}
            </small>
            <strong>
              {p.title} <ArrowUpRight size={16} />
            </strong>
          </button>
          {n > 1 && (
            <div className="actions">
              <div className="slide-prints">
                {slides.slice(start, start + 3).map((frame, j) => (
                  <button
                    key={frame.id}
                    aria-label={"Show " + frame.title}
                    aria-pressed={frame === p}
                    onClick={() => set(start + j)}
                  >
                    <Pic p={frame} />
                  </button>
                ))}
              </div>
              <small>
                {String(i + 1).padStart(2, "0")}　/　
                {String(n).padStart(2, "0")}
              </small>
              <button
                aria-label="Previous frame"
                onClick={() => set((i + n - 1) % n)}
              >
                <ArrowLeft />
              </button>
              <button aria-label="Next frame" onClick={() => set((i + 1) % n)}>
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
      </div>
      <section className="recent-section">
        <Heading to="/gallery" label="View archive">
          Recently Captured
        </Heading>
        {phone ? (
          <PhoneFeed
            items={visible.slice(recentStart, recentStart + 6)}
            list={visible}
          />
        ) : (
          <div className="recent">
            {visible.slice(0, 3).map((x) => (
              <Tile key={x.id} p={x} list={visible} />
            ))}
          </div>
        )}
      </section>
      <WeeklyMoments />
      <Collections preview />
      <FilmRoll preview />
      <section className="surprise">
        <div>
          <h2>
            A Moment
            <br />
            <i>at Random.</i>
          </h2>
          <button
            className="primary"
            onClick={random}
            disabled={visible.length < 2}
          >
            {" "}
            Another Frame <Shuffle size={16} />
          </button>
        </div>
        <motion.div
          key={r}
          initial={{ clipPath: "inset(50% 0)" }}
          animate={{ clipPath: "inset(0% 0)" }}
        >
          <Tile p={visible[r]} list={visible} />
        </motion.div>
      </section>
    </>
  );
}
