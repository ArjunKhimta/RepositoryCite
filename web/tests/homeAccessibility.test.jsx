import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SIGNED_IN, SIGNED_OUT } from "./support/accounts.js";
import { installFakeApi } from "./support/fakeApi.js";
import { renderApp } from "./support/renderApp.jsx";

async function renderSignedOutHome() {
  installFakeApi({ "GET /api/me": SIGNED_OUT });
  renderApp("/");
  await within(document.getElementById("start")).findByRole("link", { name: "Sign in with GitHub" });
}

describe("homepage structure", () => {
  it("has one H1, an H2 for the demo question and each section, and an H3 per step", async () => {
    await renderSignedOutHome();

    const headings = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(
      (heading) => `${heading.tagName} ${heading.textContent.trim()}`,
    );
    expect(headings).toEqual([
      "H1 Ask a Python repository anything. Every answer shows its lines.",
      "H2 How does Flask sign the session cookie with the secret key?",
      "H2 From a repository to a checked answer",
      "H3 Clone",
      "H3 Chunk",
      "H3 Embed",
      "H3 Search",
      "H3 Answer",
      "H3 Check",
      "H2 Measured, not claimed",
      "H2 Ask about your own repository",
    ]);
  });

  it("names each section after its heading, so screen readers can jump between them", async () => {
    await renderSignedOutHome();

    for (const name of [
      "Ask a Python repository anything. Every answer shows its lines.",
      "Example answer",
      "From a repository to a checked answer",
      "Measured, not claimed",
      "Ask about your own repository",
    ]) {
      expect(screen.getByRole("region", { name })).toBeTruthy();
    }
    expect(screen.getByRole("banner")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    expect(screen.getByRole("main")).toBeTruthy();
    expect(screen.getByRole("contentinfo")).toBeTruthy();
  });

  it("hides every icon from screen readers and gives both charts a text alternative", async () => {
    await renderSignedOutHome();

    for (const icon of document.querySelectorAll(".home svg")) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
    }
    const charts = screen.getAllByRole("img");
    expect(charts.map((chart) => chart.getAttribute("aria-label").split(":")[0].split(",")[0])).toEqual([
      "Checks 32 milliseconds",
      "47 questions",
    ]);
  });

  it("uses each ID once and no positive tab order", async () => {
    await renderSignedOutHome();

    const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const element of document.querySelectorAll("[tabindex]")) {
      expect(Number(element.getAttribute("tabindex"))).toBeLessThanOrEqual(0);
    }
  });

  it("gives the short standalone links the tap area", async () => {
    await renderSignedOutHome();

    for (const name of ["How it works", "Results", "Get started", "Open these lines on GitHub", "Privacy"]) {
      expect(screen.getByRole("link", { name }).classList.contains("home-tap-target")).toBe(true);
    }
  });

  it("keeps the signed-in visitor's login as the account link's name", async () => {
    installFakeApi({ "GET /api/me": SIGNED_IN });
    renderApp("/");

    const account = await screen.findByRole("link", { name: "octocat" });
    expect(account.getAttribute("href")).toBe("/account");
    expect(within(account).getByText("octocat").className).toBe("home-account-login");
    for (const name of ["Repositories", "Conversations"]) {
      expect(within(screen.getByRole("banner")).getByRole("link", { name }).classList.contains("home-tap-target")).toBe(true);
    }
  });
});
