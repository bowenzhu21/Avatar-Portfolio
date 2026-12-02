"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { photoLibrary } from "@/data/photos";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import { resolvePhotoGestureAxis, resolvePhotoSwipe, type PhotoGestureAxis } from "@/utils/photo-gestures";
import type { PhotoAsset } from "@/types";

type PhotoRect = { left: number; top: number; width: number; height: number };
type PhotoSize = { width: number; height: number };
type PhotoPreview = { src: string; size: PhotoSize };
const photoEase = [0.22, 1, 0.36, 1] as const;

export function PhotosApp() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [launchRect, setLaunchRect] = useState<PhotoRect | null>(null);
  const [returnRect, setReturnRect] = useState<PhotoRect | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const thumbnailRefs = useRef(new Map<number, HTMLButtonElement>());
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef(0);
  const openedIndexRef = useRef(0);
  const navigationRequestRef = useRef(0);
  const pendingIndexRef = useRef<number | null>(null);
  const decodedPreviewsRef = useRef(new Map<number, PhotoPreview>());

  const activePhoto = activeIndex === null ? null : photoLibrary[activeIndex] ?? null;

  function thumbnailRect(index: number, visibleOnly = false): PhotoRect | null {
    const viewport = viewportRef.current;
    const thumbnail = thumbnailRefs.current.get(index);
    if (!viewport || !thumbnail) return null;

    const frame = viewport.getBoundingClientRect();
    const tile = thumbnail.getBoundingClientRect();
    if (!frame.width || !frame.height) return null;
    // Normalize to the phone's own pixels, even while its app-launch transform is settling.
    const scaleX = viewport.clientWidth / frame.width;
    const scaleY = viewport.clientHeight / frame.height;
    const rect = {
      left: (tile.left - frame.left) * scaleX,
      top: (tile.top - frame.top) * scaleY,
      width: tile.width * scaleX,
      height: tile.height * scaleY,
    };
    if (visibleOnly && (rect.top < 0 || rect.top + rect.height > viewport.clientHeight)) return null;
    return rect;
  }

  function thumbnailPreview(index: number): PhotoPreview | null {
    const decoded = decodedPreviewsRef.current.get(index);
    if (decoded) return decoded;
    const image = thumbnailRefs.current.get(index)?.querySelector("img");
    return image?.complete && image.naturalWidth && image.naturalHeight
      ? { src: image.currentSrc || image.src, size: { width: image.naturalWidth, height: image.naturalHeight } }
      : null;
  }

  function cancelPendingNavigation() {
    navigationRequestRef.current += 1;
    pendingIndexRef.current = null;
  }

  function openPhoto(index: number) {
    cancelPendingNavigation();
    savedScrollTopRef.current = scrollContainerRef.current?.scrollTop ?? 0;
    openedIndexRef.current = index;
    setLaunchRect(thumbnailRect(index));
    setReturnRect(null);
    setIsClosing(false);
    setActiveIndex(index);
  }

  function closeViewer() {
    if (activeIndex === null || isClosing) return;
    cancelPendingNavigation();
    setReturnRect(thumbnailRect(activeIndex, true));
    setIsClosing(true);
  }

  function finishClose() {
    setActiveIndex(null);
    setIsClosing(false);
    requestAnimationFrame(() => {
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = savedScrollTopRef.current;
      thumbnailRefs.current.get(openedIndexRef.current)?.focus({ preventScroll: true });
    });
  }

  async function showPhoto(index: number) {
    if (isClosing || activeIndex === null) return;
    const current = pendingIndexRef.current ?? activeIndex;
    const nextIndex = Math.max(0, Math.min(photoLibrary.length - 1, index));
    if (nextIndex === current) return;

    const request = ++navigationRequestRef.current;
    pendingIndexRef.current = nextIndex;
    if (!thumbnailPreview(nextIndex)) {
      // Keep the current frame visible until an unseen target can actually paint.
      const image = new window.Image();
      image.src = photoLibrary[nextIndex].src;
      try {
        await image.decode();
      } catch {
        if (request === navigationRequestRef.current) pendingIndexRef.current = null;
        return;
      }
      if (request !== navigationRequestRef.current) return;
      decodedPreviewsRef.current.set(nextIndex, {
        src: image.src,
        size: { width: image.naturalWidth, height: image.naturalHeight },
      });
    }
    if (request !== navigationRequestRef.current) return;
    pendingIndexRef.current = null;
    setLaunchRect(null);
    setActiveIndex(nextIndex);
  }

  function showPrevious() {
    if (activeIndex !== null) void showPhoto((pendingIndexRef.current ?? activeIndex) - 1);
  }

  function showNext() {
    if (activeIndex !== null) void showPhoto((pendingIndexRef.current ?? activeIndex) + 1);
  }

  useEffect(() => () => { navigationRequestRef.current += 1; }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (!["Escape", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, isClosing]);

  return (
    <div ref={viewportRef} className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-[2.45rem] bg-[#f7f7f8]">
      <PhotosLibraryGrid
        photoItems={photoLibrary}
        onOpenPhoto={openPhoto}
        scrollContainerRef={scrollContainerRef}
        thumbnailRefs={thumbnailRefs}
        isViewerOpen={activePhoto !== null}
      />
      {!activePhoto ? (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex justify-center">
          <div className="glass-surface-light pointer-events-auto flex items-center gap-3 rounded-full border bg-white/80 py-2 pl-4 pr-2 text-[#22242a] shadow-[0_6px_24px_rgba(0,0,0,0.12)]">
            <div className="flex items-baseline gap-2">
              <h1 className="text-[0.88rem] font-semibold tracking-[-0.02em]">Library</h1>
              <span className="text-[0.7rem] text-black/50">{photoLibrary.length} photos</span>
            </div>
            <button
              type="button"
              onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: "auto" })}
              aria-label="Scroll to newest photos"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.045] transition hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff]"
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true"><path d="m5.5 9 4.5-4.5L14.5 9M10 5v10.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      ) : null}
      {activePhoto && activeIndex !== null ? (
        <PhotoViewer
          photo={activePhoto}
          photoIndex={activeIndex}
          photoItems={photoLibrary}
          preview={thumbnailPreview(activeIndex)}
          viewportRef={viewportRef}
          launchRect={launchRect}
          returnRect={returnRect}
          isClosing={isClosing}
          hasPrevious={activeIndex > 0}
          hasNext={activeIndex < photoLibrary.length - 1}
          onClose={closeViewer}
          onCloseComplete={finishClose}
          onPrevious={showPrevious}
          onNext={showNext}
          onSelectPhoto={(index) => { void showPhoto(index); }}
        />
      ) : null}
    </div>
  );
}

function PhotosLibraryGrid({
  photoItems,
  onOpenPhoto,
  scrollContainerRef,
  thumbnailRefs,
  isViewerOpen,
}: {
  photoItems: PhotoAsset[];
  onOpenPhoto: (index: number) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  thumbnailRefs: React.RefObject<Map<number, HTMLButtonElement>>;
  isViewerOpen: boolean;
}) {
  return (
    <div
      ref={scrollContainerRef}
      inert={isViewerOpen || undefined}
      aria-hidden={isViewerOpen || undefined}
      className="photos-scrollbar h-full overflow-y-scroll overscroll-contain bg-[#f7f7f8] px-[2px] pb-20 pt-[2px]"
    >
      <div className="grid grid-cols-3 gap-[1px]">
        {photoItems.map((photo, index) => (
          <button
            key={photo.id}
            ref={(element) => {
              if (element) thumbnailRefs.current.set(index, element);
              else thumbnailRefs.current.delete(index);
            }}
            type="button"
            onClick={() => onOpenPhoto(index)}
            className="group relative aspect-square overflow-hidden bg-black/4"
            aria-label={`Open photo ${index + 1}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 768px) 33vw, 120px"
              className="object-cover transition duration-300 group-hover:brightness-[1.03]"
              priority={index < 12}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function PhotoViewer({
  photo,
  photoIndex,
  photoItems,
  preview,
  viewportRef,
  launchRect,
  returnRect,
  isClosing,
  hasPrevious,
  hasNext,
  onClose,
  onCloseComplete,
  onPrevious,
  onNext,
  onSelectPhoto,
}: {
  photo: PhotoAsset;
  photoIndex: number;
  photoItems: PhotoAsset[];
  preview: PhotoPreview | null;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  launchRect: PhotoRect | null;
  returnRect: PhotoRect | null;
  isClosing: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onClose: () => void;
  onCloseComplete: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelectPhoto: (index: number) => void;
}) {
  const reduceMotion = useReducedMotionPreference();
  const touchStartRef = useRef<{ x: number; y: number; axis: PhotoGestureAxis } | null>(null);
  const dragY = useMotionValue(0);
  const dragScale = useTransform(dragY, [0, 200], [1, 0.94]);
  const doneRef = useRef<HTMLButtonElement | null>(null);
  const filmstripRef = useRef<HTMLDivElement | null>(null);
  const selectedThumbnailRef = useRef<HTMLButtonElement | null>(null);
  const [viewportSize, setViewportSize] = useState(() => ({
    width: viewportRef.current?.clientWidth ?? 360,
    height: viewportRef.current?.clientHeight ?? 750,
  }));

  useEffect(() => {
    doneRef.current?.focus({ preventScroll: true });
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => setViewportSize({ width: viewport.clientWidth, height: viewport.clientHeight }));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewportRef]);

  useEffect(() => {
    const strip = filmstripRef.current;
    const selected = selectedThumbnailRef.current;
    if (!strip || !selected) return;
    strip.scrollTo({ left: selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
  }, [photoIndex, reduceMotion]);

  function settleDrag() {
    if (reduceMotion) dragY.set(0);
    else animate(dragY, 0, { duration: 0.25, ease: photoEase });
  }

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    const touch = event.touches[0];
    if (event.touches.length !== 1) { touchStartRef.current = null; settleDrag(); return; }
    if (!start || !touch || isClosing) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    start.axis = resolvePhotoGestureAxis(dx, dy, start.axis);
    if (start.axis === "y" && !reduceMotion) dragY.set(Math.max(0, dy) * 0.7);
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    settleDrag();
    if (!start || !touch || isClosing) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const intent = resolvePhotoSwipe(dx, dy, start.axis);
    if (intent === "dismiss") onClose();
    if (intent === "previous" && hasPrevious) onPrevious();
    if (intent === "next" && hasNext) onNext();
  }

  return (
    <div
      role="dialog"
      aria-label="Photo viewer"
      aria-modal="true"
      inert={isClosing || undefined}
      className="absolute inset-0 z-20"
    >
      <motion.div
        initial={{ opacity: reduceMotion ? 1 : 0 }}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.28, ease: photoEase }}
        className="absolute inset-0 bg-black"
      />
      <motion.div
        className="absolute inset-0 touch-none"
        style={{ y: dragY, scale: dragScale }}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStartRef.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY, axis: null } : null;
        }}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => { touchStartRef.current = null; settleDrag(); }}
      >
        <AnimatePresence initial={true}>
          <PhotoFrame
            key={photo.id}
            photo={photo}
            preview={preview}
            viewportSize={viewportSize}
            launchRect={launchRect}
            returnRect={returnRect}
            isClosing={isClosing}
            onCloseComplete={onCloseComplete}
          />
        </AnimatePresence>
      </motion.div>
      <motion.div
        initial={{ opacity: reduceMotion ? 1 : 0 }}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.18, delay: isClosing || reduceMotion ? 0 : 0.12 }}
        className="pointer-events-none absolute inset-0 text-white"
      >
        <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-4 pb-5 pt-3">
          <button ref={doneRef} type="button" onClick={onClose} className="pointer-events-auto min-h-10 rounded-full px-2 text-[0.9rem] font-medium text-white/90 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">Done</button>
          <span className="pr-2 text-[0.72rem] tabular-nums text-white/60" aria-live="polite">{photoIndex + 1} / {photoItems.length}</span>
        </div>
        {hasPrevious ? (
          <button type="button" onClick={onPrevious} className="pointer-events-auto absolute left-0 top-1/2 flex h-20 w-14 -translate-y-1/2 items-center justify-start bg-gradient-to-r from-black/28 to-transparent pl-2 text-3xl text-white/88 transition hover:text-white" aria-label="Previous photo">
            <span aria-hidden="true">‹</span>
          </button>
        ) : null}
        {hasNext ? (
          <button type="button" onClick={onNext} className="pointer-events-auto absolute right-0 top-1/2 flex h-20 w-14 -translate-y-1/2 items-center justify-end bg-gradient-to-l from-black/28 to-transparent pr-2 text-3xl text-white/88 transition hover:text-white" aria-label="Next photo">
            <span aria-hidden="true">›</span>
          </button>
        ) : null}
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/95 to-transparent px-3 pb-5 pt-7">
          <div ref={filmstripRef} className="photos-scrollbar relative flex items-center gap-1.5 overflow-x-auto overscroll-x-contain rounded-2xl py-2" aria-label="Photo thumbnails">
            {photoItems.map((item, index) => (
              <button
                key={item.id}
                ref={index === photoIndex ? selectedThumbnailRef : undefined}
                type="button"
                onClick={() => onSelectPhoto(index)}
                aria-label={`View photo ${index + 1}`}
                aria-current={index === photoIndex ? "true" : undefined}
                className={`relative h-11 w-9 shrink-0 overflow-hidden rounded-md transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${index === photoIndex ? "ring-2 ring-white ring-offset-2 ring-offset-black opacity-100" : "opacity-45 hover:opacity-80"}`}
              >
                <Image src={item.src} alt="" fill sizes="36px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function PhotoFrame({
  photo,
  preview,
  viewportSize,
  launchRect,
  returnRect,
  isClosing,
  onCloseComplete,
}: {
  photo: PhotoAsset;
  preview: PhotoPreview | null;
  viewportSize: PhotoSize;
  launchRect: PhotoRect | null;
  returnRect: PhotoRect | null;
  isClosing: boolean;
  onCloseComplete: () => void;
}) {
  const reduceMotion = useReducedMotionPreference();
  const [imageSize, setImageSize] = useState<PhotoSize | null>(preview?.size ?? null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const availableWidth = Math.max(1, viewportSize.width - 12);
  const availableHeight = Math.max(1, viewportSize.height - 158);
  const scale = imageSize ? Math.min(availableWidth / imageSize.width, availableHeight / imageSize.height, isImageLoaded ? 1 : Infinity) : 1;
  const width = imageSize ? imageSize.width * scale : availableWidth;
  const height = imageSize ? imageSize.height * scale : availableHeight;
  const fullRect = { left: (viewportSize.width - width) / 2, top: 56 + (availableHeight - height) / 2, width, height };
  const target = isClosing && returnRect && !reduceMotion ? returnRect : fullRect;

  return (
    <motion.div
      initial={launchRect && !reduceMotion ? { ...launchRect, opacity: 1 } : { ...fullRect, opacity: reduceMotion ? 1 : 0 }}
      animate={{ ...target, opacity: isClosing && (!returnRect || reduceMotion) ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : isClosing ? 0.28 : launchRect ? 0.34 : 0.2, ease: photoEase }}
      onAnimationComplete={() => { if (isClosing) onCloseComplete(); }}
      data-photo-frame={photo.id}
      className="absolute overflow-hidden"
    >
      {preview ? <img src={preview.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" draggable={false} /> : null}
      <img
        src={photo.src}
        alt={photo.alt}
        onLoad={(event) => {
          const image = event.currentTarget;
          setImageSize({ width: image.naturalWidth, height: image.naturalHeight });
          setIsImageLoaded(true);
        }}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-150 motion-reduce:transition-none"
        style={{ opacity: isImageLoaded ? 1 : 0 }}
        draggable={false}
      />
    </motion.div>
  );
}
