// Local SDK contract test. No requests are sent to a Supabase project.
import { createServer } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
process.env.VITE_SUPABASE_URL = "https://journal.invalid";
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fixture";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5197 },
});
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const page = await browser.newPage();
page.setDefaultTimeout(6000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const user = {
  id: crypto.randomUUID(),
  aud: "authenticated",
  email: "owner@example.test",
};
const token =
  "e30." +
  Buffer.from(
    JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString("base64url") +
  ".ZmFrZQ";
const tables = { photos: [], collections: [], file_cleanup: [] };
const objects = new Set();
let authorized = false,
  failInsert = true,
  failDelete = false;
const fixture = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);
await page.route("https://journal.invalid/**", async (route) => {
  const req = route.request(),
    url = new URL(req.url()),
    path = url.pathname,
    method = req.method();
  const send = (json, headers = {}) => route.fulfill({ json, headers });
  if (path.endsWith("/token"))
    return send({
      access_token: token,
      refresh_token: "fixture",
      expires_in: 3600,
      token_type: "bearer",
      user,
    });
  if (path.endsWith("/user")) return send(user);
  if (path.endsWith("/logout")) return send({});
  if (path.endsWith("/is_journal_owner")) return send(authorized);
  if (path.startsWith("/storage/")) {
    if (method === "GET")
      return route.fulfill({ body: fixture, contentType: "image/png" });
    if (method === "DELETE") {
      if (failDelete) {
        failDelete = false;
        return route.fulfill({
          status: 400,
          json: { message: "temporary storage error" },
        });
      }
      req.postDataJSON().prefixes.forEach((x) => objects.delete(x));
      return send([]);
    }
    if (path.includes("/sign/"))
      return send({ signedURL: "/object/sign/image?token=fixture" });
    objects.add(path.split("/random-frames/")[1]);
    return send({ Key: path });
  }
  const name = path.split("/").pop(),
    list = tables[name];
  if (!list) throw Error(path);
  const id = url.searchParams.get("id")?.slice(3);
  const index = list.findIndex((x) => x.id === id);
  if (method === "GET" && id) return send(list.filter((x) => x.id === id));
  if (method === "POST" && name === "photos" && failInsert) {
    failInsert = false;
    return route.fulfill({ status: 400, json: { message: "failed insert" } });
  }
  if (method === "GET")
    return send(list, {
      "content-range": "0-" + list.length + "/" + list.length,
    });
  if (method === "POST") {
    const row = {
      id: crypto.randomUUID(),
      frame_number: list.length + 1,
      created_at: new Date().toISOString(),
      description: "",
      ...req.postDataJSON(),
    };
    list.unshift(row);
    return send(row);
  }
  if (method === "PATCH") {
    Object.assign(list[index], req.postDataJSON());
    return send(list[index]);
  }
  if (method === "DELETE") {
    const [p] = list.splice(index, 1);
    if (name === "photos")
      tables.file_cleanup.push({
        id,
        paths: [p.storage_path, p.thumbnail_path],
      });
    return send(p);
  }
  throw Error(method);
});
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first().click();
async function login() {
  await page.getByLabel("Email").fill(user.email);
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("test-only");
  await button("Show password");
  assert.equal(await password.getAttribute("type"), "text");
  await button("Hide password");
  assert.equal(await password.getAttribute("type"), "password");
  await button("Sign in");
}
const file = { name: "test.png", mimeType: "image/png", buffer: fixture };
try {
  for (const url of [
    "public/beyond-0.webp",
    "raw/btc0.webp",
    "src/data/beyond.json",
  ]) {
    const response = await page.request.get(base + url);
    assert(
      !response.ok() ||
        response.headers()["content-type"]?.includes("text/html"),
      "Legacy asset exposed",
    );
  }
  await page.goto(base + "studio/upload");
  await page.waitForURL("**/studio/login");
  assert.equal(
    await page.getByRole("button", { name: "Preview journal" }).count(),
    0,
  );
  await page.locator(".cover-art").waitFor();
  assert.equal(await page.locator("img:not(.cover-art)").count(), 0);
  assert.match(
    await page.locator(".cover-art").getAttribute("src"),
    /\/assets\/covers\/river\.webp/,
  );

  await login();
  await page.getByText(/does not own/).waitFor();
  authorized = true;
  await login();
  await page.waitForURL("**/studio/upload");
  await page
    .locator("input[type=file]")
    .setInputFiles([{ ...file, buffer: Buffer.from("invalid") }, file, file]);
  await page.getByText(/Choose a valid/).waitFor();
  await page.locator(".editor").nth(1).waitFor();
  await button("Upload photographs");
  await page.getByText(/1 of 2 uploaded/).waitFor();
  assert.equal(objects.size, 2);
  await button("Upload photographs");
  await page.getByText(/1 of 1 uploaded/).waitFor();
  assert.equal(objects.size, 4);
  await page.reload();
  await page.locator("input[type=file]").setInputFiles(file);
  await page.locator(".editor").waitFor();
  await button("Upload photographs");
  await page.getByText(/1 of 1 uploaded/).waitFor();
  await page.goto(base + "studio/collections");
  await page.getByPlaceholder("Collection name").fill("Walks");
  await button("Add collection");
  await page.getByText("Collection created.").waitFor();
  await page.goto(base + "studio/photos");
  await button("Edit");
  await page.getByLabel("Title", { exact: true }).fill("Beach");
  await page.locator(".editor select").selectOption({ label: "Walks" });
  await page.locator(".editor input[type=checkbox]").first().check();
  await button("Save");
  await page.getByText("Photograph saved.").waitFor();
  await page.goto(base + "gallery");
  await page.getByRole("searchbox").fill("Beach");
  await button("Featured");
  await page.locator(".tile").click();
  await button("Favourite");
  await page.waitForSelector("button[aria-label=Favourite][aria-pressed=true]");
  await button("Close");
  await page.goto(base);
  await page.locator(".surprise .tile").waitFor();
  const before = await page.locator(".surprise small").first().textContent();
  await button("Another Frame");
  await page.waitForFunction(
    (before) =>
      document.querySelector(".surprise small")?.textContent !== before,
    before,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "collections/" + tables.collections[0].id);
  await page.locator(".tile").waitFor();
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  // A mixed-aspect album should fill both phone columns in date order,
  // without moving the first photos when the next batch appears.
  const originalRows = tables.photos;
  tables.photos = Array.from({ length: 30 }, (_, i) => ({
    ...originalRows[0],
    id: crypto.randomUUID(),
    title: "Mobile " + i,
    frame_number: 100 - i,
    width: 600,
    height: i % 2 === 0 ? 400 : 900,
    is_favourite: false,
    category: i % 2 === 0 ? "Landscape" : "Portrait",
  }));
  await page.goto(base + "gallery");
  const feed = page.locator(".phone-feed");
  const frames = feed.locator(".phone-frame");
  await frames.first().waitFor();
  const positions = () =>
    frames.evaluateAll((cards) =>
      cards.map((card) => [
        card.offsetLeft,
        card.offsetTop,
        card.offsetWidth,
        card.offsetHeight,
      ]),
    );
  const firstPage = await positions();
  assert.equal(firstPage.length, 24);
  assert(firstPage[0][0] < firstPage[1][0]);
  assert.equal(firstPage[0][1], firstPage[1][1]);
  assert(firstPage[2][1] < firstPage[1][1] + firstPage[1][3]);
  await button("Favourite Mobile 0");
  await button("Favourites");
  assert.equal(await frames.count(), 1);
  await button("All");
  await button("Filter and sort");
  await page.getByLabel("Category", { exact: true }).selectOption("Portrait");
  assert.equal(await frames.count(), 15);
  await button("Clear filters");
  await button("Filter and sort");
  await button("Show grid");
  const square = await frames.first().locator(".crop").boundingBox();
  assert(Math.abs(square.width - square.height) < 1);
  await button("Show masonry");
  await button("View Mobile 0");
  await button("Next");
  await page
    .locator("dialog h3")
    .getByText("Mobile 1", { exact: true })
    .waitFor();
  await button("Close");
  await page
    .getByRole("button", { name: "Load more" })
    .scrollIntoViewIfNeeded();
  await frames.nth(29).waitFor({ state: "attached" });
  assert.deepEqual((await positions()).slice(0, 24), firstPage);
  tables.photos = originalRows;
  await page.goto(base + "studio/photos");
  page.on("dialog", (d) => d.accept());
  failDelete = true;
  await button("Delete");
  await page.getByText("Photograph removed.").waitFor();
  await button("Retry cleanup");
  await page.getByText("Retry cleanup").waitFor({ state: "hidden" });
  assert.equal(objects.size, 4);
  await button("Sign out");
  await page.waitForURL("**/studio/login");
  assert.deepEqual(errors, []);
  console.log(
    "Simulated auth, uploads, refresh, album, edit, favourite, featured, filter, random, mobile, deletion and logout passed",
  );
} catch (e) {
  console.error(errors, (await page.locator("body").innerText()).slice(0, 400));
  throw e;
} finally {
  await browser.close();
  await server.close();
}
