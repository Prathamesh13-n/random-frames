import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useState, lazy, Suspense } from "react";
import { ArrowUpRight, ArrowRight, Eye, EyeOff } from "lucide-react";
import { db, message } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";
import JournalCover from "./layout/JournalCover";

const allowPreview = import.meta.env.DEV && !db;
const SampleJournal = import.meta.env.DEV
  ? lazy(() => import("../preview/SampleJournal"))
  : null;

function SignIn({ login, error, retry }) {
  const [busy, set] = useState(false),
    [issue, warn] = useState(""),
    [reveal, show] = useState(false);
  async function signIn(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    warn("");
    set(true);
    try {
      await login(form.get("email").trim(), form.get("password"));
    } catch (err) {
      warn(message(err));
    } finally {
      set(false);
    }
  }
  return (
    <>
      <small className="eyebrow">Private journal</small>
      <h1>
        Welcome{" "}
        <i>
          back<span>.</span>
        </i>
      </h1>
      <form className="login" onSubmit={signIn}>
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            placeholder="Email address"
          />
        </label>
        <label htmlFor="password">Password</label>
        <div className="password-input">
          <input
            id="password"
            name="password"
            type={reveal ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Password"
          />
          <button
            type="button"
            aria-label={reveal ? "Hide password" : "Show password"}
            onClick={() => show(!reveal)}
          >
            {reveal ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <button className="primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} <ArrowRight size={19} />
        </button>
        {(issue || error) && <p role="alert">{issue || error}</p>}
        {error && (
          <button type="button" onClick={retry}>
            Check session
          </button>
        )}
      </form>
    </>
  );
}

export default function ProtectedRoute({ children }) {
  const auth = useAuth(),
    loc = useLocation(),
    navigate = useNavigate();
  const [preview, setPreview] = useState(
    () => allowPreview && sessionStorage.getItem("journal.preview") === "open",
  );
  function changePreview(active) {
    if (active) sessionStorage.setItem("journal.preview", "open");
    else sessionStorage.removeItem("journal.preview");
    setPreview(active);
    navigate(active ? "/" : "/studio/login", { replace: true });
  }
  if (!auth.ready) return null;
  if (auth.user)
    return loc.pathname === "/studio/login" ? (
      <Navigate replace to={loc.state?.from || "/studio"} />
    ) : (
      children
    );
  if (allowPreview && preview && !loc.pathname.startsWith("/studio")) {
    return (
      <Suspense fallback={null}>
        <SampleJournal exit={() => changePreview(false)} />
      </Suspense>
    );
  }
  if (loc.pathname !== "/studio/login")
    return (
      <Navigate replace to="/studio/login" state={{ from: loc.pathname }} />
    );
  return (
    <JournalCover>
      {db ? (
        <SignIn {...auth} />
      ) : (
        <>
          <small className="eyebrow">A personal photo journal</small>
          <h1>
            Life through
            <br />
            <i>
              my lens<span>.</span>
            </i>
          </h1>
          <p className="cover-intro">
            Not every moment is planned. Some are just captured.
          </p>
          {allowPreview ? (
            <>
              <button className="primary" onClick={() => changePreview(true)}>
                Preview journal <ArrowUpRight size={19} />
              </button>
              <details className="setup">
                <summary>Connect Supabase</summary>
                <p>
                  Preview uses sample photos and any local preview album on this
                  computer. To open your private archive, add your Supabase
                  project settings to <code>frontend/.env.local</code> and
                  restart Vite. See the setup guide in README.md.
                </p>
              </details>
            </>
          ) : (
            <p className="setup" role="alert">
              Connect Supabase to enable owner sign-in.
            </p>
          )}
        </>
      )}
    </JournalCover>
  );
}
