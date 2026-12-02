"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AppHeader } from "@/components/apps/AppNavigation";
import { experienceScreens } from "@/data/experienceScreens";
import { resumeRecord } from "@/data/resume";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import styles from "./EducationApp.module.css";

const school = experienceScreens.school;
const honours = school.bullets[0].split(" | ");
const academicDetails = school.bullets[1].split(" | ");
const tabs = ["Overview", "Honours"] as const;
type Tab = (typeof tabs)[number];
const honourMarks = ["1 of 1", "Lloyd", "AIME", "5×"];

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
      <AppHeader title="Education" trailing={<JournalIcon />} />
      <div className={styles.navigation}>
        <span className={styles.journalLabel}>The student journal</span>
        <div className={styles.tabs} role="tablist" aria-label="Education sections">
          {tabs.map((tab, index) => (
            <button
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
              className={styles.tab}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.pages}>
        <AnimatePresence initial={false} mode="wait">
          <motion.article
            key={activeTab}
            id={`${id}-${activeTab}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-${activeTab}-tab`}
            tabIndex={0}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.15 }}
            className={styles.page}
          >
            {activeTab === "Overview" ? <Overview /> : <Honours />}
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Overview() {
  return (
    <>
      <header className={styles.titleBlock}>
        <p className={styles.eyebrow}>University of</p>
        <h1 className={styles.university}>Waterloo<span aria-hidden="true">.</span></h1>
        <div className={styles.titleRule}><span>Engineering</span><span>Co-op</span></div>
      </header>

      <section className={styles.studentRecord} aria-label="Student record">
        <div className={styles.recordTexture} aria-hidden="true" />
        <div className={styles.recordBody}>
          <div className={styles.recordTop}>
            <span>Student record</span>
            <Image src={school.iconSrc} alt="University of Waterloo crest" width={38} height={38} className={styles.crest} />
          </div>
          <h2 className={styles.studentName}>{resumeRecord.name}</h2>
          <p className={styles.degree}>{school.role}</p>
          <p className={styles.studyDates}>{school.date}</p>
        </div>
        <div className={styles.recordFooter}>
          <div><span className={styles.statLabel}>Academic standing</span><p><strong>{academicDetails[0].replace(" GPA", "")}</strong><span>GPA</span></p></div>
          <div className={styles.recordField}><span className={styles.statLabel}>Program</span><p>Systems Design<br />Engineering</p></div>
        </div>
      </section>

      <section className={styles.fieldNote}>
        <h2><span aria-hidden="true">↳</span> Why systems design?</h2>
        <p>{school.description}</p>
        <div className={styles.disciplines} aria-label="Areas of study">
          {["Software", "Systems", "Hardware", "Product"].map((topic) => <span key={topic}>{topic}</span>)}
        </div>
      </section>
      <p className={styles.pageFooter}>Learning across disciplines.</p>
    </>
  );
}

function Honours() {
  return (
    <>
      <header className={styles.titleBlock}>
        <p className={styles.eyebrow}>The highlights</p>
        <h1 className={styles.sectionTitle}>Honours &<br /><em>explorations.</em></h1>
        <p className={styles.introduction}>Scholarships, mathematics, and a little competition.</p>
      </header>

      <section aria-label="Honours and awards">
        <ul className={styles.honoursGrid}>
          {honours.map((honour, index) => (
            <li className={styles.honour} key={honour}>
              <span className={styles.honourCorner} aria-hidden="true">✦</span>
              <span className={styles.honourMark} aria-hidden="true">{honourMarks[index]}</span>
              <p>{honour}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.competitions}>
        <div className={styles.sectionHeading}><h2>Beyond the classroom</h2><span>Competitions</span></div>
        <ul>
          {academicDetails.slice(1).map((detail, index) => (
            <li key={detail}>
              <span className={styles.entryNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span>{detail.replace("Competitions: ", "")}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function JournalIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm1 0v18M10 8h6M10 12h6M10 16h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
