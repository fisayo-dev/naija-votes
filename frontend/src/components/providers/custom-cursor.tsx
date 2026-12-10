"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const INTERACTIVE = 'a, button, [role="button"], [role="tab"], [role="option"], label, summary, select, [data-cursor="hover"]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/**
 * Dot that tracks the pointer exactly, plus a ring that trails it and grows
 * over anything clickable. Mouse/trackpad only; touch keeps native behaviour.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dot.current;
    const r = ring.current;
    if (!d || !r || !window.matchMedia("(pointer: fine)").matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    gsap.set([d, r], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: reduced ? 0.01 : 0.35, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: reduced ? 0.01 : 0.35, ease: "power3" });

    let visible = false;
    let state: "idle" | "hover" | "text" = "idle";

    const setState = (next: typeof state) => {
      if (next === state) return;
      state = next;
      gsap.to(r, {
        scale: next === "hover" ? 1.7 : next === "text" ? 0.4 : 1,
        backgroundColor: next === "hover" ? "color-mix(in oklch, var(--primary) 14%, transparent)" : "transparent",
        autoAlpha: next === "text" ? 0 : 1,
        duration: 0.3,
        ease: "power3.out",
      });
      gsap.to(d, { autoAlpha: next === "text" ? 0 : 1, scale: next === "hover" ? 0 : 1, duration: 0.2 });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!visible) {
        visible = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { autoAlpha: 1, duration: 0.2 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const el = e.target as Element | null;
      setState(el?.closest(TEXT) ? "text" : el?.closest(INTERACTIVE) ? "hover" : "idle");
    };
    const onLeave = () => {
      visible = false;
      gsap.to([d, r], { autoAlpha: 0, duration: 0.2 });
    };
    const onDown = () => gsap.to(r, { scale: state === "hover" ? 1.4 : 0.8, duration: 0.15, ease: "power3.out" });
    const onUp = () => gsap.to(r, { scale: state === "hover" ? 1.7 : 1, duration: 0.3, ease: "power3.out" });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      root.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([d, r]);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] size-9 rounded-full border-[1.5px] border-primary opacity-0"
      />
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[9999] size-1.5 rounded-full bg-primary opacity-0" />
    </>
  );
}
