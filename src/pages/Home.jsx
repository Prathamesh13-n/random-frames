import { useState, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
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
  const { visible } = useJournal(),
    [i, set] = useState(0),
    [r, random] = useState(() => Math.floor(Math.random() * visible.length));
  useLayoutEffect(() => {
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
      gsap.utils
        .toArray(".heading,.album")
        .forEach((el) =>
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
  if (!visible.length) return <section>No public frames yet.</section>;
  const featured = visible.filter((x) => x.featured),
    slides = featured.length ? featured : visible,
    p = slides[i],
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
          <small>
            <b>Frame {number(p)}</b> <span /> {date(p)}
          </small>
          <div className="actions">
            <small>
              {String(i + 1).padStart(2, "0")}　/　{String(n).padStart(2, "0")}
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
        </div>
      </div>
      <section>
        <Heading to="/gallery" label="View archive">
          Recently Captured
        </Heading>
        <div className="recent">
          {visible.slice(0, 3).map((x) => (
            <Tile key={x.id} p={x} list={visible} />
          ))}
        </div>
      </section>
      <Collections preview />
      <FilmRoll preview />
      <section className="surprise">
        <div>
          <h2>A Moment at Random.</h2>
          <button
            className="primary"
            onClick={() =>
              random(
                (r + 1 + Math.floor(Math.random() * (visible.length - 1))) %
                  visible.length,
              )
            }
          >
            Another Frame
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
