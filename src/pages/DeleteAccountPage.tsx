import { PageIntro } from "../components/PageIntro";
import React from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import styles from "./DocumentPage.module.css";

export function DeleteAccountPage(): React.JSX.Element {
    const { t } = useLanguage();

    return (
        <div className={styles.wrapper}>
            <PageIntro icon="delete" title={t.deleteAccount.title} subtitle={t.meta.lastUpdated} />

            <div className="prose">
                <p>{t.deleteAccount.intro}</p>

                <h2>{t.deleteAccount.requestTitle}</h2>
                <div className="panel">
                    <p>{t.deleteAccount.requestLead}</p>
                    <p><a href="mailto:imkolganov@gmail.com">imkolganov@gmail.com</a></p>
                    <p><strong>{t.deleteAccount.requestSubject}</strong></p>
                </div>

                <h2>{t.deleteAccount.deletedTitle}</h2>
                <p>{t.deleteAccount.deletedLead}</p>
                <ul>
                    {t.deleteAccount.deletedItems.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t.deleteAccount.notCollectedTitle}</h2>
                <ul>
                    {t.deleteAccount.notCollectedItems.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t.deleteAccount.timeframeTitle}</h2>
                <p>{t.deleteAccount.timeframeText}</p>

                <h2>{t.deleteAccount.retentionTitle}</h2>
                <p>{t.deleteAccount.retentionText}</p>
            </div>
        </div>
    );
}
