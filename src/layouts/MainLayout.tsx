import React from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { CookieBanner } from "../components/CookieBanner";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useLanguage } from "../i18n/LanguageProvider";
import { ROUTES } from "../constants/routes";
import { useConsent } from "../consent/ConsentProvider";
import { NEW_YEAR_KEY, newYearSeason } from "../theme/newYear";
import { Decorations } from "../components/Decorations";
import styles from "./MainLayout.module.css";

export function MainLayout(): React.JSX.Element {
    const { t } = useLanguage();
    const { preferences } = useConsent();
    const [season] = React.useState(() => newYearSeason(new Date()));
    const [festive, setFestive] = React.useState(() =>
        season !== null && !(preferences && window.localStorage.getItem(NEW_YEAR_KEY) === String(season))
    );

    React.useEffect(() => {
        if (!preferences || !season) return;
        if (festive) window.localStorage.removeItem(NEW_YEAR_KEY);
        else window.localStorage.setItem(NEW_YEAR_KEY, String(season));
    }, [festive, preferences, season]);

    const location = useLocation();
    const navigationType = useNavigationType();
    React.useEffect(() => {
        if (navigationType !== "POP" && !location.hash) window.scrollTo(0, 0);
    }, [location.pathname, location.hash, navigationType]);

    React.useEffect(() => {
        const heading = document.querySelector("main h1")?.textContent;
        document.title = heading?.includes("DataGate") ? heading : heading ? `${heading} · DataGate` : "DataGate";
    }, [location.pathname, t]);

    const isLandingRoute =
        location.pathname === ROUTES.HOME || location.pathname === ROUTES.DOWNLOAD || location.pathname === ROUTES.SERVER;

    return (
        <div className={styles.page} data-festive={festive || undefined}>
            <a href="#main" className={styles.skipLink}>
                {t.meta.skipToMain}
            </a>
            <Header festive={festive} onToggleFestive={season ? () => setFestive(value => !value) : undefined} />
            {festive && <Decorations home={location.pathname === ROUTES.HOME} />}
            <main
                id="main"
                className={isLandingRoute ? styles.mainFullBleed : styles.main}
            >
                <div className={isLandingRoute ? styles.containerFullBleed : styles.container}>
                    <Outlet context={festive ? season : null} />
                </div>
            </main>
            <Footer />
            <CookieBanner />
        </div>
    );
}
