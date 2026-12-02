import type { ProjectGlyphKind } from "./ProjectGlyph";

export interface ProjectIdentity {
  icon: string;
  color: string;
  ink: string;
  kind: ProjectGlyphKind;
  category: string;
  headline: string;
  steps: [string, string, string];
  notes: [string, string, string];
}

export const projectIdentities: Record<string, ProjectIdentity> = {
  ModelGate: {
    icon: "/projects/modelgate/cover.webp", color: "#c2df9b", ink: "#111b18", kind: "gate",
    category: "Model release engineering", headline: "Evidence before release.",
    steps: ["Train", "Evaluate", "Release"],
    notes: ["Synthetic geometry keeps each shape and its transforms together.", "Slice-level checks reveal failures hidden by a strong overall score.", "Verified artifacts move through an atomic promotion, with a traceable rollback."],
  },
  FlightDeck: {
    icon: "/projects/flightdeck/cover.webp", color: "#a8cdf0", ink: "#121c28", kind: "flight",
    category: "Telemetry & mission replay", headline: "Follow the signal.",
    steps: ["Record", "Reorder", "Replay"],
    notes: ["Keep the telemetry stream and the rules used to inspect it.", "A bounded C++ pipeline puts late packets back in order.", "Replay a mission to trace clock faults, dropouts, and impossible movement."],
  },
  Clearinghouse: {
    icon: "/projects/clearinghouse/cover.webp", color: "#d8c5a0", ink: "#16221f", kind: "ledger",
    category: "Payment systems & recovery", headline: "Keep the books balanced.",
    steps: ["Receive", "Commit", "Deliver"],
    notes: ["Handle repeated payment events and hold refunds that arrive too early.", "Commit the event, journal, retry state, and outgoing work together.", "Recover after a crash with fenced workers and bounded retries."],
  },
  Matrix: {
    icon: "/icons/matrix.png", color: "#b0d9cf", ink: "#14201e", kind: "network",
    category: "Artificial society", headline: "One idea. Many perspectives.",
    steps: ["Introduce", "Discuss", "Remember"],
    notes: ["Introduce an idea to a connected group of fictional residents.", "Watch the conversation unfold round by round.", "Inspect the memories, relationships, and perspectives behind each response."],
  },
  "Adapt UI": {
    icon: "/icons/adapt.png", color: "#d1bcf2", ink: "#201b2c", kind: "layout",
    category: "Generative interfaces", headline: "An idea, made tangible.",
    steps: ["Generate", "Validate", "Repair"],
    notes: ["Turn a natural-language prompt into a structured interface.", "Check the generated code with the TypeScript compiler.", "Feed compiler errors into a repair step to improve the result."],
  },
  RobinTrain: {
    icon: "/icons/robintrain.jpeg", color: "#d0e5a0", ink: "#1b2119", kind: "feedback",
    category: "AI support training", headline: "Practice with perspective.",
    steps: ["Practice", "Understand", "Improve"],
    notes: ["Practice customer support through written or voice conversations.", "Combine retrieval and language models with speech and empathy analysis.", "Review feedback on tone, clarity, pacing, and compliance."],
  },
  Aura: {
    icon: "/icons/aura.jpg", color: "#c5c1f3", ink: "#1c1c30", kind: "voice",
    category: "Real-time voice", headline: "A conversation that flows.",
    steps: ["Listen", "Reason", "Speak"],
    notes: ["Stream speech into a real-time voice interface.", "Route requests through a stateful language-model pipeline.", "Stream speech back while preserving context across turns."],
  },
  "Elbow Exo": {
    icon: "/icons/elbow.jpg", color: "#b8d1ea", ink: "#1b2230", kind: "elbow",
    category: "Wearable motion sensing", headline: "Make movement visible.",
    steps: ["Sense", "Stream", "Analyze"],
    notes: ["Embedded sensors and microcontrollers capture arm movement.", "Synchronize the motion data in a real-time streaming pipeline.", "Analyze elbow flexion to understand how the arm is moving."],
  },
  GymBro: {
    icon: "/icons/gymbro.png", color: "#eab4a5", ink: "#1c2430", kind: "match",
    category: "Fitness & connection", headline: "Find your training partner.",
    steps: ["Match", "Message", "Coordinate"],
    notes: ["Find compatible gym partners using profile data and preferences.", "Start a conversation with real-time Firebase messaging.", "Coordinate a workout with your match in the mobile app."],
  },
  Apollo: {
    icon: "/icons/apollo_icon.png", color: "#dfc28c", ink: "#252118", kind: "gesture",
    category: "Gods’ Hands · AI", headline: "An idea at your fingertips.",
    steps: ["Gesture", "Confirm", "Ask"],
    notes: ["Map MediaPipe hand poses to structured prompts and actions.", "Hold a gesture to confirm intent and avoid accidental inputs.", "Send the request through a validated, rate-limited inference gateway."],
  },
  Aphrodite: {
    icon: "/icons/aphrodite_icon.png", color: "#e7b6cc", ink: "#2a1c29", kind: "sound",
    category: "Gods’ Hands · Audio", headline: "Shape sound with motion.",
    steps: ["Move", "Synthesize", "Hear"],
    notes: ["Track hand motion with MediaPipe.", "Control pitch, gain, oscillators, and effects through Web Audio.", "Hear the signal alongside waveform and particle feedback."],
  },
  Hermes: {
    icon: "/icons/hermes_icon.png", color: "#e2c092", ink: "#29221b", kind: "trajectory",
    category: "Gods’ Hands · Play", headline: "Put a little spin on it.",
    steps: ["Move", "Strike", "Return"],
    notes: ["Measure hand velocity to read the player's gesture.", "Translate movement into shot power, spin, and direction.", "An adaptive opponent predicts the trajectory and returns the ball."],
  },
  Kronos: {
    icon: "/icons/kronos_icon.png", color: "#b7cadf", ink: "#192332", kind: "particles",
    category: "Gods’ Hands · Simulation", headline: "Move a world of particles.",
    steps: ["Track", "Influence", "Render"],
    notes: ["Track hands and segment the body through computer vision.", "Turn movement into attraction, repulsion, and wave force fields.", "Simulate and render thousands of particles entirely in the browser."],
  },
};
