// Run after uploading one test frame. Uses the browser's public API key only.
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
const env = process.env;
const url = env.VITE_SUPABASE_URL,
  key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
assert(url && key, "Configure .env.local first");
assert(
  key.startsWith("sb_publishable_") ||
    JSON.parse(Buffer.from(key.split(".")[1] || "", "base64url")).role ===
      "anon",
  "Only public keys are supported",
);
const client = () =>
  createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
const db = client();
const path = env.TEST_STORAGE_PATH;
assert(
  path && /^[\da-f-]+\/originals\/[\da-f-]+\.(jpg|png|webp)$/.test(path),
  "Set TEST_STORAGE_PATH to an existing test photo storage_path in .env.local",
);
for (const table of ["photos", "collections", "file_cleanup"]) {
  const { status, error, data } = await db.from(table).select("id").limit(1);
  assert(
    [401, 403].includes(status) && error?.code === "42501" && !data,
    "Expected anonymous permission denied for " + table,
  );
}
const storage = db.storage.from("random-frames");
const signed = await storage.createSignedUrl(path, 60);
assert(
  signed.error &&
    !signed.data &&
    [400, 401, 403, 404].includes(
      Number(signed.error.status ?? signed.error.statusCode),
    ),
  "Anonymous sign check did not return an access rejection",
);
const response = await fetch(storage.getPublicUrl(path).data.publicUrl);
assert(
  [400, 401, 403, 404].includes(response.status),
  "Check private bucket configuration",
);
console.log(
  "Anonymous database, signing and public object requests were denied. Confirm the same object opens as owner.",
);
