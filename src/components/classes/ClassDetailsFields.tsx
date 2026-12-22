// Class details shared by Quick class setup (step 1) and the class Settings
// tab: institution, the college's own course code, province, time zone and
// the instructor's name and email.
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JURISDICTIONS } from "@/data/jurisdictions";
import { db } from "@/features/db";

export interface ClassDetails {
  institution_name: string;
  course_code: string;
  province: string;
  time_zone: string;
  instructor_name: string;
  instructor_email: string;
}

export const TIME_ZONES: { value: string; label: string }[] = [
  { value: "America/St_Johns", label: "Newfoundland" },
  { value: "America/Halifax", label: "Atlantic" },
  { value: "America/Toronto", label: "Eastern" },
  { value: "America/Winnipeg", label: "Central" },
  { value: "America/Regina", label: "Saskatchewan" },
  { value: "America/Edmonton", label: "Mountain" },
  { value: "America/Vancouver", label: "Pacific" },
  { value: "America/Whitehorse", label: "Yukon" },
];

const deviceZone = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; }
};

export function emptyClassDetails(): ClassDetails {
  const zone = deviceZone();
  return {
    institution_name: "", course_code: "", province: "",
    time_zone: TIME_ZONES.some((z) => z.value === zone) ? zone : "",
    instructor_name: "", instructor_email: "",
  };
}

export function classDetailsFrom(klass: object | null | undefined): ClassDetails {
  const row = (klass ?? {}) as Record<string, unknown>;
  const text = (key: keyof ClassDetails) => (typeof row[key] === "string" ? (row[key] as string) : "");
  return {
    institution_name: text("institution_name"), course_code: text("course_code"), province: text("province"),
    time_zone: text("time_zone"), instructor_name: text("instructor_name"), instructor_email: text("instructor_email"),
  };
}

/** Blank fields are saved as empty, not as "". */
export function classDetailsPayload(d: ClassDetails) {
  const clean = (s: string, max: number) => s.trim().slice(0, max) || null;
  return {
    institution_name: clean(d.institution_name, 200),
    course_code: clean(d.course_code, 40),
    province: clean(d.province, 2),
    time_zone: clean(d.time_zone, 60),
    instructor_name: clean(d.instructor_name, 200),
    instructor_email: clean(d.instructor_email, 255),
  };
}

export function classDetailsError(d: ClassDetails): string | null {
  const email = d.instructor_email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid instructor email address.";
  return null;
}

/** True once classes can store these details. */
export function useClassDetailsReady() {
  const { data } = useQuery({
    queryKey: ["classes", "details-ready"],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { error } = await db.from("classes").select("institution_name, province").limit(1);
      return !error;
    },
  });
  return data === true;
}

const NONE = "none";

export function ClassDetailsFields({ value, onChange, idPrefix = "cd" }: {
  value: ClassDetails;
  onChange: (next: ClassDetails) => void;
  idPrefix?: string;
}) {
  const set = (key: keyof ClassDetails) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [key]: e.target.value });
  const zones = TIME_ZONES.some((z) => z.value === value.time_zone) || !value.time_zone
    ? TIME_ZONES
    : [...TIME_ZONES, { value: value.time_zone, label: value.time_zone }];
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-institution`}>Institution name</Label>
        <Input id={`${idPrefix}-institution`} value={value.institution_name} maxLength={200} onChange={set("institution_name")} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-course-code`}>Course code (optional)</Label>
        <Input id={`${idPrefix}-course-code`} value={value.course_code} maxLength={40} onChange={set("course_code")} />
        <p className="text-xs text-muted-foreground">Your college&apos;s own code. Students join with the join code, not this.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-province`}>Province or territory</Label>
        <Select value={value.province || NONE} onValueChange={(v) => onChange({ ...value, province: v === NONE ? "" : v })}>
          <SelectTrigger id={`${idPrefix}-province`}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Not set</SelectItem>
            {[...JURISDICTIONS].sort((a, b) => a.name.localeCompare(b.name)).map((j) => (
              <SelectItem key={j.code} value={j.code}>{j.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-zone`}>Time zone</Label>
        <Select value={value.time_zone || NONE} onValueChange={(v) => onChange({ ...value, time_zone: v === NONE ? "" : v })}>
          <SelectTrigger id={`${idPrefix}-zone`}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Not set</SelectItem>
            {zones.map((z) => <SelectItem key={z.value} value={z.value}>{z.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-instructor`}>Instructor name</Label>
        <Input id={`${idPrefix}-instructor`} value={value.instructor_name} maxLength={200} onChange={set("instructor_name")} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-email`}>Instructor email</Label>
        <Input id={`${idPrefix}-email`} type="email" value={value.instructor_email} maxLength={255} onChange={set("instructor_email")} />
      </div>
    </>
  );
}

/** "Example College · ABC 100 · Instructor: A. Name (a@example.ca)", or "" when nothing is set. */
export function classDetailsLine(klass: object | null | undefined): string {
  const d = classDetailsFrom(klass);
  const instructor = [d.instructor_name.trim(), d.instructor_email.trim() ? `(${d.instructor_email.trim()})` : ""].filter(Boolean).join(" ");
  return [d.institution_name.trim(), d.course_code.trim(), instructor ? `Instructor: ${instructor}` : ""].filter(Boolean).join(" · ");
}
