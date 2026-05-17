import { useNavigate } from 'react-router-dom';
import { countries, getCountriesByRegion } from '../data/countries';
import type { Region } from '../data/countries';
import { useProgressStore } from '../store/progressStore';
import { isMastered, createCardState } from '../engine/sm2';

const REGIONS: { key: Region; label: string; emoji: string }[] = [
  { key: 'europe', label: 'Europe', emoji: '🏰' },
  { key: 'americas', label: 'Americas', emoji: '🌎' },
  { key: 'asia', label: 'Asia', emoji: '🏯' },
  { key: 'africa', label: 'Africa', emoji: '🦁' },
];

type MasteryStatus = 'mastered' | 'seen' | 'new';

function getMastery(
  code: string,
  cardStates: ReturnType<typeof useProgressStore.getState>['cardStates'],
): MasteryStatus {
  const state = cardStates[code];
  if (!state) return 'new';
  if (isMastered(state)) return 'mastered';
  if (state.repetitions > 0) return 'seen';
  return 'new';
}

const statusDot: Record<MasteryStatus, { bg: string; title: string }> = {
  mastered: { bg: 'bg-green-500', title: 'Mastered' },
  seen: { bg: 'bg-teal-400', title: 'In progress' },
  new: { bg: 'bg-gray-300', title: 'Not yet started' },
};

export default function Progress() {
  const navigate = useNavigate();
  const cardStates = useProgressStore((s) => s.cardStates);
  const totalXP = useProgressStore((s) => s.totalXP);
  const sessionsCompleted = useProgressStore((s) => s.sessionsCompleted);

  const masteredCount = countries.filter((c) => {
    const state = cardStates[c.code] ?? createCardState(c.code);
    return isMastered(state);
  }).length;

  return (
    <div className="min-h-screen bg-white px-4 py-6 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/')}
          className="text-gray-400 font-nunito text-sm hover:text-gray-600"
        >
          ← Home
        </button>
        <h1 className="font-fredoka text-2xl text-primary">My Progress</h1>
        <div />
      </div>

      {/* Summary banner */}
      <div
        className="rounded-2xl p-5 mb-6 text-center"
        style={{ background: '#F0FAF6', border: '2px solid #d1fae5' }}
      >
        <p className="font-fredoka text-2xl text-gray-800 mb-1">
          You've mastered {masteredCount}/{countries.length} countries 🌍
        </p>
        <div className="flex justify-center gap-6 mt-3 text-sm font-nunito text-gray-500">
          <span>⭐ {totalXP} XP</span>
          <span>🎮 {sessionsCompleted} sessions</span>
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-4 mt-3 text-xs font-nunito text-gray-500">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> Mastered</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block" /> In progress</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-gray-300 inline-block" /> New</span>
        </div>
      </div>

      {/* Region groups */}
      {REGIONS.map((region) => {
        const regionCountries = getCountriesByRegion(region.key);
        const regionMastered = regionCountries.filter(
          (c) => getMastery(c.code, cardStates) === 'mastered',
        ).length;

        return (
          <div key={region.key} className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{region.emoji}</span>
              <h2 className="font-fredoka text-lg text-gray-700">{region.label}</h2>
              <span className="text-xs text-gray-400 font-nunito ml-auto">
                {regionMastered}/{regionCountries.length}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {regionCountries.map((country) => {
                const mastery = getMastery(country.code, cardStates);
                const dot = statusDot[mastery];

                return (
                  <div
                    key={country.code}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5"
                  >
                    <span className="text-xl">{country.flag}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold font-nunito text-sm text-gray-800 leading-none">
                        {country.name}
                      </p>
                      <p className="text-xs text-gray-500 font-nunito mt-0.5">
                        {country.capital}
                      </p>
                    </div>
                    <span
                      className={`w-3 h-3 rounded-full flex-shrink-0 ${dot.bg}`}
                      title={dot.title}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
