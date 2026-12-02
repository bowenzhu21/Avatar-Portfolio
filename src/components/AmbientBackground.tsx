"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";

type ConnectionPreference = EventTarget & { saveData?: boolean };
type VideoVariant = "mobile" | "desktop";

export function AmbientBackground() {
  const [videoVariant, setVideoVariant] = useState<VideoVariant | null>(null);

  useEffect(() => {
    const smallScreen = window.matchMedia("(max-width: 767px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: ConnectionPreference }).connection;
    const update = () => setVideoVariant(
      reducedMotion.matches || connection?.saveData ? null : smallScreen.matches ? "mobile" : "desktop",
    );
    update();
    smallScreen.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);
    connection?.addEventListener("change", update);
    return () => {
      smallScreen.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[url('/background/bay-area-poster.webp')] bg-cover bg-center bg-no-repeat opacity-0 transition-opacity duration-700 ease-in-out motion-reduce:transition-none md:opacity-100"
      />
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[url('/background/bay-area-mobile-poster.webp')] bg-cover bg-center bg-no-repeat opacity-100 transition-opacity duration-700 ease-in-out motion-reduce:transition-none md:opacity-0"
      />
      <AnimatePresence initial={false}>
        {videoVariant ? <AmbientVideo key={videoVariant} variant={videoVariant} /> : null}
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(rgba(15,18,21,0.25),rgba(15,18,21,0.2))]" />
    </>
  );
}

function AmbientVideo({ variant }: { variant: VideoVariant }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let disposed = false;
    let playPending = false;
    let gestureRequired = false;

    const updatePlayback = () => {
      if (disposed) return;
      if (document.hidden || reducedMotion || !isPresent) {
        video.pause();
        return;
      }
      if (!video.paused || playPending) return;
      playPending = true;
      void video.play().then(() => {
        gestureRequired = false;
        if (disposed || document.hidden || reducedMotion || !isPresent) video.pause();
      }).catch(() => {
        gestureRequired = true;
      }).finally(() => {
        playPending = false;
      });
    };
    const retryPlayback = () => {
      if (gestureRequired) updatePlayback();
    };
    updatePlayback();
    document.addEventListener("visibilitychange", updatePlayback);
    window.addEventListener("pointerup", retryPlayback, { passive: true });
    window.addEventListener("keydown", retryPlayback);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", updatePlayback);
      window.removeEventListener("pointerup", retryPlayback);
      window.removeEventListener("keydown", retryPlayback);
      video.pause();
    };
  }, [isPresent, reducedMotion]);

  return (
    <motion.video
      ref={videoRef}
      src={`/background/bay-area-${variant}.mp4`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isPlaying && !reducedMotion ? 1 : 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.7, ease: "easeInOut" }}
      onPlaying={() => setIsPlaying(true)}
      onError={() => setIsPlaying(false)}
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover motion-reduce:hidden"
      autoPlay
      loop
      muted
      playsInline
      preload="none"
      aria-hidden="true"
    />
  );
}
