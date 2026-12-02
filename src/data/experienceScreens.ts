import { heygenExperience } from "@/data/heygen";
import { stripeExperience } from "@/data/stripe";

export interface ExperienceScreenRecord {
  id: string;
  title: string;
  role: string;
  date: string;
  location?: string;
  iconSrc: string;
  background: string;
  backgroundImageSrc?: string;
  accent: string;
  textTone?: "dark" | "light";
  description?: string;
  status?: "incoming";
  bullets: string[];
}

export const experienceScreens: Record<string, ExperienceScreenRecord> = {
  stripe: {
    id: "stripe",
    title: "Stripe",
    role: stripeExperience.role,
    date: stripeExperience.date,
    location: stripeExperience.location,
    status: "incoming",
    iconSrc: "/icons/stripe.svg",
    background:
      "radial-gradient(ellipse at 92% 6%, rgba(165,151,255,0.8), transparent 48%), radial-gradient(ellipse at 8% 80%, rgba(90,110,226,0.55), transparent 58%), linear-gradient(155deg, #5046a8 0%, #30235b 50%, #101a35 100%)",
    accent: "#c7bdff",
    textTone: "light",
    description: stripeExperience.summary,
    bullets: [],
  },
  heygen: {
    id: "heygen",
    title: "HeyGen",
    role: heygenExperience.role,
    date: heygenExperience.date,
    location: heygenExperience.location,
    iconSrc: "/icons/heygen.jpeg",
    background:
      "radial-gradient(circle at 18% 14%, rgba(255,255,255,0.42), transparent 28%), radial-gradient(circle at 82% 22%, rgba(122,192,255,0.34), transparent 30%), linear-gradient(180deg, rgba(228,241,255,0.98) 0%, rgba(193,222,255,0.97) 48%, rgba(152,198,252,0.96) 100%)",
    backgroundImageSrc: "/experiences/heygen_bg.jpg",
    accent: "#69b6ff",
    description: heygenExperience.summary,
    bullets: heygenExperience.bullets,
  },
  stealth: {
    id: "stealth",
    title: "Stealth",
    role: "Software Engineer Intern",
    date: "Sep. 2025 - Dec. 2025",
    location: "San Francisco, CA",
    iconSrc: "/icons/stealth-hq.png",
    background:
      "radial-gradient(circle at 16% 12%, rgba(255,255,255,0.44), transparent 28%), radial-gradient(circle at 84% 20%, rgba(171,191,228,0.34), transparent 30%), linear-gradient(180deg, rgba(235,241,250,0.98) 0%, rgba(206,219,239,0.97) 44%, rgba(178,194,223,0.96) 100%)",
    backgroundImageSrc: "/experiences/stealth_bg.jpg",
    accent: "#8fa8d8",
    textTone: "light",
    bullets: [
      "Reduced sensor latency with mobile processing; improved capture reliability with offline buffering and backpressure.",
      "Shipped production C++ firmware and synchronized BLE mobile clients.",
      "Built an AWS sensor pipeline with FastAPI/PostgreSQL and Python sensor fusion for joint-angle estimation.",
    ],
  },
  momenta: {
    id: "momenta",
    title: "Momenta",
    role: "Software & ML Engineer Intern",
    date: "May. 2025 - Aug. 2025",
    location: "Toronto, ON",
    iconSrc: "/icons/momenta.jpeg",
    background:
      "radial-gradient(circle at 16% 12%, rgba(255,255,255,0.46), transparent 28%), radial-gradient(circle at 84% 20%, rgba(149,117,255,0.34), transparent 30%), linear-gradient(180deg, rgba(241,235,255,0.98) 0%, rgba(220,208,255,0.97) 44%, rgba(193,176,255,0.96) 100%)",
    backgroundImageSrc: "/experiences/momenta_bg.jpg",
    accent: "#7b63ff",
    textTone: "light",
    bullets: [
      "Built a Twilio AI voice-detection pipeline with sliding-window buffering.",
      "Increased inference throughput and supported concurrent calls with TensorRT on AWS T4 GPUs.",
      "Reduced GPU over-provisioning; scaled out in 60 seconds using Kubernetes and Redis queue depth.",
    ],
  },
  "jma-consulting": {
    id: "jma-consulting",
    title: "JMA Consulting",
    role: "Software Engineer Intern",
    date: "Jan. 2025 - Apr. 2025",
    location: "Toronto, ON",
    iconSrc: "/icons/jma.jpeg",
    background:
      "radial-gradient(circle at 16% 12%, rgba(255,255,255,0.44), transparent 28%), radial-gradient(circle at 84% 20%, rgba(86,176,132,0.34), transparent 30%), linear-gradient(180deg, rgba(236,247,239,0.98) 0%, rgba(209,233,216,0.97) 44%, rgba(181,214,192,0.96) 100%)",
    backgroundImageSrc: "/experiences/jma_bg.jpg",
    accent: "#4b9f78",
    textTone: "light",
    bullets: [
      "Automated Python Software Foundation admin workflows with MySQL and JavaScript.",
      "Scaled product SKU classification and taxonomy.",
    ],
  },
  school: {
    id: "school",
    title: "University of Waterloo",
    role: "BASc in Systems Design Engineering (Co-op)",
    date: "Sep. 2024 - Apr. 2029",
    iconSrc: "/icons/school.jpeg",
    background:
      "radial-gradient(circle at 16% 12%, rgba(255,255,255,0.42), transparent 28%), radial-gradient(circle at 84% 20%, rgba(191,146,62,0.3), transparent 30%), linear-gradient(180deg, rgba(247,239,216,0.98) 0%, rgba(236,217,165,0.97) 44%, rgba(216,187,113,0.95) 100%)",
    backgroundImageSrc: "/experiences/waterloo_bg.jpg",
    accent: "#916d2c",
    textTone: "light",
    description:
      "I like connecting software, hardware, and product through systems design.",
    bullets: [
      "Bill Harvey Scholar (1 of 1) | Lloyd Auckland Invitational | AIME Qualifier | 5x CEMC National Honour (Top 3%)",
      "3.9 GPA | Competitions: Optiver Trading Comp | HackIllinois | NexHacks | 1st Place - Toronto Model UN",
    ],
  },
};
