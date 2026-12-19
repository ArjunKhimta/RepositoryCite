import { matchesMediaQuery } from "../hooks/useMediaQuery.js";
import { COARSE_POINTER_QUERY } from "../hooks/useMagnetic.js";

export const SPOTLIGHT_OFF_POSITION = "-999px";

export const spotlightHandlers = Object.freeze({
  onMouseMove(event) {
    if (matchesMediaQuery(COARSE_POINTER_QUERY)) {
      return;
    }
    const element = event.currentTarget;
    const box = element.getBoundingClientRect();
    element.style.setProperty("--mx", `${event.clientX - box.left}px`);
    element.style.setProperty("--my", `${event.clientY - box.top}px`);
  },
  onMouseLeave(event) {
    event.currentTarget.style.setProperty("--mx", SPOTLIGHT_OFF_POSITION);
    event.currentTarget.style.setProperty("--my", SPOTLIGHT_OFF_POSITION);
  },
});
