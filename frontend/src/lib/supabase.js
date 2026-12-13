import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;
function valid() {
  try {
    const endpoint = new URL(url);
    if (
      endpoint.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(endpoint.hostname)
    )
      return false;
    return (
      key.startsWith("sb_publishable_") ||
      JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))
        .role === "anon"
    );
  } catch {
    return false;
  }
}
export const db = valid()
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
export function message(e) {
  const s = e?.message || "";
  if (/quota|exceeded/i.test(s))
    return "Storage quota reached. Free some space and retry.";
  if (/network|fetch|timeout/i.test(s))
    return "Connection lost. Check your network and retry.";
  if (/jwt|expired|session/i.test(s)) return "Session expired. Sign in again.";
  if (/invalid login/i.test(s)) return "Incorrect email or password.";
  if (/row.level|permission/i.test(s))
    return "Access denied. Check the owner UUID and policies.";
  return s.length < 180 && !/https?:|token|bearer/i.test(s) && s
    ? s
    : "Request failed. Please retry.";
}
export async function result(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}
export async function pages(table, order) {
  const rows = [];
  for (;;) {
    const { data, error, count } = await db
      .from(table)
      .select("*", { count: "exact" })
      .order(order, { ascending: false })
      .order("id")
      .range(rows.length, rows.length + 199);
    if (error) throw error;
    rows.push(...data);
    if (!data.length || rows.length >= count) return rows;
  }
}
