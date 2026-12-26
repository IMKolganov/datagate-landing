import React from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { CookieBanner } from "../components/CookieBanner";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useLanguage } from "../i18n/LanguageProvider";
import { ROUTES } from "../constants/routes";
import styles from "./MainLayout.module.css";

export function MainLayout(): React.JSX.Element {
    const { t } = useLanguage();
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
        <div className={styles.page}>
            <a href="#main" className={styles.skipLink}>
                {t.meta.skipToMain}
            </a>
            <Header />
            <main
                id="main"
                className={isLandingRoute ? styles.mainFullBleed : styles.main}
            >
                <div className={isLandingRoute ? styles.containerFullBleed : styles.container}>
                    <Outlet />
                </div>
            </main>
            <Footer />
            <CookieBanner />
        </div>
    );
}
