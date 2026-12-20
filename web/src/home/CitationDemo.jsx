import { useState } from "react";
import { shortCommit } from "../answers/citations.js";
import { DEMO_SECTION_ID } from "./askDestination.js";
import { EXAMPLE_ANSWER } from "./exampleAnswer.js";
import { spotlightHandlers } from "./spotlight.js";

export const DEFAULT_SENTENCE_INDEX = 1;

export function citationLabel(sentence) {
  return `${sentence.sourceNumber} · ${sentence.startLine}–${sentence.endLine}`;
}

function isCited(lineNumber, sentence) {
  return lineNumber >= sentence.startLine && lineNumber <= sentence.endLine;
}

export default function CitationDemo() {
  const [activeIndex, setActiveIndex] = useState(DEFAULT_SENTENCE_INDEX);
  const activeSentence = EXAMPLE_ANSWER.sentences[activeIndex];
  const firstLine = EXAMPLE_ANSWER.lines[0].number;
  const lastLine = EXAMPLE_ANSWER.lines.at(-1).number;

  return (
    <section id={DEMO_SECTION_ID} className="home-demo" aria-label="Example answer">
      <div className="home-demo-card">
        <div className="home-demo-strip">
          <span>
            {EXAMPLE_ANSWER.repository} @ {shortCommit(EXAMPLE_ANSWER.commitId)} ·{" "}
            {EXAMPLE_ANSWER.license}
          </span>
          <span>A saved answer from the evaluation · hover or tab through the sentences</span>
        </div>
        <div className="home-demo-body">
          <div className="home-demo-answer">
            <h2 className="home-demo-question">{EXAMPLE_ANSWER.question}</h2>
            <div className="home-demo-sentences">
              {EXAMPLE_ANSWER.sentences.map((sentence, index) => (
                <button
                  type="button"
                  key={index}
                  className={index === activeIndex ? "home-sentence is-active" : "home-sentence"}
                  aria-pressed={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                >
                  {sentence.text} <span className="home-citation">{citationLabel(sentence)}</span>
                </button>
              ))}
            </div>
            <div className="home-verified">
              <CheckIcon />
              <span>
                <span className="home-verified-title">Citations checked.</span> All{" "}
                {EXAMPLE_ANSWER.sentences.length} point inside the code this answer was given.
              </span>
            </div>
          </div>
          <div className="home-code-panel spotlight" {...spotlightHandlers}>
            <div className="home-code-caption">
              {EXAMPLE_ANSWER.filePath} · {EXAMPLE_ANSWER.qualifiedName}
            </div>
            <div
              className="home-code-lines"
              role="region"
              aria-label={`${EXAMPLE_ANSWER.filePath}, lines ${firstLine} to ${lastLine}`}
              tabIndex={0}
            >
              {EXAMPLE_ANSWER.lines.map((line) => (
                <div
                  key={line.number}
                  className={
                    isCited(line.number, activeSentence) ? "home-code-line is-cited" : "home-code-line"
                  }
                >
                  <span className="home-line-number">{line.number}</span>
                  {line.text === "" ? " " : line.text}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="home-demo-strip home-demo-footer">
          <span>
            Flask {EXAMPLE_ANSWER.version}, used under {EXAMPLE_ANSWER.license}.{" "}
            <a href={EXAMPLE_ANSWER.licenseLink}>Read the license</a>
          </span>
          <a className="home-external-link home-tap-target" href={EXAMPLE_ANSWER.codeLink}>
            Open these lines on GitHub
            <ExternalLinkIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
