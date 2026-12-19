import { useCallback, useEffect, useRef, useState } from "react";

export const ACTIVE_STEP_ROOT_MARGIN = "-45% 0px -45% 0px";

export const STEP_INDEX_ATTRIBUTE = "data-step";

export default function useActiveStep() {
  const elements = useRef(new Map());
  const [activeIndex, setActiveIndex] = useState(0);

  const stepRef = useCallback(
    (index) => (element) => {
      if (element === null) {
        elements.current.delete(index);
      } else {
        elements.current.set(index, element);
      }
    },
    [],
  );

  useEffect(() => {
    if (typeof IntersectionObserver !== "function") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveIndex(Number(entry.target.getAttribute(STEP_INDEX_ATTRIBUTE)));
          }
        }
      },
      { rootMargin: ACTIVE_STEP_ROOT_MARGIN },
    );
    for (const element of elements.current.values()) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return { activeIndex, stepRef };
}
