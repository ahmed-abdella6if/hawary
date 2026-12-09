"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function HeroSlides({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % images.length), 6500);
    return () => clearInterval(t);
  }, [images.length]);
  return (
    <div className="absolute inset-0" aria-hidden={images.length > 1 ? undefined : true}>
      {images.map((src, idx) => (
        <Image
          key={src}
          src={src}
          alt={idx === 0 ? alt : ""}
          fill
          priority={idx === 0}
          sizes="100vw"
          className={`object-cover transition-[opacity,transform] duration-[2.2s] ease-out ${idx === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
        />
      ))}
    </div>
  );
}
