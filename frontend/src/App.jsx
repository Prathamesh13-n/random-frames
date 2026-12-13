import { useState, useLayoutEffect, useEffect, useRef } from "react";
import { Routes, Route, NavLink, Link, useLocation } from "react-router-dom";
import Wordmark from "./components/layout/Wordmark";
import { LogOut, Shuffle, Sun, Moon, LockKeyhole, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";
import Collections from "./pages/Collections";
import FilmRoll from "./pages/FilmRoll";
import Studio from "./pages/studio/Studio";
import Viewer from "./components/gallery/Viewer";
import { Pic } from "./components/gallery/Photo";
import { useJournal } from "./context/Journal";
function Logo() {
  return (
    <Link to="/" className="logo">
      <Wordmark />
    </Link>
  );
}
export default function App() {
  const { pathname } = useLocation(),
    [light, toggle] = useState(localStorage.theme === "light"),
    [menu, set] = useState(false);
  const [last, remember] = useState(null);
  const { visible, open, exitPreview } = useJournal();
  const menuButton = useRef(null);
  useEffect(() => {
    if (!menu) return;
    function dismiss(e) {
      if (e.key === "Escape") {
        set(false);
        menuButton.current?.focus();
      }
      if (e.type === "pointerdown" && !e.target.closest("header")) set(false);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [menu]);
  const links = Object.entries({
    "/": "Home",
    "/gallery": "Gallery",
    "/film-roll": "Film Roll",
    "/collections": "Collections",
    "/about": "About",
  }).map(([to, label]) => (
    <NavLink key={to} to={to} onClick={() => set(false)}>
      {label}
    </NavLink>
  ));
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    set(false);
    open(null);
  }, [pathname]);
  return (
    <motion.div
      className={light ? "light" : ""}
      animate={{ backgroundColor: light ? "#F1EEE6" : "#141413" }}
    >
      <header className={pathname === "/" && visible.length ? "over" : ""}>
        <Logo />
        <nav>{links}</nav>
        <div className="actions">
          <button
            className="random"
            disabled={!visible.length}
            aria-label="Random Frame"
            onClick={() => {
              set(false);
              const pool =
                visible.length > 1
                  ? visible.filter((p) => p.id !== last)
                  : visible;
              const id = pool[Math.floor(Math.random() * pool.length)].id;
              remember(id);
              open({ id, list: visible });
            }}
          >
            <Shuffle size={16} />
            <span>Random Frame</span>
          </button>
          <button
            aria-label="Switch theme"
            onClick={() => {
              localStorage.theme = light ? "dark" : "light";
              toggle(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          {exitPreview ? (
            <button
              aria-label="Exit preview"
              title="Exit local preview"
              onClick={exitPreview}
            >
              <LogOut size={18} />
            </button>
          ) : (
            <Link aria-label="Studio" to="/studio">
              <LockKeyhole size={17} />
            </Link>
          )}
          <button
            className="mobile"
            ref={menuButton}
            aria-controls="menu-links"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => set(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.aside
              id="menu-links"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {links}
              <small>
                {exitPreview ? "Local preview" : "Private journal"} · Prathamesh
                Nehete
              </small>
            </motion.aside>
          )}
        </AnimatePresence>
      </header>
      <motion.main
        key={pathname}
        initial={{ opacity: 0.75 }}
        animate={{ opacity: 1 }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/collections/:id" element={<Gallery />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/film-roll" element={<FilmRoll />} />
          <Route
            path="/about"
            element={
              <section className="about">
                <div>
                  <small className="eyebrow">Prathamesh Nehete</small>
                  <h1>
                    The person <i>behind the frames.</i>
                  </h1>
                  <p>
                    Random Frames is my little corner of the internet, where I
                    collect moments that might otherwise be forgotten. There is
                    no specific theme, perfect composition or planned story.
                    Just life as I see it, one frame at a time.
                  </p>
                  <p>
                    I keep coming back to quiet streets, changing skies and the
                    little rituals between trips.
                  </p>
                  <em>Life, captured without a plan.</em>
                </div>
                {visible.length > 0 && (
                  <figure>
                    <Pic
                      p={
                        visible.find(
                          (p) => p.category.toLowerCase() === "portrait",
                        ) || visible[0]
                      }
                    />
                  </figure>
                )}
              </section>
            }
          />
          {!exitPreview && <Route path="/studio/*" element={<Studio />} />}
          <Route
            path="*"
            element={
              <section>
                <Link to="/">Return home</Link>
              </section>
            }
          />
        </Routes>
      </motion.main>
      <footer>
        <div>
          <Logo />
          <p>A little collection of everything.</p>
        </div>
        <nav>{links}</nav>
        {exitPreview ? (
          <button className="exit-preview" onClick={exitPreview}>
            Exit local preview <LogOut size={15} />
          </button>
        ) : (
          <small>© 2026 Prathamesh Nehete</small>
        )}
      </footer>
      <AnimatePresence>
        <Viewer />
      </AnimatePresence>
    </motion.div>
  );
}
