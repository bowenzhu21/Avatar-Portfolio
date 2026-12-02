"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/apps/AppNavigation";
import { AppWallpaper } from "@/components/apps/AppWallpaper";
import { EducationApp } from "@/components/experience/EducationApp";
import { experienceScreens } from "@/data/experienceScreens";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import styles from "./ExperienceApp.module.css";

export function ExperienceApp({ screenId }: { screenId: keyof typeof experienceScreens }) {
  const screen = experienceScreens[screenId];
  const reducedMotion = useReducedMotionPreference();
  if (screenId === "school") return <EducationApp />;

  return (
    <div className={`experience-app ${styles.app}`} style={{ background: screen.background }}>
      {screen.backgroundImageSrc ? <AppWallpaper src={screen.backgroundImageSrc} /> : null}
      <AppHeader title={screen.title} />
      <div className={`app-scroll ${styles.scroll}`}>
        <motion.div
          key={screen.id}
          className={styles.content}
          initial={reducedMotion ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <section className={styles.panel} aria-label={`${screen.title} role`}>
            <div className={styles.identity}>
              <div className={styles.icon}><Image src={screen.iconSrc} alt="" fill sizes="56px" className="object-cover" /></div>
              <div className={styles.name}>
                <p className={styles.eyebrow}>{screen.status === "incoming" ? "Up next" : "Experience"}</p>
                <h1>{screen.title}</h1>
              </div>
            </div>
            <h2 className={styles.role}>{screen.role}</h2>
            <dl className={styles.metadata}>
              <div><dt>When</dt><dd>{screen.date}</dd></div>
              {screen.location ? <div><dt>Where</dt><dd>{screen.location}</dd></div> : null}
            </dl>
          </section>
          {screen.description || screen.bullets.length ? (
            <section className={styles.panel} aria-label={`${screen.title} work`}>
              {screen.description ? <p className={styles.description}>{screen.description}</p> : null}
              {screen.bullets.length ? <>
                <h2 className={styles.eyebrow}>What I worked on</h2>
                <ul className={styles.bullets}>
                  {screen.bullets.map((bullet) => <li key={bullet}>
                    <span className={styles.bullet} style={{ background: screen.accent }} aria-hidden="true" />
                    <p>{bullet}</p>
                  </li>)}
                </ul>
              </> : null}
            </section>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
