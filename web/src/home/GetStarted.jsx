import { Link } from "react-router";
import { SIGN_IN_PATH } from "../api/account.js";
import { SessionStatus, useSession } from "../session/SessionProvider.jsx";
import { START_NOTE, START_STEPS } from "./homeContent.js";
import { ArrowRightIcon } from "./icons.jsx";
import MagneticZone from "./MagneticZone.jsx";
import RevealHeading from "./RevealHeading.jsx";

const HEADING_LINES = [
  <>
    Ask about <span className="home-own">your own</span> repository
  </>,
];

function StartAction({ status }) {
  if (status === SessionStatus.SIGNED_IN) {
    return (
      <MagneticZone>
        <Link className="magnetic-target home-start-button" to="/repositories">
          Go to your repositories
          <ArrowRightIcon size={18} />
        </Link>
      </MagneticZone>
    );
  }
  if (status === SessionStatus.SIGNED_OUT) {
    return (
      <MagneticZone>
        <a className="magnetic-target home-start-button" href={SIGN_IN_PATH}>
          Sign in with GitHub
          <ArrowRightIcon size={18} />
        </a>
      </MagneticZone>
    );
  }
  return null;
}

export default function GetStarted() {
  const session = useSession();
  const signedOut = session.status === SessionStatus.SIGNED_OUT;

  return (
    <section id="start" aria-labelledby="start-title" className="home-section home-start">
      <div className="home-container">
        <RevealHeading id="start-title" className="home-section-title" lines={HEADING_LINES} />
        <ol className="home-start-steps">
          {START_STEPS.map((step) => (
            <li key={step.number} className="home-start-step">
              <span className="home-start-number" aria-hidden="true">
                {step.number}
              </span>
              <span className="home-start-text">{step.text}</span>
            </li>
          ))}
        </ol>
        <div className="home-start-actions">
          <StartAction status={session.status} />
          <span className="home-start-note">{START_NOTE}</span>
          {signedOut && (
            <span className="home-start-note">
              Before signing in, see <Link to="/privacy">what is stored and who receives it</Link>.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
