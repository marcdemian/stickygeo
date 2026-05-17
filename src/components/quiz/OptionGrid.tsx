interface OptionGridProps {
  options: string[];
  correctAnswer: string;
  selectedAnswer: string | null;
  onSelect: (answer: string) => void;
}

export default function OptionGrid({
  options,
  correctAnswer,
  selectedAnswer,
  onSelect,
}: OptionGridProps) {
  const isAnswered = selectedAnswer !== null;

  const getButtonStyle = (option: string): string => {
    const base =
      'min-h-[52px] w-full rounded-xl border-2 font-nunito font-semibold text-sm transition-all duration-200 px-3 py-2';

    if (!isAnswered) {
      return `${base} border-gray-200 bg-white text-gray-800 hover:border-primary hover:bg-cardtint hover:scale-[1.02] active:scale-[0.98]`;
    }

    if (option === correctAnswer) {
      return `${base} border-green-500 bg-green-50 text-green-800 animate-bounce-in`;
    }

    if (option === selectedAnswer) {
      return `${base} border-red-400 bg-red-50 text-red-700 animate-shake`;
    }

    return `${base} border-gray-100 bg-gray-50 text-gray-400`;
  };

  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      {options.map((option) => (
        <button
          key={option}
          className={getButtonStyle(option)}
          disabled={isAnswered}
          onClick={() => onSelect(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
