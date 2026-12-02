"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const auraBullets = [
  "Stream speech recognition, LLM reasoning, and speech synthesis in one pipeline.",
  "Built with LiveKit, ElevenLabs, and Gemini, with intent routing and conversation memory.",
];

export function AuraApp() {
  return (
    <ProjectAppShell
      title="Aura"
      backgroundImageSrc="/aura/aura_bg.jpg"
      summary="Interact with software through natural conversation, with real-time voice responses."
      bullets={auraBullets}
      preview={{
        src: "/aura/architecture.png",
        alt: "Aura architecture preview",
        fit: "contain",
        paddingClassName: "p-4",
        label: "Architecture",
      }}
      links={[
        {
          title: "GitHub",
          href: "https://github.com/bowenzhu21/Aura-Dev",
          iconSrc: "/appicons/github.svg",
        },
      ]}
    />
  );
}
