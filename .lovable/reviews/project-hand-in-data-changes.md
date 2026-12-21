# Project hand-in: proposed data change

Nothing here has been applied. Today a student can only type into the Reflection box of a lesson; there is no place to hand in a project as text or a file.

## What students and instructors would get

- On each project (Project 1 to 4) a "Hand in" box: type or paste the work, attach files (for Project 4, the journal CSV export), and hand in again before the due date to replace it.
- The instructor sees each student's hand-in beside the project's Gradebook column and can open the files.
- A student sees only their own hand-ins; an instructor sees only those of their own classes.

## New table `class_assignment_submissions`

| Column | Type | Notes |
|---|---|---|
| id | uuid | primary key |
| class_id | uuid | the class |
| lesson_id | uuid | the project item in that class |
| user_id | uuid | the student |
| body | text | typed or pasted work, may be empty when files are attached |
| files | jsonb | list of attached files: name, size, storage path |
| submitted_at | timestamptz | last hand-in time |

One row per student per project (unique on lesson_id + user_id).

Access rules (row-level security):
- Student: read, add and replace their own row, only for a class they belong to.
- Instructor (class owner) and platform admin: read rows of their classes.
- Nobody else.

## New private file store `assignment-submissions`

- Not public. Files sit under `<class>/<project>/<student>/<file name>`.
- A student can add and read only files in their own folder; the class instructor can read the files of their class.
- Limit: 10 MB per file; PDF, Word, text, CSV and image files.

## Not changed

- No existing table, column or policy is edited.
- Marks still go in the Gradebook's project columns (the separate "Gradebook data" change).
