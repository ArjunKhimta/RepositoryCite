import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

function readWebFile(relativePath) {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

const homeStyles = readWebFile("src/home/home.css");
const fontImports = readWebFile("src/home/fonts.js");
const packageFile = JSON.parse(readWebFile("package.json"));

const DESIGN_TOKENS = {
  "--paper": "#f7f5f0",
  "--card": "#fffdf8",
  "--ink": "#1f1d18",
  "--cobalt": "#2b5bff",
  "--cobalt-hover": "#1a3fd1",
  "--highlight": "#ffd84a",
  "--highlight-soft": "#fff1bd",
  "--highlight-edge": "#e8c84a",
  "--highlight-ink": "#3d2f00",
  "--green-bg": "#dff3e8",
  "--green-ink": "#0d5c39",
  "--blue-bg": "#e8eeff",
  "--blue-ink": "#1a3aa8",
  "--line": "#dcd8cf",
  "--line-soft": "#e6e2d9",
  "--divider": "#e3dfd6",
  "--field": "#f1eee6",
  "--pill": "#ebe7de",
  "--text-2": "#4f4a42",
  "--text-mono": "#5f5a51",
  "--text-inactive": "#6b665d",
  "--text-caption": "#3f3b34",
  "--dot": "#bdb6a8",
  "--code-text": "#eeeae0",
  "--code-meta": "#c2bcae",
  "--code-line-no": "#8f897c",
  "--code-line-no-hl": "#5c4a00",
  "--code-border": "#36332c",
  "--dark-text": "#f4f1ea",
  "--dark-text-2": "#e4dfd3",
  "--dark-text-3": "#d9d3c6",
  "--dark-muted": "#cfc9bd",
  "--dark-border": "#3a372f",
  "--header-bg": "rgba(247, 245, 240, 0.78)",
  "--header-border": "rgba(31, 29, 24, 0.1)",
};

function tokenBlock() {
  const start = homeStyles.indexOf(":root:has(.home)");
  const end = homeStyles.indexOf("}", start);
  return homeStyles.slice(start, end);
}

function stylesOutsideTokenBlock() {
  const block = tokenBlock();
  return homeStyles.replace(block, "");
}

function declaredValue(name) {
  const match = tokenBlock().match(new RegExp(`\\s${name}:\\s*([^;]+);`));
  return match === null ? null : match[1].trim();
}

describe("homepage design tokens", () => {
  it.each(Object.entries(DESIGN_TOKENS))("declares %s as %s", (name, value) => {
    expect(declaredValue(name)).toBe(value);
  });

  it("keeps every colour value in the token block", () => {
    const outside = stylesOutsideTokenBlock();

    expect(outside).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(outside).not.toMatch(/rgba?\(/);
  });

  it("applies the tokens only while the homepage is shown", () => {
    const selectors = homeStyles.match(/^[^\s@}][^{]*\{/gm).map((rule) => rule.trim());

    for (const selector of selectors) {
      expect(selector).toMatch(/\.home|^(from|to)\b/);
    }
  });
});

describe("homepage reduced motion", () => {
  it("turns off every animation and transition inside the homepage only", () => {
    const reducedMotion = homeStyles.slice(homeStyles.indexOf("@media (prefers-reduced-motion: reduce)"));

    expect(reducedMotion).toContain(".home *,");
    expect(reducedMotion).toContain(".home *::before,");
    expect(reducedMotion).toContain(".home *::after");
    expect(reducedMotion).toContain("animation: none !important;");
    expect(reducedMotion).toContain("transition: none !important;");
  });
});

describe("homepage fonts", () => {
  it("loads only the weights the design uses", () => {
    const imported = [...fontImports.matchAll(/import "([^"]+)";/g)].map((match) => match[1]);

    expect(imported).toEqual([
      "@fontsource/instrument-serif/latin-400.css",
      "@fontsource/instrument-serif/latin-400-italic.css",
      "@fontsource/inter/latin-400.css",
      "@fontsource/inter/latin-500.css",
      "@fontsource/inter/latin-600.css",
      "@fontsource/jetbrains-mono/latin-400.css",
      "@fontsource/jetbrains-mono/latin-500.css",
    ]);
  });

  it("pins each font package to an exact version", () => {
    for (const name of [
      "@fontsource/instrument-serif",
      "@fontsource/inter",
      "@fontsource/jetbrains-mono",
    ]) {
      expect(packageFile.dependencies[name]).toMatch(/^\d+\.\d+\.\d+$/);
    }
  });

  it("names the self-hosted families first in each font stack", () => {
    expect(declaredValue("--home-serif")).toBe(
      '"Instrument Serif", "Instrument Serif Fallback", Georgia, serif',
    );
    expect(declaredValue("--home-sans")).toBe('Inter, "Inter Fallback", system-ui, sans-serif');
    expect(declaredValue("--home-mono")).toBe('"JetBrains Mono", monospace');
  });
});

describe("homepage narrow screens", () => {
  function mediaBlock(query) {
    const start = homeStyles.indexOf(`@media ${query}`);
    const end = homeStyles.indexOf("\n}\n", start);
    return homeStyles.slice(start, end);
  }

  it("left-aligns chip text at 900px and below", () => {
    expect(mediaBlock("(max-width: 900px)")).toMatch(/\.home-chip \{\s*text-align: left;/);
  });

  it("hides \"with GitHub\" visually, not from screen readers, at 480px and below", () => {
    const narrow = mediaBlock("(max-width: 480px)");

    expect(narrow).toContain(".home-sign-in-detail");
    expect(narrow).toContain("clip: rect(0 0 0 0);");
    expect(narrow).not.toContain("display: none");
  });
});

describe("homepage spotlight colours", () => {
  function ruleBody(selector) {
    const start = homeStyles.indexOf(`${selector} {`);
    return homeStyles.slice(start, homeStyles.indexOf("}", start));
  }

  it("matches the reference's glow and wash values", () => {
    expect(declaredValue("--wash-yellow")).toBe("rgba(255, 216, 74, 0.07)");
    expect(declaredValue("--wash-yellow-strong")).toBe("rgba(255, 216, 74, 0.08)");
    expect(declaredValue("--wash-cobalt")).toBe("rgba(43, 91, 255, 0.06)");
    expect(declaredValue("--wash-ink")).toBe("rgba(31, 29, 24, 0.05)");
  });

  it("gives the code panel a yellow glow and wash", () => {
    const panel = ruleBody(".home .home-code-panel");

    expect(panel).toContain("--glow: var(--highlight);");
    expect(panel).toContain("--wash: var(--wash-yellow);");
  });
});

describe("homepage narrow-screen rules", () => {
  function ruleBody(selector) {
    const start = homeStyles.indexOf(`${selector} {`);
    return homeStyles.slice(start, homeStyles.indexOf("}", start));
  }

  it("lets the code caption and chunk names wrap anywhere", () => {
    expect(ruleBody(".home .home-code-caption")).toContain("overflow-wrap: anywhere;");
    expect(ruleBody(".home .home-chunk-card")).toContain("overflow-wrap: anywhere;");
  });

  it("moves the dot captions below a 4:3 plot when the illustration is narrow", () => {
    expect(ruleBody(".home .home-viz")).toContain("container-type: inline-size;");
    const narrow = homeStyles.slice(homeStyles.indexOf("@container (max-width: 520px)"));
    expect(narrow).toMatch(/\.home \.home-field-plotted \{[^}]*aspect-ratio: auto;/);
    expect(narrow).toMatch(/\.home-field-plotted \.home-field-plot \{[^}]*position: relative;[^}]*aspect-ratio: 4 \/ 3;/);
    expect(narrow).toMatch(/\.home-field-plotted \.home-field-caption \{[^}]*position: static;/);
  });
});


describe("homepage contrast", () => {
  const tokenValues = Object.fromEntries(
    [...homeStyles.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6});/gi)].map((match) => [match[1], match[2]]),
  );

  function relativeLuminance(hex) {
    const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255);
    const linear = channels.map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function contrastRatio(foreground, background) {
    const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
    const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
    return (lighter + 0.05) / (darker + 0.05);
  }

  const TEXT_PAIRS = [
    ["--text-2", "--paper", "header links and section intros"],
    ["--ink", "--highlight", "logo brackets, cited lines, and the yellow tile"],
    ["--white", "--cobalt", "hero text, chips, and the sign-in buttons"],
    ["--cobalt", "--card", "notice buttons and demo links"],
    ["--cobalt", "--paper", "footer link"],
    ["--cobalt-hover", "--paper", "hovered links"],
    ["--text-inactive", "--white", "ask placeholder"],
    ["--ink", "--white", "ask input"],
    ["--white", "--ink", "ask button"],
    ["--text-mono", "--card", "demo strips and the latency label"],
    ["--ink", "--highlight-soft", "the active sentence and cited chunk"],
    ["--highlight-ink", "--highlight", "citation chips and the yellow tile caption"],
    ["--green-ink", "--green-bg", "verified badge and green tag"],
    ["--green-ink", "--white", "citation checks"],
    ["--blue-ink", "--blue-bg", "metric chips and blue tag"],
    ["--code-text", "--ink", "code"],
    ["--code-meta", "--ink", "code caption"],
    ["--code-line-no", "--ink", "line numbers"],
    ["--code-line-no-hl", "--highlight", "cited line numbers"],
    ["--text-mono", "--paper", "eyebrows, the results note, and the footer"],
    ["--text-2", "--pill", "step numbers"],
    ["--text-inactive", "--paper", "inactive step text"],
    ["--text-2", "--field", "chunk file name"],
    ["--text-caption", "--field", "illustration captions"],
    ["--text-caption", "--card", "tile captions and the latency legend"],
    ["--dark-text", "--ink", "dark tile and get-started text"],
    ["--dark-text-2", "--ink", "dark tile captions"],
    ["--dark-text-3", "--ink", "dark tile legend"],
    ["--dark-muted", "--ink", "get-started notes"],
    ["--highlight", "--ink", "get-started step numbers"],
  ];

  it.each(TEXT_PAIRS)("%s on %s (%s) reaches 4.5:1", (foreground, background) => {
    expect(tokenValues[foreground]).toBeDefined();
    expect(tokenValues[background]).toBeDefined();
    expect(contrastRatio(tokenValues[foreground], tokenValues[background])).toBeGreaterThanOrEqual(4.5);
  });

  it("colours the ask placeholder rather than leaving the browser's grey", () => {
    expect(homeStyles).toMatch(
      /\.home \.home-ask-input::placeholder \{\s*color: var\(--text-inactive\);\s*opacity: 1;/,
    );
  });
});

describe("homepage keyboard and touch", () => {
  it("gives the short standalone links a 44px tap area without moving anything", () => {
    expect(homeStyles).toMatch(/\.home \.home-tap-target \{\s*position: relative;\s*\}/);
    expect(homeStyles).toMatch(
      /\.home \.home-tap-target::after \{[^}]*position: absolute;[^}]*height: 44px;[^}]*\}/,
    );
  });

  it("keeps a focused element clear of the sticky header when the page scrolls to it", () => {
    expect(homeStyles).toMatch(
      /\.home a,\s*\.home button,\s*\.home input,\s*\.home \[tabindex\] \{\s*scroll-margin-top: 140px;/,
    );
  });

  it("shows only the avatar for a signed-in visitor at 480px and below, keeping the login for screen readers", () => {
    const start = homeStyles.indexOf("@media (max-width: 480px)");
    const narrow = homeStyles.slice(start, homeStyles.indexOf("\n}\n", start));

    expect(narrow).toMatch(/\.home-account-login \{[^}]*clip: rect\(0 0 0 0\);/);
    expect(narrow).toMatch(/\.home-nav-account \{\s*flex-wrap: wrap;/);
    expect(narrow).not.toContain("display: none");
  });
});

describe("homepage fallback fonts", () => {
  function fontFaces() {
    return [...homeStyles.matchAll(/@font-face \{([^}]*)\}/g)].map((match) =>
      Object.fromEntries(
        match[1]
          .split(";")
          .map((declaration) => declaration.trim())
          .filter(Boolean)
          .map((declaration) => {
            const colon = declaration.indexOf(":");
            return [declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()];
          }),
      ),
    );
  }

  it("sizes local Georgia and Arial to the design fonts, so the swap moves nothing", () => {
    expect(fontFaces()).toEqual([
      {
        "font-family": '"Instrument Serif Fallback"',
        src: 'local("Georgia")',
        "font-weight": "400",
        "size-adjust": "76.13%",
        "ascent-override": "130.04%",
        "descent-override": "40.72%",
        "line-gap-override": "0%",
      },
      {
        "font-family": '"Inter Fallback"',
        src: 'local("Arial"), local("ArialMT")',
        "font-weight": "400",
        "size-adjust": "106.79%",
        "ascent-override": "90.72%",
        "descent-override": "22.59%",
        "line-gap-override": "0%",
      },
      {
        "font-family": '"Inter Fallback"',
        src: 'local("Arial Bold"), local("Arial-BoldMT")',
        "font-weight": "600",
        "size-adjust": "99.77%",
        "ascent-override": "97.09%",
        "descent-override": "24.18%",
        "line-gap-override": "0%",
      },
    ]);
  });

  it("downloads nothing for the fallbacks", () => {
    for (const face of fontFaces()) {
      expect(face.src).not.toContain("url(");
    }
  });
});

