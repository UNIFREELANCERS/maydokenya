"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BagIcon, ChevronIcon, HeartIcon, MailIcon, MenuIcon, PhoneIcon, SearchIcon, TruckIcon, UserIcon } from "@/components/ui/Icons";
import { navigationItems } from "@/data/collections";
import { useStorefront } from "@/components/storefront/StorefrontProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const { cartCount, wishlistProductIds } = useStorefront();

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = String(form.get("q") ?? "").trim();
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
  };

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="container utility-inner">
          <div className="utility-left">
            <Link href="/contact"><MailIcon /> Contact MAYDO</Link>
            <Link href="/repairs"><PhoneIcon /> Repair enquiries</Link>
          </div>
          <div className="utility-right">
            <span><TruckIcon /> Delivery information</span>
            <a href="/track-order">Track Order</a>
          </div>
        </div>
      </div>
      <div className="main-header">
        <div className="container main-header-inner">
          <Link href="/" className="brand" aria-label="MAYDO home"><Image src="/maydologo.jpg" alt="MAYDO" width={72} height={72} priority /></Link>
          <form className="search" role="search" onSubmit={submitSearch}>
            <label className="sr-only" htmlFor="site-search">Search products</label>
            <SearchIcon />
            <input id="site-search" name="q" type="search" placeholder="Search for gadgets, accessories and more..." />
          </form>
          <div className="header-actions">
            <ThemeToggle />
            <Link href="/account" className="header-action account-action" aria-label="My Account"><span className="action-icon"><UserIcon /></span><span><small>My Account</small><strong>Login</strong></span></Link>
            <Link href="/wishlist" className="header-action" aria-label={`Wishlist, ${wishlistProductIds.length} items`}><span className="action-icon"><HeartIcon /></span><span className="action-label">Wishlist</span></Link>
            <Link href="/cart" className="header-action cart-action" aria-label={`Shopping cart, ${cartCount} items`}><span className="action-icon"><BagIcon /><b>{cartCount}</b></span><span className="action-label">Cart</span></Link>
            <button className="menu-trigger" type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} onClick={() => setMenuOpen((open) => !open)}><MenuIcon /></button>
          </div>
        </div>
      </div>
      <nav className="category-nav" aria-label="Primary navigation">
        <div className="container category-inner">
          {navigationItems.map((item) => item.children ? (
            <div className="nav-dropdown" key={item.label}>
              <Link href={item.href}>
                {item.label}<ChevronIcon />
              </Link>
              <div className="nav-dropdown-menu">
                {item.children.map((child) => <Link key={child.href} href={child.href}>{child.label}</Link>)}
              </div>
            </div>
          ) : (
            <Link key={item.label} href={item.href} className={item.href === "/" ? "active" : ""}>
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <div id="mobile-navigation" className={`mobile-panel ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <button type="button" className="mobile-backdrop" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />
        <nav aria-label="Mobile navigation">
          <div className="mobile-panel-head"><span>Menu</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button></div>
          <Link href="/account" className="mobile-account-link">
            <UserIcon />
            <span>My Account</span>
          </Link>
          {navigationItems.map((item) => item.children ? (
            <details className="mobile-nav-group" key={item.label}>
              <summary>{item.label}<ChevronIcon /></summary>
              <div>
                <Link href={item.href} onClick={() => setMenuOpen(false)}>All {item.label}</Link>
                {item.children.map((child) => (
                  <Link key={child.href} href={child.href} onClick={() => setMenuOpen(false)}>{child.label}</Link>
                ))}
              </div>
            </details>
          ) : (
            <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
