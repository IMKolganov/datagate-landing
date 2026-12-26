import { ActionIcon } from "./ActionIcon";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";

type Stats = { stars: number; pushed: string };
const requests = new Map<string, Promise<Stats | null>>();

function getStats(repo: string) {
    const cached = requests.get(repo);
    if (cached) return cached;
    const url = new URL(repo);
    const request = fetch("https://api.github.com/repos" + url.pathname)
        .then(async (response) => {
            if (!response.ok) return null;
            const data = await response.json();
            if (!Number.isInteger(data.stargazers_count) || !Number.isFinite(Date.parse(data.pushed_at)))
                return null;
            return { stars: data.stargazers_count, pushed: data.pushed_at };
        })
        .catch(() => null);
    requests.set(repo, request);
    return request;
}

export function RepositoryStats({ repo }: { repo: string }) {
    const { language, t } = useLanguage();
    const [stats, setStats] = useState<Stats | null>(null);
    const ref = useRef<HTMLElement>(null);
    useEffect(() => {
        let active = true;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                getStats(repo).then((result) => {
                    if (active) setStats(result);
                });
            },
            { rootMargin: "200px" },
        );
        observer.observe(ref.current!);
        return () => {
            active = false;
            observer.disconnect();
        };
    }, [repo]);
    return (
        <small ref={ref}>
            {stats ? (
                <>
                    <span>
                        <ActionIcon action="star" />
                        {stats.stars.toLocaleString(language)}
                    </span>
                    <span>
                        <ActionIcon action="history" />
                        <time dateTime={stats.pushed}>
                            {t.home.updated} {new Date(stats.pushed).toLocaleDateString(language, { dateStyle: "medium" })}
                        </time>
                    </span>
                </>
            ) : (
                <span>
                    <ActionIcon action="repository" />
                    {new URL(repo).pathname.slice(1)}
                </span>
            )}
        </small>
    );
}
