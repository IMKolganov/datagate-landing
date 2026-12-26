import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConsentProvider } from "../consent/ConsentProvider";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { SUPPORTED_LANGUAGES, translations } from "../i18n/translations";
import { ServerPage } from "./ServerPage";
import { ContactsPage } from "./ContactsPage";
import { AboutPage } from "./AboutPage";
import { PrivacyPage } from "./PrivacyPage";
import { DeleteAccountPage } from "./DeleteAccountPage";
import { HomePage } from "./HomePage";
import { DownloadPage } from "./DownloadPage";

afterEach(() => vi.unstubAllGlobals());

describe.each(SUPPORTED_LANGUAGES)("landing in %s", (language) => {
    it("renders localized support, server and information pages", () => {
        vi.stubGlobal("window", { navigator: { language } });
        const t = translations[language];
        const html = renderToStaticMarkup(
            <MemoryRouter>
                <ConsentProvider>
                    <LanguageProvider>
                        <ContactsPage />
                        <ServerPage />
                        <AboutPage />
                        <PrivacyPage />
                        <DeleteAccountPage />
                    </LanguageProvider>
                </ConsentProvider>
            </MemoryRouter>,
        );
        for (const page of [t.contacts, t.server, t.about, t.privacy, t.deleteAccount]) {
            expect(html).toContain(renderToStaticMarkup(<h1>{page.title}</h1>));
        }
        for (const feature of Object.values(t.server.features)) {
            expect(html).toContain(renderToStaticMarkup(<h4>{feature.title}</h4>));
        }
        for (const repo of t.server.repos) expect(html).toContain(`href="${repo.href}"`);
        expect(html).toContain(t.contacts.formNote.replaceAll("'", "&#x27;"));
        expect(html).not.toMatch(/No backend|бэкенда|backend requis|Backend nötig/i);
        expect(html).toContain('href="/delete-account"');
        expect(html).toContain('href="/privacy"');
        expect(html).toContain('href="mailto:imkolganov@gmail.com"');
    });

    it("renders localized controls, repositories and download choices", () => {
        vi.stubGlobal("window", {
            navigator: { language },
            matchMedia: () => ({ matches: true }),
        });
        vi.stubGlobal("navigator", { language, userAgent: "Android", platform: "Linux" });
        const html = renderToStaticMarkup(
            <MemoryRouter>
                <ConsentProvider>
                    <LanguageProvider>
                        <HomePage />
                        <DownloadPage />
                    </LanguageProvider>
                </ConsentProvider>
            </MemoryRouter>,
        );
        const { home, download } = translations[language];
        for (const label of [...home.views, home.architecture, download.title]) {
            expect(html).toContain(label.replaceAll("'", "&#x27;"));
        }
        expect(html).toContain("</canvas></div>");
        expect(html).toContain(home.downloadFor + " Android");
        for (const repo of [...home.clientRepos, ...home.serverRepos]) expect(html).toContain(repo.href);
        expect(html).toContain("DataGateAndroid/releases/latest");
    });
});

describe("download platform order", () => {
    it.each([
        ["Android", "Linux armv8l", 5, "Android"],
        ["iPhone", "iPhone", 5, "iOS"],
        ["Macintosh", "MacIntel", 5, "iOS"],
        ["Macintosh", "MacIntel", 0, "macOS (Apple Silicon)"],
        ["X11", "Linux x86_64", 0, "Linux"],
        ["Windows NT", "Win32", 0, "Windows"],
        ["unknown", "", 0, "Windows"],
    ])("puts the right card first for %s / %s / %i touch points", (userAgent, platform, maxTouchPoints, first) => {
        const navigator = { language: "en", userAgent, platform, maxTouchPoints };
        vi.stubGlobal("navigator", navigator);
        vi.stubGlobal("window", { navigator });
        const html = renderToStaticMarkup(
            <ConsentProvider><LanguageProvider><DownloadPage /></LanguageProvider></ConsentProvider>,
        );
        const names = Array.from(html.matchAll(/<h3>(.*?)<\/h3>/g), (match) => match[1]);
        expect(names[0]).toBe(first);
        expect(names.sort()).toEqual(["Android", "Linux", "Windows", "iOS", "macOS (Apple Silicon)"]);
        expect(html).toContain("https://dash.datagateapp.com/xray/");
        expect(html.match(/<a /g)).toHaveLength(5);
    });
});
