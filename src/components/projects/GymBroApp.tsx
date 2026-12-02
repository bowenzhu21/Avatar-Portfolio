"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const gymBroBullets = [
  "Built in React Native, matching partners by biometrics and preferences.",
  "Use Firebase for profiles, matchmaking, and real-time messaging.",
];

export function GymBroApp() {
  return (
    <ProjectAppShell
      title="GymBro"
      backgroundImageSrc="/gymbro/gymbro_bg.jpg"
      summary="Find a compatible gym partner and plan workouts together."
      bullets={gymBroBullets}
      preview={{
        src: "/gymbro/1.png",
        alt: "GymBro preview",
        fit: "contain",
        paddingClassName: "p-4",
        label: "Landing page",
      }}
      links={[
        {
          title: "GitHub",
          href: "https://github.com/bowenzhu21/GymBro-Mobile",
          iconSrc: "/appicons/github.svg",
        },
        {
          title: "Demo",
          href: "https://bowenzhu21.github.io/gymbro/",
          iconSrc: "/appicons/links.png",
        },
      ]}
    />
  );
}
