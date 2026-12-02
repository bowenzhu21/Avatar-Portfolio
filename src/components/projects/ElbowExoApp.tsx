"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const elbowBullets = [
  "Built a wearable prototype with IMU sensors and microcontrollers.",
  "Stream and synchronize sensor data to track elbow flexion.",
];

export function ElbowExoApp() {
  return (
    <ProjectAppShell
      title="Elbow Exo"
      backgroundImageSrc="/elbowexo/elbow_bg.jpg"
      summary="A wearable sensing prototype that tracks arm movement in real time."
      bullets={elbowBullets}
      preview={{
        src: "/elbowexo/img1.PNG",
        alt: "Elbow Exo preview 1",
        fit: "contain",
        aspectRatio: 1179 / 2556,
        label: "Prototype",
      }}
      galleryImages={[
        {
          id: 1,
          src: "/elbowexo/img1.PNG",
          alt: "Elbow Exo preview 1",
          fit: "contain",
          aspectRatio: 1179 / 2556,
        },
        {
          id: 2,
          src: "/elbowexo/img2.PNG",
          alt: "Elbow Exo preview 2",
          fit: "contain",
          aspectRatio: 1179 / 2556,
        },
      ]}
      links={[
        {
          title: "GitHub",
          href: "https://github.com/bowenzhu21/ElbowExo",
          iconSrc: "/appicons/github.svg",
        },
      ]}
    />
  );
}
