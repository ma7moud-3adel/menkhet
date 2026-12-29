/**
 * New Year look for the home page hero: snow and a felt snowman.
 *
 * Turn it on:  NEW_YEAR_THEME_ENABLED = true, NEW_YEAR_START_DATE = today, e.g. "2027-12-25"
 * Turn it off: NEW_YEAR_THEME_ENABLED = false
 *
 * With a start date it goes away by itself after NEW_YEAR_DURATION_DAYS. Without one it stays until it is turned off.
 */
export const NEW_YEAR_THEME_ENABLED: boolean = false;
export const NEW_YEAR_START_DATE: string | null = null;
export const NEW_YEAR_DURATION_DAYS = 14;

export function isNewYearThemeActive() {
  if (!NEW_YEAR_THEME_ENABLED) return false;
  if (!NEW_YEAR_START_DATE) return true;
  // Without a time zone the date is read as midnight where the visitor is.
  const days = (Date.now() - new Date(`${NEW_YEAR_START_DATE}T00:00`).getTime()) / 86_400_000;
  return days >= 0 && days < NEW_YEAR_DURATION_DAYS;
}
