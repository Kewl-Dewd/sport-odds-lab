// Class settings and the lesson placeholders they fill:
// {institution}, {course_code}, {course_title}, {province}, {regulator},
// {helpline}, {legal_age}. With nothing set, names fall back to the product
// name and province details fall back to "check your province's rules".
import { findJurisdiction } from "@/data/jurisdictions";
import type { LessonDesign, QuizQuestion } from "@/data/lessonDesign/types";

export const PRODUCT_NAME = "Sports Market Lab";
export const NO_PROVINCE_NOTE = "Check your province's rules.";

export interface ClassSettings {
  institution?: string | null;
  institutionLogoUrl?: string | null;
  courseCode?: string | null;
  courseTitle?: string | null;
  term?: string | null;
  province?: string | null;
  timeZone?: string | null;
  instructorName?: string | null;
  instructorContact?: string | null;
}

/** Reads class settings from a class row; missing columns read as unset. */
export function classSettingsFrom(klass?: object | null): ClassSettings {
  const row = (klass ?? {}) as Record<string, unknown>;
  const text = (key: string) => (typeof row[key] === "string" && (row[key] as string).trim() ? (row[key] as string).trim() : null);
  return {
    institution: text("institution_name"),
    institutionLogoUrl: text("institution_logo_url"),
    courseCode: text("course_code"),
    courseTitle: text("course_title"),
    term: text("term"),
    province: text("province"),
    timeZone: text("time_zone"),
    instructorName: text("instructor_name"),
    instructorContact: text("instructor_contact"),
  };
}

/** The confirmed province entry for these settings, if there is one. */
export function confirmedJurisdiction(settings?: ClassSettings | null) {
  const found = findJurisdiction(settings?.province);
  return found?.verified ? found : undefined;
}

export function placeholderValues(settings?: ClassSettings | null): Record<string, string> {
  const province = findJurisdiction(settings?.province);
  const confirmed = province?.verified ? province : undefined;
  return {
    institution: settings?.institution || PRODUCT_NAME,
    course_code: settings?.courseCode || PRODUCT_NAME,
    course_title: settings?.courseTitle || PRODUCT_NAME,
    province: province?.name ?? "your province or territory",
    regulator: confirmed?.regulator ?? "your provincial or territorial gambling regulator (check your province's rules)",
    helpline: confirmed?.helpline ?? "the Responsible Gambling Council's Help for Canadians directory (responsiblegambling.org)",
    legal_age: confirmed ? String(confirmed.legalAge) : "18 or 19 (check your province's rules)",
  };
}

/** True when the text depends on province details that are not available. */
export function needsProvinceNote(text: string, settings?: ClassSettings | null) {
  return /\{(regulator|helpline|legal_age)\}/.test(text) && !confirmedJurisdiction(settings);
}

export function fillPlaceholders(text: string, settings?: ClassSettings | null): string {
  if (!text || !text.includes("{")) return text;
  const values = placeholderValues(settings);
  return text.replace(/\{(institution|course_code|course_title|province|regulator|helpline|legal_age)\}/g, (_, key: string) => values[key]);
}

export function fillQuiz(questions: QuizQuestion[], settings?: ClassSettings | null): QuizQuestion[] {
  return questions.map((question) => ({
    ...question,
    q: fillPlaceholders(question.q, settings),
    options: question.options.map((option) => fillPlaceholders(option, settings)),
    why: fillPlaceholders(question.why, settings),
  }));
}

export function fillDesign(design: LessonDesign, settings?: ClassSettings | null): LessonDesign {
  return {
    ...design,
    objectives: design.objectives.map((objective) => fillPlaceholders(objective, settings)),
    task: fillPlaceholders(design.task, settings),
    taskAnswer: design.taskAnswer ? fillPlaceholders(design.taskAnswer, settings) : undefined,
    reflection: fillPlaceholders(design.reflection, settings),
    quiz: fillQuiz(design.quiz, settings),
  };
}
