import { useNavigate } from 'react-router-dom';
import { useProgressStore } from '../store/progressStore';
import { getCountriesByRegion } from '../data/countries';
import type { Region } from '../data/countries';
import { isDue, createCardState } from '../engine/sm2';

interface RegionCard {
  key: Region;
  label: string;
  emoji: string;
  description: string;
}

const regionCards: RegionCard[] = [
  { key: 'europe', label: 'Europe', emoji: '🏰', description: 'From Paris to Stockholm' },
  { key: 'americas', label: 'Americas', emoji: '🌎', description: 'From Canada to Argentina' },
  { key: 'asia', label: 'Asia', emoji: '🏯', description: 'From Tokyo to Istanbul' },
  { key: 'africa', label: 'Africa', emoji: '🦁', description: 'From Cairo to Cape Town' },
];

export default function Home() {
  const navigate = useNavigate();
  const cardStates = useProgressStore((s) => s.cardStates);

  const getDueCount = (regionKey: Region): number => {
    const countries = getCountriesByRegion(regionKey);
    return countries.filter((c) => {
      const state = cardStates[c.code] ?? createCardState(c.code);
      return state.repetitions > 0 && isDue(state);
    }).length;
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-fredoka text-primary mb-2">GeoKids</h1>
        <p className="text-gray-500 font-nunito text-base">
          Learn the world's countries with fun quizzes!
        </p>
      </div>

      {/* Region grid */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {regionCards.map((region) => {
          const dueCount = getDueCount(region.key);
          const countryCount = getCountriesByRegion(region.key).length;

          return (
            <button
              key={region.key}
              onClick={() => navigate(`/quiz?region=${region.key}`)}
              className="relative flex flex-col items-center justify-center rounded-2xl p-5 text-center transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md"
              style={{ background: '#F0FAF6', border: '2px solid #d1fae5' }}
            >
              {/* Due badge */}
              {dueCount > 0 && (
                <span className="absolute top-2 right-2 bg-amber-400 text-amber-900 text-xs font-bold rounded-full px-2 py-0.5">
                  🔔 {dueCount} due
                </span>
              )}

              <span className="text-4xl mb-2">{region.emoji}</span>
              <span className="font-fredoka text-lg text-gray-800">{region.label}</span>
              <span className="text-xs text-gray-500 font-nunito mt-0.5">
                {countryCount} countries
              </span>
              <span className="text-xs text-gray-400 font-nunito mt-1">
                {region.description}
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer nav */}
      <div className="mt-8 flex gap-4">
        <button
          onClick={() => navigate('/progress')}
          className="font-nunito font-semibold text-sm text-primary underline underline-offset-2"
        >
          📊 My Progress
        </button>
      </div>
    </div>
  );
}
