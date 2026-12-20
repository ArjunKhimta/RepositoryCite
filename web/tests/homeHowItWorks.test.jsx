import { act, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ACTIVE_STEP_ROOT_MARGIN } from "../src/hooks/useActiveStep.js";
import HowItWorks from "../src/home/HowItWorks.jsx";
import LatencyCard from "../src/home/LatencyCard.jsx";
import { PIPELINE_STEPS, RAG_INTRO } from "../src/home/homeContent.js";
import { formatDuration, formatMilliseconds, sharePercent } from "../src/home/pipeline.js";
import { CHUNK_POINTS, linksToNearest, nearestPointIndexes } from "../src/home/searchDiagram.js";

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

function observerOf(observers, predicate) {
  return observers.find((observer) => observer.elements.some(predicate));
}

function intersect(observer, element) {
  act(() => observer.callback([{ isIntersecting: true, target: element }]));
}

function stepRows(container) {
  return [...container.querySelectorAll(".home-step")];
}

describe("how an answer is made", () => {
  it("introduces retrieval-augmented generation under the heading", () => {
    render(<HowItWorks />);

    const section = document.getElementById("how");
    expect(section).toBeTruthy();
    expect(within(section).getByText("How an answer is made")).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "From a repository to a checked answer" }),
    ).toBeTruthy();
    expect(screen.getByText(RAG_INTRO)).toBeTruthy();
    expect(RAG_INTRO).toMatch(/^RepositoryCite uses retrieval-augmented generation \(RAG\)\./);
  });

  it("shows six numbered steps with their headings", () => {
    render(<HowItWorks />);

    expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual(
      ["Clone", "Chunk", "Embed", "Search", "Answer", "Check"],
    );
    expect(PIPELINE_STEPS.map((step) => step.number)).toEqual(["01", "02", "03", "04", "05", "06"]);
  });

  it("describes chunking as parsing into a syntax tree", () => {
    render(<HowItWorks />);

    expect(
      screen.getByText(
        "Tree-sitter parses every Python file into a syntax tree and splits it into one chunk per function or class, each keeping its file path and line range.",
      ),
    ).toBeTruthy();
  });

  it("gives the measured stages their timings and no others", () => {
    const { container } = render(<HowItWorks />);

    expect([...container.querySelectorAll(".home-metric")].map((chip) => chip.textContent)).toEqual([
      "embed question · 37 ms",
      "vector search · 73 ms",
      "answer model · 2.2 s",
    ]);
    const metricRows = stepRows(container).map((row) => row.querySelector(".home-metric") !== null);
    expect(metricRows).toEqual([false, false, true, true, true, false]);
  });

  it("starts with the first step active", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { container } = render(<HowItWorks />);

    expect(stepRows(container).map((row) => row.classList.contains("is-active"))).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
  });

  it("makes the step in the middle of the screen active", () => {
    const observers = installIntersectionObserver();
    const { container } = render(<HowItWorks />);
    const rows = stepRows(container);
    const stepObserver = observerOf(observers, (element) => element === rows[0]);
    expect(stepObserver.options).toEqual({ rootMargin: ACTIVE_STEP_ROOT_MARGIN });
    expect(ACTIVE_STEP_ROOT_MARGIN).toBe("-45% 0px -45% 0px");
    expect(stepObserver.elements).toEqual(rows);

    intersect(stepObserver, rows[3]);

    expect(rows.map((row) => row.classList.contains("is-active"))).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
    ]);
  });

  it("plays an illustration's entrance once it comes into view", () => {
    const observers = installIntersectionObserver();
    const { container } = render(<HowItWorks />);
    const illustration = container.querySelectorAll(".home-viz")[1];
    expect(illustration.classList.contains("is-revealed")).toBe(false);

    intersect(observerOf(observers, (element) => element === illustration), illustration);

    expect(illustration.classList.contains("is-revealed")).toBe(true);
    expect(container.querySelectorAll(".home-viz.is-revealed")).toHaveLength(1);
  });

  it("stops observing when the page is left", () => {
    const observers = installIntersectionObserver();
    const { unmount } = render(<HowItWorks />);

    unmount();

    for (const observer of observers) {
      expect(observer.disconnect).toHaveBeenCalled();
    }
  });
});

describe("pipeline illustrations", () => {
  function field(container, index) {
    return container.querySelectorAll(".home-field")[index];
  }

  it("clones a public, allowed repository at a tag and commit", () => {
    const { container } = render(<HowItWorks />);

    const clone = within(field(container, 0));
    expect(clone.getByText("github.com/pallets/flask")).toBeTruthy();
    expect(clone.getByText("tag 3.1.3 · 22d9247")).toBeTruthy();
    expect(clone.getByText("BSD-3-Clause · allowed")).toBeTruthy();
    expect(clone.getByText("public")).toBeTruthy();
    expect(clone.getByText("Git runs with no saved logins")).toBeTruthy();
  });

  it("splits sessions.py into chunks, marking the cited one", () => {
    const { container } = render(<HowItWorks />);

    const chunk = field(container, 1);
    expect(chunk.querySelector(".home-chunk-file").textContent).toBe("src/flask/sessions.py");
    expect([...chunk.querySelectorAll(".home-chunk-card")].map((card) => card.textContent)).toEqual([
      "SessionInterface.get_cookie_name",
      "SecureCookieSessionInterface.get_signing_serializer · 303–321",
      "SecureCookieSessionInterface.open_session",
      "SecureCookieSessionInterface.save_session",
    ]);
    expect(chunk.querySelectorAll(".home-chunk-card.is-cited")).toHaveLength(1);
  });

  it("places 22 points that pop in 25 ms apart", () => {
    const { container } = render(<HowItWorks />);

    const dots = [...field(container, 2).querySelectorAll(".home-dot")];
    expect(dots).toHaveLength(22);
    expect(dots[0].style.left).toBe("10%");
    expect(dots[0].style.top).toBe("22%");
    expect(dots.map((dot) => dot.style.animationDelay)).toEqual(
      CHUNK_POINTS.map((point, index) => `${index * 25}ms`),
    );
    expect(within(field(container, 2)).getByText(/Every chunk is a point/)).toBeTruthy();
  });

  it("links the question to its five nearest points", () => {
    const { container } = render(<HowItWorks />);

    const search = field(container, 3);
    const dots = [...search.querySelectorAll(".home-dot")];
    const nearDots = dots.flatMap((dot, index) => (dot.classList.contains("is-near") ? [index] : []));
    expect(nearDots.sort((first, second) => first - second)).toEqual([8, 9, 11, 20, 21]);
    const lines = [...search.querySelectorAll(".home-link-line")];
    expect(lines.map((line) => [line.style.width, line.style.transform])).toEqual([
      ["7.04%", "rotate(173.9deg)"],
      ["8.14%", "rotate(-10.6deg)"],
      ["9.22%", "rotate(-77.5deg)"],
      ["12.04%", "rotate(48.4deg)"],
      ["14.77%", "rotate(114.0deg)"],
    ]);
    const question = search.querySelector(".home-question-dot");
    expect([question.style.left, question.style.top]).toEqual(["64%", "46%"]);
  });

  it("measures distance with the field's 4:3 shape", () => {
    expect(nearestPointIndexes()).toEqual([20, 21, 9, 11, 8]);
    expect(linksToNearest()[4]).toEqual({ index: 8, lengthPercent: "14.77", angleDegrees: "114.0" });
  });

  it("shows the shortened answer with its citations", () => {
    const { container } = render(<HowItWorks />);

    const answer = field(container, 4).querySelector(".home-answer-card");
    expect([...answer.children].map((sentence) => sentence.textContent)).toEqual([
      "Flask gets a signing serializer by checking for an application secret key… 1 · 303–321",
      "It adds any fallback keys and the current secret key… 1 · 307–312",
      "The serializer uses a salt, a serializer, and signer keyword arguments… 1 · 315–320",
    ]);
  });

  it("checks each citation and stamps the answer shown", () => {
    const { container } = render(<HowItWorks />);

    const check = field(container, 5);
    expect([...check.querySelectorAll(".home-check-row")].map((row) => row.textContent)).toEqual([
      "1 · 303–321inside",
      "1 · 307–312inside",
      "1 · 315–320inside",
    ]);
    expect(check.querySelector(".home-shown-stamp").textContent).toBe("Shown to the reader");
  });

  it("hides decorative icons from screen readers", () => {
    const { container } = render(<HowItWorks />);

    for (const icon of container.querySelectorAll("svg")) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
    }
  });
});

describe("latency card", () => {
  it("formats the measured stage times", () => {
    expect(formatDuration(37)).toBe("37 ms");
    expect(formatDuration(2224)).toBe("2.2 s");
    expect(formatDuration(2366)).toBe("2.4 s");
    expect(formatMilliseconds(2224)).toBe("2,224 ms");
    expect([32, 37, 73].map(sharePercent)).toEqual(["1.35", "1.56", "3.09"]);
  });

  it("shows where 2.4 s of a question goes, with a text alternative for the bar", () => {
    render(<LatencyCard />);

    expect(
      screen.getByText(
        "Where 2.4 s of a question goes · medians of 5 questions, measured in the service",
      ),
    ).toBeTruthy();
    expect(screen.getByText("2.4 s")).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Checks 32 milliseconds, embed question 37 milliseconds, vector search 73 milliseconds, answer model 2,224 milliseconds",
    );
  });

  it("sizes the segments by their share and lets the answer fill the rest", () => {
    const { container } = render(<LatencyCard />);

    const segments = [...container.querySelectorAll(".home-segment")];
    expect(segments.map((segment) => segment.style.width)).toEqual(["1.35%", "1.56%", "3.09%", ""]);
    expect(segments[3].style.flex).toMatch(/^1/);
    expect(segments.map((segment) => segment.style.animationDelay)).toEqual([
      "0s",
      "0.1s",
      "0.2s",
      "0.3s",
    ]);
  });

  it("names each stage with its time in the legend", () => {
    const { container } = render(<LatencyCard />);

    expect([...container.querySelectorAll(".home-legend-item")].map((item) => item.textContent)).toEqual([
      "checks 32 ms",
      "embed question 37 ms",
      "vector search 73 ms",
      "answer model 2,224 ms",
    ]);
  });

  it("grows the bar once the card comes into view", () => {
    const observers = installIntersectionObserver();
    const { container } = render(<LatencyCard />);
    const card = container.querySelector(".home-latency");

    intersect(observers[0], card);

    expect(card.classList.contains("is-revealed")).toBe(true);
  });
});

describe("pipeline illustrations on narrow screens", () => {
  it("plots the dots of steps 03 and 04 in their own area, apart from the caption", () => {
    const { container } = render(<HowItWorks />);

    const fields = [...container.querySelectorAll(".home-field")];
    expect(fields.map((field) => field.classList.contains("home-field-plotted"))).toEqual([
      false,
      false,
      true,
      true,
      false,
      false,
    ]);
    for (const field of fields.slice(2, 4)) {
      const plot = field.querySelector(".home-field-plot");
      expect(plot.querySelectorAll(".home-dot")).toHaveLength(22);
      expect(plot.contains(field.querySelector(".home-field-caption"))).toBe(false);
    }
    expect(fields[3].querySelectorAll(".home-field-plot .home-link-line")).toHaveLength(5);
    expect(fields[3].querySelector(".home-field-plot .home-question-dot")).toBeTruthy();
  });
});

