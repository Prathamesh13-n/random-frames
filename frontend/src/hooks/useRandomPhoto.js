import { useState } from "react";
export function useRandomPhoto(list) {
  const [index, set] = useState(() => Math.floor(Math.random() * list.length));
  const current = index % list.length || 0;
  function another() {
    if (list.length > 1)
      set(
        (current + 1 + Math.floor(Math.random() * (list.length - 1))) %
          list.length,
      );
  }
  return [current, another];
}
