import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SIGN_IN_PATH } from "../src/api/account.js";
import { REVEAL_THRESHOLD } from "../src/hooks/useReveal.js";
import { magneticTransform } from "../src/hooks/useMagnetic.js";
import {
  ASK_PLACEHOLDER,
  CHIP_QUESTIONS,
  EMPTY_QUESTION_MESSAGE,
  FINDING_REPOSITORY_MESSAGE,
  NARROW_ASK_PLACEHOLDER,
  NARROW_SCREEN_QUERY,
  SIGNED_OUT_ASK_NOTE,
} from "../src/home/homeContent.js";
import MagneticZone from "../src/home/MagneticZone.jsx";
import RevealHeading from "../src/home/RevealHeading.jsx";
import { SIGNED_IN, SIGNED_OUT } from "./support/accounts.js";
import { installFakeApi, jsonReply } from "./support/fakeApi.js";
import { renderApp } from "./support/renderApp.jsx";
import { indexingLink, readyLink } from "./support/repositories.js";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const COARSE_POINTER = "(pointer: coarse)";

function stubMediaQueries(matchingQueries) {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: matchingQueries.includes(query),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function addDemoTarget() {
  const demo = document.createElement("section");
  demo.id = "demo";
  demo.scrollIntoView = vi.fn();
  document.body.append(demo);
  return demo;
}

function askInput() {
  return screen.getByLabelText("Ask a question about the repository");
}

function askButton() {
  return screen.getByRole("button", { name: "Ask" });
}

afterEach(() => {
  document.getElementById("demo")?.remove();
});

describe("home page header", () => {
  it("links the page's sections and offers GitHub sign-in when signed out", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(within(navigation).getByRole("link", { name: "How it works" }).getAttribute("href")).toBe(
      "#how",
    );
    expect(within(navigation).getByRole("link", { name: "Results" }).getAttribute("href")).toBe(
      "#results",
    );
    expect(within(navigation).getByRole("link", { name: "Get started" }).getAttribute("href")).toBe(
      "#start",
    );
    const signIn = await within(navigation).findByRole("link", { name: "Sign in with GitHub" });
    expect(signIn.getAttribute("href")).toBe(SIGN_IN_PATH);
  });

  it("shows the signed-in person's links instead of sign-in", async () => {
    installFakeApi({ "GET /api/me": SIGNED_IN });

    renderApp("/");

    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(
      (await within(navigation).findByRole("link", { name: "Repositories" })).getAttribute("href"),
    ).toBe("/repositories");
    expect(within(navigation).getByRole("link", { name: "Conversations" }).getAttribute("href")).toBe(
      "/conversations",
    );
    expect(within(navigation).getByRole("link", { name: "octocat" }).getAttribute("href")).toBe(
      "/account",
    );
    expect(within(navigation).queryByRole("link", { name: "Sign in with GitHub" })).toBeNull();
  });

  it("keeps the sign-in button's full name when narrow screens show only \"Sign in\"", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    const navigation = screen.getByRole("navigation", { name: "Main" });
    const signIn = await within(navigation).findByRole("link", { name: "Sign in with GitHub" });
    expect(signIn.querySelector(".home-sign-in-detail").textContent).toBe("with GitHub");
  });

  it("writes the logo with its brackets", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    expect(screen.getByRole("link", { name: "RepositoryCite home" }).textContent).toBe(
      "[RepositoryCite]",
    );
  });
});

describe("home page notices", () => {
  it("leaves the notice strip empty when there is nothing to say", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    const { container } = renderApp("/");
    await screen.findAllByRole("link", { name: "Sign in with GitHub" });

    expect(container.querySelector(".home-notices").childElementCount).toBe(0);
  });

  it("shows a sign-in outcome in the strip", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    const { container } = renderApp("/?sign_in=denied");

    const strip = container.querySelector(".home-notices");
    expect(within(strip).getByRole("alert").textContent).toMatch(/Sign-in was cancelled/);
  });
});

describe("home page hero", () => {
  it("shows the headline, the eyebrow, and the introduction", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    expect(
      screen.getByText(
        "Retrieval-augmented generation · Python repositories · open-source code only",
      ),
    ).toBeTruthy();
    expect(screen.getByText("its lines.").className).toBe("home-marked");
    expect(screen.getByText(/indexes a public Python repository and answers/)).toBeTruthy();
  });

  it("asks for a question when the box is empty or only spaces, and clears it on typing", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });
    renderApp("/");

    await userEvent.click(askButton());
    expect(screen.getByRole("alert").textContent).toBe(EMPTY_QUESTION_MESSAGE);

    await userEvent.type(askInput(), "   ");
    expect(screen.queryByRole("alert")).toBeNull();

    await userEvent.click(askButton());
    expect(screen.getByRole("alert").textContent).toBe(EMPTY_QUESTION_MESSAGE);
  });

  it("moves focus to the box and links it to the message when the question is empty", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });
    renderApp("/");
    expect(askInput().getAttribute("aria-invalid")).toBe("false");
    expect(askInput().hasAttribute("aria-describedby")).toBe(false);

    await userEvent.click(askButton());

    expect(document.activeElement).toBe(askInput());
    expect(askInput().getAttribute("aria-invalid")).toBe("true");
    const describedBy = askInput().getAttribute("aria-describedby");
    expect(document.getElementById(describedBy).textContent).toBe(EMPTY_QUESTION_MESSAGE);

    await userEvent.type(askInput(), "W");
    expect(askInput().getAttribute("aria-invalid")).toBe("false");
    expect(askInput().hasAttribute("aria-describedby")).toBe(false);
  });

  it("shortens the placeholder on narrow screens", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });
    const { unmount } = renderApp("/");
    expect(askInput().getAttribute("placeholder")).toBe(ASK_PLACEHOLDER);
    unmount();

    stubMediaQueries([NARROW_SCREEN_QUERY]);
    renderApp("/");

    expect(askInput().getAttribute("placeholder")).toBe(NARROW_ASK_PLACEHOLDER);
  });

  it("puts a suggested question in the box and clears the message", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });
    renderApp("/");
    await userEvent.click(askButton());

    await userEvent.click(screen.getByRole("button", { name: CHIP_QUESTIONS[1] }));

    expect(askInput().value).toBe(CHIP_QUESTIONS[1]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("offers the three suggested questions", () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });

    renderApp("/");

    for (const question of CHIP_QUESTIONS) {
      expect(screen.getByRole("button", { name: question })).toBeTruthy();
    }
  });

  it("scrolls a signed-out visitor to the saved example and says why", async () => {
    installFakeApi({ "GET /api/me": SIGNED_OUT });
    const demo = addDemoTarget();
    renderApp("/");
    expect(await screen.findByText(SIGNED_OUT_ASK_NOTE)).toBeTruthy();

    await userEvent.type(askInput(), "Where are blueprints registered?");
    await userEvent.click(askButton());

    expect(demo.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  });

  it("jumps without smooth scrolling under reduced motion", async () => {
    stubMediaQueries([REDUCED_MOTION]);
    installFakeApi({ "GET /api/me": SIGNED_OUT });
    const demo = addDemoTarget();
    renderApp("/");

    await userEvent.click(screen.getByRole("button", { name: CHIP_QUESTIONS[0] }));
    await userEvent.click(askButton());

    expect(demo.scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  });

  it("does not show the signed-out note to a signed-in person", async () => {
    installFakeApi({ "GET /api/me": SIGNED_IN });

    renderApp("/");

    await screen.findByRole("link", { name: "octocat" });
    expect(screen.queryByText(SIGNED_OUT_ASK_NOTE)).toBeNull();
  });

  it("takes a signed-in person to ask Flask with the question filled in", async () => {
    const flask = readyLink({ id: "link-flask" });
    installFakeApi({
      "GET /api/me": SIGNED_IN,
      "GET /api/repositories": jsonReply(200, {
        repositories: [
          indexingLink({ id: "link-flask-main", repository: "pallets/flask", version: "main" }),
          flask,
        ],
      }),
      "GET /api/repositories/link-flask": jsonReply(200, flask),
    });
    renderApp("/");
    await screen.findByRole("link", { name: "octocat" });

    await userEvent.type(askInput(), "Where are blueprints registered?");
    await userEvent.click(askButton());

    expect(await screen.findByRole("heading", { name: "Ask about pallets/flask" })).toBeTruthy();
    expect(screen.getByLabelText("Your question").value).toBe("Where are blueprints registered?");
  });

  it("says it is finding the repository and holds the Ask button meanwhile", async () => {
    installFakeApi({
      "GET /api/me": SIGNED_IN,
      "GET /api/repositories": () => new Promise(() => {}),
    });
    const { container } = renderApp("/");
    await screen.findByRole("link", { name: "octocat" });
    expect(askButton().disabled).toBe(false);

    await userEvent.type(askInput(), "Where are blueprints registered?");
    await userEvent.click(askButton());

    expect(screen.getByRole("status").textContent).toBe(FINDING_REPOSITORY_MESSAGE);
    expect(askButton().disabled).toBe(true);
    expect(container.querySelector(".home-ask").getAttribute("aria-busy")).toBe("true");
  });

  it("takes a signed-in person without a ready Flask to their repositories", async () => {
    installFakeApi({
      "GET /api/me": SIGNED_IN,
      "GET /api/repositories": jsonReply(200, {
        repositories: [readyLink({ id: "link-jinja", repository: "pallets/jinja" })],
      }),
    });
    renderApp("/");
    await screen.findByRole("link", { name: "octocat" });

    await userEvent.type(askInput(), "Where are blueprints registered?");
    await userEvent.click(askButton());

    expect(await screen.findByRole("heading", { name: "Your repositories" })).toBeTruthy();
  });
});

describe("magnetic buttons", () => {
  const zoneBox = { left: 100, top: 50, width: 200, height: 60 };

  function renderMagnetic() {
    render(
      <MagneticZone>
        <button type="button" className="magnetic-target">
          Pull me
        </button>
      </MagneticZone>,
    );
    const button = screen.getByRole("button", { name: "Pull me" });
    const zone = button.parentElement;
    zone.getBoundingClientRect = () => zoneBox;
    return { button, zone };
  }

  function moveOver(zone, clientX, clientY) {
    zone.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, clientX, clientY }));
  }

  it("pulls the button toward the pointer by 0.22 across and 0.3 down", () => {
    expect(magneticTransform(zoneBox, 250, 100)).toBe("translate(11.0px, 6.0px)");
    expect(magneticTransform(zoneBox, 100, 50)).toBe("translate(-22.0px, -9.0px)");
  });

  it("moves the button on pointer movement and lets go when the pointer leaves", () => {
    stubMediaQueries([]);
    const { button, zone } = renderMagnetic();

    act(() => moveOver(zone, 250, 100));
    expect(button.style.transform).toBe("translate(11.0px, 6.0px)");

    act(() => zone.dispatchEvent(new MouseEvent("mouseout", { bubbles: true })));
    expect(button.style.transform).toBe("");
  });

  it.each([
    ["reduced motion", REDUCED_MOTION],
    ["a touch screen", COARSE_POINTER],
  ])("stays still under %s", (label, query) => {
    stubMediaQueries([query]);
    const { button, zone } = renderMagnetic();

    act(() => moveOver(zone, 250, 100));

    expect(button.style.transform).toBe("");
  });
});

describe("masked headline reveals", () => {
  function installIntersectionObserver() {
    const observers = [];
    class FakeIntersectionObserver {
      constructor(callback, options) {
        this.callback = callback;
        this.options = options;
        this.disconnect = vi.fn();
        observers.push(this);
      }
      observe(element) {
        this.element = element;
      }
    }
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    return observers;
  }

  it("shows the finished heading without the observer", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { container } = render(<RevealHeading as="h1" lines={["One.", "Two."]} />);

    expect(container.querySelectorAll(".is-revealed")).toHaveLength(0);
    expect(screen.getByRole("heading", { level: 1, name: "One. Two." })).toBeTruthy();
  });

  it("plays the rise once the heading comes into view, the second line delayed", () => {
    const observers = installIntersectionObserver();
    const { container } = render(<RevealHeading lines={["One.", "Two."]} />);
    const [observer] = observers;
    expect(observer.options).toEqual({ threshold: REVEAL_THRESHOLD });

    act(() => observer.callback([{ isIntersecting: true, target: observer.element }]));

    const lines = container.querySelectorAll(".reveal-line");
    expect(lines[0].className).toBe("reveal-line is-revealed");
    expect(lines[1].className).toBe("reveal-line is-second is-revealed");
    expect(observer.disconnect).toHaveBeenCalled();
  });

  it("stops observing when the page is left", () => {
    const observers = installIntersectionObserver();
    const { unmount } = render(<RevealHeading lines={["One."]} />);

    unmount();

    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
