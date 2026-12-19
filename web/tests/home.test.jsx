import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import AnswerPipeline from "../src/home/AnswerPipeline.jsx";
import MeasuredResults from "../src/home/MeasuredResults.jsx";

describe("how an answer is made", () => {
  it("starts on the answer stage and shows another stage when chosen", async () => {
    render(<AnswerPipeline />);

    expect(screen.getByRole("button", { name: "answer" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/Gemini writes the answer as sentences/)).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "chunk" }));

    expect(screen.getByText(/Tree-sitter parses each Python file/)).toBeTruthy();
    expect(screen.getByText("1,009")).toBeTruthy();
    expect(screen.queryByText(/Gemini writes the answer as sentences/)).toBeNull();
  });

  it("names every timed stage of a question with its measured time", () => {
    render(<AnswerPipeline />);

    const key = screen.getByRole("list");
    expect(within(key).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "checks 32 ms",
      "embed question 37 ms",
      "vector search 73 ms",
      "answer model 2,224 ms",
    ]);
    expect(screen.getByText(/Where 2.4 s of a question goes/)).toBeTruthy();
  });
});

describe("measured results", () => {
  it("shows the live setup first and the expanded setup when chosen", async () => {
    render(<MeasuredResults />);

    expect(screen.getByText("28 / 47")).toBeTruthy();
    expect(screen.getByText("113 / 114")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "+ callers and callees" }));

    expect(screen.getByText("27 / 47")).toBeTruthy();
    expect(screen.getByText("2,977")).toBeTruthy();
    expect(screen.queryByText("28 / 47")).toBeNull();
    expect(screen.getByText(/so the site leaves it off/)).toBeTruthy();
  });

  it("says the sentences have not been checked by a person", () => {
    render(<MeasuredResults />);

    expect(screen.getByText(/have not yet been checked by a person/)).toBeTruthy();
  });
});
