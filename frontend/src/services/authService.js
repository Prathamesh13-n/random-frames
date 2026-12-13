import { db, result } from "../lib/supabase";
export const login = (email, password) =>
  result(db.auth.signInWithPassword({ email, password }));
export const logout = () => result(db.auth.signOut({ scope: "local" }));
export const isOwner = () => result(db.rpc("is_journal_owner"));
