import { useRef, useState } from "react";
import { DASHBOARD_SCREENSHOT_PATHS } from "../constants/dashboard";
import { useLanguage } from "../i18n/LanguageProvider";
import styles from "./DashboardPreview.module.css";

export function DashboardPreview() {
    const { t } = useLanguage();
    const [view, setView] = useState(0);
    const shot = t.home.dashboard.screenshots[view];
    const dialog = useRef<HTMLDialogElement>(null);

    return (
        <div className={styles.gallery}>
            <div className={styles.views} role="group" aria-label={t.home.dashboard.label}>
                {t.home.views.map((label, index) => (
                    <button
                        key={label}
                        type="button"
                        aria-pressed={index === view}
                        onClick={() => setView(index)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <figure className={styles.preview}>
                <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                    <img src={DASHBOARD_SCREENSHOT_PATHS[view]} alt={shot.alt} loading="lazy" />
                    <span aria-hidden="true">⤢</span>
                </button>
                <figcaption aria-live="polite">{shot.caption}</figcaption>
            </figure>
            <dialog
                ref={dialog}
                className={styles.zoom}
                aria-label={shot.alt}
                onClick={(event) => {
                    if (event.target === event.currentTarget) dialog.current?.close();
                }}
            >
                <img src={DASHBOARD_SCREENSHOT_PATHS[view]} alt={shot.alt} loading="lazy" />
                <form method="dialog">
                    <button type="submit">×</button>
                </form>
            </dialog>
        </div>
    );
}
