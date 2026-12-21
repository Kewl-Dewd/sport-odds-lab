// Instructional design layer for each curriculum lesson: objectives, a
// hands-on app task (with a worked answer for the instructor key), a
// reflection prompt and a short auto-graded quiz.

export interface QuizQuestion {
  q: string;
  options: string[];
  /** Index of the correct option; null for a self-check question where any answer counts once chosen. */
  answer: number | null;
  /** Feedback shown after submitting; also used in the answer key. */
  why: string;
}

export interface LessonDesign {
  objectives: string[];
  task: string;
  /** Worked answer for the instructor key; left out when the author gave none. */
  taskAnswer?: string;
  reflection: string;
  quiz: QuizQuestion[];
  /** False keeps this lesson's check questions out of its module quiz. */
  inModuleQuiz?: boolean;
}

export const q = (question: string, options: string[], answer: number, why: string): QuizQuestion => ({
  q: question,
  options,
  answer,
  why,
});
