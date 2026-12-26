import { PageIntro } from "../components/PageIntro";
import { ActionIcon } from "../components/ActionIcon";
import { PlatformIcon } from "../components/PlatformIcon";
import { detectPlatform, getLatestReleaseHref, isDownloadPlatformId, type Release } from "../constants/downloads";
import { useReleases } from "../hooks/useReleases";
import { useLanguage } from "../i18n/LanguageProvider";
import type { Translation } from "../i18n/translations";
import styles from "./DownloadPage.module.css";

const desktop = { label: "desktop", items: ["windows", "linux", "macos"] } as const;
const mobile = { label: "mobile", items: ["android", "ios"] } as const;

function ReleaseInfo({ release }: { release: Release }) {
    const { language } = useLanguage();
    const { version, bytes, published } = release;
    if (!version && !bytes && !published) return null;
    return (
        <div className={styles.meta}>
            {version && <span><ActionIcon action="tag" />{version}</span>}
            {bytes && (
                <span>
                    <ActionIcon action="file" />
                    {new Intl.NumberFormat(language, {
                        style: "unit", unit: "megabyte", maximumFractionDigits: 1,
                    }).format(bytes / 1e6)}
                </span>
            )}
            {published && (
                <time dateTime={published}>
                    <ActionIcon action="calendar" />
                    {new Date(published).toLocaleDateString(language)}
                </time>
            )}
        </div>
    );
}

type CardProps = {
    item: Translation["download"]["items"][number];
    release?: Release;
    current: boolean;
};

function DownloadCard({ item, release, current }: CardProps) {
    const downloadable = isDownloadPlatformId(item.id);
    const href = isDownloadPlatformId(item.id)
        ? release?.href ?? getLatestReleaseHref(item.id)
        : item.href;
    return (
        <li className={styles.item} data-current={current || undefined} data-unavailable={!href || undefined}>
            <div className={styles.heading}>
                <span className={styles.icon}><PlatformIcon id={item.id} /></span>
                <h3>{item.name}</h3>
                {!href && <span className={styles.status}><ActionIcon action="soon" />{item.label}</span>}
            </div>
            <p>{item.description}</p>
            {href && (
                <div className={styles.footer}>
                    {release && <ReleaseInfo release={release} />}
                    <a href={href} target="_blank" rel="noopener noreferrer"
                        className={downloadable ? styles.download : styles.external}
                        aria-label={downloadable ? `${item.label} ${item.name}` : item.label}
                    >
                        <ActionIcon action={downloadable ? "download" : "external"} />
                        {item.label}
                    </a>
                </div>
            )}
        </li>
    );
}

export function DownloadPage() {
    const { t } = useLanguage();
    const releases = useReleases();
    const platform = detectPlatform();
    const groups = platform === "android" || platform === "ios" ? [mobile, desktop] : [desktop, mobile];

    return (
        <div className={styles.wrapper}>
            <PageIntro icon="download" title={t.download.title} subtitle={t.download.subtitle} />
            {groups.map((group) => (
                <section key={group.label} className={styles.section}>
                    <h2>{t.download[group.label]}</h2>
                    <ul className={styles.list}>
                        {[...group.items].sort((a, b) => Number(b === platform) - Number(a === platform)).map((id) => {
                            const item = t.download.items.find((entry) => entry.id === id);
                            return item && (
                                <DownloadCard key={id} item={item} current={platform === id}
                                    release={isDownloadPlatformId(id) ? releases[id] : undefined} />
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
}
