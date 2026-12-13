export async function validate(file) {
  if (!file.size || file.size > 20 * 1024 ** 2)
    throw Error("Choose an image up to 20 MiB.");
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const match = (...bytes) => bytes.every((v, i) => b[i] === v);
  const type = match(255, 216, 255)
    ? "image/jpeg"
    : match(137, 80, 78, 71, 13, 10, 26, 10)
      ? "image/png"
      : match(82, 73, 70, 70) && String.fromCharCode(...b.slice(8)) === "WEBP"
        ? "image/webp"
        : "";
  if (!type || (file.type && type !== file.type))
    throw Error("Choose a valid JPEG, PNG or WebP image.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("Image could not be decoded.");
  }
  const { width, height } = bitmap;
  bitmap.close();
  return { dims: [width, height], type };
}
