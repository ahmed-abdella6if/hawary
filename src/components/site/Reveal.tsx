"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not(.is-visible)";

/**
 * Adds `is-visible` to [data-reveal] elements as they enter the viewport. Content stays visible without JS.
 * Also watches the DOM: streamed or client-rendered content that arrives after this effect runs
 * (e.g. product pages) must be revealed too, or it would stay hidden.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const show = (el: Element) => el.classList.add("is-visible");

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(SELECTOR).forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      // threshold 0: image reveals start fully clipped (clip-path), which the browser reports as a
      // 0% intersection ratio, so any higher threshold would never fire and the image stayed hidden.
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    const watch = (root: ParentNode) => {
      if (root instanceof Element && root.matches(SELECTOR)) io.observe(root);
      root.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    };
    watch(document);

    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && watch(n));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}
