# Data changes for the Gradebook: review before I apply

Nothing below has been applied. No existing class, student, bet or mark is changed or removed.

## 1. Grading scheme saved per class (new)

One new optional field on each class that holds its assessment weights. While it is empty the class uses the course defaults:

| Part | Default |
|---|---|
| Module quizzes (7) | 15% |
| Weekly checks (6) | 5% |
| Lesson completion and reflections | 15% |
| Project 1: Partnership map | 10% |
| Project 2: Price-a-game | 15% |
| Project 3: Odds and market report | 20% |
| Project 4: Journal portfolio | 15% |
| Participation | 5% |

Until this is applied, you can still change the weights in the Gradebook for a download, but they return to the defaults when you leave the page, and the syllabus pages show the defaults.

Only the class's instructor (or you, as platform admin) can change it, as with every other class setting today.

## 2. Typed marks for Project 1–4 and Participation (already proposed)

A new list of marks, one per student per item, each 0–100. Students can see only their own marks; only the class's instructor or a platform admin can enter or change them. The Gradebook columns for these are built and appear as soon as this exists.

## Technical details

```sql
-- 1. Per-class grading scheme
ALTER TABLE public.classes ADD COLUMN grade_weights jsonb;
-- nullable; keys: quizzes, weeklyChecks, lessons, project1..project4, participation
-- existing class policies already limit updates to the owner / platform admin

-- 2. Typed gradebook marks (unchanged from the earlier proposal)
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
-- row-level security on; SELECT: own marks, class owner, platform admin;
-- INSERT / UPDATE / DELETE: class owner or platform admin only
```
