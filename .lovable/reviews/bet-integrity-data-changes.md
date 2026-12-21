# Proposed database changes (not applied)

Three changes. Nothing here deletes or rewrites existing data.

## 1. Gradebook marks for projects and participation (new)

**Why:** the Gradebook needs somewhere to keep the marks you type in for Project 1–4 and Participation.

**Change:** a new list of typed marks: one mark (0–100) per student, per class, per item.

- The class instructor and you (platform admin) can add, change and remove marks for that class.
- A student can see only their own marks.
- Nobody else can see them.

Until this is applied, the Gradebook shows and exports only Quizzes, Lessons and Journal.

## 2. Students can't mark their own bets

**Today:** a student is allowed to edit their own bet record, including its result and payout. Nothing in the app does this, but a determined student could mark a losing bet as won.

**Change:** only the settlement job, the class instructor and you can change a bet's result, payout, stake or odds. Students can still place bets and write journal entries.

## 3. Leaderboard filters staff at the source

**Today:** the app hides the class instructor and teaching assistants from the student leaderboard after the list arrives. A platform admin or another instructor who joins a class as a student would still appear.

**Change:** the leaderboard query itself leaves out the class owner, teaching assistants, instructor accounts and platform admins.

## Technical detail

```sql
-- 1. Typed gradebook marks
CREATE TABLE public.class_manual_grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_key text NOT NULL CHECK (item_key IN ('project1','project2','project3','project4','participation')),
  score numeric NOT NULL CHECK (score >= 0 AND score <= 100),
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, user_id, item_key)
);
CREATE INDEX class_manual_grades_user_idx ON public.class_manual_grades (user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_manual_grades TO authenticated;
GRANT ALL ON public.class_manual_grades TO service_role;
ALTER TABLE public.class_manual_grades ENABLE ROW LEVEL SECURITY;
-- SELECT: own marks, class owner, platform admin
-- INSERT / UPDATE / DELETE: class owner or platform admin only
-- updated_at trigger: set_updated_at()

-- 2. Guard result fields on bets (BEFORE UPDATE trigger):
--    callers other than the service role, the class owner or a platform admin
--    cannot change status, payout, stake, odds_decimal or potential_payout.

-- 3. class_leaderboard: same columns; members limited to member_role = 'student',
--    not the class owner, not an instructor account, not a platform admin.
```
