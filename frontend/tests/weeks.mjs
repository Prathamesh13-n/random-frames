import assert from "node:assert/strict";
import { groupWeeks } from "../src/utils/weeks.js";
const frames = [
  { id: "sun", date: "2026-12-13" },
  { id: "mon", date: "2026-12-07", favorite: true },
  { id: "old", date: "2026-12-06" },
  { id: "new", date: "2026-12-14" },
  { id: "upload", created_at: new Date(2026, 11, 9, 23, 10).toISOString() },
  { id: "unspecified" },
];
const weeks = groupWeeks(frames);
assert.deepEqual(
  weeks.map((w) => w.key),
  ["2026-12-14", "2026-12-07", "2026-11-30"],
);
assert.deepEqual(
  weeks[1].photos.map((p) => p.id),
  ["mon", "sun", "upload"],
);
assert.equal(frames[0].id, "sun");
assert.equal(
  groupWeeks([{ date: "2027-01-01" }, { date: "2026-12-31" }]).length,
  1,
);
assert.equal(groupWeeks([]).length, 0);
console.log(
  "Week grouping, year boundary, favourites and upload fallback passed",
);
