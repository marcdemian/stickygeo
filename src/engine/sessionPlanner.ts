import { isDue, createCardState } from './sm2';
import type { CardState } from './sm2';
import { getCountriesByRegion } from '../data/countries';
import type { Region } from '../data/countries';

const SESSION_SIZE = 8;

export function planSession(
  regionKey: string,
  allCardStates: Record<string, CardState>,
): string[] {
  const region = regionKey as Region;
  const regionCountries = getCountriesByRegion(region);

  // Split into due-for-review and new cards
  const due: string[] = [];
  const newCards: string[] = [];

  for (const country of regionCountries) {
    const state = allCardStates[country.code] ?? createCardState(country.code);
    if (state.repetitions === 0) {
      newCards.push(country.code);
    } else if (isDue(state)) {
      due.push(country.code);
    }
  }

  // Shuffle each group
  function shuffle(arr: string[]): string[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const shuffledDue = shuffle(due);
  const shuffledNew = shuffle(newCards);

  // Due first, then new, up to SESSION_SIZE
  const selected = [...shuffledDue, ...shuffledNew].slice(0, SESSION_SIZE);

  // Pad with any region country if not enough
  if (selected.length < SESSION_SIZE) {
    const used = new Set(selected);
    const allCodes = regionCountries.map((c) => c.code);
    const extras = shuffle(allCodes.filter((c) => !used.has(c)));
    selected.push(...extras.slice(0, SESSION_SIZE - selected.length));
  }

  return selected;
}
