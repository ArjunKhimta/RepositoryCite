import { useCallback, useSyncExternalStore } from "react";

function mediaQueryList(query) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(query);
}

export function matchesMediaQuery(query) {
  const list = mediaQueryList(query);
  return list === null ? false : list.matches;
}

export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = mediaQueryList(query);
      if (list === null || typeof list.addEventListener !== "function") {
        return () => {};
      }
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  const read = useCallback(() => matchesMediaQuery(query), [query]);

  return useSyncExternalStore(subscribe, read, () => false);
}
