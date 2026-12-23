"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BagIcon, ChevronIcon, HeartIcon, MailIcon, MenuIcon, PhoneIcon, SearchIcon, TruckIcon, UserIcon } from "@/components/ui/Icons";

const navItems = ["Home", "Shop", "Gadgets", "Accessories", "Audio", "Smart Devices", "Deals", "New Arrivals", "Contact"];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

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
            <a href="mailto:support@maydo.example"><MailIcon /> support@maydo.example</a>
            <a href="tel:+00000000000"><PhoneIcon /> +00 000 000 000</a>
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
            <Link href="/account" className="header-action account-action" aria-label="My Account"><span className="action-icon"><UserIcon /></span><span><small>My Account</small><strong>Login</strong></span></Link>
            <Link href="/wishlist" className="header-action" aria-label="Wishlist"><span className="action-icon"><HeartIcon /></span><span className="action-label">Wishlist</span></Link>
            <Link href="/cart" className="header-action cart-action" aria-label="Shopping cart, 0 items"><span className="action-icon"><BagIcon /><b>0</b></span><span className="action-label">Cart</span></Link>
            <button className="menu-trigger" type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}><MenuIcon /><span className="sr-only">Open navigation menu</span></button>
          </div>
        </div>
      </div>
      <nav className="category-nav" aria-label="Primary navigation">
        <div className="container category-inner">
          {navItems.map((item) => (
            <Link key={item} href={item === "Home" ? "/" : `/${item.toLowerCase().replaceAll(" ", "-")}`} className={item === "Home" ? "active" : ""}>
              {item}{["Shop", "Gadgets", "Smart Devices", "Deals"].includes(item) && <ChevronIcon />}
            </Link>
          ))}
        </div>
      </nav>
      <div id="mobile-navigation" className={`mobile-panel ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <button type="button" className="mobile-backdrop" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />
        <nav aria-label="Mobile navigation">
          <div className="mobile-panel-head"><span>Menu</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button></div>
          {navItems.map((item) => <Link key={item} href={item === "Home" ? "/" : `/${item.toLowerCase().replaceAll(" ", "-")}`} onClick={() => setMenuOpen(false)}>{item}<ChevronIcon /></Link>)}
        </nav>
      </div>
    </header>
  );
}
