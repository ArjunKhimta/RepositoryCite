import { shortCommit } from "../answers/citations.js";
import { citationLabel } from "./CitationDemo.jsx";
import { EXAMPLE_ANSWER } from "./exampleAnswer.js";
import { CHUNK_CARDS, PipelineIllustration, SHORTENED_SENTENCES } from "./homeContent.js";
import {
  CHUNK_POINTS,
  POP_STAGGER_MILLISECONDS,
  QUESTION_POINT,
  linksToNearest,
  nearestPointIndexes,
} from "./searchDiagram.js";

function pointPosition(point) {
  return { left: `${point[0]}%`, top: `${point[1]}%` };
}

function CloneIllustration() {
  return (
    <div className="home-drop home-clone-card">
      <span className="home-clone-address">github.com/{EXAMPLE_ANSWER.repository}</span>
      <div className="home-tags">
        <span className="home-tag home-tag-blue">
          tag {EXAMPLE_ANSWER.version} · {shortCommit(EXAMPLE_ANSWER.commitId)}
        </span>
        <span className="home-tag home-tag-green">{EXAMPLE_ANSWER.license} · allowed</span>
        <span className="home-tag home-tag-green">public</span>
      </div>
      <span className="home-clone-note">
        <PadlockIcon />
        Git runs with no saved logins
      </span>
    </div>
  );
}

function ChunkIllustration() {
  return (
    <>
      <span className="home-drop home-chunk-file">{EXAMPLE_ANSWER.filePath}</span>
      {CHUNK_CARDS.map((card) => (
        <span
          key={card.label}
          className={card.cited ? "home-drop home-chunk-card is-cited" : "home-drop home-chunk-card"}
        >
          {card.label}
        </span>
      ))}
    </>
  );
}

function EmbedIllustration() {
  return (
    <>
      <div className="home-field-plot">
        {CHUNK_POINTS.map((point, index) => (
          <span
            key={index}
            className="home-dot"
            style={{ ...pointPosition(point), animationDelay: `${index * POP_STAGGER_MILLISECONDS}ms` }}
          />
        ))}
      </div>
      <span className="home-field-caption">
        Every chunk is a point. Points close together hold similar code.
      </span>
    </>
  );
}

function SearchIllustration() {
  const nearest = new Set(nearestPointIndexes());

  return (
    <>
      <div className="home-field-plot">
        {linksToNearest().map((link) => (
          <span
            key={link.index}
            className="home-link-line"
            style={{
              ...pointPosition(QUESTION_POINT),
              width: `${link.lengthPercent}%`,
              transform: `rotate(${link.angleDegrees}deg)`,
            }}
          />
        ))}
        {CHUNK_POINTS.map((point, index) => (
          <span
            key={index}
            className={nearest.has(index) ? "home-dot is-near" : "home-dot"}
            style={pointPosition(point)}
          />
        ))}
        <span className="home-question-dot" style={pointPosition(QUESTION_POINT)} />
      </div>
      <span className="home-field-caption">
        Your question (yellow) and the five chunks nearest to it
      </span>
    </>
  );
}

function AnswerIllustration() {
  return (
    <div className="home-drop home-answer-card">
      {EXAMPLE_ANSWER.sentences.map((sentence, index) => (
        <span key={index}>
          {SHORTENED_SENTENCES[index]}{" "}
          <span className="home-citation home-citation-small">{citationLabel(sentence)}</span>
        </span>
      ))}
    </div>
  );
}

function CheckIllustration() {
  return (
    <>
      {EXAMPLE_ANSWER.sentences.map((sentence, index) => (
        <span key={index} className="home-drop home-check-row">
          <CheckMarkIcon />
          <span className="home-check-citation">{citationLabel(sentence)}</span>
          <span className="home-check-result">inside</span>
        </span>
      ))}
      <span className="home-drop home-shown-stamp">Shown to the reader</span>
    </>
  );
}

const ILLUSTRATIONS = Object.freeze({
  [PipelineIllustration.CLONE]: CloneIllustration,
  [PipelineIllustration.CHUNK]: ChunkIllustration,
  [PipelineIllustration.EMBED]: EmbedIllustration,
  [PipelineIllustration.SEARCH]: SearchIllustration,
  [PipelineIllustration.ANSWER]: AnswerIllustration,
  [PipelineIllustration.CHECK]: CheckIllustration,
});

const PLOTTED_ILLUSTRATIONS = new Set([PipelineIllustration.EMBED, PipelineIllustration.SEARCH]);

export function isPlotted(kind) {
  return PLOTTED_ILLUSTRATIONS.has(kind);
}

export default function PipelineIllustrationContent({ kind }) {
  const Illustration = ILLUSTRATIONS[kind];
  return <Illustration />;
}

function PadlockIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function CheckMarkIcon() {
  return (
    <svg
      className="home-check-mark"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}
