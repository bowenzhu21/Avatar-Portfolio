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
  screen.setAttribute("data-phone-wake-until", String(Date.now() + 1000));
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
      <div className={styles.shade} aria-hidden="true">
        <svg className={styles.logo} viewBox="0 0 24 24" fill="currentColor" focusable="false">
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.59 7.59 9.13 7.31c1.35.07 2.29.75 3.08.81 1.18-.24 2.31-.94 3.57-.85 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.62 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
        </svg>
      </div>
    </div>
  );
}
