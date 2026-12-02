"use client";

import { ProjectAppShell } from "@/components/projects/ProjectAppShell";

type SystemsProjectId = "modelgate" | "flightdeck" | "clearinghouse";

interface SystemsProjectConfig {
  title: string;
  category: string;
  summary: string;
  bullets: string[];
  demoCaption: string;
  demoAlt: string;
  action: string;
}

const projects: Record<SystemsProjectId, SystemsProjectConfig> = {
  modelgate: {
    title: "ModelGate",
    category: "Model release engineering",
    summary:
      "Evaluate synthetic geometry models and gate releases on verified evidence.",
    bullets: [
      "Train on synthetic geometry with grouped shapes and transforms.",
      "Block a flawed model despite 92% overall accuracy using slice-level checks.",
      "Reject altered evidence, mismatched models, and stale baselines.",
      "Promote atomically, preserve artifacts, and trace rollbacks.",
    ],
    demoCaption:
      "Saved results from training and failure drills on synthetic geometry.",
    demoAlt: "ModelGate evaluation and release evidence",
    action: "Explore releases",
  },
  flightdeck: {
    title: "FlightDeck",
    category: "Telemetry & mission replay",
    summary:
      "Replay simulated missions and trace telemetry faults to their source.",
    bullets: [
      "Reorder late telemetry in C++17 within fixed memory limits.",
      "Record streams and rules for reproducible replay.",
      "Detect clock faults, dropouts, duplicates, and impossible moves.",
      "Trace 46 findings across six simulated vehicles.",
    ],
    demoCaption:
      "Six simulated vehicles, with a mission map and packet-level fault timeline.",
    demoAlt: "FlightDeck vehicle tracks and fault timeline",
    action: "Replay the mission",
  },
  clearinghouse: {
    title: "Clearinghouse",
    category: "Payment systems & recovery",
    summary:
      "A payment ledger that handles retries, crashes, and reconciliation.",
    bullets: [
      "Commit events, balanced journals, retry responses, and outgoing messages atomically.",
      "Deduplicate events and hold early refunds until capture.",
      "Recover delivery with fenced workers and bounded retries.",
      "Eight failure drills, nine balanced journals, ten unique receipts.",
    ],
    demoCaption:
      "A saved run of synthetic payments through real database transactions.",
    demoAlt: "Clearinghouse journals and reconciliation results",
    action: "View report",
  },
};

export function SystemsProjectApp({ projectId }: { projectId: SystemsProjectId }) {
  const project = projects[projectId];
  const demoUrl = `https://bowenzhu21.github.io/${projectId}/`;
  const coverSrc = `/projects/${projectId}/cover.webp`;

  return (
    <ProjectAppShell
      title={project.title}
      backgroundImageSrc={coverSrc}
      backgroundOverlayClassName="bg-black/75"
      summary={project.summary}
      bullets={project.bullets}
      preview={{
        src: `/projects/${projectId}/demo.jpg`,
        alt: project.demoAlt,
        fit: "contain",
        label: project.category,
        aspectRatio: 1512 / 771,
      }}
      primaryAction={{ title: project.action, href: demoUrl }}
      galleryImages={[
        {
          id: 1,
          src: `/projects/${projectId}/demo.jpg`,
          alt: project.demoAlt,
          fit: "contain",
          aspectRatio: 1512 / 771,
          label: "Demo",
          caption: project.demoCaption,
          href: demoUrl,
        },
      ]}
      links={[
        { title: "Demo", href: demoUrl, iconSrc: "/appicons/links.png" },
        {
          title: "GitHub",
          href: `https://github.com/bowenzhu21/${projectId}`,
          iconSrc: "/appicons/github.svg",
        },
      ]}
    />
  );
}
