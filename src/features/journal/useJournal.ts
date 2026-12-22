// Hooks for persisted bets and the gradeable bet journal.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import {
  db,
  unwrap,
  type BetRow,
  type BetJournalRow,
} from "@/features/db";
import { balanceFromBets } from "@/lib/balances";

/** The current user's persisted bets, newest first. */
export function useMyBets() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["bets", "mine", user?.id],
    enabled: !!user,
    queryFn: async () =>
      unwrap<BetRow[]>(
        await db
          .from("bets")
          .select("*")
          .eq("user_id", user!.id)
          .order("placed_at", { ascending: false }),
      ),
  });
}

/** The current user's journal entries keyed by bet id. */
export function useMyJournal() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["journal", "mine", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const rows = unwrap<BetJournalRow[]>(
        await db.from("bet_journal").select("*").eq("user_id", user!.id),
      );
      return new Map(rows.map((r) => [r.bet_id, r]));
    },
  });
}

export function useUpsertJournalEntry() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      bet_id: string;
      class_id: string | null;
      rationale: string;
      confidence: number | null;
      outcome_reflection?: string | null;
    }) =>
      unwrap<BetJournalRow>(
        await db
          .from("bet_journal")
          .upsert({ ...input, user_id: user!.id }, { onConflict: "bet_id" })
          .select("*")
          .single(),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal"] }),
  });
}

// ── Instructor: class-wide views for grading ──────────────────────

export function useClassBets(classId: string | undefined) {
  return useQuery({
    queryKey: ["bets", "class", classId],
    enabled: !!classId,
    queryFn: async () =>
      unwrap<BetRow[]>(
        await db
          .from("bets")
          .select("*")
          .eq("class_id", classId!)
          .order("placed_at", { ascending: false }),
      ),
  });
}

export function useClassJournal(classId: string | undefined) {
  return useQuery({
    queryKey: ["journal", "class", classId],
    enabled: !!classId,
    queryFn: async () => {
      const rows = unwrap<BetJournalRow[]>(
        await db.from("bet_journal").select("*").eq("class_id", classId!),
      );
      return new Map(rows.map((r) => [r.bet_id, r]));
    },
  });
}

// ── Per-student summary stats (ROI etc.) ──────────────────────────

export interface StudentBetStats {
  totalBets: number;
  /** Won, lost and pushed bets. Void bets are listed but not counted. */
  settled: number;
  wins: number;
  losses: number;
  pushes: number;
  totalStaked: number;
  totalReturned: number;
  /** (returned - staked) / staked over settled bets; null if none settled. */
  roi: number | null;
  /** wins / (wins + losses); null until a bet is won or lost. */
  winRate: number | null;
  journalCompletion: number; // 0..1
}

export function computeStudentStats(
  bets: BetRow[],
  journal: Map<string, BetJournalRow>,
): StudentBetStats {
  const balance = balanceFromBets(bets, 0);
  return {
    totalBets: bets.length,
    settled: balance.settledCount,
    wins: balance.wins,
    losses: balance.losses,
    pushes: balance.pushes,
    totalStaked: balance.settledStake,
    totalReturned: balance.settledReturned,
    roi: balance.roiPct === null ? null : balance.roiPct / 100,
    winRate: balance.winRatePct === null ? null : balance.winRatePct / 100,
    journalCompletion:
      bets.length > 0
        ? bets.filter((b) => journal.has(b.id)).length / bets.length
        : 1,
  };
}

/** "3–2", or "3–2–1" when there are pushes. */
export function recordLabel(stats: Pick<StudentBetStats, "wins" | "losses" | "pushes">) {
  return `${stats.wins}–${stats.losses}${stats.pushes > 0 ? `–${stats.pushes}` : ""}`;
}
