import { describe, expect, it } from "vitest";
import { COURSE_WEEKS } from "@/data/courseKit";
import { courseModuleNumber, courseTopicForLesson, courseWeekForLesson, formatMinutes, FULL_COURSE_ENTRIES, isCourseLessonVisible, missingCourseEntries } from "./defaultCourse";
import { WEEKLY_CHECK_SIZE, WEEKLY_CHECK_WEEKS } from "@/data/lessonDesign/weeklyChecks";

describe("default 15-week course", () => {
  it("contains exactly 15 weeks and every scheduled lesson exists", () => {
    expect(COURSE_WEEKS.map((week) => week.week)).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
    const keys = new Set(FULL_COURSE_ENTRIES.map(({ module }) => module.key));
    for (const week of COURSE_WEEKS) {
      for (const key of week.lessons) expect(keys.has(key), `${week.title}: ${key}`).toBe(true);
    }
  });

  it("gives a new class every built-in lesson", () => {
    expect(missingCourseEntries([]).map(({ module }) => module.key)).toEqual(
      FULL_COURSE_ENTRIES.map(({ module }) => module.key),
    );
  });

  it("fills only missing lessons and preserves existing rows", () => {
    const firstFive = FULL_COURSE_ENTRIES.slice(0, 5);
    const existing = firstFive.map(({ module }) => ({ curriculum_key: module.key }));
    const missing = missingCourseEntries(existing);
    expect(missing).toHaveLength(FULL_COURSE_ENTRIES.length - 5);
    expect(missing.some(({ module }) => firstFive.some((item) => item.module.key === module.key))).toBe(false);
  });

  it("shows lessons by default and respects an instructor-hidden row", () => {
    expect(isCourseLessonVisible(undefined)).toBe(true);
    expect(isCourseLessonVisible({ is_published: true })).toBe(true);
    expect(isCourseLessonVisible({ is_published: false })).toBe(false);
  });

  it("maps the Week 6 and Week 7 lessons to their scheduled weeks", () => {
    expect(courseWeekForLesson("how-the-book-earns")).toBe(6);
    expect(courseWeekForLesson("expected-value-hold-percentage-and-theoretical-r")).toBe(7);
  });

  it("uses stable lesson keys instead of legacy topic labels", () => {
    expect(courseTopicForLesson("line-movement")).toBe("data-models");
    expect(courseTopicForLesson("bias")).toBe("bias-advertising-support");
  });

  it("puts each module quiz in the week it is due", () => {
    const due = Object.fromEntries(COURSE_WEEKS.filter((w) => w.moduleQuiz).map((w) => [w.moduleQuiz, w.week]));
    expect(due).toEqual({
      "responsible-play": 1, "using-the-app": 2, "canadian-industry": 4, "how-betting-works": 7,
      strategy: 10, "data-models": 13, "bias-advertising-support": 14,
    });
  });

  it("has a 5-question weekly check slot in Weeks 3, 5, 6, 9, 11 and 12", () => {
    expect(COURSE_WEEKS.filter((w) => w.weeklyCheck).map((w) => w.week)).toEqual(WEEKLY_CHECK_WEEKS);
    expect(WEEKLY_CHECK_WEEKS).toEqual([3, 5, 6, 9, 11, 12]);
    expect(WEEKLY_CHECK_SIZE).toBe(5);
  });

  it("moves the risk, tools and support lessons to Week 15", () => {
    for (const key of ["risk-indicators-among-post-secondary-students", "responsible-gambling-tools-what-operators-and-re", "support-and-referral-pathways-in-alberta"]) {
      expect(courseWeekForLesson(key)).toBe(15);
    }
    expect(COURSE_WEEKS[13].title).toBe("Bias and advertising");
    expect(COURSE_WEEKS[14].title).toBe("Support, reflection and final");
  });

  it("tags lessons with their module number and shows long assignments in hours", () => {
    expect(courseModuleNumber("rg-risks")).toBe(1);
    expect(courseModuleNumber("line-movement")).toBe(6);
    expect(formatMinutes(90)).toBe("90 min");
    expect(formatMinutes(180)).toBe("3 hrs");
  });
});
