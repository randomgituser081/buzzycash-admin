"use client";

import { useEffect, useState } from "react";

/** Returns `value` once it has stopped changing for `ms`, for search boxes. */
export function useDebounced<T>(value: T, ms = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/** Reads a starting value from the page URL once (e.g. /withdrawals?status=pending). */
export function useInitialParam(name: string, fallback = "") {
  const [value] = useState(() => {
    if (typeof window === "undefined") return fallback;
    return new URLSearchParams(window.location.search).get(name) ?? fallback;
  });
  return value;
}
