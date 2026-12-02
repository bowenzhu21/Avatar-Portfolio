"use client";

import { useEffect } from "react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";

const GLASS_SELECTOR = ".glass-surface, .glass-surface-strong, .glass-surface-light";

interface Reflection {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  opacity: number;
}

// One delegated listener covers glass surfaces mounted later by phone navigation.
// Only the hovered surface and any fading predecessor need animation frames.
export function useGlassReflections() {
  const reducedMotion = useReducedMotionPreference();
  useEffect(() => {
    if (reducedMotion) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const reflections = new Map<HTMLElement, Reflection>();
    let active: HTMLElement | null = null;
    let frame = 0;
    let lastFrame = 0;

    function clearProperties(element: HTMLElement) {
      element.style.removeProperty("--glass-pointer-x");
      element.style.removeProperty("--glass-pointer-y");
      element.style.removeProperty("--glass-reflection");
    }

    function tick(now: number) {
      const elapsed = lastFrame ? Math.min(now - lastFrame, 64) : 16;
      const follow = 1 - Math.exp(-elapsed / 65);
      const fade = 1 - Math.exp(-elapsed / 110);
      lastFrame = now;
      frame = 0;
      let needsFrame = false;

      reflections.forEach((reflection, element) => {
        if (!element.isConnected) {
          reflections.delete(element);
          if (active === element) active = null;
          return;
        }

        const targetOpacity = active === element
          ? (element.classList.contains("glass-surface-light") ? 0.055 : 0.095)
          : 0;
        reflection.x += (reflection.targetX - reflection.x) * follow;
        reflection.y += (reflection.targetY - reflection.y) * follow;
        reflection.opacity += (targetOpacity - reflection.opacity) * fade;

        if (active !== element && reflection.opacity < 0.001) {
          clearProperties(element);
          reflections.delete(element);
          return;
        }

        element.style.setProperty("--glass-pointer-x", `${reflection.x.toFixed(1)}px`);
        element.style.setProperty("--glass-pointer-y", `${reflection.y.toFixed(1)}px`);
        element.style.setProperty("--glass-reflection", reflection.opacity.toFixed(4));
        needsFrame ||= Math.abs(reflection.targetX - reflection.x) > 0.1
          || Math.abs(reflection.targetY - reflection.y) > 0.1
          || Math.abs(targetOpacity - reflection.opacity) > 0.0005;
      });

      if (needsFrame) frame = window.requestAnimationFrame(tick);
      else lastFrame = 0;
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(tick);
    }

    function leave() {
      active = null;
      if (reflections.size) schedule();
    }

    function onPointerMove(event: PointerEvent) {
      if (!media.matches || event.pointerType !== "mouse") return;
      const element = event.target instanceof Element
        ? event.target.closest<HTMLElement>(GLASS_SELECTOR)
        : null;
      if (!element) {
        leave();
        return;
      }

      const bounds = element.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const reflection = reflections.get(element);
      if (reflection) {
        reflection.targetX = x;
        reflection.targetY = y;
      } else {
        reflections.set(element, { x, y, targetX: x, targetY: y, opacity: 0 });
      }
      active = element;
      schedule();
    }

    function onPointerOut(event: PointerEvent) {
      if (!event.relatedTarget) leave();
    }

    function reset() {
      window.cancelAnimationFrame(frame);
      reflections.forEach((_, element) => clearProperties(element));
      reflections.clear();
      active = null;
      frame = 0;
      lastFrame = 0;
    }

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("scroll", leave, { passive: true, capture: true });
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", reset);
    media.addEventListener("change", reset);

    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("scroll", leave, true);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", reset);
      media.removeEventListener("change", reset);
      reset();
    };
  }, [reducedMotion]);
}
