import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { ConsentProvider } from "../consent/ConsentProvider";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { DownloadPage } from "./DownloadPage";

vi.mock("../hooks/useReleases", () => ({
    useReleases: () => ({
        android: {
            href: "https://github.com/IMKolganov/DataGateAndroid/releases/download/1.0.18/DataGate1.0.18.apk",
            version: "1.0.18",
            bytes: 51_000_000,
            published: "2026-10-31T12:00:00Z",
        },
    }),
}));

it("shows release details and a direct link when available and keeps other release links", () => {
    const html = renderToStaticMarkup(
        <ConsentProvider><LanguageProvider><DownloadPage /></LanguageProvider></ConsentProvider>,
    );
    expect(html).toContain("DataGate1.0.18.apk");
    expect(html).toContain(">1.0.18</span>");
    expect(html).toContain(">51 ");
    expect(html).toContain('dateTime="2026-10-31T12:00:00Z"');
    expect(html).toContain("DataGateWin/releases/latest");
});
