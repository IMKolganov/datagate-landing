import { PageIntro } from "../components/PageIntro";
import { ActionIcon } from "../components/ActionIcon";
import React, { useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import styles from "./ContactsPage.module.css";

const EMAIL = "imkolganov@gmail.com";

export function ContactsPage(): React.JSX.Element {
    const { t } = useLanguage();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const subject = `${t.contacts.subjectPrefix}${name ? ` — ${name}` : ""}`;
        const details = [
            name && `${t.contacts.formName}: ${name}`,
            email && `${t.contacts.formEmail}: ${email}`,
        ].filter(Boolean).join("\n");
        const body = [details, message].filter(Boolean).join("\n\n");

        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    return (
        <div className={styles.wrapper}>
            <PageIntro icon="contacts" title={t.contacts.title} subtitle={t.contacts.subtitle} />

            <div className={styles.grid}>
                <div className={styles.infoCard}>
                    <h2 className={styles.formTitle}>{t.contacts.emailLabel}</h2>
                    <a className={styles.email} href={`mailto:${EMAIL}`}>
                        <ActionIcon action="contacts" />{EMAIL}
                    </a>
                    <p className={styles.cardText}>{t.contacts.cardText}</p>
                </div>

                <form className={styles.formCard} onSubmit={handleSubmit}>
                    <h2 className={styles.formTitle}>{t.contacts.cardTitle}</h2>

                    <label className={styles.field}>
                        <span className={styles.label}>{t.contacts.formName}</span>
                        <input
                            className={styles.input}
                            type="text" autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder={t.contacts.formName}
                        />
                    </label>

                    <label className={styles.field}>
                        <span className={styles.label}>{t.contacts.formEmail}</span>
                        <input
                            className={styles.input}
                            type="email" autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder={t.contacts.formEmail}
                        />
                    </label>

                    <label className={styles.field}>
                        <span className={styles.label}>{t.contacts.formMessage}</span>
                        <textarea
                            className={styles.textarea}
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            placeholder={t.contacts.formMessage}
                            rows={7}
                            required
                        />
                    </label>

                    <button type="submit" className={styles.submit} aria-describedby="draft-note">
                        <ActionIcon action="contacts" />
                        {t.contacts.formSubmit}
                    </button>
                    <p id="draft-note" className={styles.note}>{t.contacts.formNote}</p>
                </form>
            </div>
        </div>
    );
}
