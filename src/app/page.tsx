import HeroSection from "@/components/sections/HeroSection";
import IntroductionSection from "@/components/sections/IntroductionSection";
import AnatomySection from "@/components/sections/AnatomySection";
import BrandsSection from "@/components/sections/BrandsSection";
import CollectionsSection from "@/components/sections/CollectionsSection";
import CraftsmanshipSection from "@/components/sections/CraftsmanshipSection";
import FeaturedWatchesSection from "@/components/sections/FeaturedWatchesSection";
import ClosingSection from "@/components/sections/ClosingSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <IntroductionSection />
      <AnatomySection />
      <BrandsSection />
      <CollectionsSection />
      <CraftsmanshipSection />
      <FeaturedWatchesSection />
      <ClosingSection />
    </>
  );
}
