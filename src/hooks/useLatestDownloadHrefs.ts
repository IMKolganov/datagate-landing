import React from "react";
import {
    getLatestDownloadHref,
    isDownloadPlatformId,
    type DownloadPlatformId,
} from "../constants/downloads";

export type LatestDownloadHrefs = Partial<Record<DownloadPlatformId, string>>;

export function useLatestDownloadHrefs(ids: string[]): LatestDownloadHrefs {
    const idsKey = ids.join("|");
    const platformIds = React.useMemo(
        () => ids.filter(isDownloadPlatformId),
        [idsKey],
    );
    const platformKey = platformIds.join("|");
    const [hrefs, setHrefs] = React.useState<LatestDownloadHrefs>({});

    React.useEffect(() => {
        if (platformIds.length === 0) {
            return undefined;
        }

        let isCurrent = true;

        Promise.all(
            platformIds.map(async (platformId) => {
                const href = await getLatestDownloadHref(platformId);
                return [platformId, href] as const;
            }),
        ).then((entries) => {
            if (!isCurrent) {
                return;
            }

            setHrefs((currentHrefs) => ({
                ...currentHrefs,
                ...Object.fromEntries(entries),
            }));
        });

        return () => {
            isCurrent = false;
        };
    }, [platformKey, platformIds]);

    return hrefs;
}
