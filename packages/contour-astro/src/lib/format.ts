/** ISO date (YYYY-MM-DD): the site's date format, also for `<time datetime>`. */
export const isoDate = (date: Date): string => date.toISOString().slice(0, 10);
