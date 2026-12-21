// Settles bets.
//  - Scheduled (hourly): grades every open bet whose game has a final score.
//    Bets more than 48 hours past their start time are checked in the nightly
//    sweep only. A bet with no result 7 days after its game is voided and the
//    stake returned.
//  - Manual: the class instructor (or a platform admin) settles or voids one
//    bet from the Book ledger.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { gradeBet, payoutFor, type GradedStatus } from "./grade.ts";

const ODDS_BASE = "https://api.odds-api.io/v3";
const HOUR = 60 * 60 * 1000;
const GAME_LENGTH_MS = 2 * HOUR; // don't ask for a final score before this
const RECENT_MS = 48 * HOUR; // older than this: nightly sweep only
const VOID_AFTER_MS = 7 * 24 * HOUR;
const SEARCH_WINDOW_MS = 10 * 24 * HOUR;
const NIGHTLY_UTC_HOUR = 9;
const MAX_LOOKUPS = 40;
const FINAL = new Set(["settled", "finished", "final", "ended", "complete", "completed"]);
const CALLED_OFF = new Set(["cancelled", "canceled", "abandoned"]);

const ManualSchema = z.object({
  action: z.literal("manual"),
  bet_id: z.string().min(1).max(100),
  result: z.enum(["won", "lost", "push", "void"]),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface BetRow {
  id: string;
  class_id: string | null;
  market_id: string;
  market_title: string;
  selection: string;
  bet_type: string;
  stake: number;
  odds_decimal: number | null;
  status: string;
  placed_at: string;
  external_event_id: string | null;
  event_starts_at: string | null;
  raw: Record<string, unknown> | null;
}

interface ApiEvent {
  id: number;
  home: string;
  away: string;
  date: string;
  status: string;
  scores?: { home: number | null; away: number | null };
}

const BET_COLUMNS =
  "id, class_id, market_id, market_title, selection, bet_type, stake, odds_decimal, status, placed_at, external_event_id, event_starts_at, raw";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Missing configuration" }, 500);
  const db = createClient(url, serviceKey);

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) ?? {};
  } catch {
    body = {};
  }

  if (body.action === "manual") return manualSettle(req, db, body);

  const denied = authenticateCronRequest(req);
  if (denied) return denied;
  return autoSettle(db, body.sweep === true);
});

// ── Instructor: settle or void one bet ─────────────────────────────
async function manualSettle(
  req: Request,
  db: ReturnType<typeof createClient>,
  body: unknown,
) {
  const parsed = ManualSchema.safeParse(body);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: userData, error: userErr } = await db.auth.getUser(token);
  const user = userData?.user;
  if (userErr || !user) return json({ error: "Not signed in" }, 401);

  const { data: bet } = await db.from("bets").select(BET_COLUMNS).eq("id", parsed.data.bet_id).maybeSingle();
  if (!bet) return json({ error: "Bet not found" }, 404);
  const row = bet as unknown as BetRow;

  const [{ data: admin }, { data: klass }] = await Promise.all([
    db.from("platform_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    row.class_id
      ? db.from("classes").select("owner_id").eq("id", row.class_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const isOwner = (klass as { owner_id?: string } | null)?.owner_id === user.id;
  if (!admin && !isOwner) return json({ error: "Only the class instructor can settle this bet" }, 403);

  const status = parsed.data.result as GradedStatus;
  const payout = payoutFor(status, Number(row.stake), row.odds_decimal);
  const { error } = await db
    .from("bets")
    .update({ status, payout, settled_at: new Date().toISOString() })
    .eq("id", row.id);
  if (error) return json({ error: error.message }, 500);
  return json({ ok: true, bet_id: row.id, status, payout });
}

// ── Scheduled: grade from final scores ─────────────────────────────
async function autoSettle(db: ReturnType<typeof createClient>, forceSweep: boolean) {
  const apiKey = Deno.env.get("ODDS_API_KEY");
  if (!apiKey) return json({ error: "Missing configuration" }, 500);

  const now = Date.now();
  const nightly = forceSweep || new Date(now).getUTCHours() === NIGHTLY_UTC_HOUR;

  const { data, error } = await db
    .from("bets")
    .select(BET_COLUMNS)
    .in("status", ["open", "executed"])
    .neq("mode", "racetrack")
    .order("placed_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(1000);
  if (error) return json({ error: error.message }, 500);
  const bets = (data ?? []) as unknown as BetRow[];
  if (bets.length === 0) return json({ open: 0 });

  let lookups = 0;
  const api = async <T>(path: string): Promise<T | null> => {
    if (lookups >= MAX_LOOKUPS) return null;
    lookups += 1;
    try {
      const sep = path.includes("?") ? "&" : "?";
      const res = await fetch(`${ODDS_BASE}/${path}${sep}apiKey=${apiKey}`);
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch (err) {
      console.error("results lookup failed", path.split("?")[0], err);
      return null;
    }
  };

  const summary = { open: bets.length, linked: 0, won: 0, lost: 0, push: 0, void: 0, waiting: 0 };

  // 1. Make sure every bet knows which game it is on.
  const searchCache = new Map<string, ApiEvent | null>();
  for (const b of bets) {
    const raw = b.raw ?? {};
    let eventId = b.external_event_id ?? (raw.externalEventId ? String(raw.externalEventId) : null);
    let startsAt = b.event_starts_at ?? (raw.eventStartsAt ? String(raw.eventStartsAt) : null);
    if (!eventId && /^\d+$/.test(b.market_id)) eventId = b.market_id;

    const placed = new Date(b.placed_at).getTime();
    if (!eventId && now - placed < SEARCH_WINDOW_MS) {
      const [home, away] = raw.homeTeam && raw.awayTeam
        ? [String(raw.homeTeam), String(raw.awayTeam)]
        : b.market_title.split(/\s+vs\.?\s+/i);
      if (home && away) {
        const key = `${norm(home)}|${norm(away)}`;
        if (!searchCache.has(key)) {
          const found = await api<ApiEvent[]>(`events/search?query=${encodeURIComponent(home)}`);
          const match = (Array.isArray(found) ? found : [])
            .filter((e) => norm(e.home) === norm(home) && norm(e.away) === norm(away))
            .filter((e) => new Date(e.date).getTime() > placed - 12 * HOUR)
            .sort((a, c) => new Date(a.date).getTime() - new Date(c.date).getTime())[0];
          searchCache.set(key, match ?? null);
        }
        const match = searchCache.get(key);
        if (match) {
          eventId = String(match.id);
          startsAt = match.date;
        }
      }
    }

    if (eventId && (eventId !== b.external_event_id || (startsAt && startsAt !== b.event_starts_at))) {
      await db.from("bets").update({ external_event_id: eventId, event_starts_at: startsAt }).eq("id", b.id);
      summary.linked += 1;
    }
    b.external_event_id = eventId;
    b.event_starts_at = startsAt;
  }

  // 2. Look up each game that should be over, once.
  const results = new Map<string, ApiEvent | null>();
  for (const b of bets) {
    const id = b.external_event_id;
    if (!id || results.has(id)) continue;
    const ref = new Date(b.event_starts_at ?? b.placed_at).getTime();
    const age = now - ref;
    if (age < GAME_LENGTH_MS) continue;
    if (age > RECENT_MS && !nightly) continue;
    if (age > SEARCH_WINDOW_MS && !/^\d+$/.test(id)) continue;
    results.set(id, await api<ApiEvent>(`events/${encodeURIComponent(id)}`));
  }

  // 3. Grade, or void once a result is 7 days overdue.
  const stamp = new Date().toISOString();
  const settle = async (b: BetRow, status: GradedStatus, payout: number) => {
    const { error: upErr } = await db
      .from("bets")
      .update({ status, payout, settled_at: stamp })
      .eq("id", b.id)
      .in("status", ["open", "executed"]);
    if (upErr) console.error("settle failed", b.id, upErr.message);
    else summary[status] += 1;
  };

  for (const b of bets) {
    const stake = Number(b.stake);
    const ev = b.external_event_id ? results.get(b.external_event_id) : null;
    const state = String(ev?.status ?? "").toLowerCase();

    if (ev && CALLED_OFF.has(state)) {
      await settle(b, "void", payoutFor("void", stake, b.odds_decimal));
      continue;
    }
    const h = ev?.scores?.home;
    const a = ev?.scores?.away;
    if (ev && FINAL.has(state) && typeof h === "number" && typeof a === "number") {
      const graded = gradeBet(
        { bet_type: b.bet_type, selection: b.selection, stake, odds_decimal: b.odds_decimal, raw: b.raw as never },
        { home: ev.home, away: ev.away, homeScore: h, awayScore: a },
      );
      if (graded) {
        await settle(b, graded.status, graded.payout);
        continue;
      }
    }

    const ref = new Date(b.event_starts_at ?? b.placed_at).getTime();
    // Only give up on a bet whose game was actually looked up this run (or has no game to look up).
    const checked = !b.external_event_id || (results.has(b.external_event_id) && lookups < MAX_LOOKUPS);
    if (checked && now - ref > VOID_AFTER_MS) await settle(b, "void", payoutFor("void", stake, b.odds_decimal));
    else summary.waiting += 1;
  }

  return json({ ...summary, lookups, nightly });
}
