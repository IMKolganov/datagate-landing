import { ActionIcon } from "../components/ActionIcon";
import { DashboardPreview } from "../components/DashboardPreview";
import { PageIntro } from "../components/PageIntro";
import { DASHBOARD_LIVE_URL } from "../constants/dashboard";
import { useLanguage } from "../i18n/LanguageProvider";
import { commonRepos } from "../i18n/translations";
import styles from "./ServerPage.module.css";

const groups = [
    { id: "access", items: [["protocols", "server"], ["auth", "privacy"], ["quotas", "quota"]] },
    { id: "monitoring", items: [["users", "users"], ["geo", "language"], ["maps", "map"]] },
    { id: "automation", items: [["api", "code"], ["telegram", "telegram"], ["notifications", "contacts"]] },
] as const;

export function ServerPage() {
    const { t: { server } } = useLanguage();

    return (
        <div className={styles.wrapper}>
            <PageIntro icon="server" title={server.title} subtitle={server.subtitle} />

            <section className={styles.monitor}>
                <div>
                    <h2>{server.webDashboard}</h2>
                    <p>{server.webDashboardParagraph}</p>
                    <a href={DASHBOARD_LIVE_URL} target="_blank" rel="noopener noreferrer" className={styles.demo}>
                        <ActionIcon action="external" />
                        {server.tryDashboard}
                    </a>
                    <p className={styles.note}>{server.tryDashboardNote}</p>
                </div>
                <DashboardPreview />
            </section>

            <section className={styles.section}>
                <h2>{server.featuresTitle}</h2>
                <div className={styles.features}>
                    {groups.map(({ id, items }) => (
                        <div key={id} className={styles.group}>
                            <h3>{server.groups[id]}</h3>
                            <ul>
                                {items.map(([key, icon]) => (
                                    <li key={key}>
                                        <span className={styles.icon}><ActionIcon action={icon} /></span>
                                        <div>
                                            <h4>{server.features[key].title}</h4>
                                            <p>{server.features[key].description}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2>{server.sourceCode}</h2>
                <div className={styles.repos}>
                    {server.repos.map((repo) => (
                        <a key={repo.href} href={repo.href} target="_blank" rel="noopener noreferrer">
                            <h3>
                                <span className={styles.icon}>
                                    <ActionIcon action={repo.href === commonRepos.server ? "dashboard" : "server"} />
                                </span>
                                {repo.name}
                            </h3>
                            <p>{repo.description}</p>
                            <span className={styles.github}>
                                GitHub · {new URL(repo.href).pathname.split("/").pop()}
                                <ActionIcon action="external" />
                            </span>
                        </a>
                    ))}
                </div>
            </section>

            <details className={styles.infrastructure}>
                <summary>{server.infrastructureTitle}</summary>
                {server.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </details>
        </div>
    );
}
