"use client";

import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import { motion, useAnimationControls, useIsPresent, type HTMLMotionProps } from "framer-motion";
import { useCallback, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import type { PhoneScreenState } from "@/types";
import { iconTransform, type PhoneIconOrigin } from "@/utils/phone-motion";

const expanded = { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 };

export function PhoneIconButton(props: HTMLMotionProps<"button">) {
  const reducedMotion = useReducedMotionPreference();
  return <motion.button {...props} whileHover={reducedMotion ? undefined : { scale: 1.025 }} whileTap={reducedMotion ? undefined : { scale: 0.94 }} transition={{ type: "spring", stiffness: 520, damping: 30 }} />;
}

export function PhoneZoomSurface({
  children, className, style, viewportRef, origin, returnOrigin,
}: {
  children: ReactNode;
  className: string;
  style?: React.CSSProperties;
  viewportRef: RefObject<HTMLDivElement | null>;
  origin?: PhoneIconOrigin;
  returnOrigin: (destination: PhoneScreenState) => PhoneIconOrigin | undefined;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotionPreference();
  const initialOrigin = useRef(origin);
  const hasEntered = useRef(false);

  const collapsed = useCallback((target: PhoneIconOrigin) => {
    const viewport = viewportRef.current;
    const surface = surfaceRef.current;
    if (!viewport || !surface) return expanded;

    // Layout offsets remain stable even while a previous animation is running.
    let left = 0;
    let top = 0;
    let node: HTMLElement | null = surface;
    while (node && node !== viewport) {
      left += node.offsetLeft;
      top += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    return iconTransform(target,
      { width: viewport.clientWidth, height: viewport.clientHeight },
      { left, top, width: surface.offsetWidth, height: surface.offsetHeight });
  }, [viewportRef]);

  useLayoutEffect(() => {
    if (!isPresent) return;
    if (!initialOrigin.current || reducedMotion) {
      hasEntered.current = true;
      controls.set(expanded);
      return;
    }
    if (!hasEntered.current) {
      controls.set({ ...collapsed(initialOrigin.current), opacity: 0 });
      hasEntered.current = true;
    }
    void controls.start({
      ...expanded,
      transition: {
        type: "spring", duration: 0.34, bounce: 0.06,
        opacity: { duration: 0.12, ease: "easeOut" },
      },
    });
  }, [collapsed, controls, isPresent, reducedMotion]);

  return (
    <motion.div
      ref={surfaceRef}
      initial={false}
      animate={controls}
      exit="close"
      variants={{
        close: (destination: PhoneScreenState) => {
          const target = destination && returnOrigin(destination);
          return {
            ...(target && !reducedMotion ? collapsed(target) : expanded),
            opacity: 0,
            transition: reducedMotion ? { duration: 0 } : {
              duration: target ? 0.24 : 0.16,
              ease: [0.32, 0, 0.67, 0],
              opacity: { duration: 0.12, delay: target ? 0.12 : 0 },
            },
          };
        },
      }}
      inert={!isPresent}
      aria-hidden={!isPresent || undefined}
      className={className}
      style={{ ...style, transformOrigin: "50% 50%", pointerEvents: isPresent ? "auto" : "none" }}
    >
      {children}
    </motion.div>
  );
}
