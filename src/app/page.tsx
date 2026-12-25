import { SiteHeader } from "@/components/layout/SiteHeader";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { PromotionalShowcase } from "@/components/home/PromotionalShowcase";
import { PopularProducts } from "@/components/home/PopularProducts";
import { SpecialOffers } from "@/components/home/SpecialOffers";
import { WhyShopWithUs } from "@/components/home/WhyShopWithUs";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { Footer } from "@/components/layout/Footer";
import { StoreInformationStrip } from "@/components/home/StoreInformationStrip";
import { MyadoIntro } from "@/components/intro/MyadoIntro";

export const instant = false;

export default function Home() {
  return (
    <>
      <MyadoIntro />
      <SiteHeader />
      <main>
        <HeroSection />
        <FeaturedProducts />
        <PromotionalShowcase />
        <PopularProducts />
        <SpecialOffers />
        <WhyShopWithUs />
        <StoreInformationStrip />
        <NewsletterSection />
      </main>
      <Footer />
    </>
  );
}
