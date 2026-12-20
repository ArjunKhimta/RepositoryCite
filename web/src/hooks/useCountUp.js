import { useEffect, useRef, useState } from "react";
import usePrefersReducedMotion from "./usePrefersReducedMotion.js";

export const COUNT_UP_MILLISECONDS = 900;

export function easeOutCubic(progress) {
  return 1 - Math.pow(1 - progress, 3);
}

export function countedValue(target, progress) {
  return Math.round(target * progress).toLocaleString("en-US");
}

export default function useCountUp(started) {
  const reducedMotion = usePrefersReducedMotion();
  const hasCounted = useRef(false);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (!started || hasCounted.current) {
      return undefined;
    }
    hasCounted.current = true;
    if (reducedMotion) {
      return undefined;
    }
    let frame = null;
    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = Math.min(1, (now - startTime) / COUNT_UP_MILLISECONDS);
      setProgress(easeOutCubic(elapsed));
      if (elapsed < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setProgress(1);
    };
  }, [started, reducedMotion]);

  if (reducedMotion) {
    return 1;
  }
  return progress;
}
