export type DownloadPlatformId = "windows" | "linux" | "macos" | "android";

type DownloadReleaseConfig = {
    owner: string;
    repo: string;
    latestReleaseUrl: string;
    assetMatchers: RegExp[];
};

type GitHubReleaseAsset = {
    size?: number;
    name: string;
    browser_download_url: string;
};

type GitHubReleaseResponse = {
    tag_name?: unknown;
    published_at?: unknown;
    assets?: unknown;
};

const GITHUB_OWNER = "IMKolganov";

export const DOWNLOAD_RELEASES: Record<DownloadPlatformId, DownloadReleaseConfig> = {
    windows: {
        owner: GITHUB_OWNER,
        repo: "DataGateWin",
        latestReleaseUrl: "https://github.com/IMKolganov/DataGateWin/releases/latest",
        assetMatchers: [/^DataGateWin\.Installer\.exe$/i],
    },
    linux: {
        owner: GITHUB_OWNER,
        repo: "DataGateLinux",
        latestReleaseUrl: "https://github.com/IMKolganov/DataGateLinux/releases/latest",
        assetMatchers: [/^DataGateLinux-.+-linux-x86_64\.tar\.gz$/i],
    },
    macos: {
        owner: GITHUB_OWNER,
        repo: "DataGateMac",
        latestReleaseUrl: "https://github.com/IMKolganov/DataGateMac/releases/latest",
        assetMatchers: [/^DataGateMac-[\d.]+\.dmg$/i, /^DataGateMac\.dmg$/i],
    },
    android: {
        owner: GITHUB_OWNER,
        repo: "DataGateAndroid",
        latestReleaseUrl: "https://github.com/IMKolganov/DataGateAndroid/releases/latest",
        assetMatchers: [/^DataGate[\d.]+\.apk$/i],
    },
};

export type Release = { href: string; version?: string; bytes?: number; published?: string };
const releases = new Map<DownloadPlatformId, Promise<Release>>();

export function isDownloadPlatformId(id: string): id is DownloadPlatformId {
    return Object.hasOwn(DOWNLOAD_RELEASES, id);
}

export function getLatestReleaseHref(platformId: DownloadPlatformId): string {
    return DOWNLOAD_RELEASES[platformId].latestReleaseUrl;
}

export function selectDownloadAsset(
    platformId: DownloadPlatformId,
    rawAssets: unknown,
): GitHubReleaseAsset | undefined {
    return pickDownloadAsset(rawAssets, DOWNLOAD_RELEASES[platformId].assetMatchers);
}

export function getRelease(id: DownloadPlatformId): Promise<Release> {
    const cached = releases.get(id);
    if (cached) return cached;
    const pending = fetchRelease(id);
    releases.set(id, pending);
    return pending;
}

export function parseRelease(id: DownloadPlatformId, data: GitHubReleaseResponse): Release {
    const asset = selectDownloadAsset(id, data.assets);
    return {
        href: asset?.browser_download_url ?? getLatestReleaseHref(id),
        version: typeof data.tag_name === "string" ? data.tag_name : undefined,
        bytes: typeof asset?.size === "number" && asset.size > 0 ? asset.size : undefined,
        published: typeof data.published_at === "string" && Number.isFinite(Date.parse(data.published_at))
            ? data.published_at : undefined,
    };
}

async function fetchRelease(platformId: DownloadPlatformId): Promise<Release> {
    const config = DOWNLOAD_RELEASES[platformId];
    const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/releases/latest`;

    try {
        const response = await fetch(apiUrl, {
            headers: {
                Accept: "application/vnd.github+json",
            },
        });

        if (!response.ok) {
            return { href: config.latestReleaseUrl };
        }

        return parseRelease(platformId, await response.json());
    } catch {
        return { href: config.latestReleaseUrl };
    }
}

function pickDownloadAsset(
    rawAssets: unknown,
    assetMatchers: RegExp[],
): GitHubReleaseAsset | undefined {
    if (!Array.isArray(rawAssets)) {
        return undefined;
    }

    const assets = rawAssets.filter(isGitHubReleaseAsset);

    for (const matcher of assetMatchers) {
        const matchingAsset = assets.find((asset) => matcher.test(asset.name));

        if (matchingAsset) {
            return matchingAsset;
        }
    }

    return undefined;
}

function isGitHubReleaseAsset(asset: unknown): asset is GitHubReleaseAsset {
    if (typeof asset !== "object" || asset === null) {
        return false;
    }

    return (
        "name" in asset
        && typeof asset.name === "string"
        && "browser_download_url" in asset
        && typeof asset.browser_download_url === "string"
    );
}

export function detectPlatform(): DownloadPlatformId | "ios" | undefined {
    if (typeof navigator === "undefined" || typeof window === "undefined") return undefined;
    const ua = navigator.userAgent.toLowerCase();
    const platform = navigator.platform.toLowerCase();
    if (ua.includes("android")) return "android";
    if (/iphone|ipad|ipod/.test(ua) || (platform === "macintel" && navigator.maxTouchPoints > 1)) return "ios";
    if (platform.startsWith("win") || ua.includes("windows nt")) return "windows";
    if (platform.includes("mac") || ua.includes("macintosh")) return "macos";
    if (/linux|x11/.test(platform) || ua.includes("linux")) return "linux";
    return undefined;
}
