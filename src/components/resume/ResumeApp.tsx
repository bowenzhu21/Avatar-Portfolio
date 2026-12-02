"use client";

import { useRef, useState } from "react";
import { resumeRecord } from "@/data/resume";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";

const resumeSections = [
  { id: "education", label: "Education" },
  { id: "experience", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
] as const;

type ResumeSectionId = (typeof resumeSections)[number]["id"];

export function ResumeApp() {
  const [activeSection, setActiveSection] = useState<ResumeSectionId>("education");
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const sectionRefs = useRef<Partial<Record<ResumeSectionId, HTMLElement | null>>>({});
  const reduceMotion = useReducedMotionPreference();

  function scrollToSection(id: ResumeSectionId) {
    const scroll = scrollRef.current;
    const section = sectionRefs.current[id];
    if (!scroll || !section) return;
    setActiveSection(id);
    scroll.scrollTo({
      top: section.offsetTop - (navigationRef.current?.offsetHeight ?? 58) - 16,
      behavior: reduceMotion ? "auto" : "smooth",
    });
    section.focus({ preventScroll: true });
  }

  function updateActiveSection() {
    const scroll = scrollRef.current;
    if (!scroll) return;
    if (scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop <= 8) {
      setActiveSection("skills");
      return;
    }
    const threshold = scroll.scrollTop + (navigationRef.current?.offsetHeight ?? 58) + 28;
    const section = [...resumeSections].reverse().find(({ id }) => (sectionRefs.current[id]?.offsetTop ?? Infinity) <= threshold);
    if (section) setActiveSection(section.id);
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[2.45rem] bg-[#fbfbfd] text-[#1d1d23]">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ededf1] px-5 pb-4 pt-6">
        <h1 className="text-[1.7rem] font-semibold tracking-[-0.05em]">Resume</h1>
        <a href="/resume/bowen-zhu-resume.pdf" download="Bowen-Zhu-Resume.pdf" className="flex min-h-11 items-center gap-1.5 rounded-full bg-[#edf3ff] px-3.5 text-[0.76rem] font-semibold text-[#007aff] transition-colors hover:bg-[#e2edff]" aria-label="Download Bowen Zhu’s resume as a PDF">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4" /></svg>
          Download PDF
        </a>
      </header>

      <div ref={scrollRef} onScroll={updateActiveSection} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="px-5 pb-5 pt-6">
          <h2 className="text-[1.9rem] font-semibold tracking-[-0.05em]">{resumeRecord.name}</h2>
          <p className="mt-1 text-[0.9rem] font-medium text-[#56565f]">{resumeRecord.role}</p>
          <p className="mt-1 text-[0.78rem] text-[#8a8a93]">{resumeRecord.location}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.79rem] font-medium text-[#007aff]">
            <a href={`mailto:${resumeRecord.email}`} className="py-1 hover:underline">Email</a>
            <a href={`https://${resumeRecord.linkedin}`} target="_blank" rel="noreferrer" className="py-1 hover:underline">LinkedIn ↗</a>
            <a href={`https://${resumeRecord.github}`} target="_blank" rel="noreferrer" className="py-1 hover:underline">GitHub ↗</a>
          </div>
        </div>

        <nav ref={navigationRef} aria-label="Resume sections" className="sticky top-0 z-10 border-y border-[#e8e8ed] bg-[#fbfbfd]/90 px-4 py-2.5 backdrop-blur-xl">
          <div className="grid grid-cols-4 gap-1 rounded-full bg-[#ededf2] p-1">
            {resumeSections.map(({ id, label }) => (
              <button key={id} type="button" onClick={() => scrollToSection(id)} aria-current={activeSection === id ? "location" : undefined} className={`min-h-8 rounded-full text-[0.72rem] font-semibold transition-colors ${activeSection === id ? "bg-white text-[#202027] shadow-[0_1px_4px_rgba(0,0,0,0.07)]" : "text-[#85858e] hover:text-[#36363e]"}`}>
                {label}
              </button>
            ))}
          </div>
        </nav>

        <main className="px-5 pb-9">
          <ResumeSection id="education" title="Education" sectionRef={(element) => { sectionRefs.current.education = element; }}>
            {resumeRecord.education.map((item) => (
              <div key={item.school}>
                <h3 className="text-[1.02rem] font-semibold tracking-[-0.025em]">{item.school}</h3>
                <p className="mt-1 text-[0.86rem] leading-6 text-[#56565f]">{item.degree}</p>
                <p className="mt-1.5 text-[0.76rem] text-[#92929a]">{item.date}</p>
                <p className="mt-3 text-[0.82rem] leading-6 text-[#73737c]">{item.honours}</p>
              </div>
            ))}
          </ResumeSection>

          <ResumeSection id="experience" title="Experience" sectionRef={(element) => { sectionRefs.current.experience = element; }}>
            <div className="divide-y divide-[#ececf0]">
              {resumeRecord.experience.map((item) => (
                <div key={item.company} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[1.02rem] font-semibold tracking-[-0.025em]">{item.company}</h3>
                    <span className="text-right text-[0.71rem] text-[#93939c]">{item.location}</span>
                  </div>
                  <p className="mt-1 text-[0.86rem] leading-6 text-[#56565f]">{item.role}</p>
                  <p className="mt-1.5 text-[0.76rem] text-[#92929a]">{item.date}</p>
                </div>
              ))}
            </div>
          </ResumeSection>

          <ResumeSection id="projects" title="Selected projects" sectionRef={(element) => { sectionRefs.current.projects = element; }}>
            <div className="space-y-5">
              {resumeRecord.projects.map((project) => (
                <div key={project.title}>
                  <h3 className="text-[1.02rem] font-semibold tracking-[-0.025em]">{project.title}</h3>
                  <p className="mt-1 text-[0.86rem] leading-6 text-[#56565f]">{project.context}</p>
                </div>
              ))}
            </div>
          </ResumeSection>

          <ResumeSection id="skills" title="Skills & awards" sectionRef={(element) => { sectionRefs.current.skills = element; }}>
            <div className="space-y-5">
              {resumeRecord.skills.map((group) => (
                <div key={group.title}>
                  <h3 className="text-[0.85rem] font-semibold text-[#44444d]">{group.title}</h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {group.items.map((item) => <span key={item} className="rounded-lg bg-[#eeeef3] px-2.5 py-1.5 text-[0.74rem] font-medium text-[#666671]">{item}</span>)}
                  </div>
                </div>
              ))}
              <div>
                <h3 className="text-[0.85rem] font-semibold text-[#44444d]">Awards</h3>
                <p className="mt-2 text-[0.83rem] leading-6 text-[#73737c]">{resumeRecord.awards}</p>
              </div>
            </div>
          </ResumeSection>
        </main>
      </div>
    </div>
  );
}

function ResumeSection({ id, title, children, sectionRef }: {
  id: ResumeSectionId;
  title: string;
  children: React.ReactNode;
  sectionRef: (element: HTMLElement | null) => void;
}) {
  return (
    <section ref={sectionRef} id={`resume-${id}`} tabIndex={-1} aria-labelledby={`resume-${id}-heading`} className="border-b border-[#e7e7ed] py-6 outline-none last:border-0">
      <h2 id={`resume-${id}-heading`} className="mb-4 text-[0.68rem] font-semibold uppercase tracking-[0.15em] text-[#9a9aa2]">{title}</h2>
      {children}
    </section>
  );
}
