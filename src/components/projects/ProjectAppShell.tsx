"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { AppHeader } from "@/components/apps/AppNavigation";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";

interface ProjectAppLink { title: string; href: string; iconSrc: string }
interface ProjectPreview {
  src: string;
  alt: string;
  fit?: "contain" | "cover";
  paddingClassName?: string;
  label?: string;
  aspectRatio?: number;
}
interface ProjectGalleryImage extends ProjectPreview { id: number; caption?: string; href?: string }
interface ProjectAppShellProps {
  title: string;
  backgroundImageSrc: string;
  backgroundOverlayClassName?: string;
  summary: string;
  bullets: string[];
  preview: ProjectPreview;
  galleryImages?: ProjectGalleryImage[];
  links: ProjectAppLink[];
  primaryAction?: Pick<ProjectAppLink, "title" | "href">;
  shellTone?: "dark" | "light";
}
const tabs = [
  { id: "overview", label: "Overview", path: "m3 10 9-7 9 7v10H3V10Zm6 10v-7h6v7" },
  { id: "highlights", label: "Highlights", path: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" },
  { id: "gallery", label: "Gallery", path: "M3 4h18v16H3V4Zm0 12 5-5 4 4 3-3 6 6M16 8h.01" },
  { id: "links", label: "Links", path: "m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" },
] as const;
type Tab = (typeof tabs)[number]["id"];

export function ProjectAppShell({ title, backgroundImageSrc, summary, bullets, preview, galleryImages, links, primaryAction, shellTone = "dark" }: ProjectAppShellProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [imageIndex, setImageIndex] = useState(0);
  const reducedMotion = useReducedMotionPreference();
  const images: ProjectGalleryImage[] = galleryImages?.length ? galleryImages : [{ id: 1, ...preview }];
  const activeImage = images[imageIndex] ?? images[0];
  const demo = primaryAction ?? links.find((link) => /demo/i.test(link.title));
  const source = links.find((link) => /^https:\/\/github\.com\//i.test(link.href));
  const primary = demo ?? source ?? links[0];

  return (
    <div className={`project-app ${shellTone === "light" ? "project-app-light" : ""}`}>
      <div className="project-tint" style={{ backgroundImage: `url("${backgroundImageSrc}")` }} aria-hidden="true" />
      <AppHeader title={title} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={activeTab} initial={{ opacity: 0, y: reducedMotion ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.16 }} className="app-scroll h-full overflow-y-auto px-5 pb-7 pt-5">
            {activeTab === "overview" ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[18px] border border-[color:var(--project-line)] shadow-lg">
                    <Image src={backgroundImageSrc} alt="" fill sizes="72px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.045em]">{title}</h1>
                    <p className="mt-1 text-xs leading-5 opacity-60">{preview.label ?? "Independent project"}</p>
                    {primary ? <div className="mt-3 flex flex-wrap items-center gap-3">
                      <a className="project-primary" href={primary.href} target="_blank" rel="noopener noreferrer">{demo ? "Open demo" : /^https:\/\/github\.com\//i.test(primary.href) ? "View code" : primary.title}<span aria-hidden="true">↗</span></a>
                      {demo && source ? <a className="text-xs font-medium opacity-70 transition hover:opacity-100" href={source.href} target="_blank" rel="noopener noreferrer">GitHub ↗</a> : null}
                    </div> : null}
                  </div>
                </div>
                <figure>
                  <Preview image={preview} />
                  <figcaption className="mt-2 text-[11px] opacity-50">{preview.label ?? "Project preview"}</figcaption>
                </figure>
                <section className="project-section"><h2>About this project</h2><p className="text-[13px] leading-[1.8] opacity-80">{summary}</p></section>
                {bullets.length ? <button type="button" onClick={() => setActiveTab("highlights")} className="project-more"><span>Explore the details</span><span aria-hidden="true">→</span></button> : null}
              </div>
            ) : activeTab === "highlights" ? (
              <section className="project-section"><h1 className="!text-[22px] !mb-5">Behind the build</h1><ul className="divide-y divide-[color:var(--project-line)]">{bullets.map((bullet, index) => <li key={bullet} className="flex gap-4 py-5 first:pt-0"><span className="pt-0.5 text-[11px] font-medium tabular-nums opacity-35">{String(index + 1).padStart(2, "0")}</span><p className="text-[13px] leading-[1.85] opacity-85">{bullet}</p></li>)}</ul></section>
            ) : activeTab === "gallery" ? (
              <section className="space-y-4">
                <div className="flex items-center justify-between"><h1 className="text-[22px] font-semibold tracking-tight">A closer look</h1><span className="text-xs tabular-nums opacity-50">{imageIndex + 1} / {images.length}</span></div>
                <Preview image={activeImage} />
                {activeImage.caption ? <p className="text-[13px] leading-6 opacity-75">{activeImage.caption}</p> : null}
                {images.length > 1 ? <div className="flex items-center gap-2">
                  <button type="button" className="project-image-arrow" aria-label="Previous image" onClick={() => setImageIndex((value) => (value - 1 + images.length) % images.length)}>‹</button>
                  <div className="flex flex-1 gap-2 overflow-x-auto py-1">{images.map((item, index) => <button type="button" key={item.id} onClick={() => setImageIndex(index)} aria-label={`Show ${title} image ${index + 1}`} aria-pressed={index === imageIndex} className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${index === imageIndex ? "border-blue-400 opacity-100" : "border-transparent opacity-50 hover:opacity-80"}`}><Image src={item.src} alt="" fill sizes="64px" className="object-cover" /></button>)}</div>
                  <button type="button" className="project-image-arrow" aria-label="Next image" onClick={() => setImageIndex((value) => (value + 1) % images.length)}>›</button>
                </div> : null}
                {activeImage.href ? <a className="project-more" href={activeImage.href} target="_blank" rel="noopener noreferrer">Open interactive demo <span aria-hidden="true">↗</span></a> : null}
              </section>
            ) : (
              <section className="project-section"><h1 className="!text-[22px] !mb-5">Explore further</h1><div className="overflow-hidden rounded-2xl border border-[color:var(--project-line)] bg-white/5">{links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="flex min-h-16 items-center gap-3 border-b border-[color:var(--project-line)] px-4 py-3 transition last:border-0 hover:bg-white/10"><span className="relative h-5 w-5 shrink-0"><Image src={link.iconSrc} alt="" fill sizes="20px" className={`object-contain brightness-0 ${shellTone === "dark" ? "invert" : ""}`} /></span><span className="flex-1 text-[13px] font-medium">{link.title}</span><span aria-hidden="true" className="opacity-40">↗</span></a>)}</div></section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <nav aria-label={`${title} sections`} className="project-tabbar">
        {tabs.map((tab) => <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-pressed={activeTab === tab.id} className="project-tab">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" aria-hidden="true"><path d={tab.path} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{tab.label}</span>
        </button>)}
      </nav>
    </div>
  );
}

function Preview({ image }: { image: ProjectPreview }) {
  return <div className="relative overflow-hidden rounded-2xl border border-[color:var(--project-line)] bg-black/10" style={{ aspectRatio: image.aspectRatio ?? 1.25 }}><Image src={image.src} alt={image.alt} fill sizes="(max-width: 768px) 88vw, 340px" className={`${image.fit === "cover" ? "object-cover" : "object-contain"} ${image.paddingClassName ?? ""}`} /></div>;
}
