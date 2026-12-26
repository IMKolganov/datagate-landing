const paths = {
    users: "M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8Zm8 0a4 4 0 0 1 0 8m1 4q4 1 4 6",
    code: "M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18",
    telegram: "M2 10 22 3l-4 18-7-6-4 4 1-6ZM8 13l9-6-6 8",
    quota: "M3 19a10 10 0 1 1 18 0ZM12 15l5-6M6 12h1m5-5v1m6 5h1",
    map: "M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6-14v17",
    privacy: "M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6",
    delete: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
    tag: "M3 3h9l10 10-9 9L3 12ZM8 8h.1",
    file: "M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h4",
    calendar: "M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18",
    repository: "M20 3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h13V3ZM4 18a3 3 0 0 1 3-3h13M9 3v8l3-2 3 2V3",
    dashboard: "M3 4h18v13H3ZM8 21h8m-4-4v4M7 13v-2m5 2V8m5 5V6",
    star: "m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1Z",
    history: "M3 4v6h6M3.5 10a9 9 0 1 1 1 7M12 7v5l3 2",
    home: "M3 10 12 3l9 7v10H15v-7H9v7H3Z",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3",
    server: "M5 3h14a2 2 0 0 1 2 2v5H3V5a2 2 0 0 1 2-2ZM3 14h18v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM7 6.5h1M7 17.5h1",
    contacts: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 7l9 6 9-6",
    about: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM12 8h.01M12 12v4",
    external: "M14 3h7v7m0-7L10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
    soon: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM12 7v5l3 2",
    language: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
};

export function ActionIcon({ action }: { action: keyof typeof paths }) {
    return (
        <svg
            aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ flexShrink: 0 }}
        >
            <path d={paths[action]} />
        </svg>
    );
}
