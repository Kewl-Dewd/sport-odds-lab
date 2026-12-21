// Weekly checks: short 5-question quizzes due in the weeks without a module
// quiz. The slots exist now; the questions are added per week later.
import type { QuizQuestion } from "./types";

export const WEEKLY_CHECK_SIZE = 5;
export const WEEKLY_CHECK_WEEKS = [3, 5, 6, 9, 11, 12];

/** Questions for each weekly check, keyed by week number. Empty until written. */
export const WEEKLY_CHECKS: Record<number, QuizQuestion[]> = {
  3: [],
  5: [],
  6: [],
  9: [],
  11: [],
  12: [],
};

/** Quiz key used for a weekly check attempt. Never change: attempts reference it. */
export const weeklyCheckKey = (week: number) => `weekly:week-${week}`;

export function weeklyCheck(week: number): QuizQuestion[] {
  return (WEEKLY_CHECKS[week] ?? []).slice(0, WEEKLY_CHECK_SIZE);
}
