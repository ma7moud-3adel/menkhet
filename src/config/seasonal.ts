/**
 * New Year look for the home page hero: snow and a felt snowman who plays and waves.
 *
 * The owner turns it on and off in the dashboard, under the site settings. That is the usual way.
 * This file is the code's own switch, and it wins while it is on:
 *
 * Turn it on:  NEW_YEAR_THEME_ENABLED = true, NEW_YEAR_START_DATE = today, e.g. "2027-12-25"
 * Turn it off: NEW_YEAR_THEME_ENABLED = false, and the dashboard decides again
 *
 * With a start date it goes away by itself after NEW_YEAR_DURATION_DAYS. Without one it stays until it is turned off.
 */
export const NEW_YEAR_THEME_ENABLED: boolean = false;
export const NEW_YEAR_START_DATE: string | null = null;
export const NEW_YEAR_DURATION_DAYS = 14;

const DAY = 86_400_000;

/** Midnight at the start of the first day, and at the end of the last one, where the visitor is. */
export function newYearDates(startDate: string) {
  const start = new Date(`${startDate}T00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + NEW_YEAR_DURATION_DAYS);
  return { start, end };
}

/** Days still to go, counting today. Zero once it is over. */
export const newYearDaysLeft = (startDate: string) => Math.max(0, Math.ceil((newYearDates(startDate).end.getTime() - Date.now()) / DAY));

/** The first day that counts. `savedStart` is the date from the dashboard. */
export const newYearStart = (savedStart = "") => (NEW_YEAR_THEME_ENABLED ? (NEW_YEAR_START_DATE ?? "") : savedStart);

/** Whether the page has to carry the look at all. The browser then checks the dates. The extra day covers visitors in other time zones. */
export function isNewYearThemeOn(savedStart = "") {
  const startDate = newYearStart(savedStart);
  return startDate ? Date.now() < newYearDates(startDate).end.getTime() + DAY : NEW_YEAR_THEME_ENABLED;
}

export function isNewYearThemeActive(savedStart = "") {
  const startDate = newYearStart(savedStart);
  if (!startDate) return NEW_YEAR_THEME_ENABLED;
  const { start, end } = newYearDates(startDate);
  return Date.now() >= start.getTime() && Date.now() < end.getTime();
}
