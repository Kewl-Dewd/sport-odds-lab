// Game start times, shown in the viewer's own time zone.

/** "2026-12-23T01:00:00Z" -> "Tue Dec 22, 6:00 PM MST" for a viewer on Mountain time. Free text (e.g. "TBD") is returned unchanged. */
export function formatGameTime(value: string | null | undefined, timeZone?: string): string {
  if (!value) return "";
  if (!/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const parts = new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("weekday")} ${get("month")} ${get("day")}, ${get("hour")}:${get("minute")} ${get("dayPeriod")} ${get("timeZoneName")}`.trim();
}
