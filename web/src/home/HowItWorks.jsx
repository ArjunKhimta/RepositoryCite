import useActiveStep from "../hooks/useActiveStep.js";
import { PIPELINE_STEPS, RAG_INTRO } from "./homeContent.js";
import LatencyCard from "./LatencyCard.jsx";
import PipelineStep from "./PipelineStep.jsx";
import RevealHeading from "./RevealHeading.jsx";

const HEADING_LINES = ["From a repository to a checked answer"];

export default function HowItWorks() {
  const { activeIndex, stepRef } = useActiveStep();

  return (
    <section id="how" aria-labelledby="how-title" className="home-section home-how">
      <div className="home-container">
        <p className="home-eyebrow">How an answer is made</p>
        <RevealHeading id="how-title" className="home-section-title" lines={HEADING_LINES} />
        <p className="home-section-intro">{RAG_INTRO}</p>
        <div className="home-steps">
          {PIPELINE_STEPS.map((step, index) => (
            <PipelineStep
              key={step.number}
              step={step}
              index={index}
              active={index === activeIndex}
              stepRef={stepRef(index)}
            />
          ))}
        </div>
        <LatencyCard />
      </div>
    </section>
  );
}
