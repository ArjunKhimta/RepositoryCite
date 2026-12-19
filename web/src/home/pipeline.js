export const QUESTION_TIMINGS = Object.freeze({
  measuredIn: "eval/results/2026-10-11-web-measurements.md",
  stages: [
    { name: "checks", milliseconds: 32 },
    { name: "embed question", milliseconds: 37 },
    { name: "vector search", milliseconds: 73 },
    { name: "answer model", milliseconds: 2224 },
  ],
});

export function stageTiming(name) {
  const stage = QUESTION_TIMINGS.stages.find((item) => item.name === name);
  if (stage === undefined) {
    throw new Error(`No measured stage named ${name}`);
  }
  return stage;
}

export function totalMilliseconds() {
  return QUESTION_TIMINGS.stages.reduce((total, stage) => total + stage.milliseconds, 0);
}

export function formatDuration(milliseconds) {
  if (milliseconds < 1000) {
    return `${milliseconds} ms`;
  }
  return `${(milliseconds / 1000).toFixed(1)} s`;
}

export function formatMilliseconds(milliseconds) {
  return `${milliseconds.toLocaleString("en-US")} ms`;
}

export function sharePercent(milliseconds) {
  return ((milliseconds / totalMilliseconds()) * 100).toFixed(2);
}
