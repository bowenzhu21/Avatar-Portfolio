"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./PhonePowerOn.module.css";

// Run before the screen children are parsed, so the first painted frame is black
// only on the first visit in this tab. Without JavaScript the screen stays visible.
const wakeBootstrap = `(() => {
  const screen = document.currentScript?.parentElement;
  if (!screen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (window.sessionStorage.getItem("portfolio-phone-awake")) return;
    window.sessionStorage.setItem("portfolio-phone-awake", "1");
  } catch {
    return;
  }
  screen.setAttribute("data-phone-waking", "true");
  screen.setAttribute("data-phone-wake-until", String(Date.now() + 500));
})();`;

export function PhonePowerOn({ children }: { children: ReactNode }) {
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen?.hasAttribute("data-phone-waking")) return;

    const remaining = Number(screen.getAttribute("data-phone-wake-until")) - Date.now();
    function finishWake() {
      screen?.removeAttribute("data-phone-waking");
      screen?.removeAttribute("data-phone-wake-until");
    }

    if (!Number.isFinite(remaining) || remaining <= 0) {
      finishWake();
      return;
    }

    const timeout = window.setTimeout(finishWake, remaining);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div ref={screenRef} className={styles.screen} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: wakeBootstrap }} />
      <div className={styles.content}>{children}</div>
      <div className={styles.shade} aria-hidden="true" />
    </div>
  );
}
