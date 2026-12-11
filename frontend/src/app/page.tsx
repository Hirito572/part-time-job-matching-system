"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./portal.module.css";

interface ApiResponse {
  status: string;
  message: string;
}

export default function Home() {
  const [apiData, setApiData] = useState<ApiResponse | null>(null);
  const [apiError, setApiError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch("http://localhost:8000/api/health/", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("API request failed");
        return response.json() as Promise<ApiResponse>;
      })
      .then(setApiData)
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setApiError(true);
      });

    return () => controller.abort();
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Цагийн ажил, нүүр хуудас">
          <span className={styles.brandMark}>+</span>
          <span>АЖИЛ<span className={styles.brandPlus}>+</span></span>
        </Link>
        <span className={styles.headerCaption}>ЦАГИЙН АЖЛЫН НЭГДСЭН СИСТЕМ</span>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span /> ЦАГИЙН АЖЛЫН НЭГДСЭН СИСТЕМ</p>
          <h1>Нэвтэрч<br /><em>үргэлжлүүлээрэй.</em></h1>
          <p className={styles.heroText}>
            Өөрийн хэрэглэгчийн төрлийг сонгоод бүртгэлээрээ нэвтэрнэ үү.
          </p>
        </div>
        <div className={styles.heroArt} aria-hidden="true">
          <span className={styles.orbitOne} />
          <span className={styles.orbitTwo} />
          <span className={styles.artCenter}>А+</span>
          <span className={styles.artDot} />
        </div>
      </section>

      <section className={styles.roleGrid} aria-label="Нэвтрэх төрлөө сонгох">
        <article className={`${styles.roleCard} ${styles.seekerCard}`}>
          <div className={styles.cardTop}>
            <span className={styles.number}>01</span>
            <span className={styles.roleIcon} aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="15" r="8" />
                <path d="M8 41c1-9 7-14 16-14s15 5 16 14" />
              </svg>
            </span>
          </div>
          <p className={styles.cardEyebrow}>АЖИЛ ХАЙГЧИЙН БҮРТГЭЛ</p>
          <h2>Ажил хайгч</h2>
          <p className={styles.cardText}>Ажлын байр хайж, хүсэлт болон профайлаа удирдаарай.</p>
          <div className={styles.loginActions}>
            <Link href="/login/job-seeker" className={styles.cardLink}>Ажил хайгчаар нэвтрэх</Link>
            <Link href="/register/job-seeker" className={styles.registerLink}>Шинээр бүртгүүлэх</Link>
          </div>
        </article>

        <article className={`${styles.roleCard} ${styles.employerCard}`}>
          <div className={styles.cardTop}>
            <span className={styles.number}>02</span>
            <span className={styles.roleIcon} aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <rect x="7" y="14" width="34" height="27" rx="4" />
                <path d="M17 14v-3a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M7 24h34M20 24v4h8v-4" />
              </svg>
            </span>
          </div>
          <p className={styles.cardEyebrow}>АЖИЛ ОЛГОГЧИЙН БҮРТГЭЛ</p>
          <h2>Ажил олгогч</h2>
          <p className={styles.cardText}>Ажлын зар нийтэлж, хүсэлтүүдээ хянаж, ажилтнаа сонгоорой.</p>
          <div className={styles.loginActions}>
            <Link href="/login/employer" className={styles.cardLink}>Ажил олгогчоор нэвтрэх</Link>
            <Link href="/register/employer" className={styles.registerLink}>Байгууллага бүртгүүлэх</Link>
          </div>
        </article>
      </section>

      <footer className={styles.footer}>
        <span>Цагийн ажил зуучлалын систем</span>
        <div className={styles.apiStatus} aria-live="polite">
          <span className={`${styles.statusDot} ${apiData ? styles.statusOnline : apiError ? styles.statusOffline : ""}`} />
          <span>{apiData ? "Систем хэвийн" : apiError ? "API холболтгүй" : "Системтэй холбогдож байна"}</span>
        </div>
      </footer>
    </main>
  );
}
