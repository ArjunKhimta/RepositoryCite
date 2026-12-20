import { Link } from "react-router";
import { SIGN_IN_PATH } from "../api/account.js";
import { SessionStatus, useSession } from "../session/SessionProvider.jsx";
import { ArrowRightIcon } from "./icons.jsx";
import MagneticZone from "./MagneticZone.jsx";

export default function HomeHeader() {
  const session = useSession();

  return (
    <header className="home-header">
      <nav aria-label="Main" className="home-nav">
        <a href="#top" className="home-logo" aria-label="RepositoryCite home">
          <span className="home-logo-bracket">[</span>
          <span className="home-logo-name">RepositoryCite</span>
          <span className="home-logo-bracket">]</span>
        </a>
        <div className="home-nav-sections">
          <a className="home-tap-target" href="#how">
            How it works
          </a>
          <a className="home-tap-target" href="#results">
            Results
          </a>
          <a className="home-tap-target" href="#start">
            Get started
          </a>
        </div>
        {session.status === SessionStatus.SIGNED_OUT && (
          <MagneticZone className="home-nav-action">
            <a className="magnetic-target home-sign-in" href={SIGN_IN_PATH}>
              <span>
                Sign in <span className="home-sign-in-detail">with GitHub</span>
              </span>
              <ArrowRightIcon size={16} />
            </a>
          </MagneticZone>
        )}
        {session.status === SessionStatus.SIGNED_IN && <AccountLinks user={session.user} />}
      </nav>
    </header>
  );
}

function AccountLinks({ user }) {
  return (
    <div className="home-nav-account">
      <Link className="home-tap-target" to="/repositories">
        Repositories
      </Link>
      <Link className="home-tap-target" to="/conversations">
        Conversations
      </Link>
      <Link to="/account" className="home-account-link">
        <img className="home-avatar" src={user.avatar_url} alt="" width="28" height="28" />
        <span className="home-account-login">{user.login}</span>
      </Link>
    </div>
  );
}
