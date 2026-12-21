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
  }
};
