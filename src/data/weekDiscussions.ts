// Closing slides for each week's outline: a group discussion question and the
// instructor's debrief. Kurt's wording, kept exactly as written.
export interface WeekDiscussion { discussion: string; debrief: string }

export const WEEK_DISCUSSIONS: Record<number, WeekDiscussion> = {
  1: {
    discussion: "Two classmates each bet $10. One researched the game and lost; the other picked a team for its jerseys and won. Who made the better decision, and how should a course grade them?",
    debrief: "The researcher made the better decision. Judging by the result is outcome bias. Over a few bets luck dominates, so the course grades reasoning, quizzes and projects, not profit.",
  },
  2: {
    discussion: "You have $1,000 of virtual money. What rules will you set for yourself before your first bet, and why?",
    debrief: "Good answers include a stake size (such as $10 to $20), a reason written for every bet, a limit on bets per week, and no raising stakes after a loss. Link back to the Week 1 personal limits.",
  },
  3: {
    discussion: "Should provinces run online betting themselves, or let private companies compete like Ontario? Give one benefit and one risk of each.",
    debrief: "Province-run: more control and money for public services, but fewer choices may push some people to offshore sites. Open market: brings offshore betting into a regulated system with tax revenue, but brings more brands and more ads. There is no single right answer; strong answers weigh both.",
  },
  4: {
    discussion: "Leagues and broadcasters earn money from betting partners. Does that create a conflict of interest?",
    debrief: "Yes, it can: partners may push more betting content, and integrity matters because betting gives people a reason to fix games. Safeguards include integrity monitoring, rules for players and officials, and limits on ads. Strong answers name a specific partnership and a specific safeguard.",
  },
  5: {
    discussion: "A game is priced Calgary +130 and Edmonton -150. What does the board think each team's chance is, and where is the sportsbook's fee?",
    debrief: "Calgary 43.5% implied, Edmonton 60.0% implied, total 103.5%. The extra 3.5% is the vig. Fair chances are about 42% and 58%.",
  },
  6: {
    discussion: "You run the class book and 80% of the money is on the home team. What do you do?",
    debrief: "Move the price to make the away side more attractive, lower bet limits on the home side, or accept the risk. A balanced book wins about 4.5% at -110 whatever happens; a lopsided book is gambling on the result.",
  },
  7: {
    discussion: "A friend has won 7 of their last 10 bets and says they've \"figured it out.\" What would you tell them?",
    debrief: "Over 10 bets, luck dominates. About 1 in 3 people with no skill are ahead after 50 bets at -110. It takes hundreds of bets to show real skill, and the fee is charged every time.",
  },
  8: {
    discussion: "Two teams are priced -200 and +175. Work out the fair chances and say whether a $20 bet on +175 is a good bet if those fair chances are right.",
    debrief: "Implied 66.7% and 36.4%, total 103.1%. Fair 64.7% and 35.3%. EV of $20 on +175 = (0.353 x $35) - (0.647 x $20), about -$0.58. If the fair chances are right, it's a losing bet on average.",
  },
  9: {
    discussion: "After losing four bets in a row, a classmate wants to double their next stake to \"get back to even.\" What would you say?",
    debrief: "Each bet is independent; a win is never \"due.\" Doubling after losses is chasing, a key warning sign, and the doubling system can wipe out a bankroll in one bad streak. Stick to the stake plan, take a break, and revisit your limits.",
  },
  10: {
    discussion: "Leicester City won the Premier League at 5,000 to 1. Does that mean betting on long shots is smart?",
    debrief: "No. One rare event doesn't show a price was wrong. Over time, long-shot bets lose a bigger share of money than bets on favourites (the favourite-longshot bias), and we hear about the winners, not the thousands that lost.",
  },
  11: {
    discussion: "A team has won 5 straight. What would you check before believing it has really improved?",
    debrief: "Check season goal differential, home and away splits, schedule strength and real changes like injuries or a new goalie. An average team wins 4 or 5 of 5 about 1 time in 5 by luck.",
  },
  12: {
    discussion: "Your fair price for a team is -163 and the board says -140. Should you bet? What else should you consider?",
    debrief: "By your estimate the board pays more than fair, but the market combines many people's information and is usually closer to right. Check news and your own bias first, bet small if at all, and write the reason in your journal.",
  },
  13: {
    discussion: "Which is worse for a bettor in the long run: a well-researched bet that loses, or a careless bet that wins?",
    debrief: "The careless win (dumb luck), because it rewards a poor process and tempts you to repeat it. Review bets by the four questions: reason, checkable information, price, and your own rules.",
  },
  14: {
    discussion: "Pick a sportsbook ad you've seen. Which thinking trap does it use, and who might it reach?",
    debrief: "Common traps: fear of missing out, overconfidence, illusion of control, and bonus offers that hide play-through requirements. Strong answers connect the ad to a specific rule, such as Ontario's ban on athletes in ads or on public bonus advertising.",
  },
  15: {
    discussion: "The class book finished ahead even though some students made money. Explain why using ideas from this course.",
    debrief: "The fee is charged on every bet and adds up over hundreds of bets, while luck evens out across students. The book needs volume and balance, not good picks. Individual winners were mostly lucky over a short term.",
  },
};
