import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import type { CollectionCardData } from "@/data/collections";

type CollectionLandingPageProps = {
  title: string;
  eyebrow: string;
  description: string;
  image: string;
  items?: CollectionCardData[];
  availabilityMessage?: string;
  browseHref?: string;
  browseLabel?: string;
};

export function CollectionLandingPage({
  title,
  eyebrow,
  description,
  image,
  items,
  availabilityMessage,
  browseHref,
  browseLabel,
}: CollectionLandingPageProps) {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="shop-heading shop-heading-hero">
          <div className="shop-heading-backdrop" aria-hidden="true" />
          <div className="container shop-heading-inner">
            <div>
              <p>{eyebrow}</p>
              <h1>{title}</h1>
              <span>{description}</span>
            </div>
            <Image src={image} alt="" fill sizes="(max-width: 820px) 260px, 520px" priority />
          </div>
        </section>
        {items ? (
          <section className="shop-section">
            <div className="container">
              <div className="section-heading">
                <div><p>Browse collections</p><h2>Explore {title}</h2></div>
              </div>
              <div className="category-grid collection-grid">
                {items.map((item) => (
                  <Link className="category-card collection-card" href={item.href} key={item.href}>
                    <div className="category-card-copy">
                      <h3>{item.label}</h3>
                      <span>Explore <b>→</b></span>
                    </div>
                    <Image src={item.image} alt="" fill sizes="(max-width: 560px) 46vw, 320px" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="shop-section">
            <div className="container">
              <div className="collection-availability">
                <h2>Product listings coming soon</h2>
                <p>{availabilityMessage}</p>
                {browseHref && browseLabel && (
                  <Link className="button button-primary" href={browseHref}>{browseLabel}</Link>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
