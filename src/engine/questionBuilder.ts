import type { Country } from '../data/countries';
import { pickDistractors } from './distractorPicker';

export type QuestionType =
  | 'capital_from_country'
  | 'country_from_capital'
  | 'country_from_flag'
  | 'flag_from_country';

export interface Question {
  type: QuestionType;
  countryCode: string;
  prompt: string;
  displayFlag?: string;    // flag emoji to show large
  options: string[];       // 4 shuffled options
  correctAnswer: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildQuestion(
  country: Country,
  type: QuestionType,
  allCountries: Country[],
): Question {
  switch (type) {
    case 'capital_from_country': {
      const distractors = pickDistractors(country, allCountries, 'capital');
      const options = shuffle([country.capital, ...distractors]);
      return {
        type,
        countryCode: country.code,
        prompt: `What is the capital of ${country.name}?`,
        displayFlag: country.flag,
        options,
        correctAnswer: country.capital,
      };
    }
    case 'country_from_capital': {
      const distractors = pickDistractors(country, allCountries, 'name');
      const options = shuffle([country.name, ...distractors]);
      return {
        type,
        countryCode: country.code,
        prompt: `Which country has ${country.capital} as its capital?`,
        options,
        correctAnswer: country.name,
      };
    }
    case 'country_from_flag': {
      const distractors = pickDistractors(country, allCountries, 'name');
      const options = shuffle([country.name, ...distractors]);
      return {
        type,
        countryCode: country.code,
        prompt: 'Which country does this flag belong to?',
        displayFlag: country.flag,
        options,
        correctAnswer: country.name,
      };
    }
    case 'flag_from_country': {
      const distractors = pickDistractors(country, allCountries, 'flag');
      const options = shuffle([country.flag, ...distractors]);
      return {
        type,
        countryCode: country.code,
        prompt: `Which flag belongs to ${country.name}?`,
        options,
        correctAnswer: country.flag,
      };
    }
  }
}
