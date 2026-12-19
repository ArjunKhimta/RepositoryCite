import useReveal from "../hooks/useReveal.js";
import {
  QUESTION_TIMINGS,
  formatDuration,
  formatMilliseconds,
  sharePercent,
  totalMilliseconds,
} from "./pipeline.js";

const SEGMENT_STAGGER_SECONDS = 0.1;

const STAGE_COLOUR_CLASSES = Object.freeze({
  checks: "is-checks",
  "embed question": "is-embed",
  "vector search": "is-search",
  "answer model": "is-answer",
});

function barLabel() {
  const parts = QUESTION_TIMINGS.stages.map(
    (stage) => `${stage.name} ${stage.milliseconds.toLocaleString("en-US")} milliseconds`,
  );
  const sentence = parts.join(", ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

function segmentStyle(stage, index, isLast) {
  const delay = { animationDelay: `${(index * SEGMENT_STAGGER_SECONDS).toFixed(1)}s` };
  if (isLast) {
    return { ...delay, flex: 1 };
  }
  return { ...delay, width: `${sharePercent(stage.milliseconds)}%` };
}

export default function LatencyCard() {
  const { ref, revealed } = useReveal();
  const total = formatDuration(totalMilliseconds());
  const stages = QUESTION_TIMINGS.stages;

  return (
    <div className={revealed ? "home-latency is-revealed" : "home-latency"} ref={ref}>
      <div className="home-latency-header">
        <span className="home-latency-label">
          Where {total} of a question goes · medians of 5 questions, measured in the service
        </span>
        <span className="home-latency-total">{total}</span>
      </div>
      <div className="home-latency-bar" role="img" aria-label={barLabel()}>
        {stages.map((stage, index) => (
          <span
            key={stage.name}
            className={`home-segment ${STAGE_COLOUR_CLASSES[stage.name]}`}
            style={segmentStyle(stage, index, index === stages.length - 1)}
          />
        ))}
      </div>
      <div className="home-latency-legend">
        {stages.map((stage) => (
          <span key={stage.name} className="home-legend-item">
            <span className={`home-swatch ${STAGE_COLOUR_CLASSES[stage.name]}`} />
            {stage.name} {formatMilliseconds(stage.milliseconds)}
          </span>
        ))}
      </div>
    </div>
  );
}
