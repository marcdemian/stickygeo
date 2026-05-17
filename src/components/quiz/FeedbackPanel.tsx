interface FeedbackPanelProps {
  correct: boolean;
  correctAnswer: string;
  funFact: string;
}

export default function FeedbackPanel({
  correct,
  correctAnswer,
  funFact,
}: FeedbackPanelProps) {
  return (
    <div
      className={`w-full rounded-2xl p-4 animate-bounce-in ${
        correct
          ? 'bg-green-50 border border-green-200'
          : 'bg-orange-50 border border-orange-200'
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{correct ? '🎉' : '🌍'}</span>
        <p
          className={`font-bold font-nunito text-base ${
            correct ? 'text-green-800' : 'text-orange-800'
          }`}
        >
          {correct
            ? 'Correct! Well done!'
            : `Not quite — the answer is ${correctAnswer}`}
        </p>
      </div>
      <p className="text-sm text-gray-600 font-nunito leading-relaxed">
        💡 {funFact}
      </p>
    </div>
  );
}
