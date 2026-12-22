// 15-week course-in-a-box: course learning outcomes, weekly schedule with
// lecture slide outlines, and project rubrics. Built with backward design:
// outcomes -> assessments -> weekly activities.

export interface CourseOutcome { code: string; text: string; modules: number[] }

export const COURSE_OUTCOMES: CourseOutcome[] = [
  { code: "CLO1", text: "Explain the real-world risks of sports wagering and identify support resources in {province}.", modules: [1, 7] },
  { code: "CLO2", text: "Describe the legal, regulatory and commercial structure of sports wagering in Canada and {province}.", modules: [3] },
  { code: "CLO3", text: "Convert odds between formats and calculate implied probability, overround, no-vig probability and expected value.", modules: [2, 4] },
  { code: "CLO4", text: "Explain how a sportsbook earns its margin, and analyse handle, payouts and hold for a class book.", modules: [4, 5] },
  { code: "CLO5", text: "Compare your own picks with market prices using win rate, ROI and price movement.", modules: [5, 6] },
  { code: "CLO6", text: "Analyse how cognitive biases, product design and advertising shape wagering behaviour.", modules: [7] },
];

export interface CourseWeek {
  week: number;
  title: string;
  /** Curriculum topic key covered this week. */
  topicKey: string;
  lessons: string[];
  activity: string;
  assessment?: string;
  /** Topic key of the module quiz due this week. */
  moduleQuiz?: string;
  /** A 5-question weekly check is due this week. */
  weeklyCheck?: boolean;
  slides: string[];
}

export const COURSE_WEEKS: CourseWeek[] = [
  { week: 1, title: "Course launch and the real-world risks", topicKey: "responsible-play", lessons: ["rg-risks", "rg-warning-signs", "rg-reflection", "grading-process-over-profit"], activity: "Join the class, set personal limits, find support resources.", assessment: "Module 1 quiz", moduleQuiz: "responsible-play",
    slides: ["Welcome: a classroom sportsbook, simulated money only", "Course outcomes and how grading rewards analysis, not winnings", "Who is most at risk: young men 18–24", "The house edge at -110 in one picture", "Warning signs and how to talk to a friend", "Support in {province}: {helpline}, campus counselling", "Activity: write your personal limits", "How this course is graded: process over profit"] },
  { week: 2, title: "Using the app and your first bet", topicKey: "using-the-app", lessons: ["intro-welcome", "intro-tour", "app-markets", "app-slip", "app-portfolio", "app-journal", "intro-first-bet"], activity: "Place and journal your first bet.", assessment: "Module 2 quiz; first journal entry", moduleQuiz: "using-the-app",
    slides: ["Tour: Markets, My Bets, Journal, Learning, Leaderboard", "Reading the board: moneyline, spread, total", "The bet slip: stake, to win, total payout", "Why you decide your pick before you look at the price (anchoring)", "Bankroll, at risk and P&L", "What makes a gradeable journal entry", "Live demo: instructor places and journals a bet"] },
  { week: 3, title: "Canada's wagering industry", topicKey: "canadian-industry", lessons: ["single-event-wagering-in-canada-after-bill-c-218", "who-regulates-aglc-igaming-ontario-and-provincia", "operator-models-provincial-monopoly-private-lice", "case-ontario-open-market"], activity: "Classify sportsbooks you see advertised by operating model.", assessment: "Weekly check", weeklyCheck: true,
    slides: ["Before 2021: parlay-only provincial lotteries", "Bill C-218 and single-event wagering", "Regulator vs operator", "Three models: monopoly, licensed private, grey market", "Ontario 2022 and what it changed", "Discussion: can a province run and regulate gambling?", "Case: Ontario's open market since 2022", "Weekly check: Week 3 (5 questions)"] },
  { week: 4, title: "Following the money and provincial law", topicKey: "canadian-industry", lessons: ["leagues-teams-broadcasters-and-sportsbooks-follo", "ab-legal-basics", "ab-igaming-act", "ab-integrity-ads", "assignment-map-a-sport-organization-s-wagering-p"], activity: "Start the partnership map project.", assessment: "Project 1: Partnership map; Module 3 quiz", moduleQuiz: "canadian-industry",
    slides: ["Handle, GGR and where the money goes", "Leagues, data deals and sponsorships", "{province}: legal age {legal_age}, regulator {regulator}", "Case study: Alberta's 2026 open market", "Integrity rules and player protections", "Project 1 brief and rubric walkthrough"] },
  { week: 5, title: "Reading odds", topicKey: "how-betting-works", lessons: ["odds-formats", "implied-vig", "probability-basics", "lab-convert-prices-spreadsheet"], activity: "Convert ten prices and compute no-vig for three games.", assessment: "Weekly check", weeklyCheck: true,
    slides: ["American, decimal, fractional", "Favourites and underdogs", "Odds to implied probability", "Overround: why it sums past 100%", "No-vig probability step by step", "Practice with the Tools page", "Probability basics for bettors", "Lab: convert prices in a spreadsheet", "Weekly check: Week 5 (5 questions)"] },
  { week: 6, title: "How the book makes money", topicKey: "how-betting-works", lessons: ["how-the-book-earns", "bet-types", "reading-the-class-book", "case-lopsided-weekend"], activity: "Review the class Book summary together.", assessment: "Weekly check", weeklyCheck: true,
    slides: ["A balanced book locks in its margin", "Hold %: (handle − payouts) / handle", "Our class book: live prices, no line movement", "Moneyline, spread, totals, parlays", "Short-run swings vs long-run hold", "Live: this week's class book numbers", "Reading the class Book: handle and exposure", "Case: a lopsided weekend", "Weekly check: Week 6 (5 questions)"] },
  { week: 7, title: "Expected value and the house edge", topicKey: "how-betting-works", lessons: ["expected-value-hold-percentage-and-theoretical-r", "props-and-parlays-where-the-house-edge-grows", "lab-luck-vs-skill-simulator"], activity: "Compare 2-, 4- and 6-leg parlay edges with the parlay calculator.", assessment: "Module 4 quiz", moduleQuiz: "how-betting-works",
    slides: ["EV formula with a worked example", "EV is an average, not a promise", "Theoretical return to player", "Why props carry bigger margins", "Parlays: edges compound", "Same-game parlays and correlation", "Luck vs skill: simulating 1,000 bets"] },
  { week: 8, title: "Midterm: price a game", topicKey: "how-betting-works", lessons: ["betting-quiz", "midterm-review-odds-vig-ev", "practice-set-answer-key"], activity: "Price a game independently and compare with the market.", assessment: "Project 2: Price-a-game (midterm)",
    slides: ["From probability to fair odds", "Fair odds formulas for favourites and underdogs", "Comparing your price with no-vig", "What a meaningful gap looks like", "Project 2 brief and rubric", "Midterm review: odds, vig and expected value", "Practice set with answer key"] },
  { week: 9, title: "Staking and bankroll", topicKey: "strategy", lessons: ["bankroll-units", "lab-stake-size-going-broke", "chasing-losses-gamblers-fallacy", "limits-revisited-budgets-time"], activity: "Adopt a written staking rule.", assessment: "Weekly check", weeklyCheck: true,
    slides: ["Units and flat staking", "Risk of ruin in one chart", "Why big stakes fail even with an edge", "Activity: choose your rule", "Lab: stake size and going broke", "Chasing losses and the gambler's fallacy", "Limits revisited: budgets and time", "Weekly check: Week 9 (5 questions)"] },
  { week: 10, title: "Variance and why edges disappear", topicKey: "strategy", lessons: ["variance", "expected-value", "case-leicester-city-5000-to-1"], activity: "Analyse the leaderboard's Best Return % view for luck.", assessment: "Module 5 quiz", moduleQuiz: "strategy",
    slides: ["Variance and drawdowns", "Sample size: why 30 bets prove nothing", "Market efficiency", "Why a short winning run is not proof of skill", "Why books limit winners", "Case: Leicester City at 5,000 to 1"] },
  { week: 11, title: "Reading sports data", topicKey: "data-models", lessons: ["sourcing-and-preparing-sport-data", "reading-team-stats", "small-samples-and-streaks"], activity: "Build a clean team dataset in a spreadsheet.", assessment: "Weekly check", weeklyCheck: true,
    slides: ["Free sources: leagues, Sports-Reference, open datasets", "Cleaning: missing, duplicate, mislabelled", "Useful features: margin, rest, home", "Activity: build your dataset", "Reading team stats", "Small samples and streaks", "Weekly check: Week 11 (5 questions)"] },
  { week: 12, title: "Rating teams and fair prices", topicKey: "data-models", lessons: ["building-a-simple-rating-model", "comparing-your-model-to-the-market", "making-your-own-fair-price", "lab-your-price-vs-the-board"], activity: "Turn ratings into probabilities and compare with the market.", assessment: "Weekly check", weeklyCheck: true,
    slides: ["Ratings from scoring margin", "Home advantage", "A rating from win percentage", "Your rating vs the no-vig market", "When is a gap meaningful?", "Making your own fair price", "Lab: your price vs the board", "Weekly check: Week 12 (5 questions)"] },
  { week: 13, title: "Why prices change and checking your picks", topicKey: "data-models", lessons: ["line-movement", "why-models-fail-sample-size-overfitting-and-vari", "checking-your-picks-reason-not-result"], activity: "Find three games whose price changed this week and give the reason for each.", assessment: "Module 6 quiz", moduleQuiz: "data-models",
    slides: ["Why lines move", "Injuries, lineups and news", "Where the money goes", "Reading too much into a few games", "Testing your price on new games", "Checking your picks: grade the reason, not the result"] },
  { week: 14, title: "Bias and advertising", topicKey: "bias-advertising-support", lessons: ["bias", "cognitive-biases-in-wagering-decisions", "advertising-standards-in-canada-and-how-ads-shap", "ad-teardown-lab"], activity: "Ad analysis in small groups.", assessment: "Module 7 quiz", moduleQuiz: "bias-advertising-support",
    slides: ["Tilt, recency, favourite-longshot", "Gambler's fallacy, confirmation, illusion of control", "How product design uses bias", "Canadian ad standards", "Ad teardown lab: sportsbook advertising"] },
  { week: 15, title: "Support, reflection and final", topicKey: "bias-advertising-support", lessons: ["risk-indicators-among-post-secondary-students", "responsible-gambling-tools-what-operators-and-re", "support-and-referral-pathways-in-alberta", "assignment-model-vs-market-report", "project-4-journal-portfolio", "course-wrap-up-and-reflection"], activity: "Present odds and market report findings and a short reflection.", assessment: "Project 3: Odds and market report; Project 4: Journal portfolio",
    slides: ["Students and risk", "Tools that operators and regulators offer", "Support in {province}: {helpline}", "What the class book earned this term", "How the class did against the prices", "What we learned about beating markets", "Final report expectations", "Course reflection", "Project 4: journal portfolio", "Course wrap-up and reflection"] },
];

export interface Rubric { key: string; title: string; /** Gradebook part this rubric marks; its weight comes from the class grading scheme. */ item: "project1" | "project2" | "project3" | "project4"; criteria: { name: string; levels: [string, string, string, string] }[] }

export const RUBRIC_LEVELS = ["Excellent (4)", "Proficient (3)", "Developing (2)", "Beginning (1)"];

export const RUBRICS: Rubric[] = [
  { key: "partnership-map", title: "Project 1: Partnership map (Week 4)", item: "project1", criteria: [
    { name: "Accuracy", levels: ["All partners and deal terms correct and current", "Minor errors", "Several errors or outdated", "Mostly inaccurate"] },
    { name: "Completeness", levels: ["Covers sponsors, data, media and league deals", "Covers most deal types", "Covers one or two", "Logos only"] },
    { name: "Analysis of trade-offs", levels: ["Weighs revenue vs reputational and harm risks with evidence", "Identifies trade-offs with some evidence", "Lists risks without analysis", "No analysis"] },
    { name: "Sources", levels: ["Credible, cited throughout", "Mostly credible and cited", "Few or weak sources", "None"] },
  ] },
  { key: "price-a-game", title: "Project 2: Price-a-game (Midterm, Week 8)", item: "project2", criteria: [
    { name: "Probability estimate", levels: ["Clear, evidence-based estimate with stated assumptions", "Reasonable estimate, some evidence", "Estimate with little reasoning", "No justification"] },
    { name: "Odds conversion", levels: ["Fair odds, implied and no-vig all correct", "One small error", "Several errors", "Incorrect method"] },
    { name: "Market comparison", levels: ["Explains the gap and judges whether it is noise", "Explains the gap", "States the gap only", "No comparison"] },
    { name: "Communication", levels: ["Clear, concise, well organised", "Mostly clear", "Hard to follow", "Unclear"] },
  ] },
  { key: "model-vs-market", title: "Project 3: Odds and market report (Final, Week 15)", item: "project3", criteria: [
    { name: "Method", levels: ["Clear way of choosing bets, written down before betting", "Clear method with minor gaps", "Method vague or written afterwards", "No method described"] },
    { name: "Evaluation", levels: ["Uses win rate, ROI and price comparison correctly", "Uses two measures correctly", "Uses profit only", "No evaluation"] },
    { name: "Interpretation", levels: ["Separates skill from variance; honest limitations", "Some discussion of variance", "Over-claims from small sample", "No interpretation"] },
    { name: "Reflection and next steps", levels: ["Specific, actionable improvements", "General improvements", "Vague", "None"] },
  ] },
  { key: "journal-portfolio", title: "Project 4: Journal portfolio (Week 15)", item: "project4", criteria: [
    { name: "Consistency", levels: ["Every bet journaled", "Most bets (75%+)", "About half", "Few or none"] },
    { name: "Quality of reasoning", levels: ["Specific evidence on nearly every entry", "Evidence on most", "Mostly opinion", "No reasons given"] },
    { name: "Process vs outcome", levels: ["Regularly judges process separately from results", "Sometimes", "Rarely", "Never"] },
    { name: "Responsible-play awareness", levels: ["Tracks limits and reflects on behaviour", "Mentions limits", "Little awareness", "None"] },
  ] },
];
