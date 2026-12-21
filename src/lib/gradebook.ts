// Gradebook scoring: turns per-student class work into 0–100 component
// scores and a weighted final grade, plus a CSV export for LMS import.
// The parts and weights are the class's grading scheme; the defaults are the
// course syllabus, and every page that shows weights reads them from here.

/** Marks the instructor types in: the four projects and participation. */
export const MANUAL_ITEMS = [
  { key: "project1", label: "Project 1", title: "Project 1: Partnership map" },
  { key: "project2", label: "Project 2", title: "Project 2: Price-a-game" },
  { key: "project3", label: "Project 3", title: "Project 3: Odds and market report" },
  { key: "project4", label: "Project 4", title: "Project 4: Journal portfolio" },
  { key: "participation", label: "Participation", title: "Participation" },
] as const;

export type ManualKey = (typeof MANUAL_ITEMS)[number]["key"];
export const MANUAL_KEYS = MANUAL_ITEMS.map((i) => i.key) as ManualKey[];
export type ManualMarks = Partial<Record<ManualKey, number | null>>;

export interface GradebookInput {
  name: string;
  email: string;
  lessonsDone: number;
  lessonsTotal: number;
  /** Share of bets with a journal entry, 0–100. Shown for reference; not a graded part. */
  journalPct: number | null;
  /** Average module quiz score 0–100 (or completion % in completion-only mode). */
  quizPct?: number | null;
  /** Average weekly check score 0–100. */
  weeklyPct?: number | null;
  /** Instructor-entered marks, each 0–100. */
  manual?: ManualMarks;
}

export type GradeWeights = Record<"quizzes" | "weeklyChecks" | "lessons" | ManualKey, number>;
export type WeightKey = keyof GradeWeights;

export const AUTO_KEYS: WeightKey[] = ["quizzes", "weeklyChecks", "lessons"];
export const WEIGHT_KEYS: WeightKey[] = [...AUTO_KEYS, ...MANUAL_KEYS];

/** Syllabus wording for each graded part, in syllabus order. */
export const GRADE_ITEMS: { key: WeightKey; item: string }[] = [
  { key: "quizzes", item: "Module quizzes (7)" },
  { key: "weeklyChecks", item: "Weekly checks (6)" },
  { key: "lessons", item: "Lesson completion and reflections" },
  ...MANUAL_ITEMS.map((i) => ({ key: i.key as WeightKey, item: i.title })),
];

/** Default grading scheme: quizzes 15, weekly checks 5, lessons 15, projects 10/15/20/15, participation 5. */
export const DEFAULT_WEIGHTS: GradeWeights = {
  quizzes: 15, weeklyChecks: 5, lessons: 15,
  project1: 10, project2: 15, project3: 20, project4: 15, participation: 5,
};

/** A class's grading scheme: its saved weights, or the defaults for any part not saved. */
export function gradeWeightsFrom(klass?: object | null): GradeWeights {
  const saved = (klass as { grade_weights?: unknown } | null | undefined)?.grade_weights;
  const row = saved && typeof saved === "object" ? (saved as Record<string, unknown>) : {};
  return Object.fromEntries(WEIGHT_KEYS.map((k) => {
    const n = Number(row[k]);
    return [k, row[k] != null && Number.isFinite(n) && n >= 0 ? n : DEFAULT_WEIGHTS[k]];
  })) as GradeWeights;
}

/** The weights as syllabus rows, e.g. { item: "Module quizzes (7)", weight: "15%" }. */
export function syllabusWeights(w: GradeWeights = DEFAULT_WEIGHTS) {
  return GRADE_ITEMS.map(({ key, item }) => ({ item, weight: `${w[key]}%` }));
}

/** One sentence for marketing pages, e.g. "module quizzes 15%, weekly checks 5%, …". */
export function weightsSentence(w: GradeWeights = DEFAULT_WEIGHTS) {
  const projects = w.project1 + w.project2 + w.project3 + w.project4;
  return `module quizzes ${w.quizzes}%, weekly checks ${w.weeklyChecks}%, lesson completion and reflections ${w.lessons}%, four projects ${projects}%, participation ${w.participation}%`;
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/** A typed mark as a 0–100 number, or null when the box is empty or not a number. */
export function parseMark(text: string): number | null {
  const t = text.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? clamp(n) : null;
}

export function componentScores(r: GradebookInput): Record<WeightKey | "journal", number | null> {
  const manual = Object.fromEntries(
    MANUAL_KEYS.map((k) => [k, r.manual?.[k] == null ? null : clamp(Number(r.manual[k]))]),
  ) as Record<ManualKey, number | null>;
  return {
    quizzes: r.quizPct == null ? null : clamp(r.quizPct),
    weeklyChecks: r.weeklyPct == null ? null : clamp(r.weeklyPct),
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
  const weekly = keys.includes("weeklyChecks");
  const header = [
    "Name", "Email", "Module quizzes", ...(weekly ? ["Weekly checks"] : []),
    "Lessons completed", "Lessons assigned", "Lessons score",
    "Journal completion % (not graded)", ...manual.map((i) => i.title),
    `Final grade (${keys.map((k) => `${k} ${w[k] || 0}`).join(" / ")})`,
  ];
  const lines = rows.map((r) => {
    const s = componentScores(r);
    return [
      r.name, r.email, fmt(s.quizzes), ...(weekly ? [fmt(s.weeklyChecks)] : []), r.lessonsDone, r.lessonsTotal, fmt(s.lessons), fmt(s.journal),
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
