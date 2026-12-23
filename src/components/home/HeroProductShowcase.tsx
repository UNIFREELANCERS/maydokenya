"use client";

import { useEffect, useState } from "react";
import { ShowcaseProduct } from "./ShowcaseProduct";

const heroProducts = [
  {
    id: "all-gadgets",
    name: "MAYDO electronics collection",
    image: "/gadgets/allgadgets.svg",
    x: 50,
    bottom: 238,
    desktopBottom: 278,
    width: 650,
    height: 314,
    zIndex: 9,
  },
  {
    id: "jbl-headphones",
    name: "JBL headphones",
    image: "/gadgets/jblhearphones.svg",
    x: 50,
    bottom: 220,
    desktopBottom: 332,
    width: 330,
    height: 280,
    zIndex: 9,
    rotation: -7,
  },
  {
    id: "iphone",
    name: "Premium smartphone",
    image: "/gadgets/iphone18promax.svg",
    x: 50,
    bottom: 210,
    desktopBottom: 326,
    width: 292,
    height: 300,
    zIndex: 9,
    rotation: 2,
  },
  {
    id: "samsung-phones",
    name: "Samsung smartphone collection",
    image: "/gadgets/samsungphones.svg",
    x: 50,
    bottom: 212,
    desktopBottom: 328,
    width: 360,
    height: 270,
    zIndex: 9,
    rotation: 1,
  },
  {
    id: "oraimo-earbuds",
    name: "Oraimo wireless earbuds",
    image: "/gadgets/oraimoearpods.svg",
    x: 50,
    bottom: 206,
    desktopBottom: 318,
    width: 300,
    height: 230,
    zIndex: 10,
    rotation: -2,
    reflection: true,
  },
  {
    id: "smartwatch",
    name: "Smartwatch",
    image: "/gadgets/clockwatch.svg",
    x: 50,
    bottom: 214,
    desktopBottom: 326,
    width: 258,
    height: 270,
    zIndex: 9,
    rotation: 7,
  },
  {
    id: "macbook",
    name: "MacBook laptops",
    image: "/gadgets/macbooklaptops.svg",
    x: 50,
    bottom: 210,
    desktopBottom: 326,
    width: 460,
    height: 260,
    zIndex: 9,
  },
];

export function HeroProductShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideRun, setSlideRun] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % heroProducts.length);
    }, 5600);

    return () => window.clearInterval(timer);
  }, [slideRun]);

  const selectSlide = (index: number) => {
    setActiveIndex(index);
    setSlideRun((current) => current + 1);
  };

  return (
    <div className="hero-product-showcase" aria-label="Featured electronics slideshow" aria-live="polite">
      {heroProducts.map((product) => (
        <ShowcaseProduct
          key={product.id}
          product={product}
          active={product.id === heroProducts[activeIndex].id}
        />
      ))}
      <div className="showcase-slide-dots" aria-label="Choose featured gadget">
        {heroProducts.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={index === activeIndex ? "active" : ""}
            aria-label={`Show ${slide.name}`}
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => selectSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}
