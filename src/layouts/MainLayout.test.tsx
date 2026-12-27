import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { ConsentProvider } from "../consent/ConsentProvider";
import { CONSENT_STORAGE_KEY } from "../consent/consent";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { ThemeProvider } from "../theme/ThemeProvider";
import { NEW_YEAR_KEY } from "../theme/newYear";
import { App } from "../App";

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it.each([
    [12, true, null, true],
    [1, true, null, true],
    [1, true, "2027", false],
    [12, true, "2027", false],
    [12, false, "2027", true],
    [12, true, "2026", true],
    [2, true, null, false],
] as const)("renders month %i with consent %s and disabled season %s", (month, preferences, saved, active) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(month === 12 ? 2026 : 2027, month - 1, 7));
    vi.stubGlobal("window", {
        navigator: { language: "en" },
        matchMedia: () => ({ matches: false }),
        localStorage: {
            getItem(key: string) {
                if (key === CONSENT_STORAGE_KEY) return JSON.stringify({ version: 1, preferences });
                return key === NEW_YEAR_KEY ? saved : null;
            },
        },
    });
    const html = renderToStaticMarkup(
        <MemoryRouter>
            <ConsentProvider>
                <LanguageProvider>
                    <ThemeProvider><App /></ThemeProvider>
                </LanguageProvider>
            </ConsentProvider>
        </MemoryRouter>,
    );
    expect(html.includes("Happy New Year 2027!")).toBe(active);
    expect(html.includes("Open-source VPN platform")).toBe(!active);
    expect(html.includes("winter-ridge")).toBe(active);
    expect(html.includes("festive-lights")).toBe(active);
    expect(html.includes("New Year theme")).toBe(month === 12 || month === 1);
});
