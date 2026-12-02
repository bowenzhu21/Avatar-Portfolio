"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const matrixSummary =
  "Explore a fictional society and ask residents what shapes their views.";

const matrixImages = [1, 2, 3, 4].map((index) => ({
  id: index,
  src: `/matrix/${index}.png`,
  alt: `Original Matrix project preview ${index}`,
}));

const matrixBullets = [
  "Watch conversations unfold across a connected fictional community.",
  "Explore resident perspectives, memories, and relationships.",
  "Choose deterministic preview or live AI, with optional voice.",
  "A team project refresh with saved progress and bounded demo usage.",
];


export function MatrixApp() {
  return <ProjectAppShell title="Matrix" backgroundImageSrc="/matrix/matrix_bg.jpg" summary={matrixSummary} bullets={matrixBullets}
    preview={{ src: "/matrix/demo-preview.png", alt: "Matrix interface preview", fit: "contain", label: "Artificial society", aspectRatio: 1.25 }}
    galleryImages={[...matrixImages]}
    primaryAction={{ title: "Open demo", href: "https://matrix-society.vercel.app" }}
    links={[{ title: "Live demo", href: "https://matrix-society.vercel.app", iconSrc: "/appicons/links.png" }, { title: "GitHub", href: "https://github.com/bowenzhu21/matrix", iconSrc: "/appicons/github.svg" }, { title: "Devpost", href: "https://devpost.com/software/matrix-uj8gdk", iconSrc: "/appicons/devpost.webp" }]} />;
}
