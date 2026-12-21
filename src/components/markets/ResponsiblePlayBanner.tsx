// Market-page notice: the two Week 1 risk lessons must be acknowledged
// before a student's first bet. Instructors and admins see it but can bet.
import { Link } from "react-router-dom";
import { useLearningGate } from "@/hooks/useLearningGate";
import { GATE_LESSON_TITLES } from "@/lib/betRules";

export function ResponsiblePlayBanner() {
  const gate = useLearningGate();
  if (!gate.showBanner) return null;
  return (
    <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-xs font-mono text-amber-600 dark:text-amber-400">
      <strong>BEFORE YOUR FIRST BET:</strong> read and acknowledge the two Week 1 lessons, “{GATE_LESSON_TITLES[0]}” and
      “{GATE_LESSON_TITLES[1]}”.{" "}
      <Link to="/learn" className="underline font-semibold">Open the lessons →</Link>
      {gate.exempt && (
        <span className="block mt-1 text-muted-foreground font-sans">
          Students can&apos;t bet until both are acknowledged. As an instructor or admin you can still place bets here.
        </span>
      )}
    </div>
  );
}
