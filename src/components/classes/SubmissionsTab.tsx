// Class page: what each student handed in for assignments, projects and
// reflections, with the date it was saved.
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { RosterEntry } from "@/features/classes/useClasses";
import { useClassCourseworkProgress, useClassLessons } from "@/features/coursework/useCoursework";
import { submissionItems, submissionsFrom, type SubmissionLesson } from "@/lib/submissions";

export function SubmissionsTab({ classId, roster }: { classId: string; roster: RosterEntry[] }) {
  const { data: lessons = [], isLoading } = useClassLessons(classId);
  const { data: progress = [] } = useClassCourseworkProgress(classId);
  const [itemId, setItemId] = useState("all");
  const [studentId, setStudentId] = useState("all");

  const items = useMemo(() => submissionItems(lessons as unknown as SubmissionLesson[]), [lessons]);
  const students = useMemo(
    () => roster
      .map((m) => ({ userId: m.user_id, name: m.profile?.display_name || m.profile?.email || "Student" }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    [roster],
  );
  const nameOf = new Map(students.map((s) => [s.userId, s.name]));
  // Enrolled students only: the instructor's own preview answers are not submissions.
  const answers = useMemo(
    () => submissionsFrom(progress).filter((a) => nameOf.has(a.userId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [progress, students],
  );
  const countFor = (lessonId: string) => answers.filter((a) => a.lessonId === lessonId).length;
  const shown = items
    .filter((item) => itemId === "all" || item.lessonId === itemId)
    .map((item) => ({
      item,
      answers: answers.filter((a) => a.lessonId === item.lessonId && (studentId === "all" || a.userId === studentId)),
    }))
    // With "All items", only items someone has answered are listed.
    .filter((group) => itemId !== "all" || group.answers.length > 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Submissions</CardTitle>
          <CardDescription>
            What each student handed in for assignments, projects and reflections, with the date it was saved.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sub-item">Item</Label>
            <Select value={itemId} onValueChange={setItemId}>
              <SelectTrigger id="sub-item"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All items with submissions</SelectItem>
                {items.map((item) => (
                  <SelectItem key={item.lessonId} value={item.lessonId}>
                    {item.kind}: {item.title} ({countFor(item.lessonId)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sub-student">Student</Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger id="sub-student"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All students</SelectItem>
                {students.map((s) => <SelectItem key={s.userId} value={s.userId}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading submissions…</p>
      ) : shown.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No submissions yet. Answers appear here when students save a reflection or hand in an assignment.
          </CardContent>
        </Card>
      ) : (
        shown.map(({ item, answers: list }) => (
          <Card key={item.lessonId}>
            <CardHeader className="pb-2">
              <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                {item.title}
                <Badge variant="outline">{item.kind}</Badge>
              </CardTitle>
              <CardDescription>{list.length} of {students.length} student{students.length === 1 ? "" : "s"} submitted</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {list.length === 0 ? (
                <p className="text-sm text-muted-foreground">No submissions for this item yet.</p>
              ) : list.map((a) => (
                <div key={`${a.lessonId}-${a.userId}`} className="rounded-lg border bg-muted/30 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">{nameOf.get(a.userId)}</span>
                    <span className="text-xs text-muted-foreground">Submitted {new Date(a.date).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{a.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
