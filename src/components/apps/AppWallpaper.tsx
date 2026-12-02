import Image from "next/image";
import styles from "./AppWallpaper.module.css";

/** Keep each app's own image visible; frost only the content layered over it. */
export function AppWallpaper({ src }: { src?: string }) {
  return <div className={styles.wallpaper} data-app-wallpaper={src ?? "gradient"} aria-hidden="true">
    {src ? <Image src={src} alt="" fill loading="eager" sizes="(max-width: 768px) 100vw, 400px" className={styles.image} /> : null}
    <div className={styles.shade} />
  </div>;
}
