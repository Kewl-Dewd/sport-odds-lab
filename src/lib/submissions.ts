// What students have handed in as text: assignment and project answers and
// lesson reflections, read from each student's saved lesson response.
import { findCurriculumModule } from "@/data/curriculum";
import { lessonDesign } from "@/data/lessonDesign";

export type SubmissionKind = "Project" | "Assignment" | "Reflection";

export interface SubmissionLesson {
  id: string;
  title: string;
  kind: string;
  curriculum_key?: string | null;
  sort_order: number;
}

export interface SubmissionProgress {
  lesson_id: string;
  user_id: string;
  response: string | null;
  completed_at: string;
  updated_at?: string | null;
}

export interface SubmissionItem {
  lessonId: string;
  title: string;
  kind: SubmissionKind;
  order: number;
}

export interface Submission {
  lessonId: string;
  userId: string;
  text: string;
  /** When the answer was last saved. */
  date: string;
}

/** Whether a lesson takes a typed answer, and what sort. */
export function submissionKindOf(lesson: SubmissionLesson): SubmissionKind | null {
  const module = lesson.curriculum_key ? findCurriculumModule(lesson.curriculum_key) : undefined;
  if (module?.gradebookItem) return "Project";
  if ((module?.kind ?? lesson.kind) === "assignment") return "Assignment";
  return lessonDesign(lesson.curriculum_key)?.reflection ? "Reflection" : null;
}

/** Items that take a typed answer, in course order. */
export function submissionItems(lessons: SubmissionLesson[]): SubmissionItem[] {
  return lessons
    .map((lesson) => {
      const kind = submissionKindOf(lesson);
      const module = lesson.curriculum_key ? findCurriculumModule(lesson.curriculum_key) : undefined;
      return kind ? { lessonId: lesson.id, title: module?.title ?? lesson.title, kind, order: lesson.sort_order } : null;
    })
    .filter((item): item is SubmissionItem => item !== null)
    .sort((a, b) => a.order - b.order);
}

/** Saved answers with some text in them, newest first. */
export function submissionsFrom(progress: SubmissionProgress[]): Submission[] {
  return progress
    .filter((p) => (p.response ?? "").trim().length > 0)
    .map((p) => ({ lessonId: p.lesson_id, userId: p.user_id, text: p.response!.trim(), date: p.updated_at ?? p.completed_at }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
