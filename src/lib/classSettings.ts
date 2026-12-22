// Class settings and the lesson placeholders they fill:
// {institution}, {course_code}, {course_title}, {province}, {regulator},
// {helpline}, {legal_age}. With nothing set, names fall back to the product
// name. With no confirmed province, a sentence that depends on the province's
// regulator or legal age is replaced by the general sentences below, and the
// helpline falls back to the national directory.
import { findJurisdiction } from "@/data/jurisdictions";
import type { LessonDesign, QuizQuestion } from "@/data/lessonDesign/types";

export const PRODUCT_NAME = "Sports Market Lab";
export const NO_PROVINCE_NOTE = "Check your province's rules.";
/** Used in place of province-specific sentences when the class has no (confirmed) province. */
export const NO_PROVINCE_SENTENCES =
  "Rules differ by province and territory. Check your provincial or territorial gambling regulator for the rules where you live. The legal age is 18 or 19, depending on the province.";
export const PROVINCE_REMINDER = "Set your province in Settings so lessons show the right regulator, helpline and legal age.";
const REGULATOR_NOUN = "your provincial or territorial gambling regulator";
const PROVINCE_NOUN = "your province or territory";
const NATIONAL_HELPLINE = "the Responsible Gambling Council's Help for Canadians directory (responsiblegambling.org)";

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
  instructorEmail?: string | null;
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
    instructorContact: text("instructor_contact") ?? text("instructor_email"),
    instructorEmail: text("instructor_email"),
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
    province: province?.name ?? PROVINCE_NOUN,
    regulator: confirmed?.regulator ?? REGULATOR_NOUN,
    helpline: confirmed?.helpline ?? NATIONAL_HELPLINE,
    legal_age: confirmed ? String(confirmed.legalAge) : "18 or 19",
  };
}

/** Province placeholders that cannot be filled for these settings. */
function missingProvinceKeys(settings?: ClassSettings | null): string[] {
  const province = findJurisdiction(settings?.province);
  const missing: string[] = [];
  if (!province) missing.push("province");
  if (!province?.verified) missing.push("regulator", "legal_age");
  return missing;
}

/** True when the text depends on province details that are not available. */
export function needsProvinceNote(text: string, settings?: ClassSettings | null) {
  return /\{(regulator|helpline|legal_age)\}/.test(text) && !confirmedJurisdiction(settings);
}

const ANY = /\{(institution|course_code|course_title|province|regulator|helpline|legal_age)\}/g;
const fillAll = (text: string, values: Record<string, string>) => text.replace(ANY, (_, key: string) => values[key]);
const upperFirst = (s: string) => s.replace(/^((?:\*\*)?)([a-z])/, (_, stars: string, c: string) => stars + c.toUpperCase());

export function fillPlaceholders(text: string, settings?: ClassSettings | null): string {
  if (!text || !text.includes("{")) return text;
  const values = placeholderValues(settings);
  const missing = missingProvinceKeys(settings);
  const hasMissing = (s: string) => missing.some((key) => s.includes(`{${key}}`));
  if (!hasMissing(text)) return fillAll(text, values);

  const noProvince = missing.includes("province");
  // The general sentences appear once per text, where the first province sentence was.
  let used = false;
  const out: string[] = [];
  for (const line of text.split("\n")) {
    if (!hasMissing(line)) { out.push(fillAll(line, values)); continue; }
    // Headings and table rows keep their shape: name the place in general terms.
    if (/^\s*(#|\|)/.test(line)) { out.push(fillAll(line, values)); continue; }

    const prefix = line.match(/^\s*(?:[-*]\s+|\d+\.\s+|>\s+)?/)?.[0] ?? "";
    const sentences = line.slice(prefix.length).split(/(?<=[.!?])\s+(?=[A-Z*"“(])/);
    const kept: string[] = [];
    for (const sentence of sentences) {
      if (!hasMissing(sentence)) { kept.push(fillAll(sentence, values)); continue; }
      let s = sentence
        // "(… {legal_age} …)" asides are dropped; the sentence stands without them.
        .replace(/\s*\([^(){}]*\{(?:legal_age|regulator|province)\}[^()]*\)/g, (m) => (hasMissing(m) ? "" : m))
        .replace(/\b(ask|by) \{regulator\}/gi, `$1 ${REGULATOR_NOUN}`);
      if (noProvince) {
        s = s
          .replace(/\*\*In \{province\}:\*\*\s*/g, "")
          .replace(/\bIn \{province\}[,:]\s*/g, "")
          .replace(/,\s*\{province\},/g, "")
          .replace(/\s+(?:in|for|and) \{province\}/g, "");
      }
      if (hasMissing(s)) {
        if (!used) { kept.push(NO_PROVINCE_SENTENCES); used = true; }
        continue;
      }
      kept.push(upperFirst(fillAll(s.trim(), values)));
    }
    const body = kept.join(" ").trim();
    if (body) out.push(prefix + body);
  }
  return out.join("\n");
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
