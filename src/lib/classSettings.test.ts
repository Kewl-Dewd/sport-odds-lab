import { describe, expect, it } from "vitest";
import { JURISDICTIONS } from "@/data/jurisdictions";
import { CURRICULUM_MODULES } from "@/data/curriculum";
import { LESSON_DESIGN } from "@/data/lessonDesign";
import { COURSE_OUTCOMES, COURSE_WEEKS } from "@/data/courseKit";
import { classSettingsFrom, fillDesign, fillPlaceholders, NO_PROVINCE_SENTENCES, PRODUCT_NAME } from "@/lib/classSettings";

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

  it("uses the general sentences in place of province sentences when no province is set", () => {
    const text = fillPlaceholders("Age {legal_age}. Regulator: {regulator}. Call {helpline}.", {});
    // The general sentences appear once, not once per province sentence.
    expect(text).toBe(`${NO_PROVINCE_SENTENCES} Call the Responsible Gambling Council's Help for Canadians directory (responsiblegambling.org).`);
    expect(text).not.toMatch(/\d-\d{3}-\d{3}-\d{4}/);
  });

  it("never drops a fallback phrase into the middle of a sentence", () => {
    const body = "Your province, {province}, may use a different model. The regulator there is {regulator}, and the legal age for sports betting is {legal_age}.";
    expect(fillPlaceholders(body, {})).toBe(`Your province may use a different model. ${NO_PROVINCE_SENTENCES}`);
    expect(fillPlaceholders("Talk to someone early. In {province}, contact **{helpline}**, or contact campus counselling.", {}))
      .toBe("Talk to someone early. Contact **the Responsible Gambling Council's Help for Canadians directory (responsiblegambling.org)**, or contact campus counselling.");
    expect(fillPlaceholders("Could someone under the legal age ({legal_age} in {province}) see it and want to bet?", {}))
      .toBe("Could someone under the legal age see it and want to bet?");
    expect(fillPlaceholders("Explain the risks and identify support resources in {province}.", {}))
      .toBe("Explain the risks and identify support resources.");
    const everyLesson = CURRICULUM_MODULES.map((m) => fillPlaceholders(m.body, {})).join("\n");
    expect(everyLesson).not.toMatch(/your province or territory,|check your province's rules/i);
  });

  it("removes list lines that only held a province detail", () => {
    const body = "- Legal age in {province}: **{legal_age}**.\n- Regulator in {province}: **{regulator}**.\n- Help in {province}: **{helpline}**.";
    const lines = fillPlaceholders(body, {}).split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe(`- ${NO_PROVINCE_SENTENCES}`);
    expect(lines[1]).toContain("- Help: **the Responsible Gambling Council");
  });

  it("fills the province name, and its details once the row is confirmed", () => {
    const confirmed = { ...JURISDICTIONS[0], verified: true };
    JURISDICTIONS.push({ ...confirmed, code: "ZZ", name: "Testland" });
    try {
      expect(fillPlaceholders("In {province}, the regulator is {regulator}. Legal age: {legal_age}. Call {helpline}.", { province: "ZZ" }))
        .toBe(`In Testland, the regulator is ${confirmed.regulator}. Legal age: ${confirmed.legalAge}. Call ${confirmed.helpline}.`);
    } finally {
      JURISDICTIONS.pop();
    }
  });

  it("does not show an unconfirmed province's details", () => {
    for (const entry of JURISDICTIONS.filter((j) => !j.verified)) {
      const text = fillPlaceholders("Welcome to {province}. Regulator: {regulator}. Call {helpline}. Age {legal_age}.", { province: entry.code });
      expect(text.startsWith(`Welcome to ${entry.name}.`)).toBe(true);
      expect(text).toContain(NO_PROVINCE_SENTENCES);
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
