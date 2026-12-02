"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

type GodProjectId = "apollo" | "aphrodite" | "hermes" | "kronos";

const godProjectConfigs: Record<
  GodProjectId,
  {
    title: string;
    backgroundImageSrc: string;
    summary: string;
    bullets: string[];
    preview: {
      src: string;
      alt: string;
      label: string;
    };
    galleryImages: Array<{
      id: number;
      src: string;
      alt: string;
    }>;
    links: Array<{
      title: string;
      href: string;
      iconSrc: string;
    }>;
  }
> = {
  apollo: {
    title: "Apollo",
    backgroundImageSrc: "/apollo/apollo_bg.jpg",
    summary:
      "Control an AI interface with hand gestures and deliberate actions.",
    bullets: [
      "Map MediaPipe hand poses to prompts and actions.",
      "Keep API keys server-side, with validation, rate limits, and timeouts.",
      "Require a 2s hold to confirm actions and reduce accidental inputs.",
    ],
    preview: {
      src: "/apollo/apollo_1.png",
      alt: "Apollo preview",
      label: "Preview",
    },
    galleryImages: [
      {
        id: 1,
        src: "/apollo/apollo_1.png",
        alt: "Apollo gallery image 1",
      },
      {
        id: 2,
        src: "/apollo/apollo_2.png",
        alt: "Apollo gallery image 2",
      },
    ],
    links: [
      {
        title: "GitHub",
        href: "https://github.com/bowenzhu21/Apollo",
        iconSrc: "/appicons/github.svg",
      },
      {
        title: "Demo",
        href: "https://apollos-hands.vercel.app/",
        iconSrc: "/appicons/links.png",
      },
    ],
  },
  aphrodite: {
    title: "Aphrodite",
    backgroundImageSrc: "/aphrodite/aphrodite_bg.jpg",
    summary:
      "Shape pitch, texture, and sound with your hands.",
    bullets: [
      "Control pitch, gain, and effects with MediaPipe and Web Audio.",
      "Combine oscillators, reverb, delay, and envelopes with musical scale quantization.",
      "Pair live audio with waveform and particle visuals.",
    ],
    preview: {
      src: "/aphrodite/aphrodite_1.png",
      alt: "Aphrodite preview",
      label: "Preview",
    },
    galleryImages: [
      {
        id: 1,
        src: "/aphrodite/aphrodite_1.png",
        alt: "Aphrodite gallery image 1",
      },
      {
        id: 2,
        src: "/aphrodite/aphrodite_2.png",
        alt: "Aphrodite gallery image 2",
      },
    ],
    links: [
      {
        title: "GitHub",
        href: "https://github.com/bowenzhu21/Aphrodite",
        iconSrc: "/appicons/github.svg",
      },
      {
        title: "Demo",
        href: "https://aphrodites-hands.vercel.app/",
        iconSrc: "/appicons/links.png",
      },
    ],
  },
  hermes: {
    title: "Hermes",
    backgroundImageSrc: "/hermes/hermes_bg.jpg",
    summary:
      "A hand-tracked game where movement controls each shot.",
    bullets: [
      "Simulate ball arcs, spin, and bounce in real time.",
      "Map hand velocity to shot power, spin, and direction.",
      "Play an adaptive AI opponent with reaction delays and controlled errors.",
    ],
    preview: {
      src: "/hermes/hermes_1.png",
      alt: "Hermes preview",
      label: "Preview",
    },
    galleryImages: [
      {
        id: 1,
        src: "/hermes/hermes_1.png",
        alt: "Hermes gallery image 1",
      },
      {
        id: 2,
        src: "/hermes/hermes_2.png",
        alt: "Hermes gallery image 2",
      },
    ],
    links: [
      {
        title: "GitHub",
        href: "https://github.com/bowenzhu21/Hermes",
        iconSrc: "/appicons/github.svg",
      },
      {
        title: "Demo",
        href: "https://hermes-hands.vercel.app/",
        iconSrc: "/appicons/links.png",
      },
    ],
  },
  kronos: {
    title: "Kronos",
    backgroundImageSrc: "/kronos/kronos_bg.jpg",
    summary:
      "Shape thousands of particles with hand gestures and body movement.",
    bullets: [
      "Use hand tracking and body segmentation to control particle force fields.",
      "Create attraction, repulsion, and wave effects through movement.",
      "Run vision, physics, and rendering entirely in the browser.",
    ],
    preview: {
      src: "/kronos/kronos.png",
      alt: "Kronos preview",
      label: "Preview",
    },
    galleryImages: [
      {
        id: 1,
        src: "/kronos/kronos.png",
        alt: "Kronos gallery image",
      },
    ],
    links: [
      {
        title: "GitHub",
        href: "https://github.com/bowenzhu21/Kronos",
        iconSrc: "/appicons/github.svg",
      },
      {
        title: "Demo",
        href: "https://kronos-hands.vercel.app/",
        iconSrc: "/appicons/links.png",
      },
    ],
  },
};

export function GodProjectApp({ projectId }: { projectId: GodProjectId }) {
  const config = godProjectConfigs[projectId];

  return (
    <ProjectAppShell
      title={config.title}
      backgroundImageSrc={config.backgroundImageSrc}
      backgroundOverlayClassName={projectId === "apollo" ? "bg-black/70" : "bg-black/18"}
      summary={config.summary}
      bullets={config.bullets}
      preview={{
        ...config.preview,
        fit: "contain",
        paddingClassName: "p-3",
      }}
      galleryImages={config.galleryImages.map((image) => ({
        ...image,
        fit: "contain",
        paddingClassName: "p-3",
      }))}
      links={config.links}
    />
  );
}
