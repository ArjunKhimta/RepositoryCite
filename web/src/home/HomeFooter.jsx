import { Link } from "react-router";

export default function HomeFooter() {
  return (
    <footer className="home-footer">
      <span>Answers from public, openly licensed code</span>
      <Link className="home-tap-target" to="/privacy">
        Privacy
      </Link>
    </footer>
  );
}
