import Link from "next/link";
import Image from "next/image";
import { ArrowIcon } from "@/components/ui/Icons";

export function PromotionalShowcase() {
  return (
    <section className="promotional-showcase" aria-label="Technology collection promotion">
      <div className="container promotional-inner">
        <div className="promotional-copy">
          <p>Connected living</p>
          <h2>Technology that works beautifully together.</h2>
          <span>Thoughtfully selected devices and everyday essentials for work, play and everything between.</span>
          <Link href="/shop" className="button promotional-button">Explore the collection <ArrowIcon /></Link>
        </div>
        <div className="promotional-visual" aria-hidden="true">
          <div className="promotional-orbit orbit-a" />
          <div className="promotional-orbit orbit-b" />
          <Image src="/gadgets/allgadgets.svg" alt="" fill sizes="(max-width: 820px) 320px, 520px" />
        </div>
      </div>
    </section>
  );
}
