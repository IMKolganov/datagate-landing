import { ActionIcon } from "./ActionIcon";
import styles from "./PageIntro.module.css";

type IntroProps = {
    icon: "download" | "server" | "contacts" | "about" | "privacy" | "delete";
    title: string;
    subtitle?: string;
};

export function PageIntro({ icon, title, subtitle }: IntroProps) {
    return (
        <div className={styles.intro}>
            <div className={styles.heading}>
                <span className={styles.icon}><ActionIcon action={icon} /></span>
                <h1>{title}</h1>
            </div>
            {subtitle && <p>{subtitle}</p>}
        </div>
    );
}
