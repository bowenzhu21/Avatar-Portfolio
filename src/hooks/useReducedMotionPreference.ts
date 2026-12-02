"use client";

import { useSyncExternalStore } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const motionQuery = "(prefers-reduced-motion: reduce)";
const getServerSnapshot = () => false;
const getSnapshot = () => window.matchMedia(motionQuery).matches;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useSystemReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Respect the device preference, with an additional per-visit override. */
export function useReducedMotionPreference() {
  const systemReducedMotion = useSystemReducedMotion();
  const reduceMotion = usePortfolioStore((state) => state.reduceMotion);
  return Boolean(systemReducedMotion) || reduceMotion;
}
