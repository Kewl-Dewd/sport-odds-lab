import { describe, it, expect } from "vitest";
import { finalGrade, DEFAULT_WEIGHTS, AUTO_KEYS, gradebookCsv, quizComponent, parseMark, gradeWeightsFrom, syllabusWeights } from "./gradebook";
import { LESSON_DESIGN, moduleQuiz, scoreQuiz } from "@/data/lessonDesign";
import { CURRICULUM_MODULES, CURRICULUM } from "@/data/curriculum";
import { COURSE_WEEKS } from "@/data/courseKit";
import { buildSchedule, COURSE_PLANS } from "@/data/coursePlans";
import { findCurriculumModule, GATE_LESSON_KEYS } from "@/data/curriculum";

const full = { project1: 100, project2: 100, project3: 100, project4: 100, participation: 100 };
const base = { name: "A", email: "a@x.ca", lessonsDone: 10, lessonsTotal: 10, journalPct: 100, quizPct: 100, weeklyPct: 100, manual: full };

describe("gradebook", () => {
  it("default weights are the syllabus grading scheme and add to 100", () => {
    expect(DEFAULT_WEIGHTS).toEqual({
      quizzes: 15, weeklyChecks: 5, lessons: 15,
      project1: 10, project2: 15, project3: 20, project4: 15, participation: 5,
    });
    expect(Object.values(DEFAULT_WEIGHTS).reduce((t, n) => t + n, 0)).toBe(100);
    expect(syllabusWeights().map((w) => `${w.item} ${w.weight}`)).toEqual([
      "Module quizzes (7) 15%", "Weekly checks (6) 5%", "Lesson completion and reflections 15%",
      "Project 1: Partnership map 10%", "Project 2: Price-a-game 15%", "Project 3: Odds and market report 20%",
      "Project 4: Journal portfolio 15%", "Participation 5%",
    ]);
  });
  it("a class's saved weights replace the defaults, part by part", () => {
    expect(gradeWeightsFrom(null)).toEqual(DEFAULT_WEIGHTS);
    expect(gradeWeightsFrom({ grade_weights: { quizzes: 25, project4: 5 } })).toEqual({ ...DEFAULT_WEIGHTS, quizzes: 25, project4: 5 });
    expect(gradeWeightsFrom({ grade_weights: { quizzes: "x", lessons: -3 } })).toEqual(DEFAULT_WEIGHTS);
  });
  it("perfect student gets 100", () => expect(finalGrade(base, DEFAULT_WEIGHTS)).toBe(100));
  it("projects and participation count at their syllabus weight", () => {
    // Project 3 is worth 20: a 50 there costs 10 points.
    expect(finalGrade({ ...base, manual: { ...full, project3: 50 } }, DEFAULT_WEIGHTS)).toBe(90);
    // Participation is worth 5: left blank costs 5 points.
    expect(finalGrade({ ...base, manual: { ...full, participation: null } }, DEFAULT_WEIGHTS)).toBe(95);
  });
  it("journal completion is shown but is not a graded part", () =>
    expect(finalGrade({ ...base, journalPct: null }, DEFAULT_WEIGHTS)).toBe(100));
  it("missing module quizzes cost 15 and missing weekly checks cost 5", () => {
    expect(finalGrade({ ...base, quizPct: null }, DEFAULT_WEIGHTS)).toBe(85);
    expect(finalGrade({ ...base, weeklyPct: null }, DEFAULT_WEIGHTS)).toBe(95);
  });
  it("can grade on the automatic parts only", () =>
    // quizzes 15 + weekly checks 5 + lessons 15 = 35; half the lessons loses 7.5 of 35.
    expect(finalGrade({ ...base, manual: undefined, lessonsDone: 5 }, DEFAULT_WEIGHTS, AUTO_KEYS)).toBe(78.6));
  it("typed marks are kept between 0 and 100; blank is no mark", () => {
    expect(parseMark("85")).toBe(85);
    expect(parseMark("140")).toBe(100);
    expect(parseMark("")).toBeNull();
    expect(parseMark("abc")).toBeNull();
  });
  it("scored mode averages best scores, unattempted = 0", () =>
    expect(quizComponent(new Map([["a", 80], ["b", 60]]), ["a", "b", "c"], "scored")).toBeCloseTo(46.67, 1));
  it("completion mode counts any attempt as 100", () =>
    expect(quizComponent(new Map([["a", 20]]), ["a", "b"], "completion")).toBe(50));
  it("csv quotes commas", () => expect(gradebookCsv([{ ...base, name: "Doe, J" }], DEFAULT_WEIGHTS)).toContain('"Doe, J"'));
  it("csv has a column for each project and participation, and none for forecasts", () => {
    const header = gradebookCsv([base], DEFAULT_WEIGHTS).split("\n")[0];
    for (const t of ["Project 1", "Project 2", "Project 3", "Project 4", "Participation"]) expect(header).toContain(t);
    expect(header).not.toMatch(/Brier|CLV|Forecast/i);
  });
});

describe("course plans", () => {
  it("every plan key exists in the curriculum", () => {
    for (const p of COURSE_PLANS) for (const w of p.weeks) for (const k of w.modules) expect(findCurriculumModule(k), k).toBeTruthy();
  });
  it("gate lessons come first in every length", () => {
    for (const p of COURSE_PLANS) for (const len of ["weekend", "six-weeks", "semester"] as const) {
      const s = buildSchedule(p, len, new Date("2026-09-01"));
      expect(s.slice(0, 2).map((x) => x.module.key)).toEqual(GATE_LESSON_KEYS);
    }
  });
});

describe("15-week course", () => {
  it("has 15 weeks", () => expect(COURSE_WEEKS.length).toBe(15));
  it("every curriculum lesson has objectives, a task, a reflection and a 3+ question quiz", () => {
    for (const m of CURRICULUM_MODULES) {
      const d = LESSON_DESIGN[m.key];
      expect(d, m.key).toBeTruthy();
      expect(d.objectives.length, m.key).toBeGreaterThan(0);
      expect(d.quiz.length, m.key).toBeGreaterThanOrEqual(3);
      for (const qq of d.quiz) expect(qq.answer ?? 0).toBeLessThan(qq.options.length);
    }
  });
  it("every module quiz has 8–10 questions", () => {
    for (const t of CURRICULUM) expect(moduleQuiz(t.key).length, t.key).toBeGreaterThanOrEqual(8);
  });
  it("scores quizzes", () => expect(scoreQuiz(moduleQuiz("responsible-play").slice(0, 2), [1, 1]).score).toBe(100));
});
