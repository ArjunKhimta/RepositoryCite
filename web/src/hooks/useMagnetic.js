import { useMemo } from "react";
import usePrefersReducedMotion from "./usePrefersReducedMotion.js";

export const COARSE_POINTER_QUERY = "(pointer: coarse)";

const HORIZONTAL_PULL = 0.22;

const VERTICAL_PULL = 0.3;

function isCoarsePointer() {
  if (typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(COARSE_POINTER_QUERY).matches;
}

export function magneticTransform(zoneBox, pointerX, pointerY) {
  const offsetX = pointerX - (zoneBox.left + zoneBox.width / 2);
  const offsetY = pointerY - (zoneBox.top + zoneBox.height / 2);
  const shiftX = (offsetX * HORIZONTAL_PULL).toFixed(1);
  const shiftY = (offsetY * VERTICAL_PULL).toFixed(1);
  return `translate(${shiftX}px, ${shiftY}px)`;
}

export default function useMagnetic() {
  const reducedMotion = usePrefersReducedMotion();

  return useMemo(
    () => ({
      onMouseMove(event) {
        const target = event.currentTarget.firstElementChild;
        if (reducedMotion || isCoarsePointer() || target === null) {
          return;
        }
        const zoneBox = event.currentTarget.getBoundingClientRect();
        target.style.transform = magneticTransform(zoneBox, event.clientX, event.clientY);
      },
      onMouseLeave(event) {
        const target = event.currentTarget.firstElementChild;
        if (target !== null) {
          target.style.transform = "";
        }
      },
    }),
    [reducedMotion],
  );
}
