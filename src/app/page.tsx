import HeroAnimation from "@/components/animations/HeroAnimation";
import IntroductionSection from "@/components/sections/IntroductionSection";
import AnatomyAnimation from "@/components/animations/AnatomyAnimation";
import BrandsSection from "@/components/sections/BrandsSection";
import CollectionsSection from "@/components/sections/CollectionsSection";
import CraftsmanshipSection from "@/components/sections/CraftsmanshipSection";
import FeaturedWatchesSection from "@/components/sections/FeaturedWatchesSection";
import ClosingSection from "@/components/sections/ClosingSection";

export default function HomePage() {
  return (
    <>
      <HeroAnimation />
      <IntroductionSection />
      <AnatomyAnimation />
      <BrandsSection />
      <CollectionsSection />
      <CraftsmanshipSection />
      <FeaturedWatchesSection />
      <ClosingSection />
    </>
  );
}
