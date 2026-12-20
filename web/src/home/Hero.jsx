import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import useMediaQuery from "../hooks/useMediaQuery.js";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion.js";
import { SessionStatus, useSession } from "../session/SessionProvider.jsx";
import { askDestination, scrollToDemo } from "./askDestination.js";
import {
  ASK_PLACEHOLDER,
  CHIP_QUESTIONS,
  EMPTY_QUESTION_MESSAGE,
  FINDING_REPOSITORY_MESSAGE,
  NARROW_ASK_PLACEHOLDER,
  NARROW_SCREEN_QUERY,
  SIGNED_OUT_ASK_NOTE,
} from "./homeContent.js";
import MagneticZone from "./MagneticZone.jsx";
import RevealHeading from "./RevealHeading.jsx";

const EMPTY_QUESTION_ERROR_ID = "ask-input-error";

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
  const narrowScreen = useMediaQuery(NARROW_SCREEN_QUERY);
  const inputRef = useRef(null);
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
      inputRef.current.focus();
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
    <section id="top" aria-labelledby="hero-title" className="home-hero">
      <div className="home-container">
        <p className="home-hero-eyebrow">
          Retrieval-augmented generation · Python repositories · open-source code only
        </p>
        <RevealHeading as="h1" id="hero-title" className="home-hero-title" lines={HEADLINE_LINES} />
        <p className="home-hero-lead">
          RepositoryCite indexes a public Python repository and answers in plain English. Each
          sentence cites the file and lines it rests on, and every citation is checked before you
          see the answer.
        </p>
        <form className="home-ask" onSubmit={handleSubmit} aria-busy={findingRepository}>
          <div className="home-ask-bar">
            <label htmlFor="ask-input" className="visually-hidden">
              Ask a question about the repository
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              className="home-ask-input"
              type="text"
              value={question}
              onChange={(event) => chooseQuestion(event.target.value)}
              placeholder={narrowScreen ? NARROW_ASK_PLACEHOLDER : ASK_PLACEHOLDER}
              aria-invalid={showsEmptyError}
              aria-describedby={showsEmptyError ? EMPTY_QUESTION_ERROR_ID : undefined}
            />
            <button type="submit" className="home-ask-button" disabled={findingRepository}>
              Ask
            </button>
          </div>
          {showsEmptyError && (
            <p role="alert" id={EMPTY_QUESTION_ERROR_ID} className="home-ask-message">
              {EMPTY_QUESTION_MESSAGE}
            </p>
          )}
          {findingRepository && (
            <p role="status" className="home-ask-message">
              {FINDING_REPOSITORY_MESSAGE}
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
