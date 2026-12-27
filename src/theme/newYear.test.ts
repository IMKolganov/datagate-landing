import { expect, it } from "vitest";
import { newYearSeason } from "./newYear";

it.each([
    [2026, 11, 30, null],
    [2026, 12, 1, 2027],
    [2026, 12, 31, 2027],
    [2027, 1, 1, 2027],
    [2027, 1, 14, 2027],
    [2027, 1, 15, null],
    [2027, 12, 1, 2028],
])("season on %i-%i-%i", (year, month, day, season) => {
    expect(newYearSeason(new Date(year, month - 1, day))).toBe(season);
});
