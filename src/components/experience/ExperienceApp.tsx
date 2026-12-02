"use client";

import Image from "next/image";
import { AppHeader } from "@/components/apps/AppNavigation";
import { EducationApp } from "@/components/experience/EducationApp";
import { experienceScreens } from "@/data/experienceScreens";

export function ExperienceApp({ screenId }: { screenId: keyof typeof experienceScreens }) {
  const screen = experienceScreens[screenId];
  if (screenId === "school") return <EducationApp />;

  return (
    <div className="experience-app" style={{ background: screen.background }}>
      {screen.backgroundImageSrc ? <div className="experience-background" style={{ backgroundImage: `url("${screen.backgroundImageSrc}")` }} aria-hidden="true" /> : null}
      <div className="experience-shade" aria-hidden="true" />
      <AppHeader title={screen.title} />
      <div className="app-scroll relative min-h-0 flex-1 overflow-y-auto px-6 pb-9 pt-6">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl shadow-lg"><Image src={screen.iconSrc} alt="" fill sizes="64px" className="object-cover" /></div>
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">{screen.status === "incoming" ? "Up next" : "Experience"}</p><h1 className="mt-1 text-[25px] font-semibold leading-tight tracking-[-0.04em]">{screen.title}</h1></div>
        </div>
        <h2 className="mt-6 text-[19px] font-medium leading-snug tracking-tight">{screen.role}</h2>
        <dl className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-xs">
          <div className="flex justify-between gap-3"><dt className="text-white/50">When</dt><dd className="text-right text-white/90">{screen.date}</dd></div>
          {screen.location ? <div className="flex justify-between gap-3"><dt className="text-white/50">Where</dt><dd className="text-right text-white/90">{screen.location}</dd></div> : null}
        </dl>
        {screen.description ? <p className="mt-6 text-[14px] leading-7 text-white/80">{screen.description}</p> : null}
        {screen.bullets.length ? <section className="mt-8"><h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50">What I worked on</h2><ul className="mt-2 divide-y divide-white/10">{screen.bullets.map((bullet) => <li key={bullet} className="flex gap-3 py-5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: screen.accent }} /><p className="text-[13px] leading-[1.85] text-white/85">{bullet}</p></li>)}</ul></section> : null}
      </div>
    </div>
  );
}
