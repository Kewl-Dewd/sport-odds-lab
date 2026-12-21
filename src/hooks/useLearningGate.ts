// Responsible-play gate: students must acknowledge the two Week 1 risk
// lessons assigned to their class before placing a first bet.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { useActiveClass } from "@/context/ClassContext";
import { GATE_LESSON_KEYS } from "@/data/curriculum";

export function useLearningGate() {
  const { user, isInstructorAccount, isPlatformAdminAccount } = useAuth();
  const { activeEnrollment, isLoading: classLoading } = useActiveClass();
  const classId = activeEnrollment?.klass.id;
  // Instructors and admins using Student view may bet without acknowledging.
  const exempt =
    isInstructorAccount || isPlatformAdminAccount || activeEnrollment?.klass.owner_id === user?.id;

  const q = useQuery({
    queryKey: ["coursework", "progress", "gate", classId, user?.id],
    enabled: !!user && !!classId,
    queryFn: async () => {
      const { data: lessons, error } = await supabase
        .from("class_lessons")
        .select("id")
        .eq("class_id", classId!)
        .eq("is_published", true)
        .in("curriculum_key", GATE_LESSON_KEYS);
      if (error) throw new Error(error.message);
      const ids = (lessons ?? []).map((l) => l.id);
      if (ids.length === 0) return true;
      const { data: done, error: e2 } = await supabase
        .from("class_lesson_progress")
        .select("lesson_id")
        .eq("user_id", user!.id)
        .in("lesson_id", ids);
      if (e2) throw new Error(e2.message);
      return (done ?? []).length >= ids.length;
    },
  });

  // Students outside a class have nothing to acknowledge.
  const acknowledged = !classId ? true : q.data === true;
  const loading = classLoading || (!!classId && q.isLoading);
  return {
    /** Both lessons acknowledged (always true outside a class). */
    acknowledged,
    exempt: !!exempt,
    /** May place a bet as far as this gate is concerned. */
    cleared: acknowledged || !!exempt,
    loading: loading && !exempt,
    /** Show the market-page banner: in a class, loaded, and not yet acknowledged. */
    showBanner: !!classId && !classLoading && !q.isLoading && !acknowledged,
  };
}
