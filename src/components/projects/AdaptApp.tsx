"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const adaptSummary =
  "Adapt is a prompt-driven UI system that translates natural language into structured, working interfaces, enabling fast iteration and dynamic interface generation.";

const adaptBullets = [
  "Built a 3-stage OpenAI pipeline to generate, validate & repair TypeScript components by parsing compiler errors into structured context for targeted re-prompting, isolating failure modes across imports, props & type violations.",
  "Achieved 82% prompt-to-render success across 200 prompts via max-iteration budgeting and failure mode logging.",
];

const adaptGalleryImages = [
  {
    id: 1,
    src: "/adapt/adapt.png",
    alt: "Adapt UI gallery image 1",
  },
  {
    id: 2,
    src: "/adapt/adapt2.png",
    alt: "Adapt UI gallery image 2",
  },
] as const;


export function AdaptApp() {
  return <ProjectAppShell title="Adapt UI" backgroundImageSrc="/adapt/adapt_bg.jpeg" summary={adaptSummary} bullets={adaptBullets}
    preview={{ src: "/adapt/adapt.png", alt: "Adapt UI interface preview", fit: "contain", label: "Prompt-driven interfaces", aspectRatio: 1.25 }}
    galleryImages={[...adaptGalleryImages]}
    primaryAction={{ title: "Open demo", href: "https://adapt-ui.vercel.app/" }}
    links={[{ title: "Live demo", href: "https://adapt-ui.vercel.app/", iconSrc: "/appicons/links.png" }, { title: "GitHub", href: "https://github.com/bowenzhu21/Adapt-UI", iconSrc: "/appicons/github.svg" }]} />;
}
