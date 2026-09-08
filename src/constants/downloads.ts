export type DownloadPlatformId = "windows" | "linux" | "macos" | "android";

type DownloadReleaseConfig = {
    owner: string;
    repo: string;
    latestReleaseUrl: string;
    assetMatchers: RegExp[];
};

type GitHubReleaseAsset = {
    name: string;
    browser_download_url: string;
};

type GitHubReleaseResponse = {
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

const latestDownloadHrefCache = new Map<DownloadPlatformId, Promise<string>>();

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

export function getLatestDownloadHref(platformId: DownloadPlatformId): Promise<string> {
    const cachedHref = latestDownloadHrefCache.get(platformId);

    if (cachedHref) {
        return cachedHref;
    }

    const hrefPromise = fetchLatestDownloadHref(platformId);
    latestDownloadHrefCache.set(platformId, hrefPromise);
    return hrefPromise;
}

async function fetchLatestDownloadHref(platformId: DownloadPlatformId): Promise<string> {
    const config = DOWNLOAD_RELEASES[platformId];
    const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/releases/latest`;

    try {
        const response = await fetch(apiUrl, {
            headers: {
                Accept: "application/vnd.github+json",
            },
        });

        if (!response.ok) {
            return config.latestReleaseUrl;
        }

        const release = await response.json() as GitHubReleaseResponse;
        const asset = selectDownloadAsset(platformId, release.assets);

        return asset?.browser_download_url ?? config.latestReleaseUrl;
    } catch {
        return config.latestReleaseUrl;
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
