import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CitationDemo, { DEFAULT_SENTENCE_INDEX, citationLabel } from "../src/home/CitationDemo.jsx";
import { EXAMPLE_ANSWER } from "../src/home/exampleAnswer.js";
import { SPOTLIGHT_OFF_POSITION, spotlightHandlers } from "../src/home/spotlight.js";

function citedLineNumbers(container) {
  return [...container.querySelectorAll(".home-code-line.is-cited .home-line-number")].map(
    (cell) => cell.textContent,
  );
}

function sentenceButton(pattern) {
  return screen.getByRole("button", { name: pattern });
}

function lineRange(first, last) {
  return Array.from({ length: last - first + 1 }, (unused, index) => String(first + index));
}

describe("citation demo", () => {
  it("is the example answer the ask box scrolls to", () => {
    render(<CitationDemo />);

    const section = screen.getByRole("region", { name: "Example answer" });
    expect(section.id).toBe("demo");
  });

  it("starts on the second sentence, with lines 307 to 312 lit", () => {
    const { container } = render(<CitationDemo />);

    expect(DEFAULT_SENTENCE_INDEX).toBe(1);
    expect(sentenceButton(/It adds any fallback keys/).getAttribute("aria-pressed")).toBe("true");
    expect(citedLineNumbers(container)).toEqual(lineRange(307, 312));
  });

  it("lights a sentence's lines when it is hovered, focused, or clicked", async () => {
    const { container } = render(<CitationDemo />);

    fireEvent.mouseEnter(sentenceButton(/Flask gets a signing serializer/));
    expect(citedLineNumbers(container)).toEqual(lineRange(303, 321));

    act(() => sentenceButton(/The serializer uses a salt/).focus());
    expect(citedLineNumbers(container)).toEqual(lineRange(315, 320));

    await userEvent.click(sentenceButton(/It adds any fallback keys/));
    expect(citedLineNumbers(container)).toEqual(lineRange(307, 312));
    expect(
      sentenceButton(/The serializer uses a salt/).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("reaches every sentence with the keyboard", async () => {
    const { container } = render(<CitationDemo />);

    await userEvent.tab();
    expect(document.activeElement).toBe(sentenceButton(/Flask gets a signing serializer/));
    expect(citedLineNumbers(container)).toEqual(lineRange(303, 321));
  });

  it("ends each sentence with its citation", () => {
    render(<CitationDemo />);

    expect(EXAMPLE_ANSWER.sentences.map(citationLabel)).toEqual([
      "1 · 303–321",
      "1 · 307–312",
      "1 · 315–320",
    ]);
    expect(screen.getByText("1 · 307–312").className).toBe("home-citation");
  });

  it("shows the real code with its real line numbers, an empty line kept as a space", () => {
    const { container } = render(<CitationDemo />);

    const lines = [...container.querySelectorAll(".home-code-line")];
    expect(lines).toHaveLength(19);
    expect(lines[0].textContent).toBe(
      "303    def get_signing_serializer(self, app: Flask) -> URLSafeTimedSerializer | None:",
    );
    expect(lines[3].textContent).toBe("306 ");
    expect(container.textContent).toContain('app.config["SECRET_KEY_FALLBACKS"]');
  });

  it("names the repository, commit, file, and the citation check", () => {
    render(<CitationDemo />);

    expect(screen.getByText("pallets/flask @ 22d9247 · BSD-3-Clause")).toBeTruthy();
    expect(
      screen.getByText("A saved answer from the evaluation · hover or tab through the sentences"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "src/flask/sessions.py · SecureCookieSessionInterface.get_signing_serializer",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Citations checked.").parentElement.textContent).toBe(
      "Citations checked. All 3 point inside the code this answer was given.",
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(EXAMPLE_ANSWER.question);
  });

  it("lets keyboard users scroll the code", () => {
    render(<CitationDemo />);

    const code = screen.getByRole("region", { name: "src/flask/sessions.py, lines 303 to 321" });
    expect(code.tabIndex).toBe(0);
  });

  it("links the license file and the cited lines at the indexed commit", () => {
    render(<CitationDemo />);

    expect(screen.getByRole("link", { name: "Read the license" }).getAttribute("href")).toBe(
      `https://github.com/pallets/flask/blob/${EXAMPLE_ANSWER.commitId}/LICENSE.txt`,
    );
    expect(
      screen.getByRole("link", { name: "Open these lines on GitHub" }).getAttribute("href"),
    ).toBe(
      `https://github.com/pallets/flask/blob/${EXAMPLE_ANSWER.commitId}/src/flask/sessions.py#L303-L321`,
    );
    expect(screen.getByText(/Flask 3.1.3, used under BSD-3-Clause./)).toBeTruthy();
  });

  it("keeps every citation inside the lines shown", () => {
    const numbers = EXAMPLE_ANSWER.lines.map((line) => line.number);

    for (const sentence of EXAMPLE_ANSWER.sentences) {
      expect(sentence.startLine).toBeGreaterThanOrEqual(numbers[0]);
      expect(sentence.endLine).toBeLessThanOrEqual(numbers.at(-1));
    }
  });
});

describe("spotlight", () => {
  function spotlightElement() {
    const element = document.createElement("div");
    element.getBoundingClientRect = () => ({ left: 40, top: 100, width: 300, height: 200 });
    return element;
  }

  function stubPointer(coarse) {
    vi.stubGlobal("matchMedia", (query) => ({
      matches: coarse && query === "(pointer: coarse)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  }

  it("follows the pointer inside the element and hides when it leaves", () => {
    stubPointer(false);
    const element = spotlightElement();

    spotlightHandlers.onMouseMove({ currentTarget: element, clientX: 140, clientY: 130 });
    expect(element.style.getPropertyValue("--mx")).toBe("100px");
    expect(element.style.getPropertyValue("--my")).toBe("30px");

    spotlightHandlers.onMouseLeave({ currentTarget: element });
    expect(element.style.getPropertyValue("--mx")).toBe(SPOTLIGHT_OFF_POSITION);
    expect(element.style.getPropertyValue("--my")).toBe(SPOTLIGHT_OFF_POSITION);
  });

  it("stays off on touch screens", () => {
    stubPointer(true);
    const element = spotlightElement();

    spotlightHandlers.onMouseMove({ currentTarget: element, clientX: 140, clientY: 130 });

    expect(element.style.getPropertyValue("--mx")).toBe("");
  });

  it("is on the code panel", () => {
    const { container } = render(<CitationDemo />);

    const panel = container.querySelector(".home-code-panel");
    expect(panel.classList.contains("spotlight")).toBe(true);
  });
});
