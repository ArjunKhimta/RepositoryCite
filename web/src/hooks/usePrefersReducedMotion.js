import useMediaQuery, { matchesMediaQuery } from "./useMediaQuery.js";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return matchesMediaQuery(REDUCED_MOTION_QUERY);
}

export default function usePrefersReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}
