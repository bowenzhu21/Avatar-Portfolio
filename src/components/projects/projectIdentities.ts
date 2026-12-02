import type { ProjectGlyphKind } from "./ProjectGlyph";

export interface ProjectIdentity {
  icon: string;
  color: string;
  kind: ProjectGlyphKind;
  category: string;
  steps: [string, string, string];
  notes: [string, string, string];
}

export const projectIdentities: Record<string, ProjectIdentity> = {
  ModelGate: {
    icon: "/projects/modelgate/cover.webp", color: "#c2df9b", kind: "gate",
    category: "Model release engineering",
    steps: ["Train", "Evaluate", "Release"],
    notes: ["Group each synthetic shape with its transforms.", "Find failures hidden by overall accuracy.", "Promote verified artifacts atomically, with traceable rollback."],
  },
  FlightDeck: {
    icon: "/projects/flightdeck/cover.webp", color: "#a8cdf0", kind: "flight",
    category: "Telemetry & mission replay",
    steps: ["Record", "Reorder", "Replay"],
    notes: ["Save telemetry and its detection rules.", "Reorder late packets within fixed memory limits.", "Trace faults through a mission replay."],
  },
  Clearinghouse: {
    icon: "/projects/clearinghouse/cover.webp", color: "#d8c5a0", kind: "ledger",
    category: "Payment systems & recovery",
    steps: ["Receive", "Commit", "Deliver"],
    notes: ["Deduplicate events and hold early refunds.", "Commit the event, journal, retry state, and outbox atomically.", "Recover delivery with fenced workers and bounded retries."],
  },
  Matrix: {
    icon: "/icons/matrix.png", color: "#b0d9cf", kind: "network",
    category: "Artificial society",
    steps: ["Introduce", "Discuss", "Remember"],
    notes: ["Introduce an idea to fictional residents.", "Watch each conversation round unfold.", "Explore the memories and relationships behind responses."],
  },
  "Adapt UI": {
    icon: "/icons/adapt.png", color: "#d1bcf2", kind: "layout",
    category: "Generative interfaces",
    steps: ["Generate", "Validate", "Repair"],
    notes: ["Turn a prompt into an interface.", "Check code with the TypeScript compiler.", "Use compiler errors to guide repairs."],
  },
  RobinTrain: {
    icon: "/icons/robintrain.jpeg", color: "#d0e5a0", kind: "feedback",
    category: "AI support training",
    steps: ["Practice", "Understand", "Improve"],
    notes: ["Practice written or voice support responses.", "Analyze clarity, compliance, tone, and empathy.", "Review feedback and refine your responses."],
  },
  Aura: {
    icon: "/icons/aura.jpg", color: "#c5c1f3", kind: "voice",
    category: "Real-time voice",
    steps: ["Listen", "Reason", "Speak"],
    notes: ["Stream speech into the conversation.", "Route requests while retaining conversation context.", "Stream the response back as speech."],
  },
  "Elbow Exo": {
    icon: "/icons/elbow.jpg", color: "#b8d1ea", kind: "elbow",
    category: "Wearable motion sensing",
    steps: ["Sense", "Stream", "Analyze"],
    notes: ["Capture arm movement with embedded sensors.", "Stream and synchronize motion data.", "Track elbow flexion over time."],
  },
  GymBro: {
    icon: "/icons/gymbro.png", color: "#eab4a5", kind: "match",
    category: "Fitness & connection",
    steps: ["Match", "Message", "Coordinate"],
    notes: ["Match partners by profile and preferences.", "Chat through real-time Firebase messaging.", "Plan a workout with your match."],
  },
  Apollo: {
    icon: "/icons/apollo_icon.png", color: "#dfc28c", kind: "gesture",
    category: "Gods’ Hands · AI",
    steps: ["Gesture", "Confirm", "Ask"],
    notes: ["Map hand poses to prompts and actions.", "Hold for 2s to confirm an action.", "Send requests through a validated, rate-limited gateway."],
  },
  Aphrodite: {
    icon: "/icons/aphrodite_icon.png", color: "#e7b6cc", kind: "sound",
    category: "Gods’ Hands · Audio",
    steps: ["Move", "Synthesize", "Hear"],
    notes: ["Track hand motion with MediaPipe.", "Shape pitch, gain, and effects.", "Hear the sound and see live visuals."],
  },
  Hermes: {
    icon: "/icons/hermes_icon.png", color: "#e2c092", kind: "trajectory",
    category: "Gods’ Hands · Play",
    steps: ["Move", "Strike", "Return"],
    notes: ["Measure hand velocity.", "Control shot power, spin, and direction.", "An adaptive opponent returns the ball."],
  },
  Kronos: {
    icon: "/icons/kronos_icon.png", color: "#b7cadf", kind: "particles",
    category: "Gods’ Hands · Simulation",
    steps: ["Track", "Influence", "Render"],
    notes: ["Track hands and body with computer vision.", "Create attraction, repulsion, and wave effects.", "Render thousands of particles in the browser."],
  },
};
