import { readFile } from "node:fs/promises";
import { join } from "node:path";

const localHosts = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "::ffff:127.0.0.1",
]);

async function readAlbum(root) {
  const local = join(root, "raw", "preview-album.json");
  try {
    return JSON.parse(await readFile(local, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  // Fresh checkouts use only the five frames already in the repository.
  const shared = new Set([
    "beyond-0",
    "beyond-1",
    "beyond-3",
    "beyond-4",
    "beyond-5",
  ]);
  const catalog = JSON.parse(
    await readFile(join(root, "src/data/beyond.json"), "utf8"),
  );
  return {
    name: "Beyond the Code",
    date: "2026-12-11",
    photos: catalog.filter((photo) => shared.has(photo.asset)),
  };
}

// The Vite build, LAN sessions and Supabase sessions never serve this album.
export default function localPreviewAlbum() {
  return {
    name: "local-preview-album",
    apply: "serve",
    configureServer({ config, middlewares }) {
      if (
        config.mode !== "development" ||
        config.env.VITE_SUPABASE_URL ||
        !localHosts.has(config.server.host ?? "localhost")
      )
        return;
      middlewares.use("/__preview/album", async (req, res) => {
        const host = req.headers.host;
        if (
          req.method !== "POST" ||
          req.url !== "/" ||
          !localHosts.has(req.socket.remoteAddress) ||
          !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
          req.headers.origin !== "http://" + host ||
          req.headers["sec-fetch-site"] !== "same-origin" ||
          req.headers["x-journal-preview"] !== "local"
        ) {
          res.writeHead(403).end();
          return;
        }
        res.setHeader("Cache-Control", "private, no-store");
        res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
        res.setHeader("Content-Type", "application/json");
        try {
          const manifest = await readAlbum(config.root);
          const frames = await Promise.all(
            manifest.photos.map(async (photo) => {
              if (!/^beyond-\d+$/.test(photo.asset))
                throw Error("Unexpected preview file");
              const bytes = await readFile(
                join(config.root, "public", photo.asset + ".webp"),
              );
              return {
                ...photo,
                url: "data:image/webp;base64," + bytes.toString("base64"),
              };
            }),
          );
          res.end(JSON.stringify({ ...manifest, photos: frames }));
        } catch {
          res.writeHead(500).end();
        }
      });
    },
  };
}
