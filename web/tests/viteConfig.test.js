import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config.js";

function proxiedBy(proxy, path) {
  return Object.keys(proxy).filter((key) => path.startsWith(key));
}

describe.each([
  ["development server", viteConfig.server.proxy],
  ["preview server", viteConfig.preview.proxy],
])("the %s's API proxy", (label, proxy) => {
  it.each(["/api/me", "/api/auth/github/login", "/api/repositories/link-flask/ask"])(
    "sends %s to the Node API",
    (path) => {
      expect(proxiedBy(proxy, path)).toHaveLength(1);
    },
  );

  it.each(["/apiOrigin.js", "/apiOrigin.js?t=1", "/apis", "/"])("serves %s itself", (path) => {
    expect(proxiedBy(proxy, path)).toEqual([]);
  });
});
