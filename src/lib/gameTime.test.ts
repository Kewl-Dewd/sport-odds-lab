import { describe, expect, it } from "vitest";
import { formatGameTime } from "./gameTime";

describe("formatGameTime", () => {
  it("shows a UTC start time in the viewer's time zone", () => {
    expect(formatGameTime("2026-12-23T01:00:00Z", "America/Phoenix")).toBe("Tue Dec 22, 6:00 PM MST");
    expect(formatGameTime("2026-12-23T01:00:00Z", "America/Toronto")).toBe("Tue Dec 22, 8:00 PM EST");
  });
  it("leaves free text alone", () => {
    expect(formatGameTime("TBD")).toBe("TBD");
    expect(formatGameTime("Tonight, 8:00 PM ET")).toBe("Tonight, 8:00 PM ET");
  });
});
