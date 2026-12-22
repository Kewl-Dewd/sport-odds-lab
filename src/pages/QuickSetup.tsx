import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCreateClass } from "@/features/classes/useClasses";
import { useAssignCurriculum } from "@/hooks/useCurriculum";
import { COURSE_PLANS, COURSE_LENGTHS, buildSchedule, type CourseLength } from "@/data/coursePlans";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { missingCourseEntries } from "@/lib/defaultCourse";
import { TERM_WINDOW_NAME, termWindowDates } from "@/lib/termWindow";
import {
  ClassDetailsFields, classDetailsError, classDetailsPayload, emptyClassDetails, useClassDetailsReady, type ClassDetails,
} from "@/components/classes/ClassDetailsFields";

export default function QuickSetup() {
  const nav = useNavigate();
  const create = useCreateClass();
  const assign = useAssignCurriculum();
  const [name, setName] = useState("");
  const [term, setTerm] = useState("");
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [plan, setPlan] = useState(COURSE_PLANS[0].key);
  const [length, setLength] = useState<CourseLength>("semester");
  const [busy, setBusy] = useState(false);
  const detailsReady = useClassDetailsReady();
  const [details, setDetails] = useState<ClassDetails>(emptyClassDetails);

  const chosen = COURSE_PLANS.find((p) => p.key === plan)!;
  const len = COURSE_LENGTHS.find((l) => l.key === length)!;
  const startDate = new Date(start + "T09:00:00");
  const schedule = buildSchedule(chosen, length, startDate);

  const submit = async () => {
    if (!name.trim()) return toast.error("Give your class a name.");
    const problem = detailsReady ? classDetailsError(details) : null;
    if (problem) return toast.error(problem);
    setBusy(true);
    try {
      const end = new Date(startDate.getTime() + len.days * 864e5);
      const klass = await create.mutateAsync({
        name: name.trim(), term: term.trim() || undefined, starting_bankroll: 1000,
        description: `${chosen.title} plan · ${len.label}`,
        semester_start: start, semester_end: end.toISOString().slice(0, 10),
        ...(detailsReady ? classDetailsPayload(details) : {}),
      });
      // Assign lessons one due-date group at a time so each keeps its own due date.
      const groups = new Map<number, typeof schedule>();
      for (const l of schedule) groups.set(l.dueAt.getTime(), [...(groups.get(l.dueAt.getTime()) ?? []), l]);
      let order = 0;
      for (const [due, items] of groups) {
        await assign.mutateAsync({ classId: klass.id, modules: items, dueAt: new Date(due).toISOString(), startSortOrder: order });
        order += items.length;
      }
      // Shorter plans change due dates, not the default full-course availability.
      const unscheduled = missingCourseEntries(schedule.map((lesson) => ({ curriculum_key: lesson.module.key })));
      if (unscheduled.length) {
        await assign.mutateAsync({ classId: klass.id, modules: unscheduled, dueAt: null, startSortOrder: order });
      }
      // Term betting: students can bet any day from the start date to the end
      // of the last course week. The contest only sets the dates it is scored.
      const { error: termError } = await supabase.from("class_rounds").insert({
        class_id: klass.id, name: TERM_WINDOW_NAME, kind: "term",
        description: "Students can bet any day inside this window.",
        ...termWindowDates(start, end), starting_bankroll: 1000, is_contest: false, scoring: "journal",
      } as never);
      if (termError) throw new Error(termError.message);
      const contestStart = startDate;
      await supabase.from("class_rounds").insert({
        class_id: klass.id, name: length === "weekend" ? "Weekend contest" : "Term contest",
        kind: length === "weekend" ? "weekend" : "semester", description: "Scored on journal completion, not winnings.",
        starts_at: contestStart.toISOString(), ends_at: end.toISOString(), starting_bankroll: 1000,
        is_contest: true, scoring: "journal",
      } as never);
      toast.success(`${klass.name} is ready. Share join code ${klass.join_code}.`);
      nav(`/instructor/classes/${klass.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not set up the class");
    } finally { setBusy(false); }
  };

  return (
    <div className="container py-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Quick class setup</h1>
          <p className="text-muted-foreground text-sm">The full 15-week course is included by default. Pick a plan and length for due dates; a contest and all six leagues are set up too.</p>
      </div>

      <Card><CardHeader><CardTitle className="text-base">1. Your class</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div><Label>Class name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Sports Betting Markets" /></div>
          <div><Label>Term (optional)</Label><Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Winter 2027" /></div>
          <div><Label>Start date</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          {detailsReady && <ClassDetailsFields value={details} onChange={setDetails} idPrefix="quick" />}
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="text-base">2. Course plan</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {COURSE_PLANS.map((p) => (
            <button key={p.key} onClick={() => setPlan(p.key)}
              className={cn("text-left rounded-lg border p-4 transition-colors", plan === p.key ? "border-primary bg-primary/5" : "hover:bg-muted")}>
              <div className="font-semibold flex items-center gap-2">{plan === p.key && <Check className="h-4 w-4 text-primary" />}{p.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{p.audience}</div>
              <div className="text-sm mt-2">{p.summary}</div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="text-base">3. Length</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {COURSE_LENGTHS.map((l) => (
            <button key={l.key} onClick={() => setLength(l.key)}
              className={cn("text-left rounded-lg border p-4", length === l.key ? "border-primary bg-primary/5" : "hover:bg-muted")}>
              <div className="font-semibold">{l.label}</div><div className="text-xs text-muted-foreground mt-1">{l.detail}</div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="text-base">Due-date schedule</CardTitle>
        <CardDescription>{schedule.length} lessons receive due dates · the full 15-week course remains available · the two risk lessons must be finished before a first bet · betting open for the whole term · contest scored on journal completion · $1,000 simulated bankroll</CardDescription></CardHeader>
        <CardContent>
          <ol className="text-sm space-y-1 list-decimal pl-5 max-h-64 overflow-y-auto">
            {schedule.map((l) => <li key={l.module.key}>{l.module.title} <span className="text-muted-foreground">— due {l.dueAt.toLocaleDateString()}</span></li>)}
          </ol>
        </CardContent>
      </Card>

      <Button size="lg" onClick={submit} disabled={busy}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Create my class</Button>
    </div>
  );
}
