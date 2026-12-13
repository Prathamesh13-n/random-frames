import { createContext, useEffect, useState } from "react";
import { db, message } from "../lib/supabase";
import { login, logout, isOwner } from "../services/authService";
import { clearLinks } from "../services/storageService";
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, set] = useState(null),
    [ready, finish] = useState(!db),
    [error, warn] = useState(""),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (!db) return;
    let generation = 0,
      timer;
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((event, session) => {
      const seq = ++generation;
      clearTimeout(timer);
      if (!session) {
        clearLinks();
        set(null);
        finish(true);
        if (event === "SIGNED_OUT") warn("Signed out. Sign in to continue.");
        return;
      }
      timer = setTimeout(async () => {
        try {
          const allowed = await isOwner();
          if (seq !== generation) return;
          if (!allowed) {
            await logout();
            throw Error("This account does not own the journal.");
          }
          set(session.user);
          warn("");
        } catch (e) {
          if (seq === generation || e.message?.startsWith("This account")) {
            set(null);
            clearLinks();
            warn(message(e));
          }
        } finally {
          if (seq === generation) finish(true);
        }
      }, 0);
    });
    return () => {
      generation++;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [attempt]);
  async function signOut() {
    try {
      await logout();
    } catch (e) {
      warn(message(e));
      window.alert("Sign out failed. " + message(e));
    }
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        error,
        signOut,
        login,
        retry: () => retry((x) => x + 1),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
