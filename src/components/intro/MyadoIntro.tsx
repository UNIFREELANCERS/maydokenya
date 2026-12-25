"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const sessionKey = "maydo-home-intro-seen";
const introDuration = 2850;

export function MyadoIntro() {
  const [isVisible, setIsVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const animationsRef = useRef<Animation[]>([]);
  const completionTimerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }

    animationsRef.current.forEach((animation) => animation.cancel());
    animationsRef.current = [];
    setIsVisible(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (window.sessionStorage.getItem(sessionKey)) return;

        window.sessionStorage.setItem(sessionKey, "true");
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        setIsVisible(true);
      } catch {
        setIsVisible(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const deferFinish = () => {
      completionTimerRef.current = window.setTimeout(finishIntro, 0);
    };
    const overlay = overlayRef.current;
    const topCurtain = overlay?.querySelector<HTMLElement>(".myado-intro-curtain-top");
    const bottomCurtain = overlay?.querySelector<HTMLElement>(".myado-intro-curtain-bottom");
    const topLogo = overlay?.querySelector<HTMLElement>(".myado-intro-logo-top");
    const bottomLogo = overlay?.querySelector<HTMLElement>(".myado-intro-logo-bottom");
    const seam = overlay?.querySelector<HTMLElement>(".myado-intro-seam");

    if (!topCurtain || !bottomCurtain || !topLogo || !bottomLogo || !seam) {
      deferFinish();
      return;
    }

    if (
      typeof topCurtain.animate !== "function" ||
      typeof bottomCurtain.animate !== "function" ||
      typeof topLogo.animate !== "function" ||
      typeof bottomLogo.animate !== "function" ||
      typeof seam.animate !== "function"
    ) {
      deferFinish();
      return;
    }

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    try {
      animationsRef.current = [
        topLogo.animate(
          [
            { opacity: 0, transform: "translate(-50%, -50%) scale(.965)" },
            { opacity: 1, transform: "translate(-50%, -50%) scale(1)" },
          ],
          { delay: 500, duration: 850, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" },
        ),
        bottomLogo.animate(
          [
            { opacity: 0, transform: "translate(-50%, -50%) scale(.965)" },
            { opacity: 1, transform: "translate(-50%, -50%) scale(1)" },
          ],
          { delay: 500, duration: 850, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" },
        ),
        seam.animate(
          [
            { opacity: 0, transform: "translateY(-50%) scaleX(.55)" },
            { opacity: 1, transform: "translateY(-50%) scaleX(1)", offset: 0.35 },
            { opacity: 0, transform: "translateY(-50%) scaleX(1)" },
          ],
          { delay: 1700, duration: 300, easing: "ease-out", fill: "both" },
        ),
        topCurtain.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-105vh)" }],
          { delay: 1890, duration: 900, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" },
        ),
        bottomCurtain.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(105vh)" }],
          { delay: 1890, duration: 900, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" },
        ),
      ];

      completionTimerRef.current = window.setTimeout(finishIntro, introDuration);
    } catch {
      deferFinish();
    }

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
        completionTimerRef.current = null;
      }
      animationsRef.current.forEach((animation) => animation.cancel());
      animationsRef.current = [];
    };
  }, [finishIntro, isVisible]);

  if (!isVisible) return null;

  return (
    <div className="myado-intro" data-testid="myado-intro" ref={overlayRef}>
      <div className="myado-intro-curtain myado-intro-curtain-top" aria-hidden="true">
        <Image
          className="myado-intro-logo myado-intro-logo-top"
          src="/maydologo.jpg"
          alt=""
          width={447}
          height={447}
          sizes="(max-width: 600px) 72vw, 430px"
          priority
          onError={finishIntro}
        />
      </div>
      <div className="myado-intro-curtain myado-intro-curtain-bottom" aria-hidden="true">
        <Image
          className="myado-intro-logo myado-intro-logo-bottom"
          src="/maydologo.jpg"
          alt=""
          width={447}
          height={447}
          sizes="(max-width: 600px) 72vw, 430px"
          priority
          onError={finishIntro}
        />
      </div>
      <div className="myado-intro-seam" aria-hidden="true" />
      <button className="myado-intro-skip" type="button" onClick={finishIntro}>
        Skip intro
      </button>
    </div>
  );
}
