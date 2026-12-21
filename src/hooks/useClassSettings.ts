import { useMemo } from "react";
import { useActiveClass } from "@/context/ClassContext";
import { classSettingsFrom, type ClassSettings } from "@/lib/classSettings";

/** Settings of the class the signed-in student is currently working in. */
export function useClassSettings(): ClassSettings {
  const { activeEnrollment } = useActiveClass();
  return useMemo(() => classSettingsFrom(activeEnrollment?.klass), [activeEnrollment]);
}
