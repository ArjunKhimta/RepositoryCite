import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SIGNED_OUT } from "./support/accounts.js";
import { installFakeApi } from "./support/fakeApi.js";
import { renderApp } from "./support/renderApp.jsx";

describe("App", () => {
  it("shows the home page at the root", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Ask a Python repository anything. Every answer shows its lines.",
      }),
    ).toBeTruthy();
  });

  it("links the site name to the home page from other pages", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/privacy");

    expect(screen.getByRole("link", { name: "RepositoryCite" }).getAttribute("href")).toBe("/");
  });

  it("links the home page's logo to the top of the page", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    expect(
      screen.getByRole("link", { name: "RepositoryCite home" }).getAttribute("href"),
    ).toBe("#top");
  });

  it("shows a not found page for an unknown path", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/no-such-page");

    expect(screen.getByRole("heading", { name: "Page not found" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to the home page" }).getAttribute("href")).toBe(
      "/",
    );
  });
});
