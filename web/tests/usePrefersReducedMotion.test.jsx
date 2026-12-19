import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import usePrefersReducedMotion, {
  REDUCED_MOTION_QUERY,
} from "../src/hooks/usePrefersReducedMotion.js";

function createMediaList(initiallyMatches) {
  const listeners = new Set();
  const list = {
    matches: initiallyMatches,
    addEventListener: vi.fn((type, listener) => listeners.add(listener)),
    removeEventListener: vi.fn((type, listener) => listeners.delete(listener)),
    change(matches) {
      list.matches = matches;
      for (const listener of listeners) {
        listener({ matches });
      }
    },
    listenerCount: () => listeners.size,
  };
  return list;
}

function MotionSetting() {
  const reduced = usePrefersReducedMotion();
  return <p>{reduced ? "reduced" : "full"}</p>;
}

describe("usePrefersReducedMotion", () => {
  it("reads the visitor's setting", () => {
    const list = createMediaList(true);
    const matchMedia = vi.fn(() => list);
    vi.stubGlobal("matchMedia", matchMedia);

    render(<MotionSetting />);

    expect(screen.getByText("reduced")).toBeTruthy();
    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
  });

  it("follows a change made while the page is open", () => {
    const list = createMediaList(false);
    vi.stubGlobal("matchMedia", () => list);
    render(<MotionSetting />);

    act(() => list.change(true));

    expect(screen.getByText("reduced")).toBeTruthy();
  });

  it("stops listening when the page is left", () => {
    const list = createMediaList(false);
    vi.stubGlobal("matchMedia", () => list);
    const { unmount } = render(<MotionSetting />);

    unmount();

    expect(list.listenerCount()).toBe(0);
  });

  it("assumes full motion where the browser cannot say", () => {
    vi.stubGlobal("matchMedia", undefined);

    render(<MotionSetting />);

    expect(screen.getByText("full")).toBeTruthy();
  });
});
