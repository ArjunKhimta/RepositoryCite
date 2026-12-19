import { useState } from "react";
import { useNavigate } from "react-router";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion.js";
import { SessionStatus, useSession } from "../session/SessionProvider.jsx";
import { askDestination, scrollToDemo } from "./askDestination.js";
import { CHIP_QUESTIONS, EMPTY_QUESTION_MESSAGE, SIGNED_OUT_ASK_NOTE } from "./homeContent.js";
import MagneticZone from "./MagneticZone.jsx";
import RevealHeading from "./RevealHeading.jsx";

const HEADLINE_LINES = [
  "Ask a Python repository anything.",
  <>
    Every answer shows <span className="home-marked">its lines.</span>
  </>,
];

export default function Hero() {
  const session = useSession();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const [question, setQuestion] = useState("");
  const [showsEmptyError, setShowsEmptyError] = useState(false);
  const [findingRepository, setFindingRepository] = useState(false);

  function chooseQuestion(text) {
    setQuestion(text);
    setShowsEmptyError(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = question.trim();
    if (trimmed === "") {
      setShowsEmptyError(true);
      return;
    }
    if (session.status !== SessionStatus.SIGNED_IN) {
      scrollToDemo(reducedMotion);
      return;
    }
    if (findingRepository) {
      return;
    }
    setFindingRepository(true);
    const destination = await askDestination(trimmed);
    navigate(destination.path, { state: destination.state });
  }

  return (
    <section id="top" className="home-hero">
      <div className="home-container">
        <p className="home-hero-eyebrow">
          Retrieval-augmented generation · Python repositories · open-source code only
        </p>
        <RevealHeading as="h1" className="home-hero-title" lines={HEADLINE_LINES} />
        <p className="home-hero-lead">
          RepositoryCite indexes a public Python repository and answers in plain English. Each
          sentence cites the file and lines it rests on, and every citation is checked before you
          see the answer.
        </p>
        <form className="home-ask" onSubmit={handleSubmit}>
          <div className="home-ask-bar">
            <label htmlFor="ask-input" className="visually-hidden">
              Ask a question about the repository
            </label>
            <input
              id="ask-input"
              className="home-ask-input"
              type="text"
              value={question}
              onChange={(event) => chooseQuestion(event.target.value)}
              placeholder="Ask how something works in pallets/flask…"
            />
            <button type="submit" className="home-ask-button">
              Ask
            </button>
          </div>
          {showsEmptyError && (
            <p role="alert" className="home-ask-message">
              {EMPTY_QUESTION_MESSAGE}
            </p>
          )}
          {session.status === SessionStatus.SIGNED_OUT && (
            <p className="home-ask-message">{SIGNED_OUT_ASK_NOTE}</p>
          )}
        </form>
        <div className="home-chips">
          {CHIP_QUESTIONS.map((chipQuestion) => (
            <MagneticZone key={chipQuestion}>
              <button
                type="button"
                className="magnetic-target home-chip"
                onClick={() => chooseQuestion(chipQuestion)}
              >
                {chipQuestion}
              </button>
            </MagneticZone>
          ))}
        </div>
      </div>
    </section>
  );
}
