import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Sun, Moon } from "lucide-react";
import { covers } from "./covers";
import Wordmark from "./Wordmark";
import "../../styles/cover.css";

export default function JournalCover({ children }) {
  const [index, select] = useState(0);
  const [light, theme] = useState(localStorage.theme === "light");
  const cover = covers[index];
  function turn(by) {
    select((i) => (i + by + covers.length) % covers.length);
  }
  return (
    <main className={"journal-cover" + (light ? " light" : "")}>
      <div className="cover-print">
        <AnimatePresence initial={false}>
          <motion.img
            className="cover-art"
            key={index}
            alt={cover.description}
            src={cover.url}
            fetchPriority="high"
            initial={{ opacity: 0, scale: 1.025 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
          />
        </AnimatePresence>
        <div className="logo">
          <Wordmark />
        </div>
        <div className="print-info">
          <div className="print-caption" aria-live="polite">
            <small>Frame 0{index + 1}</small>
            <h2>{cover.title}</h2>
            <span>{cover.caption}</span>
          </div>
          <div className="arrows">
            <button aria-label="Previous cover" onClick={() => turn(-1)}>
              <ArrowLeft size={19} />
            </button>
            <button aria-label="Next cover" onClick={() => turn(1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
      <section className="cover-sheet">
        <div className="sheet-head">
          <small>Prathamesh Nehete</small>
          <button
            aria-label="Switch theme"
            onClick={() => {
              localStorage.theme = light ? "dark" : "light";
              theme(!light);
            }}
          >
            {light ? <Moon size={20} /> : <Sun size={21} />}
          </button>
        </div>
        <motion.div
          className="cover-copy"
          initial={{ opacity: 0.55, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {children}
        </motion.div>
        <div className="sheet-end">
          <small>Random Frames</small>
          <span aria-hidden="true" />
          <small>35 mm</small>
        </div>
      </section>
    </main>
  );
}
