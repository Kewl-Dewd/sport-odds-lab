// The single source of truth for a student's money.
//
// Every student-facing money view (Dashboard, My Bets, Leaderboard) reads
// from the durable `bets` table and the class's configured starting
// bankroll — the same records the Bet Journal and the instructor's Book
// Dashboard use — so the numbers can never disagree.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useActiveClass } from "@/context/ClassContext";
import { db, unwrap, type BetRow } from "@/features/db";
import {
  OPEN_BET_STATUSES, balanceFromBets, computeBalance, isOpenStatus, type Balance,
} from "@/lib/balances";

/** A bet is only settled once a real result has been recorded. */
export const OPEN_STATUSES = OPEN_BET_STATUSES;
export const isOpenBet = isOpenStatus;

export interface StudentBook {
  startingBankroll: number;
  bankroll: number;
  staked: number;
  atRisk: number;
  toWin: number;
  /** What open bets return if they all win, stakes included. */
  potentialPayout: number;
  returned: number;
  netPnl: number;
  roiPct: number;
  openBets: BetRow[];
  settledBets: BetRow[];
  bets: BetRow[];
  wins: number;
  losses: number;
  pushes: number;
  /** Won, lost and pushed bets. Void bets are listed but not counted. */
  settledCount: number;
  winRate: number;
  isLoading: boolean;
  classId: string | null;
  enrolled: boolean;
}

export function useStudentBook(): StudentBook {
  const { user } = useAuth();
  const { activeEnrollment, isLoading: classLoading } = useActiveClass();
  const classId = activeEnrollment?.klass.id ?? null;
  const startingBankroll = activeEnrollment?.klass.starting_bankroll ?? 0;

  const query = useQuery({
    queryKey: ["student-book", user?.id, classId],
    enabled: !!user,
    queryFn: async (): Promise<BetRow[]> => {
      let q = db
        .from("bets")
        .select("*")
        .eq("user_id", user!.id)
        .order("placed_at", { ascending: false });
      if (classId) q = q.eq("class_id", classId);
      return unwrap<BetRow[]>(await q);
    },
  });

  return useMemo(() => {
    const bets = query.data ?? [];
    const openBets = bets.filter((b) => isOpenBet(b.status));
    const settledBets = bets.filter((b) => !isOpenBet(b.status));
    // Every figure below comes from the one shared balance calculation.
    const balance = balanceFromBets(bets, startingBankroll);

    return {
      startingBankroll,
      bankroll: balance.availableCash,
      staked: balance.openStakes + balance.settledStake,
      atRisk: balance.openStakes,
      toWin: balance.toWin,
      potentialPayout: balance.potentialPayout,
      returned: balance.settledReturned,
      // P&L only counts graded bets — money still riding on an open bet is
      // neither a win nor a loss yet.
      netPnl: balance.settledPnl,
      roiPct: balance.roiPct ?? 0,
      openBets,
      settledBets,
      bets,
      wins: balance.wins,
      losses: balance.losses,
      pushes: balance.pushes,
      settledCount: balance.settledCount,
      winRate: balance.winRatePct ?? 0,
      isLoading: query.isLoading || classLoading,
      classId,
      enrolled: !!classId,
    };
  }, [query.data, query.isLoading, classLoading, startingBankroll, classId]);
}

export interface StandingRow {
  user_id: string;
  display_name: string;
  starting_bankroll: number;
  bet_count: number;
  staked: number;
  open_stake: number;
  open_liability: number;
  settled_stake: number;
  returned: number;
  wins: number;
  settled_count: number;
  /** Sent once the standings leave void bets out; absent before that. */
  losses?: number;
  pushes?: number;
  bankroll: number;
  net_pnl: number;
  roi_pct: number;
}

/** A standings row plus the shared balance figures derived from it. */
export interface StandingEntry extends StandingRow {
  balance: Balance;
}

/** Staff seats (the instructor's own preview seat, TAs) are not ranked. */
const STAFF_ROLES = new Set(["instructor", "ta"]);

/**
 * Per-student totals for a class, computed server-side from the same bet
 * records, then run through the shared balance calculation. `students` is
 * the ranked list (no instructors); `all` also holds staff seats.
 */
export function useClassBalances(classIdOverride?: string | null) {
  const { activeEnrollment } = useActiveClass();
  const classId = classIdOverride ?? activeEnrollment?.klass.id ?? null;

  return useQuery({
    queryKey: ["class-standings", classId],
    enabled: !!classId,
    queryFn: async (): Promise<{ all: StandingEntry[]; students: StandingEntry[] }> => {
      const [board, members, klass] = await Promise.all([
        db.rpc("class_leaderboard", { _class_id: classId }),
        db.from("class_members").select("user_id, member_role").eq("class_id", classId),
        db.from("classes").select("owner_id").eq("id", classId).maybeSingle(),
      ]);
      if (board.error) throw new Error(board.error.message);
      const staff = new Set<string>();
      for (const m of (members.data ?? []) as { user_id: string; member_role: string }[]) {
        if (STAFF_ROLES.has(m.member_role)) staff.add(m.user_id);
      }
      const ownerId = (klass.data as { owner_id?: string } | null)?.owner_id;
      if (ownerId) staff.add(ownerId);

      const all = ((board.data ?? []) as StandingRow[]).map((r): StandingEntry => {
        const balance = computeBalance({
          startingBankroll: Number(r.starting_bankroll),
          openStake: Number(r.open_stake),
          openPotentialPayout: Number(r.open_stake) + Number(r.open_liability),
          settledStake: Number(r.settled_stake),
          settledReturned: Number(r.returned),
          betCount: Number(r.bet_count),
          settledCount: Number(r.settled_count),
          wins: Number(r.wins),
          losses: r.losses == null ? undefined : Number(r.losses),
          pushes: r.pushes == null ? undefined : Number(r.pushes),
        });
        return {
          ...r,
          bankroll: balance.availableCash,
          net_pnl: balance.settledPnl,
          roi_pct: balance.roiPct ?? 0,
          balance,
        };
      });
      all.sort((a, b) => b.bankroll - a.bankroll);
      return { all, students: all.filter((r) => !staff.has(r.user_id)) };
    },
  });
}

const NO_STANDINGS: StandingEntry[] = [];

/** The ranked student leaderboard: instructors and staff seats are left out. */
export function useClassStandings(classIdOverride?: string | null) {
  const query = useClassBalances(classIdOverride);
  return { ...query, data: query.data?.students ?? NO_STANDINGS };
}
