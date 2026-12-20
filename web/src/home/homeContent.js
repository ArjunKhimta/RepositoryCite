export const CHIP_QUESTIONS = Object.freeze([
  "How does Flask sign the session cookie?",
  "Where are URL rules registered?",
  "What happens when an unhandled exception is raised?",
]);

export const NARROW_SCREEN_QUERY = "(max-width: 480px)";

export const ASK_PLACEHOLDER = "Ask how something works in pallets/flask…";

export const NARROW_ASK_PLACEHOLDER = "Ask about pallets/flask…";

export const FINDING_REPOSITORY_MESSAGE = "Finding your repository…";

export const EMPTY_QUESTION_MESSAGE = "Type a question first, or pick one below.";

export const SIGNED_OUT_ASK_NOTE =
  "Signed out, this shows a saved example answer. Sign in to ask your own.";

export const RAG_INTRO =
  "RepositoryCite uses retrieval-augmented generation (RAG). A language model answering from memory can make up functions that don't exist, so Gemini is given only the five closest functions or classes from the version you indexed. It must cite the lines behind each sentence, and the citations are checked before an answer is shown.";

export const PipelineIllustration = Object.freeze({
  CLONE: "clone",
  CHUNK: "chunk",
  EMBED: "embed",
  SEARCH: "search",
  ANSWER: "answer",
  CHECK: "check",
});

export const PIPELINE_STEPS = Object.freeze([
  {
    number: "01",
    title: "Clone",
    text: "Public repositories with an open-source license only, cloned at an exact tag, branch or commit. Git runs with no saved logins, so nothing private can come along.",
    metricStage: null,
    illustration: PipelineIllustration.CLONE,
  },
  {
    number: "02",
    title: "Chunk",
    text: "Tree-sitter parses every Python file into a syntax tree and splits it into one chunk per function or class, each keeping its file path and line range.",
    metricStage: null,
    illustration: PipelineIllustration.CHUNK,
  },
  {
    number: "03",
    title: "Embed",
    text: "Each chunk becomes a vector with Gemini embeddings, so code can be found by meaning. Your question is embedded the same way.",
    metricStage: "embed question",
    illustration: PipelineIllustration.EMBED,
  },
  {
    number: "04",
    title: "Search",
    text: "Vector search returns the five functions or classes closest in meaning to your question.",
    metricStage: "vector search",
    illustration: PipelineIllustration.SEARCH,
  },
  {
    number: "05",
    title: "Answer",
    text: "Gemini writes the answer as sentences, each listing the source and lines it rests on. Retrieved code is treated as data, never as instructions.",
    metricStage: "answer model",
    illustration: PipelineIllustration.ANSWER,
  },
  {
    number: "06",
    title: "Check",
    text: "Every citation is checked against the code Gemini was given. An answer whose citations point outside it is never shown.",
    metricStage: null,
    illustration: PipelineIllustration.CHECK,
  },
]);

export const CHUNK_CARDS = Object.freeze([
  { label: "SessionInterface.get_cookie_name", cited: false },
  { label: "SecureCookieSessionInterface.get_signing_serializer · 303–321", cited: true },
  { label: "SecureCookieSessionInterface.open_session", cited: false },
  { label: "SecureCookieSessionInterface.save_session", cited: false },
]);

export const SHORTENED_SENTENCES = Object.freeze([
  "Flask gets a signing serializer by checking for an application secret key…",
  "It adds any fallback keys and the current secret key…",
  "The serializer uses a salt, a serializer, and signer keyword arguments…",
]);

export const START_STEPS = Object.freeze([
  {
    number: "01",
    text: "Sign in with GitHub. No permissions are requested, only your public profile.",
  },
  {
    number: "02",
    text: "Add a public Python repository with an open-source license, at a tag, branch, or commit.",
  },
  {
    number: "03",
    text: "Ask in plain English. Every answer links to the exact lines on GitHub.",
  },
]);

export const START_NOTE = "Free · public repositories only";
