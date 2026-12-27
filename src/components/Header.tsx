import { ActionIcon } from "./ActionIcon";
import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import { useLanguage } from "../i18n/LanguageProvider";
import { Language, SUPPORTED_LANGUAGES } from "../i18n/translations";
import { useTheme } from "../theme/ThemeProvider";
import styles from "./Header.module.css";

const LANGUAGE_LABELS: Record<Language, string> = {
    ru: "RU",
    en: "EN",
    fr: "FR",
    de: "DE",
    el: "EL",
};

type HeaderProps = { festive: boolean; onToggleFestive?: () => void };

export function Header({ festive, onToggleFestive }: HeaderProps): React.JSX.Element {
    const [menuOpen, setMenuOpen] = useState(false);
    const [languageOpen, setLanguageOpen] = useState(false);
    const { language, setLanguage, t } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const themeLabel = theme === "dark" ? t.header.themeLight : t.header.themeDark;

    const closeMenu = () => {
        setMenuOpen(false);
        setLanguageOpen(false);
    };
    const navItems = [
        { to: ROUTES.HOME, icon: "home" },
        { to: ROUTES.DOWNLOAD, icon: "download" },
        { to: ROUTES.SERVER, icon: "server" },
        { to: ROUTES.CONTACTS, icon: "contacts" },
        { to: ROUTES.ABOUT, icon: "about" },
    ] as const;

    return (
        <header className={styles.header} data-menu-open={menuOpen || undefined}>
            <div className={styles.inner}>
                <div className={styles.brandCluster}>
                    <Link to={ROUTES.HOME} className={styles.logo} onClick={closeMenu}>
                        <span className={styles.logoMark}>
                            <img src="/favicon.png" alt="DataGate logo" className={styles.logoIcon} />
                            {festive && (
                                <svg className={styles.hat} aria-hidden="true" viewBox="0 0 42 26">
                                    <path fill="#d82747" d="M3 19Q9 -5 28 3L38 15L25 10L30 20Z" />
                                    <path fill="#ff5864" d="M6 17Q12 1 24 3Q13 6 13 17Z" />
                                    <g fill="#fff" stroke="#cfdef0">
                                        <rect x="1" y="16" width="31" height="8" rx="4" />
                                        <circle cx="37" cy="15" r="4.3" />
                                    </g>
                                </svg>
                            )}
                        </span>
                        <span className={styles.logoCopy}>
                            <span className={styles.logoText}>DataGate</span>
                            <span className={styles.logoTag}>{t.header.logoTag}</span>
                        </span>
                    </Link>
                    {onToggleFestive && (
                        <button type="button" className={styles.themeToggle} aria-pressed={festive}
                            aria-label={t.header.newYear} title={t.header.newYear} onClick={onToggleFestive}>
                            <svg aria-hidden="true" width="21" height="21" viewBox="-12 -12 24 24"
                                fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                                {[0, 60, 120, 180, 240, 300].map(angle => (
                                    <path key={angle} transform={`rotate(${angle})`} d="M0 0V-11M-3 -8L0 -5 3 -8" />
                                ))}
                            </svg>
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    className={styles.hamburger}
                    onClick={() => {
                        setMenuOpen((v) => {
                            const next = !v;

                            if (!next) {
                                setLanguageOpen(false);
                            }

                            return next;
                        });
                    }}
                    aria-expanded={menuOpen}
                    aria-controls="main-nav"
                    aria-label={menuOpen ? t.header.menuClose : t.header.menuOpen}
                >
                    <span className={styles.hamburgerIcon}>
                        <span className={styles.line} />
                        <span className={styles.line} />
                        <span className={styles.line} />
                    </span>
                </button>

                <nav id="main-nav" className={styles.navShell} aria-label={t.header.navAria}>
                    <div className={styles.nav}>
                        {navItems.map(({ to, icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) => (isActive ? styles.linkActive : styles.link)}
                                onClick={closeMenu}
                            >
                                <ActionIcon action={icon} />
                                {t.header.nav[icon]}
                            </NavLink>
                        ))}
                    </div>

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={styles.themeToggle}
                            onClick={toggleTheme}
                            aria-label={themeLabel}
                            title={themeLabel}
                        >
                            <ActionIcon action={theme === "dark" ? "sun" : "moon"} />
                        </button>
                        <div
                            className={styles.languageDropdown}
                            data-open={languageOpen || undefined}
                        >
                            <button
                                type="button"
                                className={styles.languageTrigger}
                                aria-haspopup="menu"
                                aria-expanded={languageOpen}
                                aria-label={t.meta.language}
                                onClick={() => setLanguageOpen((value) => !value)}
                            >
                                <ActionIcon action="language" />
                                <span>{LANGUAGE_LABELS[language]}</span>
                                <span className={styles.languageChevron} aria-hidden="true">
                                    ▾
                                </span>
                            </button>

                            <div className={styles.languageMenu} role="menu" aria-label={t.meta.language}>
                                {SUPPORTED_LANGUAGES.map((code) => (
                                    <button
                                        key={code}
                                        type="button"
                                        className={code === language ? styles.languageActive : styles.languageButton}
                                        onClick={() => {
                                            setLanguage(code);
                                            setLanguageOpen(false);
                                        }}
                                    >
                                        {LANGUAGE_LABELS[code]}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Link to={ROUTES.DOWNLOAD} className={styles.primaryAction} onClick={closeMenu}>
                            <ActionIcon action="download" />
                            {t.header.getDataGate}
                        </Link>
                    </div>
                </nav>
            </div>
        </header>
    );
}
