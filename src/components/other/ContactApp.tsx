"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { avatarConfig } from "@/config/avatar";
import { AppWallpaper } from "@/components/apps/AppWallpaper";
import { resumeRecord } from "@/data/resume";

const contactActions = [
  { label: "Email", icon: "mail", href: `mailto:${resumeRecord.email}` },
  { label: "Call", icon: "phone", href: `tel:${resumeRecord.phone.replace(/[^\d+]/g, "")}` },
  { label: "LinkedIn", icon: "linkedin", href: `https://${resumeRecord.linkedin}` },
  { label: "GitHub", icon: "github", href: `https://${resumeRecord.github}` },
] as const;

export function ContactApp() {
  const [copyFeedback, setCopyFeedback] = useState("");
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
  }, []);

  async function copyDetail(label: string, value: string) {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    try {
      await navigator.clipboard.writeText(value);
      setCopyFeedback(`${label} copied`);
    } catch {
      setCopyFeedback(`Couldn’t copy ${label.toLowerCase()}. You can select the text below.`);
    }
    feedbackTimer.current = setTimeout(() => setCopyFeedback(""), 4000);
  }

  return (
    <div className="relative isolate h-full overflow-hidden rounded-[2.45rem] bg-[#071525] text-white">
      <AppWallpaper src="/contact/contact_bg.jpg" />
      <div className="relative h-full overflow-y-auto overscroll-contain px-5 pb-8 pt-6">
        <header className="pb-6 text-center">
          <div className="relative mx-auto h-[104px] w-[104px] overflow-hidden rounded-full border border-white/30 shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
            <Image
              src={avatarConfig.profileImageSrc}
              alt="Bowen Zhu"
              fill
              sizes="104px"
              className="object-cover"
              priority
            />
          </div>
          <h1 className="mt-4 text-[1.65rem] font-semibold leading-tight tracking-[-0.04em]">{resumeRecord.name}</h1>
          <p className="mt-2 text-[0.8rem] text-white/80">{resumeRecord.role}</p>
        </header>

        <nav aria-label="Contact Bowen" className="glass-surface grid grid-cols-4 rounded-[1.4rem] border bg-black/15 p-1.5">
          {contactActions.map((action) => (
            <a
              key={action.label}
              href={action.href}
              target={action.href.startsWith("https:") ? "_blank" : undefined}
              rel={action.href.startsWith("https:") ? "noreferrer" : undefined}
              className="flex min-h-[4rem] flex-col items-center justify-center gap-1.5 rounded-2xl text-white transition-colors hover:bg-white/10 active:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/80"
            >
              <ContactIcon name={action.icon} />
              <span className="text-[0.72rem] font-medium">{action.label}</span>
            </a>
          ))}
        </nav>

        <main className="pt-3">
          <div role="status" aria-live="polite" aria-atomic="true" className="min-h-7 px-2 pb-2 text-[0.75rem] text-white/90">{copyFeedback}</div>
          <section aria-label="Contact details" className="glass-surface overflow-hidden rounded-[1.4rem] border bg-black/15">
            <ContactDetail label="Email" value={resumeRecord.email} href={`mailto:${resumeRecord.email}`} onCopy={() => void copyDetail("Email", resumeRecord.email)} />
            <ContactDetail label="Phone" value={resumeRecord.phone} href={`tel:${resumeRecord.phone.replace(/[^\d+]/g, "")}`} onCopy={() => void copyDetail("Phone", resumeRecord.phone)} />
            <ContactDetail label="Location" value={resumeRecord.location} />
            <ContactDetail label="Website" value={resumeRecord.website} href={`https://${resumeRecord.website}`} last />
          </section>
        </main>
      </div>
    </div>
  );
}

function ContactDetail({ label, value, href, onCopy, last = false }: {
  label: string;
  value: string;
  href?: string;
  onCopy?: () => void;
  last?: boolean;
}) {
  return (
    <div className={`ml-4 flex min-h-[4.5rem] items-center gap-2 pr-2 ${last ? "" : "border-b border-white/15"}`}>
      <div className="min-w-0 flex-1 py-3">
        <p className="mb-1 text-[0.7rem] text-white/65">{label}</p>
        {href ? (
          <a href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel={href.startsWith("https:") ? "noreferrer" : undefined} className="select-text break-all rounded-sm text-[0.88rem] font-medium text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/80">{value}</a>
        ) : <p className="text-[0.88rem] font-medium text-white">{value}</p>}
      </div>
      {onCopy ? (
        <button type="button" onClick={onCopy} aria-label={`Copy ${label.toLowerCase()}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/80">
          <ContactIcon name="copy" />
        </button>
      ) : null}
    </div>
  );
}

function ContactIcon({ name }: { name: "mail" | "phone" | "linkedin" | "github" | "copy" }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "mail" ? <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></> : null}
      {name === "phone" ? <path d="M7.2 3.5 10 8l-2.1 2.1a15.3 15.3 0 0 0 6 6L16 14l4.5 2.8-.9 3.3c-.2.7-.9 1.2-1.6 1.1C10 20.3 3.7 14 2.8 6c-.1-.7.4-1.4 1.1-1.6l3.3-.9Z" /> : null}
      {name === "linkedin" ? <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10v7M7.5 7v.1M11.5 17v-7m0 3a3 3 0 0 1 6 0v4" /></> : null}
      {name === "github" ? <path d="M9 20.5v-3c-3 .5-3.5-1.5-4.5-2M15 20.5v-3.9c0-1 .2-1.4-.5-2.1 2.8-.3 4.5-1.4 4.5-4.7 0-1.2-.5-2.1-1.2-2.9.1-.5.5-1.8-.1-3.1-1.5 0-2.8 1-3.2 1.3a12 12 0 0 0-5 0c-.5-.3-1.8-1.3-3.2-1.3-.6 1.3-.2 2.6-.1 3.1A4.2 4.2 0 0 0 5 9.8c0 3.3 1.7 4.4 4.5 4.7-.7.7-.5 1.1-.5 2.1" /> : null}
      {name === "copy" ? <><rect x="8" y="8" width="12" height="13" rx="2.5" /><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1" /></> : null}
    </svg>
  );
}
