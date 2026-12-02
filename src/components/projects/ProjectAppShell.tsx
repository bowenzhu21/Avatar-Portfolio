"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import { AppHeader } from "@/components/apps/AppNavigation";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import { ProjectGlyph } from "./ProjectGlyph";
import { projectIdentities, type ProjectIdentity } from "./projectIdentities";
import styles from "./ProjectIdentity.module.css";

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
  const identity = projectIdentities[title];
  const theme = identity ? { "--project-accent": identity.color, "--project-ink": identity.ink } as CSSProperties : undefined;

  return (
    <div className={`project-app ${identity ? styles.app : ""} ${shellTone === "light" ? "project-app-light" : ""}`} style={theme}>
      <AppHeader title={title} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={activeTab} initial={{ opacity: 0, y: reducedMotion ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.16 }} className="app-scroll h-full overflow-y-auto px-5 pb-7 pt-5">
            {activeTab === "overview" ? (
              <div className="space-y-6">
                <header className={styles.hero}>
                  <div className={styles.topline}>
                    <Image src={identity?.icon ?? backgroundImageSrc} alt="" width={36} height={36} className={styles.icon} />
                    <p className={styles.category}>{identity?.category ?? preview.label ?? "Independent project"}</p>
                  </div>
                    <h1 className={styles.title}>{title}</h1>
                    {identity ? <><p className={styles.headline}>{identity.headline}</p><ProjectGlyph kind={identity.kind} step={1} className={styles.motif} /></> : null}
                    {primary ? <div className={styles.actions}>
                      <a className="project-primary" href={primary.href} target="_blank" rel="noopener noreferrer">{demo ? "Open demo" : /^https:\/\/github\.com\//i.test(primary.href) ? "View code" : primary.title}<span aria-hidden="true">↗</span></a>
                      {demo && source ? <a className="text-xs font-medium opacity-70 transition hover:opacity-100" href={source.href} target="_blank" rel="noopener noreferrer">GitHub ↗</a> : null}
                    </div> : null}
                </header>
                <p className={styles.summary}>{summary}</p>
                <figure>
                  <div className={styles.sectionLabel}><span>{preview.label === "Architecture" ? "The architecture" : "Inside the project"}</span><span>01 / Preview</span></div>
                  <Preview image={preview} />
                  <figcaption className="mt-2 text-[11px] opacity-50">{preview.label ?? "Project preview"}</figcaption>
                </figure>
                {bullets.length ? <button type="button" onClick={() => setActiveTab("highlights")} className="project-more"><span>Explore how it works</span><span aria-hidden="true">→</span></button> : null}
              </div>
            ) : activeTab === "highlights" ? (
              <section className="project-section"><p className={styles.sectionLabel}>Anatomy of the project</p><h1 className={styles.buildTitle}>Behind the build.</h1>{identity ? <SystemSketch identity={identity} /> : null}<ul className="divide-y divide-[color:var(--project-line)]">{bullets.map((bullet, index) => <li key={bullet} className="flex gap-4 py-5 first:pt-0"><span className={`${styles.number} pt-0.5 text-[11px] tabular-nums`}>{String(index + 1).padStart(2, "0")}</span><p className="text-[13px] leading-[1.85] opacity-85">{bullet}</p></li>)}</ul></section>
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
  const portrait = image.aspectRatio !== undefined && image.aspectRatio < 0.7;
  return <div className={`relative overflow-hidden rounded-2xl border border-[color:var(--project-line)] bg-black/10 ${portrait ? "mx-auto max-h-[440px] max-w-full" : ""}`} style={{ aspectRatio: image.aspectRatio ?? 1.25, ...(portrait ? { width: 204 } : {}) }}><Image src={image.src} alt={image.alt} fill sizes={portrait ? "204px" : "(max-width: 768px) 88vw, 340px"} className={`${image.fit === "cover" ? "object-cover" : "object-contain"} ${image.paddingClassName ?? ""}`} /></div>;
}

function SystemSketch({ identity }: { identity: ProjectIdentity }) {
  const [step, setStep] = useState(0);
  const noteId = useId();
  return <div className={styles.sketch}>
    <div className={styles.sketchHeader}><span>System sketch</span><span>Tap to explore</span></div>
    <ProjectGlyph kind={identity.kind} step={step} className={styles.diagram} />
    <div className={styles.steps} role="group" aria-label="Explore the system stages">
      {identity.steps.map((label, index) => <button key={label} type="button" className={styles.step} aria-pressed={step === index} aria-controls={noteId} onClick={() => setStep(index)}><span aria-hidden="true">0{index + 1}</span>{label}</button>)}
    </div>
    <p id={noteId} className={styles.note} aria-live="polite" aria-atomic="true">{identity.notes[step]}</p>
  </div>;
}
