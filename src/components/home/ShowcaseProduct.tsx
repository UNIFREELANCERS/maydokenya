import Image from "next/image";
import type { CSSProperties } from "react";

export interface ShowcaseProductConfig {
  id: string;
  name: string;
  image: string;
  x: number;
  bottom: number;
  width: number;
  height: number;
  zIndex: number;
  rotation?: number;
  mobile: {
    x: number;
    bottom: number;
    width: number;
    height: number;
    hidden?: boolean;
  };
}

export function ShowcaseProduct({ product }: { product: ShowcaseProductConfig }) {
  const style = {
    "--product-x": `${product.x}%`,
    "--product-bottom": `${product.bottom}px`,
    "--product-width": `${product.width}px`,
    "--product-height": `${product.height}px`,
    "--product-rotation": `${product.rotation ?? 0}deg`,
    "--product-mobile-x": `${product.mobile.x}%`,
    "--product-mobile-bottom": `${product.mobile.bottom}px`,
    "--product-mobile-width": `${product.mobile.width}px`,
    "--product-mobile-height": `${product.mobile.height}px`,
    zIndex: product.zIndex,
  } as CSSProperties;

  return (
    <div className="showcase-product" data-mobile-hidden={product.mobile.hidden || undefined} style={style}>
      <span className="showcase-product-shadow" aria-hidden="true" />
      <Image
        src={product.image}
        alt={product.name}
        width={500}
        height={500}
        sizes="(max-width: 560px) 120px, (max-width: 820px) 220px, 336px"
        loading="eager"
      />
    </div>
  );
}
