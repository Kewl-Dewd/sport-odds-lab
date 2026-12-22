// A market's id is built from its league and the game's id in the odds feed,
// so its link (and a page refresh) keeps working every time the board syncs.

/** e.g. stableMarketId("usa-nhl", 61234) -> "usa-nhl-61234". */
export function stableMarketId(leagueSlug: string | null | undefined, eventId: string | number): string {
  const league = (leagueSlug ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "game";
  return `${league}-${eventId}`;
}

/** Ids from before games had stable ids looked like "m-1a2b3c4d" and changed on every sync. */
export function isOldMarketId(id: string | null | undefined): boolean {
  return !!id && /^m-[0-9a-f]{8}$/i.test(id);
}

/** The league a stable market id belongs to, or null when the id is not one. */
export function leagueOfMarketId(id: string | null | undefined, leagueSlugs: string[]): string | null {
  if (!id || isOldMarketId(id)) return null;
  return leagueSlugs.find((slug) => id.startsWith(`${slug}-`) && /^\d+$/.test(id.slice(slug.length + 1))) ?? null;
}

export const OLD_LINK_NOTICE = "That game's link has changed. Find it on the board below.";
export const GAME_GONE_NOTICE = "That game is no longer on the board. Find today's games below.";
