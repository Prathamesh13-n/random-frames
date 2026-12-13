import { validate } from "./imageValidation";
export async function prepare(file) {
  const { dims, type } = await validate(file);
  let camera = "",
    date = "";
  if (type === "image/jpeg") {
    try {
      const { default: exifr } = await import("exifr");
      const info = await exifr.parse(file, {
        gps: false,
        pick: ["Model", "DateTimeOriginal"],
      });
      camera = String(info?.Model || "").trim();
      const d = info?.DateTimeOriginal;
      if (d instanceof Date && !isNaN(d))
        date = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 10);
    } catch {
      /* EXIF is optional. */
    }
  }
  return {
    id: crypto.randomUUID(),
    file,
    type,
    dims,
    url: URL.createObjectURL(file),
    title: file.name.replace(/\.[^.]+$/, "").slice(0, 250),
    description: "",
    album: "",
    category: "",
    tags: "",
    camera,
    date,
    location: "",
    favorite: false,
    featured: false,
  };
}
