import HeroSection from "@/components/sections/hero-section";
import WorkSection from "@/components/sections/work-section";
import ThinkingSection from "@/components/sections/thinking-section";
import ExperienceSection from "@/components/sections/experience-section";
import BeyondSection from "@/components/sections/beyond-section";
import ImpactSection from "@/components/sections/impact-section";
import ContactSection from "@/components/sections/contact-section";
import MascotJourney from "@/components/mascot/mascot-journey";
import { PortfolioEntrance } from "@/components/motion/portfolio-entrance";

export default function Home() {
  return (
    <main id="main" className="relative">
      <PortfolioEntrance />
      <HeroSection />
      <WorkSection />
      <ThinkingSection />
      <ExperienceSection />
      <BeyondSection />
      <ImpactSection />
      <ContactSection />
      <MascotJourney />
    </main>
  );
}
