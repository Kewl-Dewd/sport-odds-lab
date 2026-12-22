// "Update to latest course": compares a class's stored coursework with the
// current built-in course and lists what would change. Only built-in items
// (those with a curriculum key) are touched; anything the instructor added,
// every due date, and all student work stay as they are. An item that has
// left the course is hidden from students rather than deleted, so its
// completions and reflections are kept.
import { COURSE_WEEKS } from "@/data/courseKit";
import { findCurriculumModule, type CurriculumModule } from "@/data/curriculum";
import { FULL_COURSE_ENTRIES, courseWeekForLesson, type DefaultCourseEntry } from "@/lib/defaultCourse";

export interface CourseRow {
  id: string;
  curriculum_key: string | null;
  title: string;
  body_md: string;
  topic: string;
  kind: string;
  estimated_minutes: number | null;
  requires_ack: boolean;
  sort_order: number;
  is_published: boolean;
}

export type CourseRowUpdates = Partial<Pick<CourseRow, "title" | "body_md" | "topic" | "kind" | "estimated_minutes" | "requires_ack" | "sort_order" | "is_published">>;

export interface CourseChange {
  id: string;
  /** Title after the update. */
  title: string;
  /** Plain-word list of what changes, e.g. ["title", "text", "week order"]. */
  what: string[];
  updates: CourseRowUpdates;
}

export interface CourseUpdatePlan {
  changed: CourseChange[];
  added: { entry: DefaultCourseEntry; sort_order: number; week?: number }[];
  /** Built-in items no longer in the course: hidden from students, work kept. */
  removed: { id: string; title: string }[];
  /** Position-only changes to instructor-added items, so they stay after the course. */
  reorder: { id: string; sort_order: number }[];
  isUpToDate: boolean;
}

/** The current course in week order; lessons outside the 15 weeks follow in authored order. */
export function currentCourseOrder(): DefaultCourseEntry[] {
  const byKey = new Map(FULL_COURSE_ENTRIES.map((e) => [e.module.key, e]));
  const ordered: DefaultCourseEntry[] = [];
  const seen = new Set<string>();
  for (const week of COURSE_WEEKS) {
    for (const key of week.lessons) {
      const entry = byKey.get(key);
      if (entry && !seen.has(key)) { ordered.push(entry); seen.add(key); }
    }
  }
  for (const entry of FULL_COURSE_ENTRIES) if (!seen.has(entry.module.key)) ordered.push(entry);
  return ordered;
}

export function planCourseUpdate(
  rows: CourseRow[],
  course: DefaultCourseEntry[] = currentCourseOrder(),
  lookup: (key: string) => CurriculumModule | undefined = findCurriculumModule,
): CourseUpdatePlan {
  const position = new Map(course.map((e, i) => [e.module.key, i]));
  const topicOf = new Map(course.map((e) => [e.module.key, e.topicKey]));
  const changed: CourseChange[] = [];
  const removed: { id: string; title: string }[] = [];
  const have = new Set<string>();

  for (const row of rows) {
    const key = row.curriculum_key;
    if (!key) continue;
    const module = position.has(key) ? lookup(key) : undefined;
    if (!module) {
      if (row.is_published) removed.push({ id: row.id, title: row.title });
      continue;
    }
    // A second stored copy of the same lesson is left alone.
    if (have.has(key)) continue;
    have.add(key);

    const updates: CourseRowUpdates = {};
    const what: string[] = [];
    if (row.title !== module.title) { updates.title = module.title; what.push("title"); }
    if (row.body_md !== module.body) { updates.body_md = module.body; what.push("text"); }
    const order = position.get(key)!;
    if (row.sort_order !== order) { updates.sort_order = order; what.push("week order"); }
    const topic = topicOf.get(key)!;
    if (row.topic !== topic) updates.topic = topic;
    if (row.kind !== module.kind) updates.kind = module.kind;
    if ((row.estimated_minutes ?? null) !== module.minutes) { updates.estimated_minutes = module.minutes; what.push("time estimate"); }
    if (row.requires_ack !== !!module.requiresAck) updates.requires_ack = !!module.requiresAck;
    if (Object.keys(updates).length > 0) {
      changed.push({ id: row.id, title: module.title, what: what.length ? what : ["details"], updates });
    }
  }

  const added = course
    .filter((e) => !have.has(e.module.key))
    .map((entry) => ({ entry, sort_order: position.get(entry.module.key)!, week: courseWeekForLesson(entry.module.key) }));

  // Instructor-added items keep their own order, after the built-in course.
  const reorder = rows
    .filter((r) => !r.curriculum_key)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((r, i) => ({ id: r.id, sort_order: course.length + i, from: r.sort_order }))
    .filter((r) => r.sort_order !== r.from)
    .map(({ id, sort_order }) => ({ id, sort_order }));

  return { changed, added, removed, reorder, isUpToDate: changed.length + added.length + removed.length === 0 };
}
