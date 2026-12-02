"use client";

import { AnimatePresence, LayoutGroup, motion, useAnimationControls } from "framer-motion";
import Image from "next/image";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { AppHeader } from "@/components/apps/AppNavigation";
import { AppWallpaper } from "@/components/apps/AppWallpaper";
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
const ease = [0.22, 1, 0.36, 1] as const;

export function ProjectAppShell({ title, backgroundImageSrc, summary, bullets, preview, galleryImages, links, primaryAction }: ProjectAppShellProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [imageIndex, setImageIndex] = useState(0);
  const reducedMotion = useReducedMotionPreference();
  const layoutId = useId();
  const images: ProjectGalleryImage[] = galleryImages?.length ? galleryImages : [{ id: 1, ...preview }];
  const activeImage = images[imageIndex] ?? images[0];
  const demo = primaryAction ?? links.find((link) => /demo/i.test(link.title));
  const source = links.find((link) => /^https:\/\/github\.com\//i.test(link.href));
  const primary = demo ?? source ?? links[0];
  const identity = projectIdentities[title];
  const theme = { "--project-accent": identity?.color ?? "#fff" } as CSSProperties;
  const enter = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 7 },
    visible: { opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.32, ease } },
  };
  const press = reducedMotion ? undefined : { scale: 0.97 };

  return (
    <div className={`project-app ${styles.app}`} style={theme}>
      <AppWallpaper src={backgroundImageSrc} />
      <AppHeader title={title} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={activeTab} initial="hidden" animate="visible" exit={{ opacity: 0 }}
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: reducedMotion ? 0 : 0.045 } } }}
            transition={{ duration: reducedMotion ? 0 : 0.12 }}
            className={`app-scroll ${styles.scroll}`}>
            {activeTab === "overview" ? (
              <>
                <motion.section variants={enter} className={`${styles.glass} ${styles.hero}`}>
                  <div className={styles.heading}>
                    <Image src={identity?.icon ?? backgroundImageSrc} alt="" width={56} height={56} className={styles.icon} />
                    <div><h1 className={styles.title}>{title}</h1><p className={styles.category}>{identity?.category ?? preview.label ?? "Independent project"}</p></div>
                  </div>
                  <p className={styles.summary}>{summary}</p>
                  {primary ? <div className={styles.actions}>
                    <motion.a whileTap={press} className={styles.primary} href={primary.href} target="_blank" rel="noopener noreferrer">
                      {demo ? "Open demo" : /^https:\/\/github\.com\//i.test(primary.href) ? "View code" : primary.title}<span aria-hidden="true">↗</span>
                    </motion.a>
                    {demo && source ? <motion.a whileTap={press} className={styles.secondary} href={source.href} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></motion.a> : null}
                  </div> : null}
                </motion.section>
                <motion.figure variants={enter} className={styles.previewSection}>
                  <figcaption className={styles.sectionLabel}>{preview.label ?? "Preview"}</figcaption>
                  <Preview image={preview} />
                </motion.figure>
                {bullets.length ? <motion.button variants={enter} whileTap={press} type="button" onClick={() => setActiveTab("highlights")} className={`${styles.glass} ${styles.more}`}><span>How it works</span><span aria-hidden="true">→</span></motion.button> : null}
              </>
            ) : activeTab === "highlights" ? (
              <motion.section variants={enter} className={`${styles.glass} ${styles.details}`}>
                <h1 className={styles.sectionTitle}>How it works</h1>
                {identity ? <SystemSketch identity={identity} /> : null}
                <ul className={styles.highlights}>{bullets.map((bullet, index) => <li key={bullet}><span className={styles.number}>{String(index + 1).padStart(2, "0")}</span><p>{bullet}</p></li>)}</ul>
              </motion.section>
            ) : activeTab === "gallery" ? (
              <motion.section variants={enter} className={`${styles.glass} ${styles.gallery}`}>
                <div className={styles.galleryHeading}><h1 className={styles.sectionTitle}>Gallery</h1><span>{imageIndex + 1} / {images.length}</span></div>
                <GalleryPreview image={activeImage} reducedMotion={reducedMotion} />
                {images.length > 1 ? <div className={styles.galleryControls}>
                  <motion.button whileTap={press} type="button" className={styles.arrow} aria-label="Previous image" onClick={() => setImageIndex((value) => (value - 1 + images.length) % images.length)}>‹</motion.button>
                  <div className={styles.thumbnails}>{images.map((item, index) => <motion.button whileTap={press} type="button" key={item.id} onClick={() => setImageIndex(index)} aria-label={`Show ${title} image ${index + 1}`} aria-pressed={index === imageIndex} className={styles.thumbnail}><Image src={item.src} alt="" fill sizes="56px" className="object-cover" /></motion.button>)}</div>
                  <motion.button whileTap={press} type="button" className={styles.arrow} aria-label="Next image" onClick={() => setImageIndex((value) => (value + 1) % images.length)}>›</motion.button>
                </div> : null}
                {activeImage.href ? <a className={styles.more} href={activeImage.href} target="_blank" rel="noopener noreferrer">Open interactive demo <span aria-hidden="true">↗</span></a> : null}
              </motion.section>
            ) : (
              <motion.section variants={enter} className={`${styles.glass} ${styles.details}`}>
                <h1 className={styles.sectionTitle}>Explore further</h1>
                <div className={styles.links}>{links.map((link) => <motion.a key={link.href} whileTap={press} href={link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  <Image src={link.iconSrc} alt="" width={20} height={20} className="object-contain brightness-0 invert" /><span>{link.title}</span><span aria-hidden="true">↗</span>
                </motion.a>)}</div>
              </motion.section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <LayoutGroup id={layoutId}>
        <nav aria-label={`${title} sections`} className={styles.tabbar}>
          {tabs.map((tab) => <motion.button key={tab.id} whileTap={reducedMotion ? undefined : { scale: 0.96 }} type="button" onClick={() => setActiveTab(tab.id)} aria-pressed={activeTab === tab.id} className={styles.tab}>
            {activeTab === tab.id ? <motion.span layoutId={reducedMotion ? undefined : "selected-tab"} className={styles.selectedTab} transition={{ type: "spring", stiffness: 420, damping: 36 }} /> : null}
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d={tab.path} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{tab.label}</span>
          </motion.button>)}
        </nav>
      </LayoutGroup>
    </div>
  );
}

function Preview({ image }: { image: ProjectPreview }) {
  const portrait = image.aspectRatio !== undefined && image.aspectRatio < 0.7;
  return <div className={`${styles.preview} ${portrait ? styles.portrait : ""}`} style={{ aspectRatio: image.aspectRatio ?? 1.25 }}><Image src={image.src} alt={image.alt} fill loading="eager" sizes={portrait ? "204px" : "(max-width: 768px) 88vw, 340px"} className={`${image.fit === "cover" ? "object-cover" : "object-contain"} ${image.paddingClassName ?? ""}`} /></div>;
}

function GalleryPreview({ image, reducedMotion }: { image: ProjectGalleryImage; reducedMotion: boolean }) {
  const controls = useAnimationControls();
  useEffect(() => {
    if (reducedMotion) {
      controls.set({ opacity: 1, y: 0 });
      return;
    }
    // Keep the image mounted so browser image selection is independent of exit animation.
    controls.set({ opacity: 0.65, y: 3 });
    void controls.start({ opacity: 1, y: 0, transition: { duration: 0.24, ease } });
    return () => controls.stop();
  }, [controls, image.id, reducedMotion]);
  return <motion.div initial={false} animate={controls}>
    <Preview image={image} />
    {image.caption ? <p className={styles.caption}>{image.caption}</p> : null}
  </motion.div>;
}

function SystemSketch({ identity }: { identity: ProjectIdentity }) {
  const [step, setStep] = useState(0);
  const noteId = useId();
  const reducedMotion = useReducedMotionPreference();
  return <div className={styles.sketch}>
    <ProjectGlyph kind={identity.kind} step={step} className={styles.diagram} />
    <div className={styles.steps} role="group" aria-label="Explore the system stages">
      {identity.steps.map((label, index) => <motion.button key={label} whileTap={reducedMotion ? undefined : { scale: 0.97 }} type="button" className={styles.step} aria-pressed={step === index} aria-controls={noteId} onClick={() => setStep(index)}>{label}</motion.button>)}
    </div>
    <div id={noteId} className={styles.note} aria-live="polite" aria-atomic="true">
      <motion.p key={step} initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.2 }}>{identity.notes[step]}</motion.p>
    </div>
  </div>;
}
