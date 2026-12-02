"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";
import { getSpotifyTrackById, spotifyTracks } from "@/data/spotify";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import { usePortfolioStore } from "@/store/usePortfolioStore";

function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
}

export function SpotifyApp() {
  const selectedTrackId = usePortfolioStore((state) => state.selectedSpotifyTrackId);
  const setSelectedTrackId = usePortfolioStore((state) => state.setSelectedSpotifyTrackId);
  const playing = usePortfolioStore((state) => state.isSpotifyPlaying);
  const currentTime = usePortfolioStore((state) => state.spotifyCurrentTime);
  const duration = usePortfolioStore((state) => state.spotifyDuration);
  const seek = usePortfolioStore((state) => state.seekSpotify);
  const play = usePortfolioStore((state) => state.playSpotify);
  const setPaused = usePortfolioStore((state) => state.setSpotifyPaused);
  const interactionPhase = usePortfolioStore((state) => state.interactionPhase);
  const [expanded, setExpanded] = useState(false);
  const miniPlayerRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotionPreference();
  const activeTrack = getSpotifyTrackById(selectedTrackId);
  const pausedForVoice = interactionPhase !== "idle";
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  function togglePlayback() {
    if (playing) setPaused(true);
    else play();
  }

  function changeTrack(direction: -1 | 1) {
    if (direction === -1 && currentTime > 3) {
      seek(0);
      return;
    }
    const index = spotifyTracks.findIndex((track) => track.id === activeTrack.id);
    setSelectedTrackId(spotifyTracks[(index + direction + spotifyTracks.length) % spotifyTracks.length]!.id);
  }

  function closePlayer() {
    setExpanded(false);
    window.requestAnimationFrame(() => miniPlayerRef.current?.focus({ preventScroll: true }));
  }

  const playLabel = pausedForVoice ? "Music paused for voice" : playing ? "Pause music" : "Play music";

  return (
    <div className="relative h-full min-h-0 overflow-hidden rounded-[2.45rem] bg-[#111311] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[45%] opacity-40" style={{ background: `radial-gradient(ellipse at 15% 0%, ${activeTrack.accent}70, transparent 70%)` }} />
      <div className="relative flex h-full min-h-0 flex-col" inert={expanded} aria-hidden={expanded || undefined}>
        <header className="flex shrink-0 items-center justify-between gap-4 px-6 pb-5 pt-7">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">Your soundtrack</p>
            <h1 className="mt-1 text-[1.9rem] font-semibold tracking-[-0.055em]">Spotify</h1>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[13px] font-medium text-white/85" aria-hidden="true">B</div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-28">
          <div className="mb-2 flex items-center justify-between px-2">
            <h2 className="text-[13px] font-medium text-white/80">Library</h2>
            <span className="text-[11px] tabular-nums text-white/40">{spotifyTracks.length} songs</span>
          </div>
          <div className="space-y-1">
            {spotifyTracks.map((track) => {
              const active = track.id === activeTrack.id;
              return (
                <button key={track.id} type="button" onClick={() => setSelectedTrackId(track.id)} aria-pressed={active}
                  className={`flex min-h-[68px] w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${active ? "bg-white/[0.075]" : "hover:bg-white/[0.045]"}`}>
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
                    <Image src={track.coverSrc} alt="" fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-[0.84rem] font-medium ${active ? "text-[#72dd98]" : "text-white/90"}`}>{track.title}</p>
                    <p className="mt-1 truncate text-[11px] text-white/45">{track.artist}</p>
                  </div>
                  {active && playing ? <span className="flex items-center gap-[2px] text-[#72dd98]" aria-label="Playing"><span className="h-2 w-[2px] rounded-full bg-current" /><span className="h-3.5 w-[2px] rounded-full bg-current" /><span className="h-2.5 w-[2px] rounded-full bg-current" /></span> : <span className="text-[10px] tabular-nums text-white/35">{track.duration}</span>}
                </button>
              );
            })}
          </div>
        </main>

        <div className="absolute inset-x-3 bottom-4 overflow-hidden rounded-[1.2rem] border border-white/15 bg-[#2a2e2b]/95 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl">
          <div className="flex items-center gap-1 px-2 py-2">
            <button ref={miniPlayerRef} type="button" onClick={() => setExpanded(true)} aria-label={`Open now playing: ${activeTrack.title}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 text-left">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md bg-white/5"><Image src={activeTrack.coverSrc} alt="" fill sizes="44px" className="object-cover" /></div>
              <div className="min-w-0"><p className="truncate text-[12px] font-medium">{activeTrack.title}</p><p className="mt-1 truncate text-[10px] text-white/50">{pausedForVoice ? "Paused for voice" : activeTrack.artist}</p></div>
            </button>
            <button type="button" onClick={togglePlayback} disabled={pausedForVoice} aria-label={playLabel} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 disabled:opacity-40"><PlaybackIcon playing={playing && !pausedForVoice} /></button>
          </div>
          <div className="mx-3 h-[2px] overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-white/75" style={{ width: `${progress}%` }} /></div>
        </div>
      </div>

      <AnimatePresence>
        {expanded ? (
          <motion.section key="now-playing" initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : 18 }} transition={{ duration: reduceMotion ? 0.12 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={(event) => { if (event.key === "Escape") closePlayer(); }}
            aria-label="Now playing" className="absolute inset-0 z-20 flex min-h-0 flex-col bg-[#101210]">
            <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: `radial-gradient(ellipse at 50% 5%, ${activeTrack.accent}88, transparent 70%)` }} />
            <header className="relative flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-4">
              <button autoFocus type="button" onClick={closePlayer} aria-label="Back to music library" className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
              <div className="text-center"><p className="text-[9px] uppercase tracking-[0.2em] text-white/45">Now playing</p><p className="mt-1 text-[11px] font-medium text-white/75">Your soundtrack</p></div>
              <div className="w-11" />
            </header>
            <div className="relative flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-7 pb-8 pt-5">
              <div className="relative mx-auto aspect-square w-full max-w-[15.5rem] shrink-0 overflow-hidden rounded-[1rem] shadow-[0_18px_50px_rgba(0,0,0,0.35)]"><Image src={activeTrack.coverSrc} alt={`${activeTrack.title} cover`} fill sizes="248px" className="object-cover" /></div>
              <div className="mt-7"><h2 className="text-[1.35rem] font-semibold leading-tight tracking-[-0.04em]">{activeTrack.title}</h2><p className="mt-2 text-[13px] text-white/50">{activeTrack.artist}</p></div>
              <div className="mt-5">
                <input type="range" min={0} max={duration || 1} step={0.1} value={Math.min(currentTime, duration || 0)} disabled={duration <= 0} onChange={(event) => seek(Number(event.target.value))} aria-label="Playback position" aria-valuetext={`${formatTime(currentTime)} of ${duration ? formatTime(duration) : activeTrack.duration}`} className="block h-5 w-full cursor-pointer accent-white disabled:opacity-30" />
                <div className="mt-1 flex justify-between text-[10px] tabular-nums text-white/45"><span>{formatTime(currentTime)}</span><span>{duration ? formatTime(duration) : activeTrack.duration}</span></div>
              </div>
              <div className="mt-5 flex shrink-0 items-center justify-center gap-9">
                <button type="button" aria-label="Previous track" onClick={() => changeTrack(-1)} className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"><SkipIcon previous /></button>
                <button type="button" aria-label={playLabel} disabled={pausedForVoice} onClick={togglePlayback} className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#101210] shadow-[0_4px_20px_rgba(0,0,0,0.16)] transition-transform active:scale-95 disabled:opacity-45"><PlaybackIcon playing={playing && !pausedForVoice} /></button>
                <button type="button" aria-label="Next track" onClick={() => changeTrack(1)} className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"><SkipIcon /></button>
              </div>
              <p className="mt-6 text-center text-[10px] text-white/35">{pausedForVoice ? "Music will return after your conversation." : "A little background for your visit."}</p>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function PlaybackIcon({ playing }: { playing: boolean }) {
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <><rect x="6" y="4.5" width="4" height="15" rx="1" /><rect x="14" y="4.5" width="4" height="15" rx="1" /></> : <path d="M8 4.5a1 1 0 0 0-1.5.86v13.28A1 1 0 0 0 8 19.5l11-6.64a1 1 0 0 0 0-1.72L8 4.5Z" />}</svg>;
}

function SkipIcon({ previous = false }: { previous?: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={previous ? "rotate-180" : undefined}><path d="M5 5.3v13.4c0 .6.7 1 1.2.6l9.2-6.7a.75.75 0 0 0 0-1.2L6.2 4.7c-.5-.4-1.2 0-1.2.6Z" /><rect x="17" y="4.5" width="2.5" height="15" rx="1" /></svg>;
}
