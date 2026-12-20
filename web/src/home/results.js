export const MEASURED_RESULTS = Object.freeze({
  measuredIn: [
    "eval/results/2026-10-06-1054-answers.md",
    "eval/results/2026-10-06-1101-faithfulness.md",
  ],
  answerableQuestions: 47,
  citedEveryDefinition: 28,
  citedAtLeastOne: 41,
  noAnswerQuestions: 3,
  correctlyRefused: 3,
  judgedSentences: 114,
  supportedSentences: 113,
  medianPromptTokens: 2137,
});

export const AnswerCoverage = Object.freeze({
  EVERY: "every",
  SOME: "some",
  NONE: "none",
});

export function coverageCounts() {
  return {
    [AnswerCoverage.EVERY]: MEASURED_RESULTS.citedEveryDefinition,
    [AnswerCoverage.SOME]:
      MEASURED_RESULTS.citedAtLeastOne - MEASURED_RESULTS.citedEveryDefinition,
    [AnswerCoverage.NONE]:
      MEASURED_RESULTS.answerableQuestions - MEASURED_RESULTS.citedAtLeastOne,
  };
}

export function coverageOfEachQuestion() {
  return Array.from({ length: MEASURED_RESULTS.answerableQuestions }, (unused, index) => {
    if (index < MEASURED_RESULTS.citedEveryDefinition) {
      return AnswerCoverage.EVERY;
    }
    if (index < MEASURED_RESULTS.citedAtLeastOne) {
      return AnswerCoverage.SOME;
    }
    return AnswerCoverage.NONE;
  });
}

export function supportedPercent() {
  return (
    (MEASURED_RESULTS.supportedSentences / MEASURED_RESULTS.judgedSentences) *
    100
  ).toFixed(1);
}
