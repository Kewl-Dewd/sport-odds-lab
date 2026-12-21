// Weekly checks: short 5-question quizzes due in the weeks without a module
// quiz. Questions are Kurt's wording, kept exactly as written.
import { q, type QuizQuestion } from "./types";

export const WEEKLY_CHECK_SIZE = 5;
export const WEEKLY_CHECK_WEEKS = [3, 5, 6, 9, 11, 12];

/** Questions for each weekly check, keyed by week number. */
export const WEEKLY_CHECKS: Record<number, QuizQuestion[]> = {
  3: [
    q("Before 2021, what kind of sports bet could Canadians legally make through provincial lotteries?", ["Single-game bets", "Parlays only (bets on two or more games)", "No sports bets at all", "Any bet online"], 1, "The Criminal Code only allowed parlays until the 2021 change."),
    q("What did the 2021 change to the Criminal Code (Bill C-218) allow?", ["Betting on a single game, offered under provincial control", "Betting for anyone 16 or older", "Sportsbooks run by the federal government only", "Betting on amateur sport only"], 0, "It allowed single-event betting, and each province decides how to offer it."),
    q("Who decides how sports betting is offered in each province?", ["The NHL", "Each province", "The sportsbooks", "The United States"], 1, "Provinces conduct and manage gambling within their borders."),
    q("When did Ontario open its online market to private operators?", ["2015", "2019", "April 2022", "2025"], 2, "Ontario's open online market launched on April 4, 2022."),
    q("In Ontario, which body registers online operators and sets their rules?", ["iGaming Ontario", "The Alcohol and Gaming Commission of Ontario (AGCO)", "The sportsbooks themselves", "Each NHL team"], 1, "The AGCO is the regulator; iGaming Ontario manages the market."),
  ],
  5: [
    q("What are the decimal odds for -150?", ["1.50", "1.67", "2.50", "0.67"], 1, "1 + 100/150 = 1.67."),
    q("What is the implied chance of +120?", ["54.5%", "45.5%", "20%", "120%"], 1, "Decimal odds are 2.20, and 1 / 2.20 = 45.5%."),
    q("A team has a 72% chance to win a game with no ties. What is the other team's chance?", ["28%", "72%", "50%", "36%"], 0, "The chances add up to 100%."),
    q("The implied chances on both sides of a game add to 105%. What is the extra 5%?", ["The chance of a tie", "The sportsbook's built-in fee (the vig)", "A rounding error", "The home-field advantage"], 1, "Real chances add to 100%; the extra is the book's margin."),
    q("Two separate bets each have a 50% chance. What is the chance both win?", ["100%", "50%", "25%", "75%"], 2, "0.5 x 0.5 = 0.25."),
  ],
  6: [
    q("What is the handle?", ["The total amount of money bet", "The sportsbook's profit", "The biggest single bet", "The number of bettors"], 0, "Handle is all money bet, win or lose."),
    q("Equal money is bet on both sides of a -110 game. About what share does the book expect to keep?", ["0%", "About 4.5%", "10%", "50%"], 1, "With balanced money at -110, the book holds about 4.5% of the handle."),
    q("You bet the Oilers -1.5 on the puck line. What has to happen for you to win?", ["The Oilers win by any score", "The Oilers win by 2 or more goals", "The Oilers lose by 1", "The game goes to overtime"], 1, "-1.5 means the team must win by more than 1.5 goals."),
    q("You bet Over 5.5 goals. Which final score wins your bet?", ["3-2", "2-2", "4-2", "1-0"], 2, "You need 6 or more total goals; 4-2 has 6."),
    q("Most of the money in a game is on Team A. Which result is the book hoping for?", ["Team A wins", "Team B wins", "It doesn't care", "A tie"], 1, "If the less-bet side wins, the book keeps the larger pile of money."),
  ],
  9: [
    q("Your bankroll is $1,000 and your plan is to bet 2% per bet. How much is each stake?", ["$2", "$20", "$200", "$50"], 1, "2% of $1,000 is $20."),
    q("Three bettors have the same win rate. Who is most likely to go broke?", ["The one betting $10", "The one betting $50", "The one betting $250", "All the same"], 2, "Big stakes let a normal losing streak wipe out the bankroll."),
    q("What is the gambler's fallacy?", ["Believing a result is \"due\" because it hasn't happened lately", "Betting on your favourite team", "Setting a budget", "Converting odds incorrectly"], 0, "Independent events have no memory."),
    q("The Lower-Risk Gambling Guidelines suggest gambling no more than what share of household income before tax each month?", ["1%", "5%", "10%", "25%"], 0, "The guideline is no more than 1% a month."),
    q("Which of these is a warning sign of a gambling problem?", ["Setting a time limit", "Betting more to win back what you lost", "Taking a week off", "Writing journal entries"], 1, "Chasing losses is one of the clearest warning signs."),
  ],
  11: [
    q("A team has scored 98 goals and allowed 110. What is its goal differential?", ["-12", "+12", "208", "0.89"], 0, "98 - 110 = -12."),
    q("A team scored 90 goals in 30 games. How many goals per game is that?", ["2.5", "3.0", "30", "0.33"], 1, "90 / 30 = 3.0."),
    q("A team won 4 of its last 5 games. What is the best way to read this?", ["The team has clearly improved", "Five games is a small sample; check longer numbers too", "The team will lose next", "It proves the hot hand is real"], 1, "Even an average team wins 4 or 5 of 5 about 1 time in 5."),
    q("You are building a stats table to judge tonight's game. Which number should you leave out?", ["Goals against so far this season", "Home and away records", "The final score of tonight's game", "Goal differential"], 2, "Only use information you could know before the game starts."),
    q("Why should you write down where each stat came from?", ["It isn't necessary", "So you or others can check it and update it later", "To make the table longer", "Because the sportsbook asks for it"], 1, "Recording sources lets you check your work."),
  ],
  12: [
    q("You think a team has a 55% chance to win. What are fair American odds?", ["+122", "-122", "-155", "-55"], 1, "-(55 / 45) x 100 = -122."),
    q("What chance does +150 imply?", ["60%", "40%", "15%", "66.7%"], 1, "Decimal 2.50, and 1 / 2.50 = 40%."),
    q("Your fair price for a team is -150. The board offers -130. By your estimate, what is the board's price?", ["A good price, because it pays more than your fair price", "A poor price", "The same as your price", "Impossible to compare"], 0, "-130 risks less to win $100 than -150."),
    q("Your estimate is 62% and the board's fair chance is 55%. What is the gap?", ["-7 points", "+7 points", "117 points", "0"], 1, "62 - 55 = +7. You rate the team higher than the market."),
    q("Why is the market's price usually close to the true chance?", ["Sportsbooks know the results in advance", "It combines the information and opinions of many bettors and the book's own analysts", "It is set by the league", "It never changes"], 1, "Prices pull together what many people know."),
  ],
};

/** Quiz key used for a weekly check attempt. Never change: attempts reference it. */
export const weeklyCheckKey = (week: number) => `weekly:week-${week}`;

export function weeklyCheck(week: number): QuizQuestion[] {
  return (WEEKLY_CHECKS[week] ?? []).slice(0, WEEKLY_CHECK_SIZE);
}
