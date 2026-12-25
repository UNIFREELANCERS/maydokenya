import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/" aria-label="MAYDO home"><Image src="/maydologo.jpg" alt="MAYDO" width={72} height={72} /></Link>
          <p>Modern electronics and everyday technology, thoughtfully selected for life in motion.</p>
        </div>
        <div className="footer-column"><h2>Shop</h2><Link href="/shop">All products</Link><Link href="/shop?category=Gadgets">Gadgets</Link><Link href="/shop?category=Audio">Audio</Link><Link href="/shop?category=Smart%20Devices">Smart devices</Link></div>
        <div className="footer-column"><h2>Customer care</h2><Link href="/delivery">Delivery information</Link><Link href="/returns">Returns</Link><Link href="/track-order">Track order</Link><Link href="/contact">Customer support</Link></div>
        <div className="footer-column"><h2>About MAYDO</h2><Link href="/about">Our story</Link><Link href="/repairs">Device repairs</Link><Link href="/faq">FAQs</Link></div>
        <div className="footer-column"><h2>Store information</h2><p>Adlife Plaza, Mezzanine Floor<br/>Kilimani, Nairobi, Kenya</p><p>Mon–Sat: 9:30am–9pm<br/>Sun: 9:30am–8pm</p></div>
        <div className="footer-column"><h2>Delivery & payment</h2><Link href="/delivery">Delivery information</Link><p>Paybill 516600<br/>Account 958556</p><a href="https://wa.me/254717582998?text=Hello%20MAYDO%2C%20I%20would%20like%20assistance." target="_blank" rel="noreferrer">WhatsApp MAYDO</a></div>
      </div>
      <div className="container footer-bottom"><p>© 2026 MAYDO. All rights reserved.</p><div><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}
