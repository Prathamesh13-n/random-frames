import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useJournal } from "../context/Journal";
import { Pic, date, number } from "../components/gallery/Photo";
import { Heading } from "./Home";
gsap.registerPlugin(ScrollTrigger);
export default function FilmRoll({ preview }) {
  const { visible, open } = useJournal(),
    ref = useRef();
  const list = visible.slice(0, preview ? 7 : undefined).reverse();
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(),
      el = ref.current,
      strip = el.querySelector(".strip");
    mm.add(
      "(min-width: 901px) and (min-height: 620px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
      () => {
        const distance = () => Math.max(0, strip.scrollWidth - el.clientWidth);
        if (!distance()) return;
        gsap.to(strip, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: preview ? "top bottom" : "center center",
            end: () => (preview ? "bottom top" : "+=" + distance()),
            pin: !preview,
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });
      },
    );
    return () => mm.revert();
  }, [list.length]);
  return (
    <div ref={ref} className={"film " + (preview ? "preview" : "")}>
      <Heading to={preview && "/film-roll"} label="Full film roll">
        Film Roll
      </Heading>
      <div className="track">
        <div className="strip">
          {list.map((p) => (
            <button key={p.id} onClick={() => open({ id: p.id, list })}>
              <small>▶ {number(p)}　 RF 400</small>
              <Pic p={p} />
              <small>
                {date(p)}　 {p.camera}
              </small>
            </button>
          ))}
        </div>
      </div>
      {!list.length && "No frames yet."}
    </div>
  );
}
