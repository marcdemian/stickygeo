import { useState } from 'react';
import type { Confidence } from '../../engine/sm2';

interface ConfidenceRatingProps {
  onSelect: (confidence: Confidence) => void;
}

const options: { label: string; value: Confidence; emoji: string }[] = [
  { label: 'Just guessing', value: 'guessing', emoji: '🤷' },
  { label: 'A little unsure', value: 'unsure', emoji: '🤔' },
  { label: 'Pretty sure!', value: 'sure', emoji: '😎' },
];

export default function ConfidenceRating({ onSelect }: ConfidenceRatingProps) {
  const [selected, setSelected] = useState<Confidence | null>(null);

  const handleSelect = (value: Confidence) => {
    if (selected) return; // fire once
    setSelected(value);
    onSelect(value);
  };

  return (
    <div className="w-full">
      <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 text-center">
        How confident were you?
      </p>
      <div className="flex gap-2">
        {options.map(({ label, value, emoji }) => (
          <button
            key={value}
            onClick={() => handleSelect(value)}
            disabled={selected !== null}
            className={`flex-1 rounded-xl py-2 px-1 text-xs font-semibold font-nunito border-2 transition-all duration-200 ${
              selected === value
                ? 'border-green-500 bg-green-50 text-green-800'
                : selected !== null
                ? 'border-gray-100 bg-gray-50 text-gray-300'
                : 'border-gray-200 bg-white text-gray-700 hover:border-primary hover:bg-cardtint'
            }`}
          >
            <span className="block text-lg mb-0.5">{emoji}</span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
