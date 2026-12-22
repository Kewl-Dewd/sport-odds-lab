// The "Term betting" window every class has: students may bet any day from
// the class start date to the end of its last course week.
export const TERM_WINDOW_NAME = "Term betting";
/** The course runs 15 weeks when a class sets no end date. */
export const DEFAULT_TERM_WEEKS = 15;

const DAY = 864e5;
const localMidnight = (date: string | Date) => {
  const d = typeof date === "string" ? new Date(`${date.slice(0, 10)}T00:00:00`) : new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Start and end of a class's Term betting window. It opens at the start of
 * the start date and closes at the end of the end date; with no end date it
 * runs 15 weeks from the start.
 */
export function termWindowDates(start: string | Date, end?: string | Date | null) {
  const startsAt = localMidnight(start);
  const endsAt = end ? new Date(localMidnight(end).getTime() + DAY) : new Date(startsAt.getTime() + DEFAULT_TERM_WEEKS * 7 * DAY);
  return { starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString() };
}
