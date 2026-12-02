"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

const robinTrainSummary =
  "RobinTrain is a customer support agent training platform that evaluates written and voice responses across quality, compliance, and communication dimensions.";

const robinTrainImages = [
  {
    id: 1,
    src: "/robintrain/image1.png",
    alt: "RobinTrain preview 1",
  },
  {
    id: 2,
    src: "/robintrain/image2.png",
    alt: "RobinTrain preview 2",
  },
] as const;

const robinTrainBullets = [
  "Architected a customer support agent training platform using RAG and GPT-4o to score written responses on tone, clarity, and compliance.",
  "Built a voice evaluation pipeline using Deepgram STT and Hume AI to score support responses on tone, empathy, and pacing with 400 ms end-to-end latency.",
];


export function RobinTrainApp() {
  return <ProjectAppShell title="RobinTrain" backgroundImageSrc="/robintrain/background.jpg" summary={robinTrainSummary} bullets={robinTrainBullets}
    preview={{ src: "/robintrain/image1.png", alt: "RobinTrain interface preview", fit: "contain", label: "AI support training", aspectRatio: 1.25 }}
    galleryImages={[...robinTrainImages]}
    primaryAction={{ title: "Open demo", href: "https://robinhood-training.vercel.app/" }}
    links={[{ title: "Live demo", href: "https://robinhood-training.vercel.app/", iconSrc: "/appicons/links.png" }, { title: "GitHub", href: "https://github.com/bowenzhu21/Robinhood-Training", iconSrc: "/appicons/github.svg" }]} />;
}
