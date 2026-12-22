import { describe, expect, it } from "vitest";
import { isOldMarketId, leagueOfMarketId, stableMarketId } from "./marketIds";

describe("market ids", () => {
  it("is built from the league and the game's id in the odds feed", () => {
    expect(stableMarketId("usa-nhl", 61234)).toBe("usa-nhl-61234");
    // The same game gets the same id on every sync.
    expect(stableMarketId("usa-nhl", "61234")).toBe(stableMarketId("usa-nhl", 61234));
    expect(stableMarketId("usa-nhl", 61234)).not.toBe(stableMarketId("usa-nba", 61234));
  });

  it("tells an old link from a stable one", () => {
    expect(isOldMarketId("m-1a2b3c4d")).toBe(true);
    expect(isOldMarketId("usa-nhl-61234")).toBe(false);
    expect(leagueOfMarketId("usa-nhl-61234", ["usa-nba", "usa-nhl"])).toBe("usa-nhl");
    expect(leagueOfMarketId("m-1a2b3c4d", ["usa-nhl"])).toBeNull();
    expect(leagueOfMarketId("usa-nhl-abc", ["usa-nhl"])).toBeNull();
  });
});
