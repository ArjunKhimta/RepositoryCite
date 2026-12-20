import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COUNT_UP_MILLISECONDS, countedValue, easeOutCubic } from "../src/hooks/useCountUp.js";
import MeasuredResults from "../src/home/MeasuredResults.jsx";
import {
  AnswerCoverage,
  MEASURED_RESULTS,
  coverageCounts,
  coverageOfEachQuestion,
  supportedPercent,
} from "../src/home/results.js";

afterEach(() => {
  vi.restoreAllMocks();
});

function installIntersectionObserver() {
  const observers = [];
  class FakeIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.elements = [];
      this.disconnect = vi.fn();
      observers.push(this);
    }
    observe(element) {
      this.elements.push(element);
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  return observers;
}

function installAnimationFrames() {
  const frames = new Map();
  let nextId = 1;
  vi.stubGlobal("requestAnimationFrame", (callback) => {
    const id = nextId;
    nextId += 1;
    frames.set(id, callback);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (id) => frames.delete(id));
  vi.spyOn(performance, "now").mockReturnValue(0);
  return {
    pending: () => frames.size,
    runAt(now) {
      const callbacks = [...frames.values()];
      frames.clear();
      act(() => callbacks.forEach((callback) => callback(now)));
    },
  };
}

function stubReducedMotion(reduced) {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: reduced && query === "(prefers-reduced-motion: reduce)",
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function revealGrid(observers, container) {
  const grid = container.querySelector(".home-results-grid");
  const gridObserver = observers.find((observer) => observer.elements.includes(grid));
  act(() => gridObserver.callback([{ isIntersecting: true, target: grid }]));
  return grid;
}

function shownNumbers(container) {
  return [...container.querySelectorAll(".home-tile-hero-number, .home-coverage-footer-number, .home-tile-number")].map(
    (number) => number.querySelector('[aria-hidden="true"]')?.textContent ?? number.textContent,
  );
}

const FINAL_NUMBERS = ["28 / 47", "41 / 47", "3 / 3", "113 / 114", "2,137", "2.4 s"];

describe("measured results data", () => {
  it("holds the figures from the saved vector runs", () => {
    expect(MEASURED_RESULTS).toMatchObject({
      answerableQuestions: 47,
      citedEveryDefinition: 28,
      citedAtLeastOne: 41,
      noAnswerQuestions: 3,
      correctlyRefused: 3,
      judgedSentences: 114,
      supportedSentences: 113,
      medianPromptTokens: 2137,
    });
    expect(MEASURED_RESULTS.measuredIn).toEqual([
      "eval/results/2026-10-06-1054-answers.md",
      "eval/results/2026-10-06-1101-faithfulness.md",
    ]);
  });

  it("splits the 47 questions into every, some, and none", () => {
    expect(coverageCounts()).toEqual({ every: 28, some: 13, none: 6 });
    const coverage = coverageOfEachQuestion();
    expect(coverage).toHaveLength(47);
    expect(coverage.filter((item) => item === AnswerCoverage.EVERY)).toHaveLength(28);
    expect(coverage.filter((item) => item === AnswerCoverage.SOME)).toHaveLength(13);
    expect(coverage.filter((item) => item === AnswerCoverage.NONE)).toHaveLength(6);
    expect(coverage.slice(27, 29)).toEqual(["every", "some"]);
    expect(coverage.slice(40, 42)).toEqual(["some", "none"]);
  });

  it("gives the supported share to one decimal", () => {
    expect(supportedPercent()).toBe("99.1");
  });
});

describe("measured results section", () => {
  it("has the heading, intro, and the note that no person checked the sentences", () => {
    render(<MeasuredResults />);

    expect(document.getElementById("results")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Measured, not claimed" })).toBeTruthy();
    expect(screen.getByText("not claimed").className).toBe("home-italic");
    expect(
      screen.getByText(
        "One run on 50 hand-checked questions about Flask 3.1.3, using the vector search setup the site runs.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Sentences were judged by Gemini and have not yet been checked by a person."),
    ).toBeTruthy();
  });

  it("shows every final figure before the grid is seen", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { container } = render(<MeasuredResults />);

    expect(shownNumbers(container)).toEqual(FINAL_NUMBERS);
  });

  it("labels each figure as the reference does", () => {
    render(<MeasuredResults />);

    for (const caption of [
      "answers cited every expected definition",
      "answers cited at least one expected definition",
      "questions with no answer in the code were refused",
      "answer sentences supported by their cited lines",
      "median prompt tokens per answer",
      "per question, summed from stage medians",
    ]) {
      expect(screen.getByText(caption)).toBeTruthy();
    }
    expect(screen.getByText("Not in the code").className).toBe("home-stamp");
  });

  it("draws one dot per question with a text alternative and a legend", () => {
    const { container } = render(<MeasuredResults />);

    const dots = screen.getByRole("img");
    expect(dots.getAttribute("aria-label")).toBe(
      "47 questions: 28 cited every expected definition, 13 cited some but not all, 6 cited none",
    );
    const questionDots = [...dots.children];
    expect(questionDots).toHaveLength(47);
    expect(questionDots.filter((dot) => dot.classList.contains("is-every"))).toHaveLength(28);
    expect(questionDots.filter((dot) => dot.classList.contains("is-some"))).toHaveLength(13);
    expect(questionDots.filter((dot) => dot.classList.contains("is-none"))).toHaveLength(6);
    expect(questionDots[0].style.animationDelay).toBe("0ms");
    expect(questionDots[46].style.animationDelay).toBe("828ms");
    expect([...container.querySelectorAll(".home-coverage-legend .home-legend-item")].map((item) => item.textContent)).toEqual([
      "every expected definition · 28",
      "some, not all · 13",
      "none · 6",
    ]);
  });

  it("fills the supported bar to 99.1%", () => {
    const { container } = render(<MeasuredResults />);

    expect(container.querySelector(".home-support-fill").style.width).toBe("99.1%");
  });

  it("gives each tile the reference's grid span and spotlight", () => {
    const { container } = render(<MeasuredResults />);

    const tiles = [...container.querySelectorAll(".home-tile")];
    expect(tiles.map((tile) => [...tile.classList].filter((name) => name !== "home-tile").join(" "))).toEqual([
      "home-tile-wide home-tile-dark spotlight",
      "home-tile-narrow spotlight",
      "home-tile-narrow spotlight",
      "home-tile-half spotlight",
      "home-tile-half home-tile-yellow spotlight",
    ]);
  });

  it("reads each counted figure to screen readers once, at its final value", () => {
    const observers = installIntersectionObserver();
    const frames = installAnimationFrames();
    stubReducedMotion(false);
    const { container } = render(<MeasuredResults />);
    revealGrid(observers, container);
    frames.runAt(COUNT_UP_MILLISECONDS / 2);

    const hiddenFinals = [...container.querySelectorAll(".home-tile-hero-number .visually-hidden, .home-tile-number .visually-hidden")].map(
      (element) => element.textContent,
    );
    expect(hiddenFinals).toEqual(["28 / 47", "3 / 3", "113 / 114", "2,137"]);
    expect(container.querySelector(".home-tile-hero-number [aria-hidden='true']").textContent).not.toBe("28 / 47");
  });
});

describe("count-up", () => {
  it("eases out over 900 ms and rounds to whole numbers with separators", () => {
    expect(COUNT_UP_MILLISECONDS).toBe(900);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(0.5)).toBe(0.875);
    expect(easeOutCubic(1)).toBe(1);
    expect(countedValue(2137, 1)).toBe("2,137");
    expect(countedValue(28, 0.875)).toBe("25");
    expect(countedValue(28, 0)).toBe("0");
  });

  it("counts up from zero once the grid is seen, then stops", () => {
    const observers = installIntersectionObserver();
    const frames = installAnimationFrames();
    stubReducedMotion(false);
    const { container } = render(<MeasuredResults />);
    const grid = revealGrid(observers, container);
    expect(grid.classList.contains("is-revealed")).toBe(true);

    frames.runAt(0);
    expect(shownNumbers(container)).toEqual(["0 / 47", "0 / 47", "0 / 3", "0 / 114", "0", "2.4 s"]);

    frames.runAt(450);
    expect(shownNumbers(container)).toEqual(["25 / 47", "36 / 47", "3 / 3", "99 / 114", "1,870", "2.4 s"]);

    frames.runAt(900);
    expect(shownNumbers(container)).toEqual(FINAL_NUMBERS);
    expect(frames.pending()).toBe(0);
  });

  it("shows the final figures at once under reduced motion", () => {
    const observers = installIntersectionObserver();
    const frames = installAnimationFrames();
    stubReducedMotion(true);
    const { container } = render(<MeasuredResults />);

    revealGrid(observers, container);

    expect(frames.pending()).toBe(0);
    expect(shownNumbers(container)).toEqual(FINAL_NUMBERS);
  });

  it("stops asking for frames when the page is left", () => {
    const observers = installIntersectionObserver();
    const frames = installAnimationFrames();
    stubReducedMotion(false);
    const { container, unmount } = render(<MeasuredResults />);
    revealGrid(observers, container);
    expect(frames.pending()).toBe(1);

    unmount();

    expect(frames.pending()).toBe(0);
  });
});
