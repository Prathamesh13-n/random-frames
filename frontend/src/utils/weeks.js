// Capture dates are calendar days. Convert timestamp-only uploads to the
// browser's local day before doing week arithmetic in UTC (including DST).
function frameDay(p) {
  if (p.date) return p.date;
  if (!p.created_at) return null;
  const time = new Date(p.created_at);
  if (!Number.isFinite(+time)) return null;
  return new Date(+time - time.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
const weekRange = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});
export function groupWeeks(photos) {
  const weeks = new Map();
  for (const photo of photos) {
    const day = frameDay(photo);
    if (!day) continue;
    const monday = new Date(day + "T00:00:00Z");
    if (!Number.isFinite(+monday)) continue;
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
    const key = monday.toISOString().slice(0, 10);
    if (!weeks.has(key)) {
      const sunday = new Date(monday);
      sunday.setUTCDate(sunday.getUTCDate() + 6);
      weeks.set(key, {
        key,
        label: weekRange.formatRange(monday, sunday),
        photos: [],
      });
    }
    weeks.get(key).photos.push(photo);
  }
  const sorted = [...weeks.values()].sort((a, b) => b.key.localeCompare(a.key));
  for (const week of sorted) {
    week.photos.sort(
      (a, b) =>
        Number(!!b.favorite) - Number(!!a.favorite) ||
        frameDay(b).localeCompare(frameDay(a)),
    );
  }
  return sorted;
}
