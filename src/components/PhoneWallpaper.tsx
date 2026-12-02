"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import styles from "./PhoneWallpaper.module.css";

/** One persistent backdrop, independent of the home and app transitions. */
export function PhoneWallpaper({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [inView, setInView] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setDocumentVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);

    const element = ref.current;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 },
    );

    if (element && observer) observer.observe(element);
    else setInView(true);

    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      observer?.disconnect();
    };
  }, []);

  const motionState = reducedMotion ? "reduced" : active && inView && documentVisible ? "running" : "paused";

  return (
    <div ref={ref} className={styles.wallpaper} aria-hidden="true" data-phone-wallpaper data-wallpaper-motion={motionState}>
      <div className={styles.image} />
    </div>
  );
}
