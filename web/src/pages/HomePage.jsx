import "../home/fonts.js";
import "../home/home.css";
import CitationDemo from "../home/CitationDemo.jsx";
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
        <CitationDemo />
      </main>
      <HomeFooter />
    </div>
  );
}
