export const SIZE = 4;
export const CELL_COUNT = SIZE * SIZE;
export const REQUIRED_QUESTIONS = CELL_COUNT;

/**
 * A card: the question of every square and the name of the member the player chose for it
 * (null while the square is not answered). A square is marked once it has an answer.
 */
export interface BingoCard {
  cells: string[];
  answers: (string | null)[];
}

/** Every row, column and the two diagonals as lists of square indexes. */
export const LINES: number[][] = (() => {
  const lines: number[][] = [];
  for (let i = 0; i < SIZE; i++) {
    lines.push(Array.from({ length: SIZE }, (_, j) => i * SIZE + j));
    lines.push(Array.from({ length: SIZE }, (_, j) => j * SIZE + i));
  }
  lines.push(Array.from({ length: SIZE }, (_, i) => i * SIZE + i));
  lines.push(Array.from({ length: SIZE }, (_, i) => i * SIZE + (SIZE - 1 - i)));
  return lines;
})();

/** Fisher-Yates shuffle that returns a new array. */
export function shuffle<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Builds a new card. Needs at least REQUIRED_QUESTIONS different questions. */
export function createCard(questions: readonly string[], random: () => number = Math.random): BingoCard {
  const unique = [...new Set(questions)];
  if (unique.length < REQUIRED_QUESTIONS) {
    throw new Error(`Bingo needs at least ${REQUIRED_QUESTIONS} different questions, got ${unique.length}`);
  }
  const cells = shuffle(unique, random).slice(0, REQUIRED_QUESTIONS);
  return { cells, answers: cells.map(() => null) };
}

/**
 * Checks a picked member against the correct answers of a question.
 * A question without a list of correct answers accepts any member.
 */
export function isCorrectAnswer(correctAnswers: readonly string[] | undefined, memberName: string): boolean {
  return !correctAnswers || correctAnswers.length === 0 || correctAnswers.includes(memberName);
}

/** Which squares are marked (answered correctly). */
export function getMarked(card: BingoCard): boolean[] {
  return card.answers.map((answer) => answer !== null);
}

/** Which squares are answered correctly. `correctAnswers` maps a question to its list of correct names. */
export function getCorrectMarks(
  card: BingoCard,
  correctAnswers: (question: string) => readonly string[] | undefined,
): boolean[] {
  return card.answers.map((answer, i) => answer !== null && isCorrectAnswer(correctAnswers(card.cells[i]), answer));
}

/** Returns the lines in which every square is marked. */
export function getWinningLines(marked: readonly boolean[]): number[][] {
  return LINES.filter((line) => line.every((index) => marked[index]));
}

/** Checks that data read from storage has the shape of a card. */
export function isBingoCard(value: unknown): value is BingoCard {
  if (typeof value !== 'object' || value === null) return false;
  const { cells, answers } = value as Partial<BingoCard>;
  return (
    Array.isArray(cells) &&
    Array.isArray(answers) &&
    cells.length === CELL_COUNT &&
    answers.length === CELL_COUNT &&
    cells.every((cell) => typeof cell === 'string') &&
    answers.every((answer) => answer === null || typeof answer === 'string')
  );
}

function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * True when every word of the query appears in the name, ignoring case and accents and in any order,
 * so "kovacs akos" finds "Kovács Ákos". An empty query matches everybody.
 */
export function matchesSearch(name: string, query: string): boolean {
  const words = normalizeForSearch(query).split(/\s+/).filter(Boolean);
  const normalizedName = normalizeForSearch(name);
  return words.every((word) => normalizedName.includes(word));
}
