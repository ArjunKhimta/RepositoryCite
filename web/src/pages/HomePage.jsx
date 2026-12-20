import "../home/fonts.js";
import "../home/home.css";
import CitationDemo from "../home/CitationDemo.jsx";
import Hero from "../home/Hero.jsx";
import HomeFooter from "../home/HomeFooter.jsx";
import HomeHeader from "../home/HomeHeader.jsx";
import HomeNotices from "../home/HomeNotices.jsx";
import HowItWorks from "../home/HowItWorks.jsx";
import MeasuredResults from "../home/MeasuredResults.jsx";

export default function HomePage() {
  return (
    <div className="home">
      <HomeHeader />
      <HomeNotices />
      <main>
        <Hero />
        <CitationDemo />
        <HowItWorks />
        <MeasuredResults />
      </main>
      <HomeFooter />
    </div>
  );
}
