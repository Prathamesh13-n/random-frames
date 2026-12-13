export async function thumbnail(file) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"),
      ratio = Math.min(1, 960 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob?.type === "image/webp"
            ? resolve(blob)
            : reject(Error("Thumbnail creation failed.")),
        "image/webp",
        0.84,
      ),
    );
  } finally {
    image.close();
  }
}
