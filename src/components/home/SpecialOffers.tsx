import Link from "next/link";
import Image from "next/image";

export function SpecialOffers() {
  return (
    <section className="special-offers" aria-labelledby="offers-heading">
      <div className="container special-offers-inner">
        <div className="offer-copy">
          <p>Special selection</p>
          <h2 id="offers-heading">Better tech.<br />Thoughtful savings.</h2>
          <Link href="/shop" className="button offer-button">Explore deals <span aria-hidden="true">→</span></Link>
        </div>
        <div className="offer-products" aria-label="Featured offers">
          <div className="offer-device offer-headphones"><Image src="/gadgets/jblhearphones.svg" alt="Wireless headphones" fill sizes="270px" /></div>
          <div className="offer-device offer-earbuds"><Image src="/gadgets/oraimoearpods.svg" alt="Wireless earbuds" fill sizes="270px" /></div>
        </div>
      </div>
    </section>
  );
}
