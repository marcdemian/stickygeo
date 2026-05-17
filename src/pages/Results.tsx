import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import { useProgressStore } from '../store/progressStore';

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

function getTrophy(score: number, total: number): string {
  const pct = total > 0 ? score / total : 0;
  if (pct > 0.75) return '🏆';
  if (pct >= 0.5) return '⭐';
  return '🌱';
}

function getProgressMessage(score: number, total: number): string {
  const pct = total > 0 ? score / total : 0;
  if (pct === 1) return "Perfect score! You're a geography genius! 🎉";
  if (pct > 0.75) return "Amazing work! You really know your geography!";
  if (pct >= 0.5) return "Good effort! Keep practicing and you'll master these countries!";
  if (pct >= 0.25) return "Nice try! Every quiz makes you smarter. Keep going!";
  return "Don't give up! Geography takes practice. You've got this! 💪";
}

export default function Results() {
  const navigate = useNavigate();
  const { score, bestStreak, startedAt, answers, questions, regionKey, reset } = useSessionStore();
  const addXP = useProgressStore((s) => s.addXP);
  const incrementSessions = useProgressStore((s) => s.incrementSessions);
  const updateStreak = useProgressStore((s) => s.updateStreak);
  const persist = useProgressStore((s) => s.persist);
  const xpCalculated = useRef(false);

  const total = questions.length || answers.length;
  const elapsed = startedAt > 0 ? Date.now() - startedAt : 0;

  // Calculate XP: 10 per correct + 5 bonus per streak-of-3+
  const streakBonus = bestStreak >= 3 ? Math.floor(bestStreak / 3) * 5 : 0;
  const xpEarned = score * 10 + streakBonus;

  useEffect(() => {
    if (!xpCalculated.current) {
      xpCalculated.current = true;
      addXP(xpEarned);
      incrementSessions();
      updateStreak();
      persist();
    }
  }, [addXP, incrementSessions, updateStreak, persist, xpEarned]);

  const trophy = getTrophy(score, total);
  const message = getProgressMessage(score, total);

  const handlePlayAgain = () => {
    reset();
    navigate(`/quiz?region=${regionKey ?? 'europe'}`);
  };

  const handleHome = () => {
    reset();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-4 py-10 max-w-md mx-auto">
      {/* Trophy */}
      <div className="text-8xl mb-4 animate-bounce-in">{trophy}</div>

      {/* Score */}
      <h1 className="font-fredoka text-6xl text-primary mb-1">
        {score} / {total}
      </h1>
      <p className="font-nunito font-semibold text-gray-600 mb-2 text-center">{message}</p>

      {/* XP earned */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-2 mb-6">
        <span className="font-bold font-nunito text-amber-700">+{xpEarned} XP earned!</span>
        {streakBonus > 0 && (
          <span className="text-xs text-amber-500 ml-2">(incl. 🔥 streak bonus)</span>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 w-full mb-6">
        <StatCard label="Correct" value={`${score}/${total}`} emoji="✅" />
        <StatCard label="Best Streak" value={String(bestStreak)} emoji="🔥" />
        <StatCard label="Time" value={formatTime(elapsed)} emoji="⏱️" />
      </div>

      {/* Answer review */}
      {answers.length > 0 && (
        <div className="w-full mb-6">
          <h2 className="font-fredoka text-lg text-gray-700 mb-3">Review</h2>
          <div className="flex flex-col gap-2">
            {answers.map((a, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-nunito ${
                  a.correct ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
                }`}
              >
                <span>{a.correct ? '✅' : '❌'}</span>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold truncate block">{a.countryCode}</span>
                  {!a.correct && (
                    <span className="text-xs opacity-75">
                      You said: {a.selectedAnswer} · Correct: {a.correctAnswer}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="w-full flex flex-col gap-3">
        <button
          onClick={handlePlayAgain}
          className="w-full py-3 rounded-xl font-nunito font-bold text-white text-base"
          style={{ background: '#1D9E75' }}
        >
          Play Again 🔄
        </button>
        <button
          onClick={handleHome}
          className="w-full py-3 rounded-xl font-nunito font-bold text-primary text-base border-2 border-primary bg-white hover:bg-cardtint transition-colors"
        >
          Try Another Region 🌍
        </button>
      </div>
    </div>
  );
}

function StatCard({ label, value, emoji }: { label: string; value: string; emoji: string }) {
  return (
    <div className="flex flex-col items-center bg-cardtint rounded-xl py-3 px-2">
      <span className="text-xl mb-1">{emoji}</span>
      <span className="font-fredoka text-lg text-gray-800 leading-none">{value}</span>
      <span className="text-xs text-gray-500 font-nunito mt-0.5">{label}</span>
    </div>
  );
}
