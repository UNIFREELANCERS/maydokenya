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
  background: string;
  theme: "light" | "dark";
}

interface HeroProductStyle extends CSSProperties {
  "--mobile-product-width": string;
  "--mobile-product-height": string;
}

const heroSlides: HeroSlide[] = [
  {
    id: "smartphones",
    category: "Smartphones",
    headline: "Technology That",
    accent: "Moves With You.",
    description: "Discover smartphones designed to keep you connected, productive and ahead.",
    ctaLabel: "Shop Smartphones",
    href: "/gadgets",
    image: "/gadgets/redmiphone.svg",
    imageAlt: "Redmi smartphone shown from the front and back",
    mobileImageWidth: "74%",
    mobileImageHeight: "94%",
    background: "#FCE8F1",
    theme: "light",
  },
  {
    id: "audio",
    category: "Audio",
    headline: "Hear Every",
    accent: "Moment.",
    description: "Enjoy rich, balanced sound for music, calls and every moment in between.",
    ctaLabel: "Explore Audio",
    href: "/audio",
    image: "/gadgets/jblhearphones.svg",
    imageAlt: "JBL over-ear headphones",
    mobileImageWidth: "94%",
    mobileImageHeight: "96%",
    background: "#F8DCE8",
    theme: "light",
  },
  {
    id: "smart-devices",
    category: "Smart Devices",
    headline: "Stay Ahead of",
    accent: "Every Moment.",
    description: "Stay connected, active and in control with smart technology made for everyday life.",
    ctaLabel: "Explore Smart Devices",
    href: "/smart-devices",
    image: "/gadgets/clockwatch.svg",
    imageAlt: "Smartwatch with a green watch face",
    mobileImageWidth: "68%",
    mobileImageHeight: "92%",
    background: "#F4C6D8",
    theme: "light",
  },
  {
    id: "accessories",
    category: "Accessories",
    headline: "The Little Things",
    accent: "That Make a Difference.",
    description: "Find everyday tech essentials that make life simpler, smarter and more convenient.",
    ctaLabel: "Shop Accessories",
    href: "/accessories",
    image: "/gadgets/oraimoearpods.svg",
    imageAlt: "Wireless earbuds with their charging case",
    mobileImageWidth: "80%",
    mobileImageHeight: "94%",
    background: "#FFFFFF",
    theme: "light",
  },
  {
    id: "laptops",
    category: "Laptops & Computers",
    headline: "Create. Work.",
    accent: "Go Further.",
    description: "Take your ideas further with a powerful laptop built for focused work and life on the move.",
    ctaLabel: "Explore Gadgets",
    href: "/gadgets",
    image: "/gadgets/macbooklaptops.svg",
    imageAlt: "MacBook laptop",
    mobileImageWidth: "96%",
    mobileImageHeight: "90%",
    background: "#19171C",
    theme: "dark",
  },
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const activeSlide = heroSlides[activeIndex];
  const isAutoplayPaused = isUserPaused || isPointerInside || hasFocus || prefersReducedMotion;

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

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) touchStartX.current = touch.clientX;
    setIsPointerInside(true);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    setIsPointerInside(false);

    const touch = event.changedTouches[0];
    if (startX === null || !touch) return;

    const distance = touch.clientX - startX;
    if (Math.abs(distance) >= 48) moveSlide(distance < 0 ? 1 : -1);
  };

  const handleAutoplayToggle = () => {
    setIsUserPaused(!isUserPaused);
    if (isUserPaused) setHasFocus(false);
  };

  const heroStyle: CSSProperties = { backgroundColor: activeSlide.background };
  const heroProductStyle: HeroProductStyle = {
    "--mobile-product-width": activeSlide.mobileImageWidth,
    "--mobile-product-height": activeSlide.mobileImageHeight,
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
    >
      <div className="container hero-inner">
        <div className="hero-visual">
          <div
            className="hero-product-stage"
            role="group"
            aria-label={`Featured ${activeSlide.category.toLowerCase()} product`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => {
              touchStartX.current = null;
              setIsPointerInside(false);
            }}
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
            <div className="hero-trust">Thoughtfully selected tech for everyday life</div>
          </div>

          <div className="hero-slider-controls" role="group" aria-label="Slideshow controls">
            <div className="hero-slider-buttons">
              <button type="button" className="hero-control-button" aria-label="Previous slide" onClick={() => moveSlide(-1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              <button
                type="button"
                className="hero-control-button"
                aria-label={prefersReducedMotion ? "Automatic slideshow disabled by motion preference" : isUserPaused ? "Resume automatic slideshow" : "Pause automatic slideshow"}
                aria-pressed={isUserPaused}
                disabled={prefersReducedMotion}
                onClick={handleAutoplayToggle}
              >
                {isUserPaused
                  ? <svg viewBox="0 0 24 24" aria-hidden="true"><path className="hero-play-icon" d="M8 5v14l11-7z" /></svg>
                  : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>}
              </button>
              <button type="button" className="hero-control-button" aria-label="Next slide" onClick={() => moveSlide(1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            </div>
            <div className="hero-slide-indicators" role="group" aria-label="Choose a featured product">
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show ${slide.category} slide`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  onClick={() => setActiveIndex(index)}
                >
                  <span aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
