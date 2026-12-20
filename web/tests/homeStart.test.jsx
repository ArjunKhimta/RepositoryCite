import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SIGN_IN_PATH } from "../src/api/account.js";
import { START_NOTE, START_STEPS } from "../src/home/homeContent.js";
import { SIGNED_IN, SIGNED_OUT } from "./support/accounts.js";
import { installFakeApi, jsonReply } from "./support/fakeApi.js";
import { renderApp } from "./support/renderApp.jsx";

function startSection() {
  return document.getElementById("start");
}

describe("get started section", () => {
  it("is where the header's Get started link goes", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    await within(startSection()).findByRole("link", { name: "Sign in with GitHub" });
    expect(startSection()).toBeTruthy();
    expect(screen.getByRole("link", { name: "Get started" }).getAttribute("href")).toBe("#start");
  });

  it("asks about your own repository, with the words marked", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    const heading = await within(startSection()).findByRole("heading", { level: 2 });
    expect(heading.textContent).toBe("Ask about your own repository");
    expect(within(heading).getByText("your own").className).toBe("home-own");
  });

  it("lists the three steps in order", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    await within(startSection()).findByRole("link", { name: "Sign in with GitHub" });
    const items = within(startSection()).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(
      START_STEPS.map((step) => `${step.number}${step.text}`),
    );
    expect(START_STEPS.map((step) => step.text)).toEqual([
      "Sign in with GitHub. No permissions are requested, only your public profile.",
      "Add a public Python repository with an open-source license, at a tag, branch, or commit.",
      "Ask in plain English. Every answer links to the exact lines on GitHub.",
    ]);
  });

  it("offers sign-in, the free note, and the privacy page when signed out", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    const section = startSection();
    const signIn = await within(section).findByRole("link", { name: "Sign in with GitHub" });
    expect(signIn.getAttribute("href")).toBe(SIGN_IN_PATH);
    expect(signIn.className).toBe("magnetic-target home-start-button");
    expect(signIn.parentElement.classList.contains("magnetic-zone")).toBe(true);
    expect(within(section).getByText(START_NOTE)).toBeTruthy();
    expect(START_NOTE).toBe("Free · public repositories only");
    expect(
      within(section).getByRole("link", { name: "what is stored and who receives it" }).getAttribute("href"),
    ).toBe("/privacy");
  });

  it("sends a signed-in visitor to their repositories instead", async () => {
    installFakeApi({ "GET /api/me": SIGNED_IN });

    renderApp("/");

    const section = startSection();
    const goToRepositories = await within(section).findByRole("link", { name: "Go to your repositories" });
    expect(goToRepositories.getAttribute("href")).toBe("/repositories");
    expect(within(section).queryByRole("link", { name: "Sign in with GitHub" })).toBeNull();
    expect(within(section).queryByText(/Before signing in/)).toBeNull();
    expect(within(section).getByText(START_NOTE)).toBeTruthy();
  });

  it("offers no button while the server cannot say who is signed in", async () => {
    installFakeApi({ "GET /api/me": jsonReply(500, { error: "Something went wrong" }) });

    renderApp("/");

    await screen.findByText(/cannot be reached/);
    const section = startSection();
    expect(within(section).queryByRole("link", { name: "Sign in with GitHub" })).toBeNull();
    expect(within(section).queryByRole("link", { name: "Go to your repositories" })).toBeNull();
  });
});
