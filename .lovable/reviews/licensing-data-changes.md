# Data changes for licensing: review before I apply

Nothing below has been applied. Existing classes, students, bets and grades are not changed or removed; every addition is optional and starts empty.

## 1. Class settings (new fields on each class)

| Field | Notes |
|---|---|
| Institution name | Free text. Shown where a school name is needed; empty shows "Sports Market Lab". |
| Institution logo | Optional image. |
| Course code | For display on the syllabus and course kit. Separate from the join code students type. |
| Course title | |
| Province or territory | One of the 13; drives {regulator}, {helpline}, {legal_age}. |
| Time zone | Used for due dates and schedules. |
| Instructor name and contact | Shown on the syllabus. |

Term already exists on classes and is reused.

## 2. Institutions

- A new list of **institutions** (name, logo). Only you, the platform admin, can create one.
- A new **institution membership** list: which accounts belong to an institution, each as **Institution admin** or **Instructor**. Roles live in their own list, never on the profile, so nobody can promote themselves.
- A class can belong to an institution. When it does, it takes the institution's name and logo.
- An instructor who signs up on their own (as today) is not in any institution and simply types their school's name in class settings.

## 3. Who can see what

- **Students and instructors:** unchanged. A student sees their own work and class standings; an instructor sees only classes they own.
- **Institution admin:** can see the classes, rosters, bets, journals, quiz results and gradebook of classes in their own institution only, and can create instructor accounts and classes for it.
- **Platform admin (you):** sees every institution, as today.

## 4. Logo storage

One private storage area for institution logos (images only, 2 MB limit). Instructors and institution admins can upload for their own class or institution.

## 5. Province table

Stays in the app itself (not the database), so every change to it is reviewed by you. Rows marked "to verify" are never shown to students.

## Technical details

```sql
create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_path text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.institution_members (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null,
  member_role text not null check (member_role in ('admin','instructor')),
  created_at timestamptz not null default now(),
  unique (institution_id, user_id)
);

alter table public.classes
  add column institution_id uuid references public.institutions(id) on delete set null,
  add column institution_name text,
  add column institution_logo_path text,
  add column course_code text,
  add column course_title text,
  add column province text,          -- two-letter code, validated by trigger
  add column time_zone text,
  add column instructor_name text,
  add column instructor_contact text;
```

- New helper `is_institution_admin(institution_id)` (security definer, signed-in users only).
- Read access for institution admins is added to the existing read rules on classes, class members, bets, journals, lesson progress, quiz attempts and published markets, limited to classes whose `institution_id` they administer. No existing rule is loosened.
- The class leaderboard, book summary and analysis functions gain the same institution-admin check.
- Creating instructor accounts runs through the existing admin function, extended to accept institution admins for their own institution only.
- No columns or tables are dropped or renamed.
