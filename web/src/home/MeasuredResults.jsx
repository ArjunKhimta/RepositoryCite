import useCountUp, { countedValue } from "../hooks/useCountUp.js";
import useReveal from "../hooks/useReveal.js";
import { formatDuration, totalMilliseconds } from "./pipeline.js";
import {
  AnswerCoverage,
  MEASURED_RESULTS,
  coverageCounts,
  coverageOfEachQuestion,
  supportedPercent,
} from "./results.js";
import RevealHeading from "./RevealHeading.jsx";
import { spotlightHandlers } from "./spotlight.js";

const HEADING_LINES = [
  <>
    Measured, <span className="home-italic">not claimed</span>
  </>,
];

const DOT_STAGGER_MILLISECONDS = 18;

function CountedNumber({ target, progress, total }) {
  const finalText = total === undefined ? countedValue(target, 1) : `${countedValue(target, 1)} / ${total}`;
  const shownText =
    total === undefined ? countedValue(target, progress) : `${countedValue(target, progress)} / ${total}`;
  return (
    <>
      <span aria-hidden="true">{shownText}</span>
      <span className="visually-hidden">{finalText}</span>
    </>
  );
}

function coverageLabel() {
  const counts = coverageCounts();
  return `${MEASURED_RESULTS.answerableQuestions} questions: ${counts[AnswerCoverage.EVERY]} cited every expected definition, ${counts[AnswerCoverage.SOME]} cited some but not all, ${counts[AnswerCoverage.NONE]} cited none`;
}

function CoverageTile({ progress }) {
  const counts = coverageCounts();
  const total = MEASURED_RESULTS.answerableQuestions;

  return (
    <div className="home-tile home-tile-wide home-tile-dark spotlight" {...spotlightHandlers}>
      <span className="home-tile-hero-number">
        <CountedNumber target={MEASURED_RESULTS.citedEveryDefinition} progress={progress} total={total} />
      </span>
      <span className="home-tile-hero-caption">answers cited every expected definition</span>
      <div className="home-coverage-dots" role="img" aria-label={coverageLabel()}>
        {coverageOfEachQuestion().map((coverage, index) => (
          <span
            key={index}
            className={`home-result-dot is-${coverage}`}
            style={{ animationDelay: `${index * DOT_STAGGER_MILLISECONDS}ms` }}
          />
        ))}
      </div>
      <div className="home-coverage-legend">
        <span className="home-legend-item">
          <span className={`home-result-dot home-legend-dot is-${AnswerCoverage.EVERY}`} />
          every expected definition · {counts[AnswerCoverage.EVERY]}
        </span>
        <span className="home-legend-item">
          <span className={`home-result-dot home-legend-dot is-${AnswerCoverage.SOME}`} />
          some, not all · {counts[AnswerCoverage.SOME]}
        </span>
        <span className="home-legend-item">
          <span className={`home-result-dot home-legend-dot is-${AnswerCoverage.NONE}`} />
          none · {counts[AnswerCoverage.NONE]}
        </span>
      </div>
      <div className="home-coverage-footer">
        <span className="home-coverage-footer-number">
          <CountedNumber target={MEASURED_RESULTS.citedAtLeastOne} progress={progress} total={total} />
        </span>
        <span className="home-coverage-footer-caption">answers cited at least one expected definition</span>
      </div>
    </div>
  );
}

export default function MeasuredResults() {
  const { ref, revealed } = useReveal();
  const progress = useCountUp(revealed);
  const gridClass = revealed ? "home-results-grid is-revealed" : "home-results-grid";

  return (
    <section id="results" aria-labelledby="results-title" className="home-section home-results">
      <div className="home-container">
        <p className="home-eyebrow">Results</p>
        <RevealHeading id="results-title" className="home-section-title" lines={HEADING_LINES} />
        <p className="home-section-intro home-results-intro">
          One run on 50 hand-checked questions about Flask 3.1.3, using the vector search setup the site
          runs.
        </p>
        <div className={gridClass} ref={ref}>
          <CoverageTile progress={progress} />
          <div className="home-tile home-tile-narrow spotlight" {...spotlightHandlers}>
            <span className="home-tile-number">
              <CountedNumber
                target={MEASURED_RESULTS.correctlyRefused}
                progress={progress}
                total={MEASURED_RESULTS.noAnswerQuestions}
              />
            </span>
            <span className="home-tile-caption">questions with no answer in the code were refused</span>
            <span className="home-stamp">Not in the code</span>
          </div>
          <div className="home-tile home-tile-narrow spotlight" {...spotlightHandlers}>
            <span className="home-tile-number">
              <CountedNumber
                target={MEASURED_RESULTS.supportedSentences}
                progress={progress}
                total={MEASURED_RESULTS.judgedSentences}
              />
            </span>
            <span className="home-tile-caption">answer sentences supported by their cited lines</span>
            <div className="home-support-bar">
              <span className="home-support-fill" style={{ width: `${supportedPercent()}%` }} />
            </div>
          </div>
          <div className="home-tile home-tile-half spotlight" {...spotlightHandlers}>
            <span className="home-tile-number">
              <CountedNumber target={MEASURED_RESULTS.medianPromptTokens} progress={progress} />
            </span>
            <span className="home-tile-caption">median prompt tokens per answer</span>
          </div>
          <div className="home-tile home-tile-half home-tile-yellow spotlight" {...spotlightHandlers}>
            <span className="home-tile-number">{formatDuration(totalMilliseconds())}</span>
            <span className="home-tile-caption">per question, summed from stage medians</span>
          </div>
        </div>
        <p className="home-results-note">
          Sentences were judged by Gemini and have not yet been checked by a person.
        </p>
      </div>
    </section>
  );
}
