import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

function readWebFile(relativePath) {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("files for search engines", () => {
  it("describes the site in the page head", () => {
    const page = new DOMParser().parseFromString(readWebFile("index.html"), "text/html");
    const descriptions = page.querySelectorAll('meta[name="description"]');

    expect(descriptions).toHaveLength(1);
    expect(descriptions[0].getAttribute("content")).toBe(
      "Ask questions about a public Python repository. Every answer cites the exact files and lines it comes from, and every citation is checked.",
    );
  });

  it("serves a robots.txt that allows every crawler", () => {
    expect(readWebFile("public/robots.txt")).toBe("User-agent: *\nAllow: /\n");
  });
});
