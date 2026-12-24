"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FocusEvent, TouchEvent } from "react";
import { ArrowIcon } from "@/components/ui/Icons";

interface HeroSlide {
  id: string;
  category: string;
  headline: string;
  accent: string;
  description: string;
  ctaLabel: string;
  href: string;
  image: string;
  imageAlt: string;
  mobileImageWidth: string;
  mobileImageHeight: string;
  mobileImageScale?: number;
  background: string;
  theme: "light" | "dark";
}

interface HeroProductStyle extends CSSProperties {
  "--mobile-product-width": string;
  "--mobile-product-height": string;
  "--mobile-product-scale": string;
}

const heroSlides: HeroSlide[] = [
  {
    id: "smartphones",
    category: "Smartphones",
    headline: "Technology That",
    accent: "Moves With You.",
    description: "Discover smartphones designed to keep you connected, productive and ahead. Capture everyday moments, manage your day and enjoy reliable technology wherever you go.",
    ctaLabel: "Shop Smartphones",
    href: "/gadgets",
    image: "/gadgets/redmiphone.svg",
    imageAlt: "Redmi smartphone shown from the front and back",
    mobileImageWidth: "90%",
    mobileImageHeight: "92%",
    background: "#FCE8F1",
    theme: "light",
  },
  {
    id: "audio",
    category: "Audio",
    headline: "Hear Every",
    accent: "Moment.",
    description: "Enjoy rich, balanced sound for music, calls and every moment in between. Find comfortable audio companions for your playlists, work sessions and daily commutes.",
    ctaLabel: "Explore Audio",
    href: "/audio",
    image: "/gadgets/jblhearphones.svg",
    imageAlt: "JBL over-ear headphones",
    mobileImageWidth: "100%",
    mobileImageHeight: "96%",
    background: "#F8DCE8",
    theme: "light",
  },
  {
    id: "smart-devices",
    category: "Smart Devices",
    headline: "Stay Ahead of",
    accent: "Every Moment.",
    description: "Stay connected, active and in control with smart technology made for everyday life. Check useful updates, keep your goals in sight and move through your day with confidence.",
    ctaLabel: "Explore Smart Devices",
    href: "/smart-devices",
    image: "/gadgets/clockwatch.svg",
    imageAlt: "Smartwatch with a green watch face",
    mobileImageWidth: "88%",
    mobileImageHeight: "92%",
    background: "#F4C6D8",
    theme: "light",
  },
  {
    id: "accessories",
    category: "Accessories",
    headline: "The Little Things",
    accent: "That Make a Difference.",
    description: "Find everyday tech essentials that make life simpler, smarter and more convenient. Explore practical add-ons and handy companions designed to fit naturally into your routine.",
    ctaLabel: "Shop Accessories",
    href: "/accessories",
    image: "/gadgets/oraimoearpods.svg",
    imageAlt: "Wireless earbuds with their charging case",
    mobileImageWidth: "92%",
    mobileImageHeight: "94%",
    background: "#FFFFFF",
    theme: "light",
  },
  {
    id: "laptops",
    category: "Laptops & Computers",
    headline: "Create. Work.",
    accent: "Go Further.",
    description: "Take your ideas further with a laptop for focused work and life on the move. Create, learn and keep up with everyday tasks wherever the day takes you.",
    ctaLabel: "Explore Gadgets",
    href: "/gadgets",
    image: "/gadgets/macbooklaptops.svg",
    imageAlt: "MacBook laptop",
    mobileImageWidth: "100%",
    mobileImageHeight: "90%",
    mobileImageScale: 1.55,
    background: "#19171C",
    theme: "dark",
  },
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const activeSlide = heroSlides[activeIndex];
  const isAutoplayPaused = isPointerInside || hasFocus || prefersReducedMotion;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (isAutoplayPaused) return;

    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % heroSlides.length);
    }, 5600);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isAutoplayPaused]);

  const moveSlide = (direction: number) => {
    setActiveIndex((current) => (current + direction + heroSlides.length) % heroSlides.length);
  };

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setHasFocus(false);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (touch) touchStartX.current = touch.clientX;
    setIsPointerInside(true);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    setIsPointerInside(false);

    const touch = event.changedTouches[0];
    if (startX === null || !touch) return;

    const distance = touch.clientX - startX;
    if (Math.abs(distance) >= 48) moveSlide(distance < 0 ? 1 : -1);
  };

  const heroStyle: CSSProperties = { backgroundColor: activeSlide.background };
  const heroProductStyle: HeroProductStyle = {
    "--mobile-product-width": activeSlide.mobileImageWidth,
    "--mobile-product-height": activeSlide.mobileImageHeight,
    "--mobile-product-scale": String(activeSlide.mobileImageScale ?? 1),
  };

  return (
    <section
      className="hero"
      data-theme={activeSlide.theme}
      style={heroStyle}
      aria-label="Featured MAYDO products"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPointerInside(true)}
      onMouseLeave={() => setIsPointerInside(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={handleBlurCapture}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartX.current = null;
        setIsPointerInside(false);
      }}
    >
      <div className="container hero-inner">
        <div className="hero-visual">
          <div
            className="hero-product-stage"
            role="group"
            aria-label={`Featured ${activeSlide.category.toLowerCase()} product`}
          >
            <div className="hero-product-frame" style={heroProductStyle} key={activeSlide.id}>
              <Image
                src={activeSlide.image}
                alt={activeSlide.imageAlt}
                width={640}
                height={640}
                sizes="(max-width: 560px) 94vw, (max-width: 820px) 48vw, 53vw"
                loading="eager"
              />
            </div>
          </div>
        </div>
        <div className="hero-content">
          <div
            className="hero-slide-copy"
            key={activeSlide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${activeSlide.category}, ${activeIndex + 1} of ${heroSlides.length}`}
          >
            <h1>
              <span>{activeSlide.headline}</span>
              <span className="hero-headline-accent">{activeSlide.accent}</span>
            </h1>
            <p className="hero-copy">{activeSlide.description}</p>
            <div className="hero-actions">
              <Link href={activeSlide.href} className="button button-primary">
                {activeSlide.ctaLabel} <ArrowIcon />
              </Link>
              <Link href="/shop" className="button button-secondary">Shop All Products</Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
