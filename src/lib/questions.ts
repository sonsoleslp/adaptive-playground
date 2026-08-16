import type { Difficulty, Question } from './types'

const MODULE = 'Linear Equations'

/**
 * Adaptive question bank: 7 items across 3 difficulty tiers, each tagged with
 * the prerequisite skill it exercises. The adaptive engine (see adaptive.ts)
 * moves between tiers based on the updated BKT mastery state.
 */
export const QUESTIONS: Question[] = [
  // --- Foundational (Basic Operations) — remediation target ---
  {
    id: 'b1',
    module: MODULE,
    skillId: 'basic',
    difficulty: 'Easy',
    prompt: 'Evaluate:  8 × 7',
    answer: 56,
    hints: {
      concept: 'Multiplication is repeated addition — 8 groups of 7 (or 7 groups of 8).',
      formula: 'Recall the times table, or add 8 seven times.',
      steps: ['Break it up:  8 × 7 = 8 × 5 + 8 × 2', 'Add the parts:  40 + 16 = 56'],
    },
  },
  {
    id: 'b2',
    module: MODULE,
    skillId: 'basic',
    difficulty: 'Easy',
    prompt: 'Evaluate:  72 ÷ 9',
    answer: 8,
    hints: {
      concept: 'Division asks "how many equal groups?" — 72 shared into groups of 9.',
      formula: 'Find the number that multiplies by 9 to give 72.',
      steps: ['Ask:  9 × ? = 72', 'Since 9 × 8 = 72, the answer is 8'],
    },
  },
  // --- Easy (One-Step Equations) ---
  {
    id: 'e1',
    module: MODULE,
    skillId: 'one_step',
    difficulty: 'Easy',
    prompt: 'Solve for x:  x + 5 = 12',
    answer: 7,
    hints: {
      concept: 'An equation stays balanced if you do the same thing to both sides.',
      formula: 'Subtract 5 from both sides to isolate x.',
      steps: ['Subtract 5 from both sides:  x = 12 − 5', 'Simplify:  x = 7'],
    },
  },
  {
    id: 'e2',
    module: MODULE,
    skillId: 'one_step',
    difficulty: 'Easy',
    prompt: 'Solve for x:  4x = 20',
    answer: 5,
    hints: {
      concept: 'A number multiplied by x can be undone with division.',
      formula: 'Divide both sides by the coefficient of x.',
      steps: ['Divide both sides by 4:  x = 20 ÷ 4', 'Simplify:  x = 5'],
    },
  },
  // --- Medium (Two-Step Equations) ---
  {
    id: 'm1',
    module: MODULE,
    skillId: 'two_step',
    difficulty: 'Medium',
    prompt: 'Solve for x:  3x − 7 = 14',
    answer: 7,
    hints: {
      concept: 'Undo operations in reverse order: addition/subtraction first, then multiplication/division.',
      formula: 'Add 7 to both sides, then divide both sides by 3.',
      steps: ['Add 7 to both sides:  3x = 21', 'Divide both sides by 3:  x = 7'],
    },
  },
  {
    id: 'm2',
    module: MODULE,
    skillId: 'two_step',
    difficulty: 'Medium',
    prompt: 'Solve for x:  2x + 3 = 11',
    answer: 4,
    hints: {
      concept: 'Isolate the variable term before dividing out its coefficient.',
      formula: 'Subtract 3 from both sides, then divide both sides by 2.',
      steps: ['Subtract 3 from both sides:  2x = 8', 'Divide both sides by 2:  x = 4'],
    },
  },
  // --- Hard (Distributive + Multi-Step) ---
  {
    id: 'h1',
    module: MODULE,
    skillId: 'distributive',
    difficulty: 'Hard',
    prompt: 'Solve for x:  2(x + 3) = 16',
    answer: 5,
    hints: {
      concept: 'Distribute the multiplier across the parentheses before isolating x.',
      formula: 'Expand to 2x + 6 = 16, then solve the two-step equation.',
      steps: ['Distribute:  2x + 6 = 16', 'Subtract 6:  2x = 10', 'Divide by 2:  x = 5'],
    },
  },
  {
    id: 'h1b',
    module: MODULE,
    skillId: 'distributive',
    difficulty: 'Hard',
    prompt: 'Solve for x:  3(x − 1) = 12',
    answer: 5,
    hints: {
      concept: 'Multiply the outside factor into every term inside the parentheses first.',
      formula: 'Expand to 3x − 3 = 12, then solve the two-step equation.',
      steps: ['Distribute:  3x − 3 = 12', 'Add 3:  3x = 15', 'Divide by 3:  x = 5'],
    },
  },
  {
    id: 'h2',
    module: MODULE,
    skillId: 'multi_step',
    difficulty: 'Hard',
    prompt: 'Solve for x:  5x − 3 = 2x + 9',
    answer: 4,
    hints: {
      concept: 'Collect the variable terms on one side and the constants on the other.',
      formula: 'Subtract 2x from both sides, then solve the resulting two-step equation.',
      steps: [
        'Subtract 2x from both sides:  3x − 3 = 9',
        'Add 3 to both sides:  3x = 12',
        'Divide both sides by 3:  x = 4',
      ],
    },
  },
  {
    id: 'h3',
    module: MODULE,
    skillId: 'multi_step',
    difficulty: 'Hard',
    prompt: 'Solve for x:  3(x − 2) + 4 = 2x + 5',
    answer: 7,
    hints: {
      concept: 'Distribute, combine like terms, then gather variables on one side.',
      formula: 'Expand the left side, simplify, then isolate x.',
      steps: [
        'Distribute:  3x − 6 + 4 = 2x + 5',
        'Combine like terms:  3x − 2 = 2x + 5',
        'Subtract 2x and add 2:  x = 7',
      ],
    },
  },
]

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
)

export const DIFFICULTY_ORDER: Difficulty[] = ['Easy', 'Medium', 'Hard']

/** The item every session starts on. */
export const FIRST_QUESTION_ID = 'm1'

/** Validate a free-text answer against a question (tolerant of whitespace/formatting). */
export function checkAnswer(question: Question, raw: string): boolean {
  const cleaned = raw.trim().replace(/\s+/g, '')
  if (cleaned === '') return false
  const value = Number(cleaned)
  if (Number.isNaN(value)) return false
  return Math.abs(value - question.answer) < 1e-6
}
