import { describe, expect, it } from "vitest";
import { LESSON_DESIGN, moduleQuiz, scoreQuiz } from "@/data/lessonDesign";
import { COURSE_WEEKS } from "@/data/courseKit";
import { WEEK_DISCUSSIONS } from "@/data/weekDiscussions";
import { findCurriculumModule } from "@/data/curriculum";
import { courseModuleNumber, courseTopicForLesson, courseWeekForLesson, formatMinutes, FULL_COURSE_ENTRIES, isCourseLessonVisible, missingCourseEntries } from "./defaultCourse";
import { WEEKLY_CHECK_SIZE, WEEKLY_CHECK_WEEKS, weeklyCheck } from "@/data/lessonDesign/weeklyChecks";

describe("default 15-week course", () => {
  it("contains exactly 15 weeks and every scheduled lesson exists", () => {
    expect(COURSE_WEEKS.map((week) => week.week)).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
    const keys = new Set(FULL_COURSE_ENTRIES.map(({ module }) => module.key));
    for (const week of COURSE_WEEKS) {
      for (const key of week.lessons) expect(keys.has(key), `${week.title}: ${key}`).toBe(true);
    }
  });

  it("gives a new class every built-in lesson", () => {
    expect(missingCourseEntries([]).map(({ module }) => module.key)).toEqual(
      FULL_COURSE_ENTRIES.map(({ module }) => module.key),
    );
  });

  it("fills only missing lessons and preserves existing rows", () => {
    const firstFive = FULL_COURSE_ENTRIES.slice(0, 5);
    const existing = firstFive.map(({ module }) => ({ curriculum_key: module.key }));
    const missing = missingCourseEntries(existing);
    expect(missing).toHaveLength(FULL_COURSE_ENTRIES.length - 5);
    expect(missing.some(({ module }) => firstFive.some((item) => item.module.key === module.key))).toBe(false);
  });

  it("shows lessons by default and respects an instructor-hidden row", () => {
    expect(isCourseLessonVisible(undefined)).toBe(true);
    expect(isCourseLessonVisible({ is_published: true })).toBe(true);
    expect(isCourseLessonVisible({ is_published: false })).toBe(false);
  });

  it("maps the Week 6 and Week 7 lessons to their scheduled weeks", () => {
    expect(courseWeekForLesson("how-the-book-earns")).toBe(6);
    expect(courseWeekForLesson("expected-value-hold-percentage-and-theoretical-r")).toBe(7);
  });

  it("uses stable lesson keys instead of legacy topic labels", () => {
    expect(courseTopicForLesson("line-movement")).toBe("data-models");
    expect(courseTopicForLesson("bias")).toBe("bias-advertising-support");
  });

  it("puts each module quiz in the week it is due", () => {
    const due = Object.fromEntries(COURSE_WEEKS.filter((w) => w.moduleQuiz).map((w) => [w.moduleQuiz, w.week]));
    expect(due).toEqual({
      "responsible-play": 1, "using-the-app": 2, "canadian-industry": 4, "how-betting-works": 7,
      strategy: 10, "data-models": 13, "bias-advertising-support": 14,
    });
  });

  it("has a 5-question weekly check slot in Weeks 3, 5, 6, 9, 11 and 12", () => {
    expect(COURSE_WEEKS.filter((w) => w.weeklyCheck).map((w) => w.week)).toEqual(WEEKLY_CHECK_WEEKS);
    expect(WEEKLY_CHECK_WEEKS).toEqual([3, 5, 6, 9, 11, 12]);
    expect(WEEKLY_CHECK_SIZE).toBe(5);
  });

  it("ends every week's slide outline with a group discussion and a debrief", () => {
    for (const w of COURSE_WEEKS) {
      expect(WEEK_DISCUSSIONS[w.week].discussion.length).toBeGreaterThan(0);
      expect(WEEK_DISCUSSIONS[w.week].debrief.length).toBeGreaterThan(0);
    }
    expect(Object.keys(WEEK_DISCUSSIONS)).toHaveLength(15);
    expect(WEEK_DISCUSSIONS[5].debrief).toBe("Calgary 43.5% implied, Edmonton 60.0% implied, total 103.5%. The extra 3.5% is the vig. Fair chances are about 42% and 58%.");
    expect(WEEK_DISCUSSIONS[15].discussion).toBe("The class book finished ahead even though some students made money. Explain why using ideas from this course.");
  });

  it("lists the added lessons and weekly checks in their week's slide outline", () => {
    for (const key of ["grading-process-over-profit", "case-ontario-open-market", "lab-luck-vs-skill-simulator", "practice-set-answer-key", "limits-revisited-budgets-time", "ad-teardown-lab", "project-4-journal-portfolio"]) {
      const week = COURSE_WEEKS.find((w) => w.lessons.includes(key))!;
      expect(week.slides).toContain(findCurriculumModule(key)!.title);
    }
    for (const w of COURSE_WEEKS.filter((x) => x.weeklyCheck)) expect(w.slides).toContain(`Weekly check: Week ${w.week} (5 questions)`);
  });

  it("fills every weekly check with five marked questions and an explanation", () => {
    for (const week of WEEKLY_CHECK_WEEKS) {
      const qs = weeklyCheck(week);
      expect(qs).toHaveLength(5);
      for (const qq of qs) {
        expect(qq.options).toHaveLength(4);
        expect(qq.answer).not.toBeNull();
        expect(qq.why.length).toBeGreaterThan(0);
      }
    }
    const marked = (week: number) => weeklyCheck(week).map((qq) => qq.options[qq.answer!]);
    expect(marked(3)).toEqual(["Parlays only (bets on two or more games)", "Betting on a single game, offered under provincial control", "Each province", "April 2022", "The Alcohol and Gaming Commission of Ontario (AGCO)"]);
    expect(marked(5)).toEqual(["1.67", "45.5%", "28%", "The sportsbook's built-in fee (the vig)", "25%"]);
    expect(marked(6)).toEqual(["The total amount of money bet", "About 4.5%", "The Oilers win by 2 or more goals", "4-2", "Team B wins"]);
    expect(marked(9)).toEqual(["$20", "The one betting $250", "Believing a result is \"due\" because it hasn't happened lately", "1%", "Betting more to win back what you lost"]);
    expect(marked(11)).toEqual(["-12", "3.0", "Five games is a small sample; check longer numbers too", "The final score of tonight's game", "So you or others can check it and update it later"]);
    expect(marked(12)).toEqual(["-122", "40%", "A good price, because it pays more than your fair price", "+7 points", "It combines the information and opinions of many bettors and the book's own analysts"]);
  });

  it("moves the risk, tools and support lessons to Week 15", () => {
    for (const key of ["risk-indicators-among-post-secondary-students", "responsible-gambling-tools-what-operators-and-re", "support-and-referral-pathways-in-alberta"]) {
      expect(courseWeekForLesson(key)).toBe(15);
    }
    expect(COURSE_WEEKS[13].title).toBe("Bias and advertising");
    expect(COURSE_WEEKS[14].title).toBe("Support, reflection and final");
  });

  it("tags lessons with their module number and shows long assignments in hours", () => {
    expect(courseModuleNumber("rg-risks")).toBe(1);
    expect(courseModuleNumber("line-movement")).toBe(6);
    expect(formatMinutes(90)).toBe("90 min");
    expect(formatMinutes(180)).toBe("3 hrs");
  });
});

describe("lessons added to Weeks 1, 3 and 5 to 15", () => {
  const placed: Record<string, [week: number, module: number, minutes: number]> = {
    "grading-process-over-profit": [1, 1, 10],
    "case-ontario-open-market": [3, 3, 15],
    "probability-basics": [5, 4, 10],
    "lab-convert-prices-spreadsheet": [5, 4, 30],
    "reading-the-class-book": [6, 4, 10],
    "case-lopsided-weekend": [6, 4, 15],
    "lab-luck-vs-skill-simulator": [7, 4, 20],
    "midterm-review-odds-vig-ev": [8, 4, 15],
    "practice-set-answer-key": [8, 4, 30],
    "lab-stake-size-going-broke": [9, 5, 20],
    "chasing-losses-gamblers-fallacy": [9, 5, 10],
    "limits-revisited-budgets-time": [9, 5, 10],
    "case-leicester-city-5000-to-1": [10, 5, 15],
    "reading-team-stats": [11, 6, 15],
    "small-samples-and-streaks": [11, 6, 10],
    "making-your-own-fair-price": [12, 6, 15],
    "lab-your-price-vs-the-board": [12, 6, 30],
    "checking-your-picks-reason-not-result": [13, 6, 15],
    "ad-teardown-lab": [14, 7, 45],
    "project-4-journal-portfolio": [15, 7, 120],
    "course-wrap-up-and-reflection": [15, 7, 15],
  };

  it("sit after the week's existing items with the right module tag and time", () => {
    for (const [key, [week, module, minutes]] of Object.entries(placed)) {
      expect(courseWeekForLesson(key), key).toBe(week);
      expect(courseModuleNumber(key), key).toBe(module);
      expect(FULL_COURSE_ENTRIES.find((e) => e.module.key === key)?.module.minutes, key).toBe(minutes);
    }
    expect(COURSE_WEEKS[0].lessons.at(-1)).toBe("grading-process-over-profit");
    expect(COURSE_WEEKS[2].lessons.at(-1)).toBe("case-ontario-open-market");
    expect(COURSE_WEEKS[4].lessons.slice(-2)).toEqual(["probability-basics", "lab-convert-prices-spreadsheet"]);
    expect(COURSE_WEEKS[5].lessons.slice(-2)).toEqual(["reading-the-class-book", "case-lopsided-weekend"]);
    expect(COURSE_WEEKS[6].lessons.at(-1)).toBe("lab-luck-vs-skill-simulator");
    expect(COURSE_WEEKS[7].lessons.slice(-2)).toEqual(["midterm-review-odds-vig-ev", "practice-set-answer-key"]);
    expect(COURSE_WEEKS[9].lessons.at(-1)).toBe("case-leicester-city-5000-to-1");
    expect(COURSE_WEEKS[10].lessons.slice(-2)).toEqual(["reading-team-stats", "small-samples-and-streaks"]);
    expect(COURSE_WEEKS[11].lessons.slice(-2)).toEqual(["making-your-own-fair-price", "lab-your-price-vs-the-board"]);
    expect(COURSE_WEEKS[12].lessons.at(-1)).toBe("checking-your-picks-reason-not-result");
    expect(COURSE_WEEKS[13].lessons.at(-1)).toBe("ad-teardown-lab");
    expect(COURSE_WEEKS[14].lessons.slice(-2)).toEqual(["project-4-journal-portfolio", "course-wrap-up-and-reflection"]);
    expect(COURSE_WEEKS[8].lessons.slice(-3)).toEqual(["lab-stake-size-going-broke", "chasing-losses-gamblers-fallacy", "limits-revisited-budgets-time"]);
  });

  it("each has three objectives and a 3-question check with the marked answer", () => {
    const answers: Record<string, string[]> = {
      "grading-process-over-profit": ["Nothing; profit is not part of the grade", "Judging a decision only by how it turned out", "Over a small number of bets, luck matters much more than skill"],
      "case-ontario-open-market": ["Registers operators and sets the rules they follow", "A star player with a deal with the betting company, saying \"bet with us\"", "19"],
      "probability-basics": ["65%", "12.5%", "If the game could be played 100 times, it would win about 70"],
      "lab-convert-prices-spreadsheet": ["2.50", "The sportsbook's built-in fee (the vig)", "50%"],
      "reading-the-class-book": ["$500", "4.5%", "The book collects its fee no matter who wins"],
      "case-lopsided-weekend": ["Losing bets cover the winners' profits, with the vig left over", "Ottawa wins", "Toronto -110 to Toronto -130, and Ottawa to +110"],
      "lab-luck-vs-skill-simulator": ["About 52.4%", "Luck: over 50 bets, many unskilled bettors end up ahead", "The more times you repeat something random, the closer the overall result gets to the true average"],
      "midterm-review-odds-vig-ev": ["Risk $100 to win $200", "25%", "If you made this bet many times, you would lose about 50 cents per bet on average"],
      "practice-set-answer-key": [null, null, "False"],
      "lab-stake-size-going-broke": ["The one with the biggest stake", "More likely than not (about 8 in 10)", "Set a bankroll you can afford to lose and bet a small amount each time"],
      "chasing-losses-gamblers-fallacy": ["50%", "Doubling your stake after three losses to win the money back", "$310"],
      "limits-revisited-budgets-time": ["4", "$50", "People with a personal or family history of gambling problems"],
      "case-leicester-city-5000-to-1": ["About 0.02%", "A very unlikely event happened; one result alone can't prove the price was wrong", "Bettors tend to pay too much for long shots, so long-shot bets lose more over time"],
      "reading-team-stats": ["+20", "A team can win close games by luck, but goal differential shows how much better it really plays", "Its away record suggests it struggles on the road"],
      "making-your-own-fair-price": ["-150", "The board pays more than your fair price, so it looks like a good price to you", "Check what you might be missing, because the market is usually closer to right"],
      "lab-your-price-vs-the-board": ["+150", "You may be overconfident in the teams you like", "Five games is far too few to separate skill from luck"],
      "checking-your-picks-reason-not-result": ["Bad luck", "It rewards a poor decision, so you're tempted to repeat it", "\"Their goal differential is +20 and the other team's starting goalie is injured\""],
      "ad-teardown-lab": ["$500", "No", "Who might it reach?"],
      "project-4-journal-portfolio": ["No, only your reasoning and reflection are marked", "Yes, if the reasoning was strong", "Say so honestly in your project"],
      "course-wrap-up-and-reflection": ["The built-in fee is charged on every bet, and luck evens out across many bets", "Luck rules the short run", "{helpline} or your school's counselling service, at no cost"],
      "small-samples-and-streaks": ["About 19%", "Expecting small samples to look like the long run and reading meaning into chance patterns", "Check longer-term numbers and look for a real reason, like a returning player"],
    };
    for (const [key, expected] of Object.entries(answers)) {
      const design = LESSON_DESIGN[key];
      expect(design.objectives.length, key).toBeGreaterThanOrEqual(2);
      expect(design.quiz.map((qq) => (qq.answer === null ? null : qq.options[qq.answer])), key).toEqual(expected);
    }
  });

  it("counts a self-check question with no marked answer as right once it is answered", () => {
    const quiz = LESSON_DESIGN["practice-set-answer-key"].quiz;
    expect(scoreQuiz(quiz, [3, 0, 1]).correct).toBe(3);
    expect(scoreQuiz(quiz, [0, 2, 0]).correct).toBe(2);
    expect(scoreQuiz(quiz, [null, null, 1]).correct).toBe(1);
  });

  it("makes Project 4 an assignment marked in the Project 4 gradebook column", () => {
    const project = FULL_COURSE_ENTRIES.find((e) => e.module.key === "project-4-journal-portfolio")!.module;
    expect(project.kind).toBe("assignment");
    expect(project.gradebookItem).toBe("project4");
    expect(formatMinutes(project.minutes)).toBe("2 hrs");
  });

  it("leaves the module quizzes as they were", () => {
    const added = Object.keys(placed).flatMap((key) => LESSON_DESIGN[key].quiz.map((qq) => qq.q));
    for (const topic of ["responsible-play", "canadian-industry", "how-betting-works", "strategy", "data-models", "bias-advertising-support"]) {
      expect(moduleQuiz(topic).some((qq) => added.includes(qq.q)), topic).toBe(false);
    }
  });
});
