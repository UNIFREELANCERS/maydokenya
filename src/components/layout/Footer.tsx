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
        <div className="footer-column"><h2>Customer care</h2><Link href="/shop">Delivery information</Link><Link href="/shop">Returns</Link><Link href="/shop">Track order</Link><Link href="/shop">Customer support</Link></div>
        <div className="footer-column"><h2>About MAYDO</h2><Link href="/">Our approach</Link><Link href="/shop">Product collections</Link><Link href="/shop">Popular picks</Link></div>
        <div className="footer-column"><h2>Support</h2><p>Customer support is available through the MAYDO service desk.</p><Link href="/shop">Visit support</Link></div>
      </div>
      <div className="container footer-bottom"><p>© 2026 MAYDO. All rights reserved.</p><div><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms</Link></div></div>
    </footer>
  );
}
