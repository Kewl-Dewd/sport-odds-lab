import { describe, expect, it } from "vitest";
import { submissionItems, submissionKindOf, submissionsFrom } from "./submissions";

const lesson = (id: string, curriculum_key: string | null, kind = "lesson", sort_order = 0) =>
  ({ id, title: id, kind, curriculum_key, sort_order });

describe("submissions", () => {
  it("lists assignment, project and reflection items", () => {
    expect(submissionKindOf(lesson("p4", "project-4-journal-portfolio", "assignment"))).toBe("Project");
    expect(submissionKindOf(lesson("own", null, "assignment"))).toBe("Assignment");
    expect(submissionKindOf(lesson("rg", "rg-risks"))).toBe("Reflection");
    // An instructor's own reading has no answer box.
    expect(submissionKindOf(lesson("link", null, "link"))).toBeNull();
    const items = submissionItems([lesson("b", null, "assignment", 2), lesson("link", null, "link", 1), lesson("a", "rg-risks", "rg", 0)]);
    expect(items.map((i) => i.lessonId)).toEqual(["a", "b"]);
  });

  it("keeps each student's text with the date it was saved, and skips empty answers", () => {
    const list = submissionsFrom([
      { lesson_id: "a", user_id: "u1", response: "  My limits are $20 a week.  ", completed_at: "2026-09-12T10:00:00Z", updated_at: "2026-09-14T09:00:00Z" },
      { lesson_id: "a", user_id: "u2", response: null, completed_at: "2026-09-12T10:00:00Z" },
      { lesson_id: "a", user_id: "u3", response: "   ", completed_at: "2026-09-12T10:00:00Z" },
    ]);
    expect(list).toEqual([{ lessonId: "a", userId: "u1", text: "My limits are $20 a week.", date: "2026-09-14T09:00:00Z" }]);
  });
});
