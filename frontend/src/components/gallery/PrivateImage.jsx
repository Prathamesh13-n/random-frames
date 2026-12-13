import { useEffect, useRef, useState } from "react";
import { sign } from "../../services/storageService";
export default function PrivateImage({ p, big }) {
  const ref = useRef(),
    [near, set] = useState(big || !!p.url),
    [src, show] = useState(null),
    [attempt, retry] = useState(0);
  const path = big ? p.storage_path : p.thumbnail_path || p.storage_path;
  useEffect(() => {
    if (near) return;
    if (!window.IntersectionObserver) {
      set(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) set(true);
      },
      { rootMargin: "400px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);
  useEffect(() => {
    if (!near || !path) return;
    let active = true;
    sign(path, attempt > 0)
      .then((url) => {
        if (active) show({ path, url });
      })
      .catch(() => {
        if (active) {
          if (!attempt) retry(1);
          else show({ path, url: "/fallback.svg" });
        }
      });
    return () => {
      active = false;
    };
  }, [near, path, attempt]);
  const url = p.url || (src?.path === path ? src.url : undefined);
  return (
    <img
      ref={ref}
      width={p.dims[0]}
      height={p.dims[1]}
      loading={big ? "eager" : "lazy"}
      decoding="async"
      alt={[p.title, p.description].filter(Boolean).join(" — ")}
      src={url}
      onError={() => {
        if (url === "/fallback.svg" || p.url) return;
        if (!attempt) retry(1);
        else show({ path, url: "/fallback.svg" });
      }}
    />
  );
}
