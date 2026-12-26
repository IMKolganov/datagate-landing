import { useEffect, useState } from "react";
import { DOWNLOAD_RELEASES, getRelease, type DownloadPlatformId, type Release } from "../constants/downloads";

export type Releases = Partial<Record<DownloadPlatformId, Release>>;

export function useReleases(): Releases {
    const [releases, setReleases] = useState<Releases>({});
    useEffect(() => {
        let active = true;
        for (const id of Object.keys(DOWNLOAD_RELEASES) as DownloadPlatformId[]) {
            getRelease(id).then((release) => {
                if (active) setReleases((prev) => ({ ...prev, [id]: release }));
            });
        }
        return () => {
            active = false;
        };
    }, []);
    return releases;
}
