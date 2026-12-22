// Gathers the active class's settings, the student's bets and journal, the
// betting windows and the responsible-play gate, and checks a bet against
// them with the shared rules in src/lib/betRules.ts.
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useActiveClass } from "@/context/ClassContext";
import { useAuth } from "@/context/AuthContext";
import { useStudentBook } from "@/hooks/useStudentBook";
import { useLearningGate } from "@/hooks/useLearningGate";
import { useMyJournal } from "@/features/journal/useJournal";
import { useRounds } from "@/features/classes/usePublishing";
import { checkBet, type BetBlock } from "@/lib/betRules";

export function useBetRules() {
  const { activeEnrollment } = useActiveClass();
  const klass = activeEnrollment?.klass ?? null;
  const book = useStudentBook();
  const gate = useLearningGate();
  const { data: journal } = useMyJournal();
  const { data: rounds = [] } = useRounds(klass?.id);
  const navigate = useNavigate();
  const { isInstructorAccount, isPlatformAdminAccount } = useAuth();
  // Students must be in a class to bet; instructors and admins previewing are not held to it.
  const needsClass = !isInstructorAccount && !isPlatformAdminAccount;

  const check = useCallback(
    (stake: number, sport?: string | null): BetBlock | null => {
      const journaled = new Set<string>();
      journal?.forEach((entry, betId) => {
        if (entry.rationale?.trim()) journaled.add(betId);
      });
      return checkBet({
        klass,
        stake,
        sport,
        myBets: klass ? book.bets : [],
        journaledBetIds: journaled,
        windows: rounds,
        gateAcknowledged: gate.acknowledged,
        gateExempt: gate.exempt,
        needsClass,
      });
    },
    [klass, book.bets, journal, rounds, gate.acknowledged, gate.exempt, needsClass],
  );

  /** Shows the reason as a message (with a link when there is one). Returns true when blocked. */
  const blocked = useCallback(
    (stake: number, sport?: string | null): boolean => {
      const block = check(stake, sport);
      if (!block) return false;
      toast.error("Bet not placed", {
        description: block.message,
        duration: 9000,
        action: block.link
          ? { label: block.link.label, onClick: () => navigate(block.link!.to) }
          : undefined,
      });
      return true;
    },
    [check, navigate],
  );

  return { check, blocked, gate };
}
