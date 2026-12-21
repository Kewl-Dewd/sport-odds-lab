# Sitewide editorial redesign

- [x] Extend the homepage palette, typography, texture, and shadows into the global design tokens.
- [x] Restyle the shared navigation, mobile tabs, footer, buttons, cards, forms, tables, and dialogs.
- [x] Bring the sign-in and instructor-facing public pages into the same editorial layout language.
- [x] Check desktop and mobile pages, interactions, console errors, and the production build.

# Student account access

- [x] Add a student trial/access badge to desktop and mobile navigation.
- [x] Add “My Account & Access” above sign out in the mobile menu.
- [x] Align the account page and payment setup with $35 USD student access.
- [x] Verify the student account flow on desktop and mobile.

# Editable student course library

- [x] Confirm how assigned lessons differ from the full 15-week course kit.
- [x] Give every student the full 15-week course by default, including students who have not joined a class.
- [x] Give every instructor the full 15-week setup by default, including future sign-ups and Kurt's instructor view.
- [x] Let instructors move unchanged lessons between the student course and a restore library; no lesson-text editing.
- [x] Keep instructor-only teaching notes and answer keys out of the student view.
- [x] Verify instructor visibility controls, hide/restore, and student visibility on desktop and mobile.
- [x] Learning page as one 15-week LMS shell (weeks hold lessons, quizzes, due work; syllabus panel)

# Licensing for any college or university

- [x] Remove institution and course names from lessons, quizzes, course kit, support page and email samples.
- [x] Province table (all 13, every row "to verify") and lesson placeholders with safe fallbacks.
- [x] Alberta-only wording in general lessons replaced with Canadian context.
- [x] Sources check for NonCommercial licences (none found).
- [ ] Class settings fields and form — waits on Kurt approving the data changes.
- [ ] Institutions and the Institution admin role — waits on the same approval.
- [ ] Remove the "SPM2020" example text on the join/create class screens — waits on permission to edit the protected class screens.
- [ ] Syllabus and course kit print with the chosen class's settings — after class settings exist.
- [ ] Turn on each province's details once Kurt confirms its row.

# Bet data and money math

- [x] One shared balance calculation on Dashboard, market page, Portfolio, Leaderboard, Class Board, Student progress and Book.
- [x] Hourly settlement job (final scores, nightly sweep, void after 7 days) and instructor "Settle or void" on the Book ledger.
- [x] Old prediction-market bets converted to sportsbook bets at decimal odds.
- [x] American odds derived from decimal odds; "Implied" and "Fair (no-vig)" on the market page.
- [x] Leaderboard ROI and Profit/Bet on settled bets only; Class Rank from the leaderboard; instructor seats not ranked.
- [x] Book shows student names; ledger Student column filled; space in "Under 5.5 total".
- [ ] Stop students editing their own bet results, and filter staff from the leaderboard in the database — waits on Kurt approving the data changes.

# Introductory level

- [x] Removed the Calibration page, Brier and CLV from menus, student pages, contests, the Gradebook and exports.
- [x] Journal keeps Confidence 1-5 and rationale; dialog closes with a toast on save.
- [x] Portfolio charts, stats tabs and Export CSV work from the first saved bet.
- [x] Responsible-play gate on every bet path, with a market-page banner; instructors and admins exempt.
- [x] Reflections no longer complete acknowledgment-required lessons.
- [x] Class settings enforced: journal rationale, max stake, max bets per day, allowed sports, betting windows.
- [ ] Gradebook Project 1-4 and Participation columns — built, hidden until Kurt approves the marks table.
- [ ] Forecast box on the bet slip — waits on Kurt choosing keep or remove.

# Course structure (weeks, quizzes, grading scheme)

- [x] Week is the unit on Learning, Dashboard "Assigned learning" and instructor Coursework; module number shown as a tag.
- [x] Module quizzes sit in the week they are due (Module 4 in Week 7, Module 6 in Week 13); empty 5-question weekly check slots in Weeks 3, 5, 6, 9, 11, 12.
- [x] Risk, tools and support lessons moved to Week 15; Weeks 14 and 15 renamed; support lesson renamed.
- [x] CLV, Kelly, Elo and formula wording rewritten in plain words; "Odds and market report" replaces "Model-vs-market report".
- [x] New default grading scheme shown on Learning, Course kit, For Instructors and Gradebook.
- [x] Content fixes: Canadian statistics in Week 1, 4.5% hold, Best Return %, 750-1,000 word report, time estimates.
- [x] Bet simulator on the Tools page.
- [ ] Save a class's own weights — waits on Kurt approving the grading-scheme data change.
- [x] Weekly check questions for Weeks 3, 5, 6, 9, 11 and 12, word for word; they count toward the Weekly checks grade part.
- [x] Items 1 to 21 added word for word (Weeks 1, 3 and 5 to 15); practice set uses "Show answer" buttons.
- [ ] Further new lessons — Kurt sends them, written in full, in later prompts.
- [ ] Project hand-in (text or file, with journal CSV) — waits on Kurt approving the hand-in data change.
- [ ] Journal page Export button (Project 4 tells students to use it) — waits on Kurt allowing an edit to the protected Journal screen.
- [ ] Class Board money per game and side (Week 6 "Reading the class Book" asks for it) — not built; flagged to Kurt.
