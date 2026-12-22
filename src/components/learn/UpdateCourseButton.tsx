// Coursework tab: bring a class's built-in lessons up to the current course.
// Shows what will change first; student work, due dates and the instructor's
// own items are never touched.
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { useAssignedLessons } from "@/hooks/useCurriculum";
import { planCourseUpdate } from "@/lib/courseUpdate";

export function UpdateCourseButton({ classId }: { classId: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useAssignedLessons(classId);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const plan = useMemo(() => planCourseUpdate(rows), [rows]);

  const apply = async () => {
    setBusy(true);
    try {
      const run = async (id: string, updates: object) => {
        const { error } = await supabase.from("class_lessons").update(updates as never).eq("id", id);
        if (error) throw new Error(error.message);
      };
      for (const c of plan.changed) await run(c.id, c.updates);
      // Items that left the course are hidden, not deleted, so student work is kept.
      for (const r of plan.removed) await run(r.id, { is_published: false });
      for (const r of plan.reorder) await run(r.id, { sort_order: r.sort_order });
      if (plan.added.length) {
        const { error } = await supabase.from("class_lessons").insert(plan.added.map(({ entry, sort_order }) => ({
          class_id: classId,
          kind: entry.module.kind,
          title: entry.module.title,
          body_md: entry.module.body,
          topic: entry.topicKey,
          curriculum_key: entry.module.key,
          estimated_minutes: entry.module.minutes,
          requires_ack: !!entry.module.requiresAck,
          due_at: null,
          sort_order,
          is_published: true,
          created_by: user?.id ?? null,
        })) as never);
        if (error) throw new Error(error.message);
      }
      toast.success("Course updated. Student work and due dates were kept.");
      setOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? `Update stopped: ${e.message}` : "Could not update the course");
    } finally {
      setBusy(false);
      qc.invalidateQueries({ queryKey: ["coursework"] });
    }
  };

  const Section = ({ title, items, empty }: { title: string; items: string[]; empty: string }) => (
    <div>
      <p className="text-sm font-semibold">{title} ({items.length})</p>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="ml-5 max-h-40 list-disc space-y-0.5 overflow-y-auto text-sm text-muted-foreground">
          {items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      )}
    </div>
  );

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} disabled={isLoading}>
        Update to latest course
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Update to latest course</DialogTitle>
            <DialogDescription>
              {plan.isUpToDate
                ? "This class already matches the latest course. Nothing to update."
                : "This updates lesson titles, text and week order to the current course. Student completions, quiz attempts, reflections, due dates and the items you added are kept."}
            </DialogDescription>
          </DialogHeader>
          {!plan.isUpToDate && (
            <div className="space-y-3">
              <Section title="Changed" empty="No changed items." items={plan.changed.map((c) => `${c.title}: ${c.what.join(", ")}`)} />
              <Section title="Added" empty="No new items." items={plan.added.map((a) => `${a.week ? `Week ${a.week}: ` : ""}${a.entry.module.title}`)} />
              <Section title="Removed" empty="No removed items." items={plan.removed.map((r) => `${r.title} (hidden from students; their work is kept)`)} />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{plan.isUpToDate ? "Close" : "Cancel"}</Button>
            {!plan.isUpToDate && (
              <Button onClick={apply} disabled={busy}>{busy ? "Updating…" : "Update course"}</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
