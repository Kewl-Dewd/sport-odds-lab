// Gradebook scoring: turns per-student class work into 0–100 component
// scores and a weighted final grade, plus a CSV export for LMS import.
// The parts and default weights match the course syllabus.

/** Marks the instructor types in: the four projects and participation. */
export const MANUAL_ITEMS = [
  { key: "project1", label: "Project 1", title: "Project 1: Partnership map" },
  { key: "project2", label: "Project 2", title: "Project 2: Price-a-game (midterm)" },
  { key: "project3", label: "Project 3", title: "Project 3: Model-vs-market report (final)" },
  { key: "project4", label: "Project 4", title: "Project 4: Journal portfolio" },
  { key: "participation", label: "Participation", title: "Participation and class book discussions" },
] as const;

export type ManualKey = (typeof MANUAL_ITEMS)[number]["key"];
export const MANUAL_KEYS = MANUAL_ITEMS.map((i) => i.key) as ManualKey[];
export type ManualMarks = Partial<Record<ManualKey, number | null>>;

export interface GradebookInput {
  name: string;
  email: string;
  lessonsDone: number;
  lessonsTotal: number;
  journalPct: number | null; // 0–100
  /** Average quiz score 0–100 (or completion % in completion-only mode). */
  quizPct?: number | null;
  /** Instructor-entered marks, each 0–100. */
  manual?: ManualMarks;
}

export type GradeWeights = Record<"quizzes" | "lessons" | "journal" | ManualKey, number>;
export type WeightKey = keyof GradeWeights;

export const AUTO_KEYS: WeightKey[] = ["quizzes", "lessons", "journal"];
export const WEIGHT_KEYS: WeightKey[] = [...AUTO_KEYS, ...MANUAL_KEYS];

/** Syllabus weights: quizzes 20, lessons 10, journal 10, projects 10/15/20/10, participation 5. */
export const DEFAULT_WEIGHTS: GradeWeights = {
  quizzes: 20, lessons: 10, journal: 10,
  project1: 10, project2: 15, project3: 20, project4: 10, participation: 5,
};

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/** A typed mark as a 0–100 number, or null when the box is empty or not a number. */
export function parseMark(text: string): number | null {
  const t = text.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? clamp(n) : null;
}

export function componentScores(r: GradebookInput): Record<WeightKey, number | null> {
  const manual = Object.fromEntries(
    MANUAL_KEYS.map((k) => [k, r.manual?.[k] == null ? null : clamp(Number(r.manual[k]))]),
  ) as Record<ManualKey, number | null>;
  return {
    quizzes: r.quizPct == null ? null : clamp(r.quizPct),
    lessons: r.lessonsTotal > 0 ? clamp((r.lessonsDone / r.lessonsTotal) * 100) : null,
    journal: r.journalPct == null ? null : clamp(r.journalPct),
    ...manual,
  };
}

/** Weighted grade. Missing parts count as 0 so skipped work lowers the grade. */
export function finalGrade(r: GradebookInput, w: GradeWeights, keys: WeightKey[] = WEIGHT_KEYS): number {
  const s = componentScores(r);
  const total = keys.reduce((t, k) => t + (w[k] || 0), 0);
  if (total <= 0) return 0;
  const sum = keys.reduce((t, k) => t + (s[k] ?? 0) * (w[k] || 0), 0);
  return Math.round((sum / total) * 10) / 10;
}

const esc = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const fmt = (n: number | null) => (n == null ? "" : String(Math.round(n * 10) / 10));

export function gradebookCsv(rows: GradebookInput[], w: GradeWeights, keys: WeightKey[] = WEIGHT_KEYS): string {
  const manual = MANUAL_ITEMS.filter((i) => keys.includes(i.key));
  const header = [
    "Name", "Email", "Quiz score", "Lessons completed", "Lessons assigned", "Lessons score",
    "Journal score", ...manual.map((i) => i.title),
    `Final grade (${keys.map((k) => `${k} ${w[k] || 0}`).join(" / ")})`,
  ];
  const lines = rows.map((r) => {
    const s = componentScores(r);
    return [
      r.name, r.email, fmt(s.quizzes), r.lessonsDone, r.lessonsTotal, fmt(s.lessons), fmt(s.journal),
      ...manual.map((i) => fmt(s[i.key])),
      finalGrade(r, w, keys),
    ].map(esc).join(",");
  });
  return [header.map(esc).join(","), ...lines].join("\n");
}

/** Quiz component from best attempt per quiz. Completion mode: any attempt counts 100. */
export function quizComponent(
  bestByQuiz: Map<string, number>, assignedQuizKeys: string[], mode: "scored" | "completion",
): number | null {
  if (!assignedQuizKeys.length) return null;
  const sum = assignedQuizKeys.reduce((n, k) => {
    const best = bestByQuiz.get(k);
    return n + (best == null ? 0 : mode === "completion" ? 100 : best);
  }, 0);
  return sum / assignedQuizKeys.length;
}
