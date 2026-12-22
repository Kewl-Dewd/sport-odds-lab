import { describe, expect, it } from "vitest";
import { currentCourseOrder, planCourseUpdate, type CourseRow } from "./courseUpdate";
import { COURSE_WEEKS } from "@/data/courseKit";

const course = currentCourseOrder();
const rowsOfCurrentCourse = (): CourseRow[] =>
  course.map(({ module, topicKey }, i) => ({
    id: `row-${module.key}`, curriculum_key: module.key, title: module.title, body_md: module.body, topic: topicKey,
    kind: module.kind, estimated_minutes: module.minutes, requires_ack: !!module.requiresAck, sort_order: i, is_published: true,
  }));

describe("update to latest course", () => {
  it("orders the course by week", () => {
    expect(course[0].module.key).toBe(COURSE_WEEKS[0].lessons[0]);
    expect(new Set(course.map((e) => e.module.key)).size).toBe(course.length);
  });

  it("finds nothing to change in a class that already matches", () => {
    const plan = planCourseUpdate(rowsOfCurrentCourse());
    expect(plan.isUpToDate).toBe(true);
    expect(plan.changed).toEqual([]);
  });

  it("lists changed titles, text and week order, and keeps the row (so student work stays)", () => {
    const rows = rowsOfCurrentCourse();
    rows[3] = { ...rows[3], title: "Old title", body_md: "Old text", sort_order: 40 };
    const plan = planCourseUpdate(rows);
    expect(plan.changed).toHaveLength(1);
    expect(plan.changed[0].id).toBe(rows[3].id);
    expect(plan.changed[0].what).toEqual(["title", "text", "week order"]);
    expect(plan.changed[0].updates).toEqual({ title: course[3].module.title, body_md: course[3].module.body, sort_order: 3 });
    // Due dates and visibility are never part of an update.
    expect(Object.keys(plan.changed[0].updates)).not.toContain("due_at");
    expect(Object.keys(plan.changed[0].updates)).not.toContain("is_published");
  });

  it("adds items the class is missing and hides, not deletes, items that left the course", () => {
    const rows = rowsOfCurrentCourse().filter((r) => r.curriculum_key !== course[5].module.key);
    rows.push({ ...rows[0], id: "gone", curriculum_key: "a-lesson-that-was-retired", title: "Retired lesson" });
    const plan = planCourseUpdate(rows);
    expect(plan.added.map((a) => a.entry.module.key)).toEqual([course[5].module.key]);
    expect(plan.added[0].sort_order).toBe(5);
    expect(plan.removed).toEqual([{ id: "gone", title: "Retired lesson" }]);
  });

  it("never changes items the instructor added, apart from keeping them after the course", () => {
    const own: CourseRow = {
      id: "mine", curriculum_key: null, title: "My guest speaker notes", body_md: "Mine", topic: "General",
      kind: "lesson", estimated_minutes: null, requires_ack: false, sort_order: 2, is_published: true,
    };
    const plan = planCourseUpdate([...rowsOfCurrentCourse(), own]);
    expect(plan.isUpToDate).toBe(true);
    expect(plan.changed.find((c) => c.id === "mine")).toBeUndefined();
    expect(plan.removed).toEqual([]);
    expect(plan.reorder).toEqual([{ id: "mine", sort_order: course.length }]);
  });
});
