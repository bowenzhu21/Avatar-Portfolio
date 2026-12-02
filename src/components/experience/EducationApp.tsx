"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AppHeader } from "@/components/apps/AppNavigation";
import { AppWallpaper } from "@/components/apps/AppWallpaper";
import { experienceScreens } from "@/data/experienceScreens";
import { resumeRecord } from "@/data/resume";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import styles from "./EducationApp.module.css";

const school = experienceScreens.school;
const honours = school.bullets[0].split(" | ");
const academicDetails = school.bullets[1].split(" | ");
const tabs = ["Overview", "Honours"] as const;
type Tab = (typeof tabs)[number];

function entryMotion(reducedMotion: boolean, index = 0) {
  return {
    initial: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 5 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reducedMotion ? 0 : 0.28, delay: reducedMotion ? 0 : index * 0.035, ease: [0.22, 1, 0.36, 1] as const },
  };
}

export function EducationApp() {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const id = useId();
  const reducedMotion = useReducedMotionPreference();

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
      : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
      : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setActiveTab(tabs[next]);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className={styles.app} data-reduced-motion={reducedMotion || undefined}>
      <AppWallpaper src="/experiences/waterloo_bg.jpg" />
      <AppHeader title="Education" />
      <div className={styles.navigation}>
        <LayoutGroup id={`${id}-education-tabs`}>
          <div className={styles.tabs} role="tablist" aria-label="Education sections">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab}
                ref={(element) => { tabRefs.current[index] = element; }}
                id={`${id}-${tab}-tab`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                aria-controls={`${id}-${tab}-panel`}
                tabIndex={activeTab === tab ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                onKeyDown={(event) => handleTabKey(event, index)}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                className={styles.tab}
              >
                {activeTab === tab ? <motion.span layoutId={reducedMotion ? undefined : "selected-tab"} className={styles.selectedTab} transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 36 }} aria-hidden="true" /> : null}
                <span className={styles.tabLabel}>{tab}</span>
              </motion.button>
            ))}
          </div>
        </LayoutGroup>
      </div>
      <div className={styles.pages}>
        <AnimatePresence initial={false} mode="wait">
          <motion.article
            key={activeTab}
            id={`${id}-${activeTab}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-${activeTab}-tab`}
            tabIndex={0}
            initial={{ opacity: reducedMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: reducedMotion ? 1 : 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.14 }}
            className={styles.page}
          >
            {activeTab === "Overview" ? <Overview reducedMotion={reducedMotion} /> : <Honours reducedMotion={reducedMotion} />}
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Overview({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <header className={styles.schoolHeader}>
        <Image src={school.iconSrc} alt="University of Waterloo crest" width={56} height={56} className={styles.crest} />
        <div><p className={styles.eyebrow}>University of</p><h1>Waterloo</h1></div>
      </header>
      <motion.section {...entryMotion(reducedMotion)} className={styles.studentCard} aria-label="Student information">
        <div className={styles.studentBody}>
          <p className={styles.eyebrow}>Engineering · Co-op</p>
          <h2>{resumeRecord.name}</h2>
          <p className={styles.degree}>{school.role}</p>
          <p className={styles.studyDates}>{school.date}</p>
        </div>
        <div className={styles.studentFooter}>
          <div><span className={styles.statLabel}>GPA</span><strong>{academicDetails[0].replace(" GPA", "")}</strong></div>
          <div className={styles.program}><span className={styles.statLabel}>Program</span><p>Systems Design<br />Engineering</p></div>
        </div>
      </motion.section>
      <motion.section {...entryMotion(reducedMotion, 1)} className={styles.about}>
        <h2>Why systems design?</h2>
        <p>{school.description}</p>
        <div className={styles.disciplines} aria-label="Areas of study">
          {["Software", "Systems", "Hardware", "Product"].map((topic) => <span key={topic}>{topic}</span>)}
        </div>
      </motion.section>
    </>
  );
}

function Honours({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <header className={styles.titleBlock}><p className={styles.eyebrow}>Achievements</p><h1>Honours & awards</h1></header>
      <section aria-label="Honours and awards">
        <ul className={styles.honoursGrid}>
          {honours.map((honour, index) => (
            <motion.li {...entryMotion(reducedMotion, index)} className={styles.honour} key={honour}>
              <AwardIcon /><p>{honour}</p>
            </motion.li>
          ))}
        </ul>
      </section>
      <motion.section {...entryMotion(reducedMotion, 4)} className={styles.competitions}>
        <h2>Competitions</h2>
        <ul>
          {academicDetails.slice(1).map((detail) => <li key={detail}><span aria-hidden="true" className={styles.bullet} /><span>{detail.replace("Competitions: ", "")}</span></li>)}
        </ul>
      </motion.section>
    </>
  );
}

function AwardIcon() {
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="5" /><path d="m8 12-2 9 6-3 6 3-2-9M10 8l1.5 1.5L14 6.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
