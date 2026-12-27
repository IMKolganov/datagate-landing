export const NEW_YEAR_KEY = "datagate-new-year";

// December and the following January belong to the same holiday season.
export function newYearSeason(date: Date): number | null {
    if (date.getMonth() === 11) return date.getFullYear() + 1;
    if (date.getMonth() === 0 && date.getDate() <= 14) return date.getFullYear();
    return null;
}
