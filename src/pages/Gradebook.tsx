import { useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMyClasses, useRoster } from "@/features/classes/useClasses";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { moduleQuizKey } from "@/data/lessonDesign";
import { WEEKLY_CHECK_WEEKS, weeklyCheck, weeklyCheckKey } from "@/data/lessonDesign/weeklyChecks";
import { COURSE_WEEKS } from "@/data/courseKit";
import { courseTopicForLesson } from "@/lib/defaultCourse";
import { LEGACY_TOPICS } from "@/data/curriculum";
import {
  quizComponent, DEFAULT_WEIGHTS, gradeWeightsFrom, finalGrade, componentScores, gradebookCsv, parseMark,
  AUTO_KEYS, WEIGHT_KEYS, MANUAL_ITEMS, type GradeWeights, type GradebookInput, type ManualKey, type ManualMarks, type WeightKey,
} from "@/lib/gradebook";

type Row = GradebookInput & { userId: string };

// Typed marks (projects, participation) live in their own table.
const manualTable = () => supabase.from("class_manual_grades" as never) as any;

/** One typed mark, 0–100. Saves when you leave the box. */
function MarkCell({ value, label, onSave }: { value: number | null | undefined; label: string; onSave: (mark: number | null) => Promise<void> }) {
  const [text, setText] = useState(value == null ? "" : String(value));
  useEffect(() => { setText(value == null ? "" : String(value)); }, [value]);
  return (
    <Input
      type="number" min={0} max={100} aria-label={label} placeholder="—" className="h-8 w-20"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const mark = parseMark(text);
        setText(mark == null ? "" : String(mark));
        if (mark !== (value ?? null)) void onSave(mark);
      }}
    />
  );
}

function download(csv: string, name: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

const LABELS: Record<WeightKey, string> = {
  quizzes: "Module quizzes", weeklyChecks: "Weekly checks", lessons: "Lessons and reflections",
  ...(Object.fromEntries(MANUAL_ITEMS.map((i) => [i.key, i.label])) as Record<ManualKey, string>),
};

export default function Gradebook() {
  const { data: classes = [] } = useMyClasses();
  const [classId, setClassId] = useState<string>();
  useEffect(() => { if (!classId && classes.length) setClassId(classes[0].id); }, [classes, classId]);
  const [w, setW] = useState<GradeWeights>(DEFAULT_WEIGHTS);
  const { data: roster = [] } = useRoster(classId);

  const { data: metrics, isLoading } = useQuery({
    queryKey: ["gradebook", classId],
    enabled: !!classId,
    queryFn: async () => {
      const [lessons, progress, lb, quizzes, cls] = await Promise.all([
        supabase.from("class_lessons").select("id, curriculum_key, topic").eq("class_id", classId!).eq("is_published", true),
        supabase.from("class_lesson_progress").select("user_id, lesson_id").eq("class_id", classId!),
        supabase.rpc("class_analysis_leaderboard", { _class_id: classId!, _round_id: null as never }),
        supabase.from("class_quiz_attempts").select("user_id, quiz_key, score").eq("class_id", classId!),
        supabase.from("classes").select("quiz_grading").eq("id", classId!).maybeSingle(),
      ]);
      const quizKeys = new Set<string>();
      for (const l of lessons.data ?? []) {
        // The graded quizzes are the module quizzes; lesson quizzes are practice.
        if (l.curriculum_key) quizKeys.add(moduleQuizKey(courseTopicForLesson(l.curriculum_key) ?? LEGACY_TOPICS[l.topic] ?? l.topic));
      }
      // Weekly checks count once their questions exist and their week has a visible lesson.
      const visible = new Set((lessons.data ?? []).map((l) => l.curriculum_key));
      const weeklyKeys = WEEKLY_CHECK_WEEKS
        .filter((week) => weeklyCheck(week).length > 0 && COURSE_WEEKS.find((w) => w.week === week)?.lessons.some((k) => visible.has(k)))
        .map(weeklyCheckKey);
      const bestByUser = new Map<string, Map<string, number>>();
      for (const a of quizzes.data ?? []) {
        const m = bestByUser.get(a.user_id) ?? new Map<string, number>();
        m.set(a.quiz_key, Math.max(m.get(a.quiz_key) ?? 0, Number(a.score)));
        bestByUser.set(a.user_id, m);
      }
      const mode = ((cls.data as any)?.quiz_grading ?? "scored") as "scored" | "completion";
      const ids = new Set((lessons.data ?? []).map((l) => l.id));
      const done = new Map<string, number>();
      for (const p of progress.data ?? []) if (ids.has(p.lesson_id)) done.set(p.user_id, (done.get(p.user_id) ?? 0) + 1);
      const stats = new Map((lb.data ?? []).map((r: any) => [r.user_id, r]));
      return { total: ids.size, done, stats, quizKeys: [...quizKeys], weeklyKeys, bestByUser, mode };
    },
  });

  // Marks the instructor types in for projects and participation.
  const { data: manual } = useQuery({
    queryKey: ["gradebook-manual", classId],
    enabled: !!classId,
    queryFn: async () => {
      const { data, error } = await manualTable().select("user_id, item_key, score").eq("class_id", classId!);
      if (error) return { ready: false, marks: new Map<string, ManualMarks>() };
      const marks = new Map<string, ManualMarks>();
      for (const r of (data ?? []) as { user_id: string; item_key: ManualKey; score: number }[]) {
        marks.set(r.user_id, { ...(marks.get(r.user_id) ?? {}), [r.item_key]: Number(r.score) });
      }
      return { ready: true, marks };
    },
  });
  const manualReady = manual?.ready === true;
  // A part is graded only when it can be marked: weekly checks once questions exist, typed marks once they can be saved.
  const keys: WeightKey[] = (manualReady ? WEIGHT_KEYS : AUTO_KEYS).filter((k) => k !== "weeklyChecks" || (metrics?.weeklyKeys.length ?? 0) > 0);

  const rows: Row[] = useMemo(() => {
    if (!metrics) return [];
    return roster.map((m) => {
      const s: any = metrics.stats.get(m.user_id);
      return {
        userId: m.user_id,
        manual: manual?.marks.get(m.user_id),
        name: m.profile?.display_name || m.profile?.email || "Student",
        email: m.profile?.email ?? "",
        lessonsDone: metrics.done.get(m.user_id) ?? 0,
        lessonsTotal: metrics.total,
        journalPct: s?.journal_pct == null ? null : Number(s.journal_pct),
        quizPct: quizComponent(metrics.bestByUser.get(m.user_id) ?? new Map(), metrics.quizKeys, metrics.mode),
        weeklyPct: quizComponent(metrics.bestByUser.get(m.user_id) ?? new Map(), metrics.weeklyKeys, metrics.mode),
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [roster, metrics, manual]);

  const total = keys.reduce((t, k) => t + (w[k] || 0), 0);
  const qc = useQueryClient();
  const saveMark = async (userId: string, item: ManualKey, mark: number | null) => {
    const { data: auth } = await supabase.auth.getUser();
    const { error } = mark == null
      ? await manualTable().delete().eq("class_id", classId!).eq("user_id", userId).eq("item_key", item)
      : await manualTable().upsert(
          { class_id: classId!, user_id: userId, item_key: item, score: mark, updated_by: auth.user?.id ?? null },
          { onConflict: "class_id,user_id,item_key" },
        );
    if (error) toast.error(`Mark not saved: ${error.message}`);
    else toast.success("Mark saved");
    qc.invalidateQueries({ queryKey: ["gradebook-manual", classId] });
  };
  const setMode = async (mode: "scored" | "completion") => {
    const { error } = await supabase.from("classes").update({ quiz_grading: mode } as never).eq("id", classId!);
    if (error) return toast.error(error.message);
    toast.success(mode === "scored" ? "Quiz scores now count" : "Quizzes now count for completion only");
    qc.invalidateQueries({ queryKey: ["gradebook", classId] });
  };
  const klass = classes.find((c) => c.id === classId);
  // The class's own grading scheme (or the course defaults) loads with the class.
  const savedWeights = JSON.stringify(gradeWeightsFrom(klass));
  useEffect(() => { setW(JSON.parse(savedWeights)); }, [savedWeights, classId]);
  const canSaveWeights = !!klass && "grade_weights" in klass;
  const saveWeights = async () => {
    const { error } = await supabase.from("classes").update({ grade_weights: w } as never).eq("id", classId!);
    if (error) return toast.error(`Weights not saved: ${error.message}`);
    toast.success("Grading scheme saved for this class");
    qc.invalidateQueries({ queryKey: ["classes"] });
  };

  return (
    <div className="container py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gradebook</h1>
        <p className="text-muted-foreground text-sm">Set what each part is worth, then download a file you can import into Moodle, Canvas or D2L.</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Class and weights</CardTitle>
          <CardDescription>Missing work counts as zero. Weights don't have to add to 100 — they're scaled.{manualReady ? " Type project and participation marks (0–100) in the table; each saves when you leave the box." : ""}</CardDescription></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-6 grid gap-4 sm:grid-cols-2 sm:max-w-xl">
          <div>
            <Label>Class</Label>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger><SelectValue placeholder="Pick a class" /></SelectTrigger>
              <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Quiz grading</Label>
            <Select value={metrics?.mode ?? "scored"} onValueChange={(v) => setMode(v as "scored" | "completion")} disabled={!classId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="scored">Quiz scores count (best attempt)</SelectItem>
                <SelectItem value="completion">Completion only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          </div>
          {keys.map((k) => (
            <div key={k}>
              <Label>{LABELS[k]} (%)</Label>
              <Input type="number" min={0} max={100} value={w[k]} onChange={(e) => setW({ ...w, [k]: Math.max(0, Number(e.target.value) || 0) })} />
            </div>
          ))}
          {canSaveWeights && (
            <div className="flex items-end">
              <Button className="w-full" variant="outline" disabled={total <= 0} onClick={saveWeights}>Save weights</Button>
            </div>
          )}
          <div className="flex items-end">
            <Button className="w-full" disabled={!rows.length || total <= 0}
              onClick={() => download(gradebookCsv(rows, w, keys), `${(klass?.name ?? "class").replace(/\W+/g, "_")}_gradebook.csv`)}>
              <Download className="h-4 w-4 mr-2" /> Download file
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground border-b">
              <tr>{["Student", "Module quizzes", ...(keys.includes("weeklyChecks") ? ["Weekly checks"] : []), "Lessons", "Journal (not graded)", ...(manualReady ? MANUAL_ITEMS.map((i) => i.label) : []), "Grade"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {isLoading && <tr><td className="p-3" colSpan={keys.length + 3}>Loading…</td></tr>}
              {!isLoading && rows.length === 0 && <tr><td className="p-3 text-muted-foreground" colSpan={keys.length + 3}>No students in this class yet.</td></tr>}
              {rows.map((r) => {
                const s = componentScores(r);
                const f = (n: number | null) => (n == null ? "—" : Math.round(n));
                return (
                  <tr key={r.email + r.name} className="border-b last:border-0">
                    <td className="p-3"><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.email}</div></td>
                    <td className="p-3">{f(s.quizzes)}</td>
                    {keys.includes("weeklyChecks") && <td className="p-3">{f(s.weeklyChecks)}</td>}
                    <td className="p-3">{r.lessonsDone}/{r.lessonsTotal}</td>
                    <td className="p-3">{f(s.journal)}</td>
                    {manualReady && MANUAL_ITEMS.map((i) => (
                      <td key={i.key} className="p-3">
                        <MarkCell value={r.manual?.[i.key]} label={`${i.label} mark for ${r.name}`} onSave={(mark) => saveMark(r.userId, i.key, mark)} />
                      </td>
                    ))}
                    <td className="p-3 font-semibold">{finalGrade(r, w, keys)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
