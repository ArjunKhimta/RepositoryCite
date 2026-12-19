import { listRepositories } from "../api/repositories.js";
import { LinkStatus } from "../repositories/linkStatus.js";

export const DEMO_REPOSITORY = "pallets/flask";

export const DEMO_SECTION_ID = "demo";

const REPOSITORIES_DESTINATION = Object.freeze({ path: "/repositories", state: null });

export function readyDemoLink(links) {
  const ready = links.filter(
    (link) => link.repository === DEMO_REPOSITORY && link.status === LinkStatus.READY,
  );
  return ready.length > 0 ? ready[0] : null;
}

export async function askDestination(question) {
  let links;
  try {
    links = await listRepositories();
  } catch {
    return REPOSITORIES_DESTINATION;
  }
  const link = readyDemoLink(links);
  if (link === null) {
    return REPOSITORIES_DESTINATION;
  }
  return { path: `/repositories/${encodeURIComponent(link.id)}/ask`, state: { question } };
}

export function scrollToDemo(reducedMotion) {
  const demo = document.getElementById(DEMO_SECTION_ID);
  if (demo === null || typeof demo.scrollIntoView !== "function") {
    return;
  }
  demo.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
}
