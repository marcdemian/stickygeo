import type { Country } from '../data/countries';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickDistractors(
  correct: Country,
  pool: Country[],
  field: 'capital' | 'name' | 'flag',
  count = 3,
): string[] {
  // Prefer same region and similar difficulty (±1)
  const sameRegion = pool.filter(
    (c) =>
      c.code !== correct.code &&
      c.region === correct.region &&
      Math.abs(c.difficulty - correct.difficulty) <= 1,
  );

  // Fallback: same region any difficulty
  const sameRegionAny = pool.filter(
    (c) => c.code !== correct.code && c.region === correct.region,
  );

  // Fallback: anything
  const anyCountry = pool.filter((c) => c.code !== correct.code);

  let candidates = sameRegion.length >= count ? sameRegion : sameRegionAny.length >= count ? sameRegionAny : anyCountry;

  // Ensure no duplicate field values
  const correctValue = correct[field];
  candidates = candidates.filter((c) => c[field] !== correctValue);

  const shuffled = shuffle(candidates).slice(0, count);

  // If we still don't have enough, fill from anywhere
  if (shuffled.length < count) {
    const extra = anyCountry
      .filter((c) => !shuffled.find((s) => s.code === c.code) && c[field] !== correctValue)
      .slice(0, count - shuffled.length);
    shuffled.push(...extra);
  }

  return shuffled.map((c) => c[field]);
}
