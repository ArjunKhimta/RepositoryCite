import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import MeasuredResults from "../src/home/MeasuredResults.jsx";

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
