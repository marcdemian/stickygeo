import { useEffect, useState } from 'react';

interface StreakToastProps {
  streak: number;
}

export default function StreakToast({ streak }: StreakToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (streak >= 3) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [streak]);

  if (!visible) return null;

  return (
    <div
      className="fixed top-4 right-4 z-50 bg-amber-400 text-amber-900 font-bold font-nunito rounded-2xl px-4 py-3 shadow-lg animate-bounce-in flex items-center gap-2"
      role="status"
    >
      <span className="text-xl">🔥</span>
      <span>{streak} in a row!</span>
    </div>
  );
}
