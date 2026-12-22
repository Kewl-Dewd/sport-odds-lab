// Instructor: one student's page, opened from a row in Student progress.
// Completion by week, quiz and weekly check scores, submissions and journal.
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useClass, useRoster } from "@/features/classes/useClasses";
import { useClassCourseworkProgress, useClassLessons } from "@/features/coursework/useCoursework";
import { computeStudentStats, recordLabel, useClassBets, useClassJournal } from "@/features/journal/useJournal";
import { COURSE_WEEKS } from "@/data/courseKit";
import { moduleQuizKey } from "@/data/lessonDesign";
import { WEEKLY_CHECK_WEEKS, weeklyCheckKey } from "@/data/lessonDesign/weeklyChecks";
import { courseWeekForLesson } from "@/lib/defaultCourse";
import { topicTitle } from "@/hooks/useCurriculum";
import { submissionItems, submissionsFrom, type SubmissionLesson } from "@/lib/submissions";
import { americanFromDecimal } from "@/lib/oddsFormat";
import { storedDecimalOdds } from "@/lib/balances";

export default function StudentDetail() {
  const { id: classId, userId } = useParams<{ id: string; userId: string }>();
  const { data: klass } = useClass(classId);
  const { data: roster = [], isLoading: rosterLoading } = useRoster(classId);
  const { data: lessons = [] } = useClassLessons(classId, { publishedOnly: true });
  const { data: progress = [] } = useClassCourseworkProgress(classId);
  const { data: bets = [] } = useClassBets(classId);
  const { data: journal = new Map() } = useClassJournal(classId);
  const { data: attempts = [] } = useQuery({
    queryKey: ["quiz", "student", classId, userId],
    enabled: !!classId && !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("class_quiz_attempts")
        .select("quiz_key, score, created_at")
        .eq("class_id", classId!)
        .eq("user_id", userId!)
        .order("created_at", { ascending: true });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const student = roster.find((m) => m.user_id === userId);
  const myProgress = useMemo(() => progress.filter((p) => p.user_id === userId), [progress, userId]);
  const done = useMemo(() => new Set(myProgress.map((p) => p.lesson_id)), [myProgress]);
  const myBets = useMemo(() => bets.filter((b) => b.user_id === userId), [bets, userId]);
  const stats = computeStudentStats(myBets, journal);

  const weeks = useMemo(() => {
    const rows = COURSE_WEEKS.map((w) => {
      const inWeek = lessons.filter((l) => courseWeekForLesson((l as { curriculum_key?: string | null }).curriculum_key) === w.week);
      return { label: `Week ${w.week}: ${w.title}`, total: inWeek.length, done: inWeek.filter((l) => done.has(l.id)).length };
    }).filter((r) => r.total > 0);
    const extra = lessons.filter((l) => !courseWeekForLesson((l as { curriculum_key?: string | null }).curriculum_key));
    if (extra.length) rows.push({ label: "Additional lessons", total: extra.length, done: extra.filter((l) => done.has(l.id)).length });
    return rows;
  }, [lessons, done]);

  const quizzes = useMemo(() => {
    const byKey = new Map<string, { best: number; tries: number; last: string }>();
    for (const a of attempts) {
      const cur = byKey.get(a.quiz_key);
      byKey.set(a.quiz_key, { best: Math.max(cur?.best ?? 0, Number(a.score)), tries: (cur?.tries ?? 0) + 1, last: a.created_at });
    }
    const rows = [
      ...COURSE_WEEKS.filter((w) => w.moduleQuiz).map((w) => ({ label: `Module quiz: ${topicTitle(w.moduleQuiz!)}`, week: w.week, key: moduleQuizKey(w.moduleQuiz!) })),
      ...WEEKLY_CHECK_WEEKS.map((week) => ({ label: `Weekly check: Week ${week}`, week, key: weeklyCheckKey(week) })),
    ].sort((a, b) => a.week - b.week);
    return rows.map((r) => ({ ...r, result: byKey.get(r.key) }));
  }, [attempts]);

  const submissions = useMemo(() => {
    const items = new Map(submissionItems(lessons as unknown as SubmissionLesson[]).map((i) => [i.lessonId, i]));
    return submissionsFrom(myProgress).filter((s) => items.has(s.lessonId)).map((s) => ({ ...s, item: items.get(s.lessonId)! }));
  }, [lessons, myProgress]);

  const back = (
    <Button asChild variant="ghost" size="icon">
      <Link to={`/instructor/classes/${classId}`} aria-label="Back to class"><ArrowLeft className="h-4 w-4" /></Link>
    </Button>
  );

  if (rosterLoading) return <div className="container py-8 text-sm text-muted-foreground">Loading student…</div>;
  if (!student) {
    return (
      <div className="container py-8 space-y-2">
        <p className="text-sm text-muted-foreground">That student is not enrolled in this class.</p>
        <Button asChild variant="outline" size="sm">
          <Link to={`/instructor/classes/${classId}`}><ArrowLeft className="mr-1.5 h-4 w-4" /> Back to class</Link>
        </Button>
      </div>
    );
  }

  const lessonsDone = lessons.filter((l) => done.has(l.id)).length;

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center gap-3">
        {back}
        <div>
          <h1 className="text-2xl font-bold">{student.profile?.display_name || student.profile?.email || "Student"}</h1>
          <p className="text-sm text-muted-foreground">
            {student.profile?.email}{klass ? ` · ${klass.name}` : ""} · joined {new Date(student.joined_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Lessons complete</CardDescription><CardTitle className="text-2xl">{lessonsDone}/{lessons.length}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Bets placed</CardDescription><CardTitle className="text-2xl">{stats.totalBets}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Record (settled)</CardDescription><CardTitle className="text-2xl">{stats.settled > 0 ? recordLabel(stats) : "—"}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Journal completion</CardDescription><CardTitle className="text-2xl">{stats.totalBets > 0 ? `${Math.round(stats.journalCompletion * 100)}%` : "—"}</CardTitle></CardHeader></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Completion by week</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          {weeks.length === 0 ? <p className="text-sm text-muted-foreground">No lessons are published for this class.</p> : (
            <Table>
              <TableHeader><TableRow><TableHead>Week</TableHead><TableHead className="text-right">Completed</TableHead></TableRow></TableHeader>
              <TableBody>
                {weeks.map((w) => (
                  <TableRow key={w.label}>
                    <TableCell className="font-medium">{w.label}</TableCell>
                    <TableCell className="text-right tabular-nums">{w.done}/{w.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quiz and weekly check scores</CardTitle>
          <CardDescription>Best score on each. Students may retake a quiz.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quiz</TableHead>
                <TableHead>Week</TableHead>
                <TableHead className="text-right">Best score</TableHead>
                <TableHead className="text-right">Attempts</TableHead>
                <TableHead className="text-right">Last attempt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quizzes.map((q) => (
                <TableRow key={q.key}>
                  <TableCell className="font-medium">{q.label}</TableCell>
                  <TableCell>{q.week}</TableCell>
                  <TableCell className="text-right tabular-nums">{q.result ? `${Math.round(q.result.best)}%` : "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{q.result?.tries ?? 0}</TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">{q.result ? new Date(q.result.last).toLocaleDateString() : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Submissions ({submissions.length})</CardTitle>
          <CardDescription>Assignment, project and reflection answers this student has saved.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {submissions.length === 0 ? <p className="text-sm text-muted-foreground">Nothing submitted yet.</p> : submissions.map((s) => (
            <div key={s.lessonId} className="rounded-lg border bg-muted/30 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex flex-wrap items-center gap-2 font-medium">{s.item.title} <Badge variant="outline">{s.item.kind}</Badge></span>
                <span className="text-xs text-muted-foreground">Submitted {new Date(s.date).toLocaleString()}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Journal entries ({myBets.length} bet{myBets.length === 1 ? "" : "s"})</CardTitle>
          <CardDescription>Every bet this student placed, with the reason they wrote for it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {myBets.length === 0 ? <p className="text-sm text-muted-foreground">No bets yet.</p> : myBets.map((bet) => {
            const entry = journal.get(bet.id);
            const decimal = storedDecimalOdds(bet.odds_decimal);
            return (
              <div key={bet.id} className="rounded-lg border p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{bet.market_title || bet.market_id}</span>
                  <Badge variant={bet.status === "won" ? "default" : bet.status === "lost" ? "destructive" : "secondary"}>{bet.status}</Badge>
                  <span className="ml-auto text-xs text-muted-foreground">
                    ${Number(bet.stake).toFixed(2)}{decimal ? ` at ${americanFromDecimal(decimal)}` : ""} · {new Date(bet.placed_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-muted-foreground">{bet.selection}</p>
                {entry?.rationale?.trim() ? (
                  <div className="mt-1 rounded-lg border bg-muted/30 p-3">
                    <p className="italic">&ldquo;{entry.rationale}&rdquo;</p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {entry.confidence && <span>Confidence: {entry.confidence}/5</span>}
                      {entry.outcome_reflection && <span>Reflection: {entry.outcome_reflection}</span>}
                    </div>
                  </div>
                ) : <p className="mt-1 text-destructive">No rationale written.</p>}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
