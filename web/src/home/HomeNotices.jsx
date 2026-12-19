import AccountNotice from "../components/AccountNotice.jsx";
import ServerUnavailable from "../components/ServerUnavailable.jsx";
import ServerWaking from "../components/ServerWaking.jsx";
import SignInNotice from "../components/SignInNotice.jsx";
import { SessionStatus, useSession } from "../session/SessionProvider.jsx";

export default function HomeNotices() {
  const session = useSession();

  return (
    <div className="home-notices">
      <SignInNotice />
      <AccountNotice />
      {session.status === SessionStatus.WAKING && <ServerWaking />}
      {session.status === SessionStatus.UNAVAILABLE && <ServerUnavailable />}
    </div>
  );
}
