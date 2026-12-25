import Link from "next/link";

export function StoreInformationStrip() {
  return (
    <section className="store-information-strip" aria-label="MAYDO store information">
      <div className="container store-information-grid">
        <article>
          <p>Visit our store</p>
          <h2>Adlife Plaza, Kilimani</h2>
          <span>Mezzanine Floor, Nairobi, Kenya</span>
          <Link href="https://maps.app.goo.gl/kiy5M5fPdmtqGWUs7" target="_blank" rel="noreferrer">Open in Maps →</Link>
        </article>
        <article>
          <p>Opening hours</p>
          <h2>Mon–Sat · 9:30am–9pm</h2>
          <span>Sunday · 9:30am–8pm</span>
        </article>
        <article>
          <p>Pay securely</p>
          <h2>M-Pesa Paybill 516600</h2>
          <span>Account: 958556 · Card · Paystack</span>
        </article>
        <article>
          <p>Get assistance</p>
          <h2>WhatsApp MAYDO</h2>
          <a href="https://wa.me/254717582998?text=Hello%20MAYDO%2C%20I%20would%20like%20assistance." target="_blank" rel="noreferrer">Start a conversation →</a>
        </article>
      </div>
    </section>
  );
}
