import useReveal from "../hooks/useReveal.js";
import PipelineIllustrationContent, { isPlotted } from "./PipelineIllustrations.jsx";
import { formatDuration, stageTiming } from "./pipeline.js";

function MetricChip({ stageName }) {
  const stage = stageTiming(stageName);
  return (
    <span className="home-metric">
      {stage.name} · {formatDuration(stage.milliseconds)}
    </span>
  );
}

export default function PipelineStep({ step, index, active, stepRef }) {
  const { ref: illustrationRef, revealed } = useReveal();
  const rowClass = active ? "home-step is-active" : "home-step";
  const illustrationClass = revealed ? "home-viz is-revealed" : "home-viz";
  const fieldClass = isPlotted(step.illustration) ? "home-field home-field-plotted" : "home-field";

  return (
    <div className={rowClass} ref={stepRef} data-step={index}>
      <div className="home-step-grid">
        <div className="home-step-text">
          <span className="home-step-number">{step.number}</span>
          <h3 className="home-step-title">{step.title}</h3>
          <p className="home-step-description">{step.text}</p>
          {step.metricStage !== null && <MetricChip stageName={step.metricStage} />}
        </div>
        <div className={illustrationClass} ref={illustrationRef}>
          <div className={fieldClass}>
            <PipelineIllustrationContent kind={step.illustration} />
          </div>
        </div>
      </div>
    </div>
  );
}
