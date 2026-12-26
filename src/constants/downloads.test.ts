import { describe, expect, it } from "vitest";
import { parseRelease, selectDownloadAsset, type DownloadPlatformId } from "./downloads";

type AssetFixture = {
    name: string;
    browser_download_url: string;
};

function asset(name: string): AssetFixture {
    return {
        name,
        browser_download_url: `https://example.com/${name}`,
    };
}

const windowsReleaseAssets = [
    ["1.0.12", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.12.zip"]],
    ["1.0.11", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.11.zip"]],
    ["1.0.10", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.10.zip"]],
    ["1.0.9", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.9.zip"]],
    ["1.0.8", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.8.zip"]],
    ["1.0.7", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.7.zip"]],
    ["1.0.6", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.6.zip"]],
    ["1.0.5", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.5.zip"]],
    ["1.0.4", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.4.zip"]],
    ["1.0.3", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.3.zip"]],
    ["1.0.2", ["DataGateWin.Installer.exe", "DataGateWin.v1.0.2.zip"]],
] as const;

const windowsZipOnlyReleaseAssets = [
    ["1.0.1", ["DataGateWin.v1.0.1.zip"]],
    ["1.0.0", ["DataGateWin.v1.0.0.zip"]],
] as const;

const androidReleaseAssets = [
    ["1.0.12", ["DataGate1.0.12.apk"]],
    ["1.0.10", ["DataGate1.0.10.apk"]],
    ["1.0.9", ["DataGate1.0.9.apk"]],
    ["1.0.7", ["DataGate1.0.7.apk"]],
    ["1.0.6", ["DataGate1.0.6.apk"]],
    ["1.0.5", ["DataGate1.0.5.apk"]],
    ["1.0.4", ["DataGate1.0.4.apk"]],
] as const;

const linuxReleaseAssets = [
    ["v1.0.0", ["DataGateLinux-1.0.0-linux-x86_64.tar.gz"]],
] as const;

const macosReleaseAssets = [
    ["1.0.3", ["DataGateMac-1.0.3.dmg", "DataGateMac-1.0.3.dmg.sha256"]],
    ["1.0.2", ["DataGateMac-1.0.2.dmg"]],
    ["1.0.1", ["DataGateMac-1.0.1.dmg"]],
    ["1.0.0", ["DataGateMac.dmg"]],
] as const;

describe("selectDownloadAsset", () => {
    it.each(windowsReleaseAssets)(
        "selects the Windows installer for release %s",
        (_, assetNames) => {
            const selectedAsset = selectDownloadAsset("windows", assetNames.map(asset));

            expect(selectedAsset?.name).toBe("DataGateWin.Installer.exe");
        },
    );

    it.each(windowsZipOnlyReleaseAssets)(
        "does not use the Windows zip archive as installer fallback for release %s",
        (_, assetNames) => {
            const selectedAsset = selectDownloadAsset("windows", assetNames.map(asset));

            expect(selectedAsset).toBeUndefined();
        },
    );

    it.each(androidReleaseAssets)(
        "selects the Android APK for release %s",
        (_, assetNames) => {
            const selectedAsset = selectDownloadAsset("android", assetNames.map(asset));

            expect(selectedAsset?.name).toBe(assetNames[0]);
        },
    );

    it.each(linuxReleaseAssets)(
        "selects the Linux x86_64 tarball for release %s",
        (_, assetNames) => {
            const selectedAsset = selectDownloadAsset("linux", assetNames.map(asset));

            expect(selectedAsset?.name).toBe(assetNames[0]);
        },
    );

    it.each(macosReleaseAssets)(
        "selects the macOS Apple Silicon DMG for release %s",
        (_, assetNames) => {
            const selectedAsset = selectDownloadAsset("macos", assetNames.map(asset));

            expect(selectedAsset?.name).toBe(assetNames[0]);
        },
    );

    it("does not select unrelated assets", () => {
        const unrelatedAssets = [
            asset("DataGateWin.v1.0.12.zip"),
            asset("DataGateAndroid.aab"),
            asset("DataGateMac-1.0.3.dmg.sha256"),
            asset("checksums.txt"),
        ];

        const platforms: DownloadPlatformId[] = ["windows", "android", "linux", "macos"];

        for (const platform of platforms) {
            expect(selectDownloadAsset(platform, unrelatedAssets)).toBeUndefined();
        }
    });

    it("ignores malformed GitHub API assets", () => {
        const selectedAsset = selectDownloadAsset("android", [
            { name: "DataGate1.0.12.apk" },
            { browser_download_url: "https://example.com/DataGate1.0.12.apk" },
            null,
            asset("DataGate1.0.12.apk"),
        ]);

        expect(selectedAsset?.browser_download_url).toBe("https://example.com/DataGate1.0.12.apk");
    });
});

describe("parseRelease", () => {
    it("uses the matching installer size and the release publication date", () => {
        expect(parseRelease("windows", {
            tag_name: "v2",
            published_at: "2026-10-12T10:00:00Z",
            assets: [
                { ...asset("DataGateWin.v2.zip"), size: 400 },
                { ...asset("DataGateWin.Installer.exe"), size: 250 },
            ],
        })).toEqual({
            href: "https://example.com/DataGateWin.Installer.exe",
            bytes: 250,
            version: "v2",
            published: "2026-10-12T10:00:00Z",
        });
    });

    it("falls back to the release page without invalid metadata", () => {
        expect(parseRelease("linux", { tag_name: {}, published_at: "invalid", assets: null }))
            .toEqual({ href: "https://github.com/IMKolganov/DataGateLinux/releases/latest" });
    });
});
