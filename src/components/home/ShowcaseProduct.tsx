import Image from "next/image";
import type { CSSProperties } from "react";

export interface ShowcaseProductConfig {
  id: string;
  name: string;
  image: string;
  x: number;
  bottom: number;
  desktopBottom: number;
  width: number;
  height?: number;
  zIndex: number;
  rotation?: number;
  entranceDelay?: number;
  reflection?: boolean;
}

export function ShowcaseProduct({ product, active = true }: { product: ShowcaseProductConfig; active?: boolean }) {
  const style = {
    "--product-x": `${product.x}%`,
    "--product-bottom": `${product.bottom}px`,
    "--product-desktop-bottom": `${product.desktopBottom}px`,
    "--product-width": `${product.width}px`,
    "--product-height": `${product.height ?? 220}px`,
    "--product-rotation": `${product.rotation ?? 0}deg`,
    "--product-delay": `${product.entranceDelay ?? 0}ms`,
    zIndex: product.zIndex,
  } as CSSProperties;

  return (
    <div
      className={`showcase-product${product.reflection ? " showcase-product-reflection" : ""}${active ? " active" : ""}`}
      style={style}
      aria-hidden={!active}
    >
      <span className="showcase-product-shadow" aria-hidden="true" />
      <Image
        src={product.image}
        alt={product.name}
        width={500}
        height={500}
        sizes="(max-width: 820px) 200px, 454px"
        loading={active ? "eager" : "lazy"}
      />
    </div>
  );
}
