import type { Question, QuestionType } from '../../engine/questionBuilder';

interface QuizCardProps {
  question: Question;
  showMapHint?: string;
}

const typeLabels: Record<QuestionType, string> = {
  capital_from_country: 'Capital City',
  country_from_capital: 'Name the Country',
  country_from_flag: 'Flag Challenge',
  flag_from_country: 'Find the Flag',
};

export default function QuizCard({ question, showMapHint }: QuizCardProps) {
  return (
    <div className="w-full text-center">
      {/* Question type label */}
      <p
        className="text-xs font-bold uppercase tracking-widest mb-2"
        style={{ color: '#1D9E75' }}
      >
        {typeLabels[question.type]}
      </p>

      {/* Flag display */}
      {question.displayFlag && (
        <div
          className="text-7xl mb-4 animate-bounce-in"
          role="img"
          aria-label="country flag"
        >
          {question.displayFlag}
        </div>
      )}

      {/* Question text */}
      <h2 className="text-xl font-bold font-nunito text-gray-800 mb-4 leading-snug">
        {question.prompt}
      </h2>

      {/* Map hint pill */}
      {showMapHint && (
        <div className="inline-block bg-teal-50 border border-teal-200 text-teal-700 text-xs font-medium rounded-full px-3 py-1 mb-2">
          🗺️ Hint: {showMapHint}
        </div>
      )}
    </div>
  );
}
