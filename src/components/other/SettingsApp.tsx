"use client";

import { useSystemReducedMotion } from "@/hooks/useReducedMotionPreference";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function SettingsApp() {
  const portfolioVolume = usePortfolioStore((state) => state.portfolioVolume);
  const setPortfolioVolume = usePortfolioStore((state) => state.setPortfolioVolume);
  const muted = usePortfolioStore((state) => state.isPortfolioMuted);
  const setMuted = usePortfolioStore((state) => state.setPortfolioMuted);
  const reduceMotion = usePortfolioStore((state) => state.reduceMotion);
  const setReduceMotion = usePortfolioStore((state) => state.setReduceMotion);
  const systemReducedMotion = useSystemReducedMotion();
  const volumePercent = Math.round(portfolioVolume * 100);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[2.45rem] bg-[#f2f2f6] text-[#17191c]">
      <header className="shrink-0 px-6 pb-5 pt-7">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#92929a]">Make yourself at home</p>
        <h1 className="mt-1 text-[1.9rem] font-semibold tracking-[-0.055em]">Settings</h1>
      </header>
      <main className="min-h-0 flex-1 space-y-7 overflow-y-auto px-4 pb-9">
        <section aria-labelledby="settings-sound">
          <h2 id="settings-sound" className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.13em] text-[#85858f]">Sound</h2>
          <div className="overflow-hidden rounded-[1.2rem] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.025)]">
            <div className="flex items-center gap-3 px-4 py-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7779c5] text-white"><SpeakerIcon /></span>
              <div className="min-w-0 flex-1"><p className="text-[13px] font-medium">Mute audio</p><p className="mt-0.5 text-[10px] text-[#909099]">Music, voice, and calls</p></div>
              <Switch checked={muted} onChange={() => setMuted(!muted)} label="Mute audio" />
            </div>
            <div className="mx-4 border-t border-black/[0.055] py-4">
              <div className="mb-3 flex justify-between gap-3"><label htmlFor="portfolio-volume" className="text-[12px] font-medium">Volume</label><span className="text-[11px] tabular-nums text-[#909099]">{volumePercent}%</span></div>
              <div className="flex items-center gap-3 text-[#a1a1aa]">
                <SpeakerIcon quiet />
                <input id="portfolio-volume" type="range" min={0} max={100} step={1} value={volumePercent} onChange={(event) => setPortfolioVolume(Number(event.target.value) / 100)} aria-label="Portfolio volume" aria-valuetext={`${volumePercent} percent`} className="block h-5 w-full cursor-pointer accent-[#7779c5]" />
                <SpeakerIcon />
              </div>
            </div>
          </div>
          <p className="mt-2 px-3 text-[10px] leading-4 text-[#91919a]">Background music stays quieter than Bowen’s voice.</p>
        </section>

        <section aria-labelledby="settings-motion">
          <h2 id="settings-motion" className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.13em] text-[#85858f]">Motion</h2>
          <div className="flex items-center gap-3 rounded-[1.2rem] bg-white px-4 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.025)]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5796aa] text-white"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h10M3 12h7m-4 4h9m2-10 4 6-4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            <div className="min-w-0 flex-1"><p className="text-[13px] font-medium">Reduce motion</p><p className="mt-0.5 text-[10px] text-[#909099]">{systemReducedMotion ? "Enabled on your device" : "Gentler transitions"}</p></div>
            <Switch checked={Boolean(systemReducedMotion) || reduceMotion} onChange={() => setReduceMotion(!reduceMotion)} disabled={Boolean(systemReducedMotion)} label="Reduce motion" />
          </div>
          <p className="mt-2 px-3 text-[10px] leading-4 text-[#91919a]">{systemReducedMotion ? "Your device’s motion preference is always respected." : "Reduce movement when opening apps and browsing content."}</p>
        </section>
        <p className="px-3 text-center text-[10px] text-[#aaaab2]">Preferences apply to this visit.</p>
      </main>
    </div>
  );
}

function Switch({ checked, onChange, label, disabled = false }: { checked: boolean; onChange: () => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange} className={`relative h-[30px] w-[50px] shrink-0 rounded-full border border-black/[0.035] transition-colors duration-200 disabled:opacity-65 ${checked ? "bg-[#34b96b]" : "bg-[#e3e3e8]"}`}><span className={`absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.16)] transition-transform duration-200 motion-reduce:transition-none ${checked ? "translate-x-5" : "translate-x-0"}`} /></button>;
}

function SpeakerIcon({ quiet = false }: { quiet?: boolean }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 9.5h4l4.5-4v13l-4.5-4h-4v-5Z" fill="currentColor" />{!quiet ? <><path d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></> : null}</svg>;
}
