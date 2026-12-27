import { WinterForest } from "../components/Decorations";
import { DashboardPreview } from "../components/DashboardPreview";
import { ActionIcon } from "../components/ActionIcon";
import { NetworkGlobe } from "../components/NetworkGlobe";
import { PlatformIcon } from "../components/PlatformIcon";
import { RepositoryStats } from "../components/RepositoryStats";
import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import { detectPlatform, getLatestReleaseHref, isDownloadPlatformId } from "../constants/downloads";
import { ROUTES } from "../constants/routes";
import { DASHBOARD_LIVE_URL } from "../constants/dashboard";
import { useReleases, type Releases } from "../hooks/useReleases";
import { useLanguage } from "../i18n/LanguageProvider";
import { commonRepos, type Translation } from "../i18n/translations";
import styles from "./HomePage.module.css";

const stackIcons = [
    <path d="M37 33H8V8h36v7M8 26h29M23 33v7m-8 0h16M41 19h12a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H41a2 2 0 0 1-2-2V21a2 2 0 0 1 2-2ZM46 40h2M20 17l4 4 8-8" />,
    <path d="M37 21H10a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3h35a3 3 0 0 1 3 3v4M33 27H10a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h24M14 14h1m6 0h1m-8 20h1m6 0h1M47 18l11 5v8q0 9-11 15-11-6-11-15v-8ZM42 31l4 4 7-8" />,
    <path d="M10 6h44a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4ZM6 16h52M13 11h1m5 0h1M20 16v28M12 24h2m-2 7h2M26 32h6l4-9 6 14 4-9h6" />,
    <path d="M6 22 57 4 46 45 29 32 19 41l1-13ZM20 28 45 13 29 32M19 41l7-11" />,
];

const repoIcons: Record<string, React.ReactNode> = {
    [commonRepos.windows]: <PlatformIcon id="windows" />,
    [commonRepos.android]: <PlatformIcon id="android" />,
    [commonRepos.linux]: <PlatformIcon id="linux" />,
    [commonRepos.macos]: <PlatformIcon id="macos" />,
    [commonRepos.server]: <ActionIcon action="dashboard" />,
    [commonRepos.openVpnManager]: <ActionIcon action="server" />,
};

type DownloadItem = Translation["download"]["items"][number];

type DownloadTarget = {
    href: string;
    isExternal: boolean;
    platformName?: string;
};

function detectDownloadTarget(downloadItems: DownloadItem[], releases: Releases): DownloadTarget {
    const id = detectPlatform();
    if (!id || !isDownloadPlatformId(id)) return { href: ROUTES.DOWNLOAD, isExternal: false };
    return {
        href: releases[id]?.href ?? getLatestReleaseHref(id),
        isExternal: true,
        platformName: downloadItems.find((item) => item.id === id)?.name,
    };
}

export function HomePage(): React.JSX.Element {
    const { t } = useLanguage();
    const holidayYear = useOutletContext<number | null>();
    const releases = useReleases();
    const downloadTarget = detectDownloadTarget(t.download.items, releases);
    const [node, setNode] = React.useState(0);
    const parts = [t.home.clientsLabel, "OpenVPN / Xray", "DataGate Monitor", "Telegram Bot"];

    const primaryLabel = downloadTarget.platformName
        ? `${t.home.downloadFor} ${downloadTarget.platformName}`
        : t.home.downloadClients;

    return (
        <div className={styles.landing}>
            <section className={`${styles.slide} ${styles.heroSlide}`}>
                {holidayYear && <WinterForest />}
                <div className={styles.slideInner}>
                    <div className={styles.heroCopy}>
                        <span className={styles.eyebrow}>
                            {holidayYear ? (
                                <span className={styles.greeting}>
                                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M9 3Q10 12 18 13Q10 14 9 23Q8 14 0 13Q8 12 9 3M19 0Q20 5 24 6Q20 7 19 12Q18 7 14 6Q18 5 19 0" />
                                    </svg>
                                    {t.home.greeting.replace("{year}", String(holidayYear))}
                                </span>
                            ) : t.home.eyebrow}
                        </span>
                        <h1 className={styles.title}>{t.home.title}</h1>
                        <p className={styles.subtitle}>{t.home.subtitle}</p>
                        <div className={styles.actions}>
                            {downloadTarget.isExternal ? (
                                <a
                                    href={downloadTarget.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.primaryAction}
                                >
                                    <ActionIcon action="download" />
                                    {primaryLabel}
                                </a>
                            ) : (
                                <Link to={downloadTarget.href} className={styles.primaryAction}>
                                    <ActionIcon action="download" />
                                    {primaryLabel}
                                </Link>
                            )}
                            <Link to={ROUTES.SERVER} className={styles.secondaryAction}>
                                <ActionIcon action="server" />
                                {t.home.exploreServer}
                            </Link>
                        </div>
                    </div>
                    <NetworkGlobe festive={Boolean(holidayYear)} />
                </div>
            </section>

            <nav className={styles.platforms} aria-label={t.download.title}>
                {t.download.items.map((item) => {
                    const content = (
                        <>
                            <PlatformIcon id={item.id} />
                            {item.name}
                        </>
                    );
                    if (!isDownloadPlatformId(item.id)) {
                        return (
                            <Link key={item.id} to={ROUTES.DOWNLOAD}>
                                {content}
                                {item.id === "macos" && !item.href && <small>{item.label}</small>}
                            </Link>
                        );
                    }
                    const release = releases[item.id];
                    return (
                        <a
                            key={item.id}
                            href={release?.href ?? item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {content}
                            <small>{release?.version ?? "↗"}</small>
                        </a>
                    );
                })}
            </nav>

            <section className={`${styles.slide} ${styles.dashboardSlide}`} aria-labelledby="dashboard-title">
                <div className={styles.slideInner}>
                    <div className={styles.dashboardHeader}>
                        <span className={styles.sectionLabel}>{t.home.dashboard.label}</span>
                        <h2 id="dashboard-title" className={styles.sectionTitle}>
                            {t.home.dashboard.title}
                        </h2>
                        <p className={styles.dashboardSubtitle}>{t.home.dashboard.subtitle}</p>
                    </div>
                    <DashboardPreview />
                    <div className={styles.demo}>
                        <a
                            href={DASHBOARD_LIVE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.dashboardDemoLink}
                        >
                            <ActionIcon action="external" />
                            {t.home.dashboard.tryDemo}
                        </a>
                        <p className={styles.dashboardDemoNote}>{t.home.dashboard.tryDemoNote}</p>
                    </div>
                </div>
            </section>

            <section className={`${styles.slide} ${styles.overviewSlide}`}>
                <div className={styles.slideInner}>
                    <span className={styles.sectionLabel}>{t.home.serverLabel}</span>
                    <h2 className={styles.sectionTitle}>{t.home.architecture}</h2>
                    <div className={styles.diagram} role="group" aria-label={t.home.architecture}>
                        {parts.map((part, index) => (
                            <button
                                key={part}
                                type="button"
                                aria-pressed={node === index}
                                onClick={() => setNode(index)}
                            >
                                <span className={styles.stackArt}>
                                    <svg aria-hidden="true" viewBox="0 0 64 50" width="64" height="50"
                                        fill="none" stroke="currentColor" strokeWidth="2.4"
                                        strokeLinecap="round" strokeLinejoin="round">
                                        {stackIcons[index]}
                                    </svg>
                                </span>
                                {part}
                            </button>
                        ))}
                    </div>
                    <div className={styles.stackFooter}>
                        <p className={styles.detail} aria-live="polite">
                            {t.home.details[node]}
                        </p>
                        <Link className={styles.primaryAction} to={ROUTES.SERVER}>
                            <ActionIcon action="server" />
                            {t.home.exploreServer}
                        </Link>
                    </div>
                </div>
            </section>

            <section className={`${styles.slide} ${styles.repositoriesSlide}`}>
                <div className={styles.slideInner}>
                    <span className={styles.sectionLabel}>{t.home.openSource}</span>
                    <h2 className={styles.sectionTitle}>DataGate · GitHub</h2>
                    <div className={styles.repoGrid}>
                        {[...t.home.clientRepos, ...t.home.serverRepos].map((repo) => (
                            <a
                                className={styles.repoCard}
                                key={repo.href}
                                href={repo.href}
                                rel="noopener noreferrer"
                                target="_blank"
                            >
                                <span className={styles.repoHeading}>
                                    <span className={styles.repoIcon}>{repoIcons[repo.href]}</span>
                                    <strong>{repo.name}</strong>
                                    <ActionIcon action="external" />
                                </span>
                                <span className={styles.repoDescription}>{repo.description}</span>
                                <RepositoryStats repo={repo.href} />
                            </a>
                        ))}
                    </div>
                    <div className={styles.finish}>
                        <h2 className={styles.sectionTitle}>{t.download.title}</h2>
                        <Link className={styles.primaryAction} to={ROUTES.DOWNLOAD}>
                            <ActionIcon action="download" />
                            {t.home.downloadClients}
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
