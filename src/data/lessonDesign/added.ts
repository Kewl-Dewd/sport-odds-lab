// Objectives, app task, 3-question check and reflection for the lessons in
// src/data/addedLessons.ts, pasted in as Kurt wrote them. These checks stay out
// of the module quizzes (inModuleQuiz: false).
import type { LessonDesign } from "./types";

export const ADDED: Record<string, LessonDesign> = {
  "grading-process-over-profit": {
    "objectives": [
      "Find how your grade is split up on the Learning page.",
      "Explain why winning bets in the app does not raise your grade.",
      "Tell the difference between a good decision and a lucky result."
    ],
    "task": "Open the Learning page and find the grade breakdown in the syllabus. Write down the two parts that are worth the most. Then open your Journal and look at the fields you fill in for each bet.",
    "reflection": "Think of a time a decision you made turned out badly even though you thought it through (or turned out well even though you didn't). Was it a good decision? Explain in 3 to 5 sentences.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "Jordan finishes the term with $1,400 of virtual money from a $1,000 start. What does that do to Jordan's grade?",
        "options": [
          "Adds 40% to the final grade",
          "Adds a bonus to the participation mark",
          "Nothing; profit is not part of the grade",
          "Replaces one quiz mark"
        ],
        "answer": 2,
        "why": "Profit is never graded. Over a short term, profit mostly reflects luck."
      },
      {
        "q": "What is outcome bias?",
        "options": [
          "Betting more after a win",
          "Judging a decision only by how it turned out",
          "Picking the team you like",
          "Ignoring the odds"
        ],
        "answer": 1,
        "why": "A decision can be good and still lose, or poor and still win. Outcome bias judges only the result."
      },
      {
        "q": "Why can't 40 bets show whether someone is skilled?",
        "options": [
          "The app limits how much you can win",
          "Over a small number of bets, luck matters much more than skill",
          "Sportsbooks change the results",
          "Skill only shows in hockey"
        ],
        "answer": 1,
        "why": "Luck evens out only over a very large number of bets. A term is too short."
      }
    ]
  },
  "case-ontario-open-market": {
    "objectives": [
      "Describe how Ontario's online betting market is set up and who runs which part.",
      "Name two Ontario advertising rules and say why they exist.",
      "Compare Ontario's model with the rules in {province}."
    ],
    "task": "Open the Markets board and pick one game. Imagine you are the AGCO. Write one rule you would want every betting ad for that game to follow, and why.",
    "reflection": "Do you think limits on betting ads during games go far enough, too far, or not far enough? Give one reason based on this case.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "In Ontario's market, what does the AGCO do?",
        "options": [
          "Runs the betting websites",
          "Registers operators and sets the rules they follow",
          "Sets the odds on each game",
          "Pays winners"
        ],
        "answer": 1,
        "why": "The AGCO is the regulator. iGaming Ontario manages the market and the private operators run the websites."
      },
      {
        "q": "Since February 28, 2024, which of these is not allowed in an Ontario betting ad?",
        "options": [
          "A team logo on a jersey",
          "Game highlights",
          "A star player with a deal with the betting company, saying \"bet with us\"",
          "An ad only about responsible gambling featuring a retired athlete"
        ],
        "answer": 2,
        "why": "Athletes with operator deals can only appear in ads that are purely about responsible gambling."
      },
      {
        "q": "What is the legal age to bet on sports online in Ontario?",
        "options": [
          "16",
          "18",
          "19",
          "21"
        ],
        "answer": 2,
        "why": "Ontario's legal age for sports betting is 19."
      }
    ]
  },
  "probability-basics": {
    "objectives": [
      "Write a probability as a fraction, a decimal and a percentage.",
      "Explain what a probability means over many tries.",
      "Use the rule that the chances of all possible outcomes add up to 100%."
    ],
    "task": "Open the Markets board. Pick three games and write down the percentage shown for each team. For each game, add the two percentages together. Is each total above 100%? By how much?",
    "reflection": "Describe a time you were surprised by something that \"should\" have happened most of the time but didn't. Using this lesson, explain why that isn't as strange as it felt.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "A team has a 35% chance to win a game with no ties. What is the chance the other team wins?",
        "options": [
          "35%",
          "50%",
          "65%",
          "135%"
        ],
        "answer": 2,
        "why": "The two chances must add up to 100%, so 100% - 35% = 65%."
      },
      {
        "q": "What is the chance of flipping heads three times in a row with a fair coin?",
        "options": [
          "50%",
          "33.3%",
          "12.5%",
          "3%"
        ],
        "answer": 2,
        "why": "1/2 x 1/2 x 1/2 = 1/8 = 12.5%."
      },
      {
        "q": "A team's chance to win is 70%. Which statement is true?",
        "options": [
          "It will win 70% of tonight's game",
          "It is certain to win",
          "If the game could be played 100 times, it would win about 70",
          "It will lose 30 games this season"
        ],
        "answer": 2,
        "why": "Probability describes how often something happens over many tries."
      }
    ]
  },
  "lab-convert-prices-spreadsheet": {
    "objectives": [
      "Build a spreadsheet that turns American odds into decimal odds and percentages.",
      "Find the vig on a game with one formula.",
      "Find the fair (no-vig) chance for each side."
    ],
    "task": "Pick three games from the Markets board. Enter both teams' moneyline prices in your sheet. Record the total implied % for each game and the fair % for each team. Compare your fair % with the \"Fair (no-vig)\" number on each game's page in the app. They should match within about one percentage point. Upload or paste your table into the reflection box.",
    "reflection": "Paste your three-game table. Which game had the biggest vig? Why might a sportsbook charge more on some games than others?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "What are the decimal odds for +150?",
        "options": [
          "1.50",
          "2.50",
          "1.67",
          "15.0"
        ],
        "answer": 1,
        "why": "1 + 150/100 = 2.50."
      },
      {
        "q": "The implied percentages for a game add to 104%. What does the extra 4% represent?",
        "options": [
          "The chance of a tie",
          "The sportsbook's built-in fee (the vig)",
          "A mistake by the sportsbook",
          "Bonus money for bettors"
        ],
        "answer": 1,
        "why": "Real chances add to 100%. The extra is the book's margin."
      },
      {
        "q": "A team's implied chance is 52% and the game total is 104%. What is its fair chance?",
        "options": [
          "52%",
          "48%",
          "50%",
          "54%"
        ],
        "answer": 2,
        "why": "52 / 104 = 0.50, or 50%."
      }
    ]
  },
  "reading-the-class-book": {
    "objectives": [
      "Define handle, open stakes and liability.",
      "Read the class Book numbers in the app.",
      "Explain why a sportsbook worries when most of the money is on one side."
    ],
    "task": "Open the Class Board. Write down the class handle, the number of bets and the number of bettors. Find the game with the most money on it. Which side has more money? If that side wins, does the class book gain or lose?",
    "reflection": "If you ran the class book, what would you do if 90% of the money came in on the home team? Explain your choice.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "Twenty-five students each bet $20. What is the handle?",
        "options": [
          "$25",
          "$45",
          "$500",
          "$20"
        ],
        "answer": 2,
        "why": "Handle is the total amount bet: 25 x $20 = $500."
      },
      {
        "q": "A book's handle is $2,000 and it ends up $90 ahead. What is its hold?",
        "options": [
          "9%",
          "4.5%",
          "2%",
          "45%"
        ],
        "answer": 1,
        "why": "$90 / $2,000 = 0.045, or 4.5%."
      },
      {
        "q": "Why does a sportsbook prefer money split evenly on both sides?",
        "options": [
          "It makes the games more exciting",
          "The book collects its fee no matter who wins",
          "It is required by law",
          "It makes the odds easier to read"
        ],
        "answer": 1,
        "why": "With balanced money, losers pay winners and the book keeps its built-in fee."
      }
    ]
  },
  "case-lopsided-weekend": {
    "objectives": [
      "Work out a book's result for each possible outcome of a game.",
      "Compare a balanced book with a lopsided one.",
      "Explain why sportsbooks move prices."
    ],
    "task": "Use the Tools page or a calculator. Redo Scenario B with $9,000 on Toronto and $3,000 on Ottawa, both at -110. What is the book's result if Toronto wins? If Ottawa wins?",
    "reflection": "Fans often bet on their favourite team. How could a sportsbook in your city use that habit to its advantage? Is that fair to fans?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "In Scenario A, why does the book win no matter who wins?",
        "options": [
          "It picked the right team",
          "Losing bets cover the winners' profits, with the vig left over",
          "It cancelled some bets",
          "The handle was large"
        ],
        "answer": 1,
        "why": "With equal money at -110, the losers' $6,000 covers the winners' $5,454.55 profit."
      },
      {
        "q": "In Scenario B, what result is the book hoping for?",
        "options": [
          "Toronto wins",
          "Ottawa wins",
          "It doesn't matter",
          "A tie"
        ],
        "answer": 1,
        "why": "The book wins $8,181.82 if Ottawa wins and loses $7,090.91 if Toronto wins."
      },
      {
        "q": "Which price change helps balance a book with too much money on Toronto?",
        "options": [
          "Toronto -110 to Toronto +110",
          "Toronto -110 to Toronto -130, and Ottawa to +110",
          "Both teams to -150",
          "Close betting on Ottawa"
        ],
        "answer": 1,
        "why": "Making Toronto less attractive and Ottawa more attractive draws money to Ottawa."
      }
    ]
  },
  "lab-luck-vs-skill-simulator": {
    "objectives": [
      "Use the bet simulator to see how results spread out.",
      "Explain why a short winning streak proves very little.",
      "Describe what happens to a bettor's results as the number of bets grows."
    ],
    "task": "Open Tools and find the Bet simulator. Set win rate 50%, odds -110, stake $10, starting bankroll $1,000. Run it with 50 bets, then 500 bets, then 5,000 bets. For each, record the average final bankroll and how many of the 100 runs ended ahead. Then try 55% with 500 bets. What changes?",
    "reflection": "Describe what happened in your simulator runs. How would you explain to a friend who just won five bets in a row why that doesn't prove they are good at betting?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "At -110, what win rate do you need just to break even?",
        "options": [
          "50%",
          "About 52.4%",
          "55%",
          "60%"
        ],
        "answer": 1,
        "why": "You risk $110 to win $100, so you need to win 110 out of every 210 bets: 52.4%."
      },
      {
        "q": "After 50 bets, a classmate with no special skill is up $60. What is the best explanation?",
        "options": [
          "They have found a system that works",
          "Luck: over 50 bets, many unskilled bettors end up ahead",
          "The sportsbook made a mistake",
          "They bet on favourites"
        ],
        "answer": 1,
        "why": "About 1 in 3 people with a 50% win rate are ahead after 50 bets at -110."
      },
      {
        "q": "What does the law of large numbers say?",
        "options": [
          "Big bets win more often",
          "The more times you repeat something random, the closer the overall result gets to the true average",
          "Large teams win more games",
          "Streaks always continue"
        ],
        "answer": 1,
        "why": "Over many repetitions, luck evens out and the average shows through."
      }
    ]
  },
  "midterm-review-odds-vig-ev": {
    "objectives": [
      "Convert between American odds, decimal odds and percentages.",
      "Find the vig and the fair chances on a two-sided game.",
      "Work out the expected value of a simple bet."
    ],
    "task": "Pick one game on the Markets board. Write down both prices, convert each to decimal and implied %, find the total, then the fair %. Check your fair % against the \"Fair (no-vig)\" figure on the game's page.",
    "reflection": "Which of these topics do you find hardest: converting odds, the vig, or expected value? Write one question you still have about it to bring to class.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "What does +200 mean?",
        "options": [
          "Risk $200 to win $100",
          "Risk $100 to win $200",
          "A 200% chance",
          "The team is the favourite"
        ],
        "answer": 1,
        "why": "A plus number is how much you win on a $100 stake. +200 is an underdog."
      },
      {
        "q": "What is the implied chance of decimal odds 4.00?",
        "options": [
          "40%",
          "25%",
          "4%",
          "75%"
        ],
        "answer": 1,
        "why": "1 / 4.00 = 0.25, or 25%."
      },
      {
        "q": "A bet has an EV of -$0.50 per $10. What does that mean?",
        "options": [
          "If you made this bet many times, you would lose about 50 cents per bet on average",
          "You will lose 50 cents on this bet",
          "You have a 50% chance to win",
          "The book loses 50 cents"
        ],
        "answer": 0,
        "why": "EV is an average over many bets, not the result of one bet."
      }
    ]
  },
  "practice-set-answer-key": {
    "objectives": [
      "Check that you are ready for the midterm project.",
      "Find the topics you need to review."
    ],
    "task": "Use the odds converter on the Tools page to check your answers to questions 1 to 4.",
    "reflection": "Pick the question you got wrong (or found hardest). Write out the correct steps in your own words.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "How many of the 10 practice questions did you get right?",
        "options": [
          "9 or 10",
          "7 or 8",
          "5 or 6",
          "4 or fewer"
        ],
        "answer": null,
        "why": "Any answer is fine. If you got fewer than 7, review the Week 8 review lesson before the midterm."
      },
      {
        "q": "Which skill do you most need to review?",
        "options": [
          "Converting odds",
          "Implied chance and the vig",
          "Expected value",
          "Parlays"
        ],
        "answer": null,
        "why": "Bring this topic to class or office hours."
      },
      {
        "q": "True or false: a bet with a negative expected value will always lose.",
        "options": [
          "True",
          "False"
        ],
        "answer": 1,
        "why": "Negative EV means you lose on average over many bets. Any single bet can still win."
      }
    ]
  },
  "lab-stake-size-going-broke": {
    "objectives": [
      "Explain what a bankroll and a stake are.",
      "Show with the simulator how stake size changes the chance of going broke.",
      "Choose a sensible stake size for a budget."
    ],
    "task": "Open Tools and the Bet simulator. Use win rate 50%, odds -110, starting bankroll $1,000 and 50 bets. Run it three times with stakes of $10, $50 and $250. Record how many of the 100 runs went broke and how many ended ahead for each. Do your results look like the table?",
    "reflection": "Looking at your simulator results, which stake size would you choose and why? What would you do if you lost five bets in a row?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "Three bettors have the same win rate. Who is most likely to go broke?",
        "options": [
          "The one with the smallest stake",
          "The one with the biggest stake",
          "All are equally likely",
          "The one who bets on favourites"
        ],
        "answer": 1,
        "why": "Bigger stakes mean a normal losing streak can wipe out the whole bankroll."
      },
      {
        "q": "In 50 bets at a 50% win rate, how common is a streak of four losses in a row?",
        "options": [
          "Very rare (about 1 in 100)",
          "About 1 in 10",
          "More likely than not (about 8 in 10)",
          "Impossible"
        ],
        "answer": 2,
        "why": "Losing streaks are a normal part of random results."
      },
      {
        "q": "Which is the safest plan?",
        "options": [
          "Bet 25% of your bankroll so you win faster",
          "Set a bankroll you can afford to lose and bet a small amount each time",
          "Double your stake after each loss",
          "Bet everything on your best pick"
        ],
        "answer": 1,
        "why": "Small, steady stakes keep normal losing streaks from ending your bankroll."
      }
    ]
  },
  "chasing-losses-gamblers-fallacy": {
    "objectives": [
      "Define chasing losses and the gambler's fallacy.",
      "Explain why a past loss does not make a win more likely.",
      "Show why doubling your bet after a loss is risky."
    ],
    "task": "Open My Bets and look at your bet history. Did you ever raise your stake right after a loss? Did you place a bet soon after a loss without writing a journal reason? Note what you find.",
    "reflection": "Why do you think the feeling that a win is \"due\" is so strong, even when we know each event is separate? Have you seen this in sports, games or anywhere else?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "A coin has landed heads 6 times in a row. What is the chance of heads on the next flip?",
        "options": [
          "Less than 50%, because tails is due",
          "50%",
          "More than 50%, because heads is hot",
          "1 in 64"
        ],
        "answer": 1,
        "why": "Each flip is independent. Past flips don't change the next one."
      },
      {
        "q": "Which of these is chasing losses?",
        "options": [
          "Setting a $50 budget before the term",
          "Doubling your stake after three losses to win the money back",
          "Taking a week off after a bad run",
          "Writing a journal entry for each bet"
        ],
        "answer": 1,
        "why": "Raising bets to win back losses is chasing."
      },
      {
        "q": "Using the doubling system from $10, how much have you lost after five losses in a row?",
        "options": [
          "$50",
          "$160",
          "$310",
          "$320"
        ],
        "answer": 2,
        "why": "$10 + $20 + $40 + $80 + $160 = $310."
      }
    ]
  },
  "limits-revisited-budgets-time": {
    "objectives": [
      "Name Canada's three Lower-Risk Gambling Guidelines.",
      "Compare your habits this term with the limits you set in Week 1.",
      "Update your personal limits."
    ],
    "task": "Open your Week 1 personal limits reflection. Compare it with your actual betting this term (open My Bets). Then update your limits: add a time limit and say whether you kept your original limits.",
    "reflection": "Compare your Week 1 limits with what you actually did. Did you keep them? What one change will you make for the rest of the term?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "According to the Lower-Risk Gambling Guidelines, how many days a month should you gamble at most?",
        "options": [
          "1",
          "4",
          "10",
          "Every day is fine"
        ],
        "answer": 1,
        "why": "The guideline is no more than 4 days per month."
      },
      {
        "q": "A household earns $60,000 a year before tax. About how much per month fits the 1% guideline?",
        "options": [
          "$600",
          "$50",
          "$6",
          "$500"
        ],
        "answer": 1,
        "why": "1% of $60,000 is $600 a year, or $50 a month."
      },
      {
        "q": "Who is advised to gamble less than the guidelines, or not at all?",
        "options": [
          "People who only bet on hockey",
          "People with a personal or family history of gambling problems",
          "People who win often",
          "People over 30"
        ],
        "answer": 1,
        "why": "The guidelines name people with mental health concerns, substance use problems, or a personal or family history of gambling problems."
      }
    ]
  },
  "case-leicester-city-5000-to-1": {
    "objectives": [
      "Turn very long odds into a percentage.",
      "Explain why a rare event happening does not prove the price was wrong.",
      "Describe why long shots are usually a poor bet."
    ],
    "task": "Open the Markets board and find the biggest underdog (the highest plus price). Convert it to an implied percentage. Out of 100 games like this one, about how many times would that team win? Would you bet on it? Why or why not?",
    "reflection": "Why do you think stories like Leicester's get so much attention? How might a sportsbook ad use a story like this?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "What implied chance does 5,000 to 1 give?",
        "options": [
          "5%",
          "0.5%",
          "About 0.02%",
          "50%"
        ],
        "answer": 2,
        "why": "1 / 5,001 is about 0.0002, or 0.02%."
      },
      {
        "q": "Leicester won the league at 5,000 to 1. What can we say for sure?",
        "options": [
          "The sportsbooks were wrong",
          "Long shots are good bets",
          "A very unlikely event happened; one result alone can't prove the price was wrong",
          "Leicester will win again"
        ],
        "answer": 2,
        "why": "One result can't show whether a price was right. Prices are judged over many events."
      },
      {
        "q": "What is the favourite-longshot bias?",
        "options": [
          "Favourites always win",
          "Bettors tend to pay too much for long shots, so long-shot bets lose more over time",
          "Sportsbooks don't take bets on long shots",
          "Long shots win half the time"
        ],
        "answer": 1,
        "why": "Over time, long-shot bets return less per dollar than bets on favourites."
      }
    ]
  },
  "reading-team-stats": {
    "objectives": [
      "Find and read a team's wins, losses, goals for and goals against.",
      "Work out goals per game and goal differential.",
      "Compare two teams using home and away records."
    ],
    "task": "Pick one upcoming game on the Markets board. Look up both teams' current standings. Fill in a table like the one above. Which team do the numbers favour, and does the board agree?",
    "reflection": "Which stat do you think tells you the most about a team: record, goal differential, or home/away split? Explain using your comparison table.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "A team has scored 120 goals and allowed 100 in 40 games. What is its goal differential?",
        "options": [
          "+2.0",
          "+20",
          "220",
          "0.83"
        ],
        "answer": 1,
        "why": "Goal differential = goals for - goals against = 120 - 100 = +20."
      },
      {
        "q": "Why can goal differential be more useful than the win-loss record?",
        "options": [
          "It counts overtime",
          "A team can win close games by luck, but goal differential shows how much better it really plays",
          "It only uses home games",
          "It is always bigger"
        ],
        "answer": 1,
        "why": "Records can be lifted by luck in one-goal games. Goal differential is steadier."
      },
      {
        "q": "A team is 15-3 at home and 5-14 on the road. Tonight it plays away. What should you think?",
        "options": [
          "It will win because its overall record is 20-17",
          "Its away record suggests it struggles on the road",
          "Home and away don't matter",
          "It will lose for sure"
        ],
        "answer": 1,
        "why": "Splitting home and away shows a big difference that the overall record hides."
      }
    ]
  },
  "small-samples-and-streaks": {
    "objectives": [
      "Explain why a few games tell you little about a team.",
      "Show that streaks happen often by chance.",
      "Spot the \"hot hand\" mistake in betting."
    ],
    "task": "Find a team on the board that has won or lost at least 4 of its last 5 games. Look at its season goal differential. Does the season tell the same story as the streak? Write two sentences on whether you think the streak is real or luck.",
    "reflection": "Describe a \"hot\" or \"cold\" streak you remember in sports. Using this lesson, was it more likely real or luck? What would you check to find out?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "An average team (50% win chance) plays 5 games. About how likely is it to win at least 4 of them by luck?",
        "options": [
          "1%",
          "About 19%",
          "50%",
          "80%"
        ],
        "answer": 1,
        "why": "There are 6 ways out of 32 to win 4 or 5 of 5 games: 6/32 is about 19%."
      },
      {
        "q": "What is the law of small numbers?",
        "options": [
          "Small teams lose more",
          "Expecting small samples to look like the long run and reading meaning into chance patterns",
          "Betting small amounts",
          "Fewer games means higher scores"
        ],
        "answer": 1,
        "why": "Small samples vary a lot, so patterns in them often mean nothing."
      },
      {
        "q": "A team has won 5 in a row. What is the best next step before betting?",
        "options": [
          "Bet on them; they're hot",
          "Bet against them; they're due to lose",
          "Check longer-term numbers and look for a real reason, like a returning player",
          "Ignore all stats"
        ],
        "answer": 2,
        "why": "Look past the streak to bigger samples and real causes."
      }
    ]
  },
  "making-your-own-fair-price": {
    "objectives": [
      "Turn team stats into your own estimate of a team's chance to win.",
      "Convert your estimate into fair American odds.",
      "Compare your fair price with the board and explain what a difference means."
    ],
    "task": "Pick one game on the Markets board. Use the team stats table you made in Week 11. Follow Steps 1 to 5 and write your estimate, your fair odds and the board's odds in your journal before deciding whether to bet.",
    "reflection": "Walk through your Try it game. What was your estimate, and how far was it from the board? What do you think explains the difference?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "You think a team has a 60% chance to win. What are fair American odds?",
        "options": [
          "+150",
          "-150",
          "-160",
          "+60"
        ],
        "answer": 1,
        "why": "-(60 / 40) x 100 = -150."
      },
      {
        "q": "Your fair price for a team is -150. The board offers -120. What does that mean by your estimate?",
        "options": [
          "The board pays more than your fair price, so it looks like a good price to you",
          "The board pays less than your fair price",
          "The team will win",
          "The sportsbook made a mistake"
        ],
        "answer": 0,
        "why": "-120 risks less to win $100 than -150, so it pays more than your fair price."
      },
      {
        "q": "Your estimate differs from the board's fair chance by 8 points. What should you do first?",
        "options": [
          "Bet the maximum",
          "Check what you might be missing, because the market is usually closer to right",
          "Assume the board is wrong",
          "Ignore your estimate"
        ],
        "answer": 1,
        "why": "A big gap is a reason to look again, not proof of a bargain."
      }
    ]
  },
  "lab-your-price-vs-the-board": {
    "objectives": [
      "Build a spreadsheet that turns your estimates into fair odds.",
      "Compare your estimates with the board's fair chances for five games.",
      "Describe where and why you disagree with the market."
    ],
    "task": "Complete the sheet for five upcoming games on the Markets board. Paste the table into the reflection box. If you place any bets, add a journal rationale for each one.",
    "reflection": "Paste your five-game table. Where did you disagree most with the market, and why? Which of your gaps do you now think was a mistake?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "In the sheet, C2 is 0.40. What does the formula in D2 show?",
        "options": [
          "-150",
          "+150",
          "+40",
          "-67"
        ],
        "answer": 1,
        "why": "For an underdog, (1 - 0.40) / 0.40 x 100 = +150."
      },
      {
        "q": "Most of your gaps are positive for the teams you picked. What might that suggest?",
        "options": [
          "You have found a winning system",
          "You may be overconfident in the teams you like",
          "The board is wrong on every game",
          "Nothing"
        ],
        "answer": 1,
        "why": "Rating your own picks higher than the market again and again is a sign of overconfidence."
      },
      {
        "q": "Why shouldn't you judge your estimates by the results of these five games?",
        "options": [
          "Results don't matter in sport",
          "Five games is far too few to separate skill from luck",
          "The app doesn't show results",
          "The board changes"
        ],
        "answer": 1,
        "why": "Small samples are mostly noise."
      }
    ]
  },
  "checking-your-picks-reason-not-result": {
    "objectives": [
      "Sort your bets into good or poor decisions, separate from wins and losses.",
      "Use four questions to review a journal entry.",
      "Name one habit to change based on your review."
    ],
    "task": "Open your Journal. Pick three settled bets: if you can, one win, one loss and one you're unsure about. Score each with the four questions and place it in one of the four boxes. Write your scores in the reflection.",
    "reflection": "Share your three scored bets. Which box did each land in? What one habit will you change for the rest of the term?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "A student made a carefully researched bet that lost. Which box is it?",
        "options": [
          "Deserved success",
          "Bad luck",
          "Dumb luck",
          "Deserved loss"
        ],
        "answer": 1,
        "why": "Good decision, lost result: bad luck."
      },
      {
        "q": "Why is \"dumb luck\" the most dangerous box?",
        "options": [
          "It loses the most money",
          "It rewards a poor decision, so you're tempted to repeat it",
          "It only happens with parlays",
          "Sportsbooks ban it"
        ],
        "answer": 1,
        "why": "Winning with a poor process teaches the wrong lesson."
      },
      {
        "q": "Which journal entry gives the strongest reason?",
        "options": [
          "\"They always win on Saturdays\"",
          "\"I've got a good feeling\"",
          "\"Their goal differential is +20 and the other team's starting goalie is injured\"",
          "\"My friend said so\""
        ],
        "answer": 2,
        "why": "It uses information you can check."
      }
    ]
  },
  "ad-teardown-lab": {
    "objectives": [
      "Take apart a sportsbook ad using a six-question checklist.",
      "Explain what a bonus offer really costs.",
      "Judge whether an ad follows the kind of rules Canadian regulators set."
    ],
    "task": "Find three real sportsbook ads. For each, answer the six teardown questions. Submit your teardowns in the reflection box with a description or screenshot of each ad and where you saw it.",
    "reflection": "Submit your three teardowns. Then answer: which ad was the most persuasive, and which teardown question best explains why?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "A $100 bonus has a 5 times play-through. How much must you bet before you can withdraw?",
        "options": [
          "$100",
          "$105",
          "$500",
          "$5"
        ],
        "answer": 2,
        "why": "5 x $100 = $500 in bets."
      },
      {
        "q": "In Ontario, can an offer be called \"risk-free\" if you must place a bet with your own money to get it?",
        "options": [
          "Yes, if the bet is small",
          "No",
          "Only on TV",
          "Only during playoffs"
        ],
        "answer": 1,
        "why": "Ontario's rules don't allow \"free\" or \"risk-free\" if you must risk your own money."
      },
      {
        "q": "Which teardown question asks about minors?",
        "options": [
          "What is the offer?",
          "What is in the fine print?",
          "Who might it reach?",
          "What feeling does it sell?"
        ],
        "answer": 2,
        "why": "Asking who might see the ad includes people under the legal age."
      }
    ]
  },
  "project-4-journal-portfolio": {
    "objectives": [
      "Choose and review your best- and worst-reasoned bets of the term.",
      "Explain what you learned about decisions, luck and risk.",
      "Set goals for how you would decide differently in future."
    ],
    "task": "Open Journal and use Export to download your entries. Open My Bets for your totals. Make sure each of your 10 chosen bets has a rationale. If one is missing, say so in your project rather than adding one now.",
    "reflection": "Before you start, write one sentence predicting what your review will show about your decisions this term.",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "Is your final virtual bankroll part of your mark for this project?",
        "options": [
          "Yes, the more profit the better",
          "No, only your reasoning and reflection are marked",
          "Only if you finished ahead",
          "Only if you finished behind"
        ],
        "answer": 1,
        "why": "Profit and loss are never marked."
      },
      {
        "q": "Can a losing bet appear in your five best decisions?",
        "options": [
          "Yes, if the reasoning was strong",
          "No, only winners count",
          "Only if it was a parlay",
          "Only if it lost by one goal"
        ],
        "answer": 0,
        "why": "Good decisions can lose."
      },
      {
        "q": "What should you do if one of your chosen bets has no journal entry?",
        "options": [
          "Write one now and backdate it",
          "Say so honestly in your project",
          "Skip the project",
          "Choose a different course"
        ],
        "answer": 1,
        "why": "The project values honesty. A missing entry is itself something to reflect on."
      }
    ]
  },
  "course-wrap-up-and-reflection": {
    "objectives": [
      "Read your class book's results and explain them.",
      "Summarize what the course showed about luck, skill and risk.",
      "Name where to get help with gambling if you or someone you know needs it."
    ],
    "task": "Open the Class Board and write down the class handle and the book's result. Then open the leaderboard. Write two sentences explaining the class's overall result using ideas from this course.",
    "reflection": "What is the most important thing you learned in this course? How will it change the way you watch sports, see ads or make other decisions involving risk?",
    "inModuleQuiz": false,
    "quiz": [
      {
        "q": "Why is a class sportsbook usually ahead at the end of term?",
        "options": [
          "Students pick badly",
          "The built-in fee is charged on every bet, and luck evens out across many bets",
          "The app is rigged",
          "Instructors bet against students"
        ],
        "answer": 1,
        "why": "The fee adds up over hundreds of bets."
      },
      {
        "q": "Which idea best explains why profit wasn't graded?",
        "options": [
          "Odds are prices",
          "Luck rules the short run",
          "The house edge is built in",
          "Risk is personal"
        ],
        "answer": 1,
        "why": "Over a short term, profit mostly reflects luck."
      },
      {
        "q": "Where can you get help with a gambling concern?",
        "options": [
          "Only from a doctor",
          "{helpline} or your school's counselling service, at no cost",
          "Nowhere; you have to handle it alone",
          "From the sportsbook's bonus team"
        ],
        "answer": 1,
        "why": "Support is free and confidential."
      }
    ]
  }
};
