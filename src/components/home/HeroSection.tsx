import Link from "next/link";
import { ArrowIcon, TruckIcon } from "@/components/ui/Icons";
import { HeroVisualStage } from "./HeroVisualStage";

export function HeroSection() {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-content">
          <h1>Technology That<br />Moves <span>With You.</span></h1>
          <p className="hero-copy">Explore electronics and everyday accessories designed to keep you connected, productive and ahead.</p>
          <div className="hero-actions">
            <Link href="/shop" className="button button-primary">Shop Now <ArrowIcon /></Link>
            <Link href="/collections" className="button button-secondary">Explore Collections</Link>
          </div>
          <div className="hero-trust"><TruckIcon /><span>Thoughtfully selected tech for everyday life</span></div>
        </div>
        <HeroVisualStage />
      </div>
    </section>
  );
}
