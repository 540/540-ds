/** The 540 word list read by default. */
export const WORDS_FILE: string;

export type SpellingOptions = {
  /** Name used in the warnings. */
  origin?: string;
  /** Word list accepted besides the dictionaries; one word per line, # starts a comment. */
  wordsFile?: string;
};

export function checkSpelling(source: string, options?: SpellingOptions): Promise<string[]>;
