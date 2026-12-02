"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const matrixSummary =
  "A small artificial society you can watch and question. Explore how connected fictional residents respond to an idea, then ask them what shaped their view.";

const matrixImages = [1, 2, 3, 4].map((index) => ({
  id: index,
  src: `/matrix/${index}.png`,
  alt: `Original Matrix project preview ${index}`,
}));

const matrixBullets = [
  "Watch a connected community respond, one conversation round at a time.",
  "Inspect each person's perspective, memories, and relationships.",
  "Try a deterministic preview or live OpenAI responses, with optional voice conversations.",
  "Built on the original team project, with saved progress and bounded usage in the current demo.",
];


export function MatrixApp() {
  return <ProjectAppShell title="Matrix" backgroundImageSrc="/matrix/matrix_bg.jpg" summary={matrixSummary} bullets={matrixBullets}
    preview={{ src: "/matrix/demo-preview.png", alt: "Matrix interface preview", fit: "contain", label: "Artificial society exploration", aspectRatio: 1.25 }}
    galleryImages={[...matrixImages]}
    primaryAction={{ title: "Open demo", href: "https://matrix-society.vercel.app" }}
    links={[{ title: "Live demo", href: "https://matrix-society.vercel.app", iconSrc: "/appicons/links.png" }, { title: "GitHub", href: "https://github.com/bowenzhu21/matrix", iconSrc: "/appicons/github.svg" }, { title: "Devpost", href: "https://devpost.com/software/matrix-uj8gdk", iconSrc: "/appicons/devpost.webp" }]} />;
}
