import "../home/fonts.js";
import "../home/home.css";
import Hero from "../home/Hero.jsx";
import HomeFooter from "../home/HomeFooter.jsx";
import HomeHeader from "../home/HomeHeader.jsx";
import HomeNotices from "../home/HomeNotices.jsx";

export default function HomePage() {
  return (
    <div className="home">
      <HomeHeader />
      <HomeNotices />
      <main>
        <Hero />
      </main>
      <HomeFooter />
    </div>
  );
}
