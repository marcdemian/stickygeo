export type Confidence = 'guessing' | 'unsure' | 'sure';

export interface CardState {
  countryCode: string;
  easeFactor: number;      // starts at 2.5
  interval: number;        // days (starts at 1)
  repetitions: number;
  nextReviewDate: number;  // Unix timestamp ms
  lastConfidence: Confidence | null;
}

export function createCardState(countryCode: string): CardState {
  return {
    countryCode,
    easeFactor: 2.5,
    interval: 1,
    repetitions: 0,
    nextReviewDate: Date.now(),
    lastConfidence: null,
  };
}

export function updateCardState(
  card: CardState,
  correct: boolean,
  confidence: Confidence,
): CardState {
  const updated = { ...card, lastConfidence: confidence };

  if (!correct) {
    return {
      ...updated,
      interval: 1,
      easeFactor: Math.max(1.3, card.easeFactor - 0.2),
      repetitions: 0,
      nextReviewDate: Date.now() + 1 * 24 * 60 * 60 * 1000,
    };
  }

  const newRepetitions = card.repetitions + 1;
  let newInterval: number;
  let newEaseFactor = card.easeFactor;

  if (confidence === 'sure') {
    newInterval = Math.round(card.interval * card.easeFactor);
    newEaseFactor = card.easeFactor + 0.1;
  } else {
    // 'unsure' or 'guessing' but correct
    newInterval = Math.round(card.interval * 1.2);
  }

  return {
    ...updated,
    interval: Math.max(1, newInterval),
    easeFactor: newEaseFactor,
    repetitions: newRepetitions,
    nextReviewDate: Date.now() + newInterval * 24 * 60 * 60 * 1000,
  };
}

export function isDue(card: CardState): boolean {
  return card.nextReviewDate <= Date.now();
}

export function isMastered(card: CardState): boolean {
  return card.repetitions >= 3 && card.easeFactor > 2.5;
}
