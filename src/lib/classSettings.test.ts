import { describe, expect, it } from "vitest";
import { JURISDICTIONS } from "@/data/jurisdictions";
import { CURRICULUM_MODULES } from "@/data/curriculum";
import { LESSON_DESIGN } from "@/data/lessonDesign";
import { COURSE_OUTCOMES, COURSE_WEEKS } from "@/data/courseKit";
import { classSettingsFrom, fillDesign, fillPlaceholders, needsProvinceNote, PRODUCT_NAME } from "@/lib/classSettings";

describe("class settings placeholders", () => {
  it("shows the product name when nothing is set", () => {
    expect(fillPlaceholders("{institution} · {course_code} · {course_title}", {})).toBe(
      `${PRODUCT_NAME} · ${PRODUCT_NAME} · ${PRODUCT_NAME}`,
    );
  });

  it("fills names from the class settings", () => {
    const settings = classSettingsFrom({ institution_name: "Example College", course_code: "ABC 100", course_title: "Sport Markets" });
    expect(fillPlaceholders("{institution} {course_code}: {course_title}", settings)).toBe("Example College ABC 100: Sport Markets");
  });

  it("tells students to check their province's rules when no province is set", () => {
    const text = fillPlaceholders("Age {legal_age}. Regulator: {regulator}. Call {helpline}.", {});
    expect(text).toContain("check your province's rules");
    expect(text).toContain("responsiblegambling.org");
    expect(text).not.toMatch(/\d-\d{3}-\d{3}-\d{4}/);
    expect(needsProvinceNote("Age {legal_age}", {})).toBe(true);
  });

  it("does not show an unconfirmed province's details", () => {
    for (const entry of JURISDICTIONS.filter((j) => !j.verified)) {
      const text = fillPlaceholders("{province}: {regulator} / {helpline} / {legal_age}", { province: entry.code });
      expect(text.startsWith(entry.name)).toBe(true);
      expect(text).not.toContain(entry.regulator);
      expect(text).not.toContain(entry.helpline);
    }
  });

  it("covers all 13 provinces and territories", () => {
    expect(new Set(JURISDICTIONS.map((j) => j.code)).size).toBe(13);
  });
});

describe("licensable content", () => {
  const everything = [
    ...CURRICULUM_MODULES.flatMap((m) => [m.title, m.body]),
    ...Object.values(LESSON_DESIGN).flatMap((d) => { const f = fillDesign(d, {}); return [...f.objectives, f.task, f.taskAnswer ?? "", f.reflection, ...f.quiz.flatMap((q) => [q.q, q.why, ...q.options])]; }),
    ...COURSE_OUTCOMES.map((o) => o.text),
    ...COURSE_WEEKS.flatMap((w) => [w.title, w.activity, ...w.slides]),
  ].join("\n");

  it("names no institution or course code", () => {
    expect(everything).not.toMatch(/Olds College|SPM ?2020|SPM ?2240/i);
  });

  it("leaves no unknown placeholder behind", () => {
    const filled = fillPlaceholders(everything, {});
    expect(filled).not.toMatch(/\{(institution|course_code|course_title|province|regulator|helpline|legal_age)\}/);
  });

  it("carries no province-specific helpline number", () => {
    expect(everything).not.toContain("1-866-332-2322");
  });
});
