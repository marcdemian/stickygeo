import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { planSession } from '../engine/sessionPlanner';
import { buildQuestion } from '../engine/questionBuilder';
import type { Question, QuestionType } from '../engine/questionBuilder';
import { updateCardState, createCardState } from '../engine/sm2';
import type { Confidence } from '../engine/sm2';
import { getCountryByCode, countries } from '../data/countries';
import { useProgressStore } from '../store/progressStore';
import { useSessionStore } from '../store/sessionStore';
import type { AnswerRecord } from '../store/sessionStore';
import QuizCard from '../components/quiz/QuizCard';
import OptionGrid from '../components/quiz/OptionGrid';
import FeedbackPanel from '../components/quiz/FeedbackPanel';
import ConfidenceRating from '../components/quiz/ConfidenceRating';
import ProgressBar from '../components/quiz/ProgressBar';
import StreakToast from '../components/shared/StreakToast';

const QUESTION_TYPES: QuestionType[] = [
  'capital_from_country',
  'country_from_flag',
  'country_from_capital',
  'flag_from_country',
];

function pickType(index: number, prevType: QuestionType | null): QuestionType {
  // Cycle through types, never repeat same type twice in a row
  const filtered = QUESTION_TYPES.filter((t) => t !== prevType);
  return filtered[index % filtered.length];
}

type Phase = 'question' | 'feedback' | 'confidence';

export default function Quiz() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const regionKey = searchParams.get('region') ?? 'europe';

  const cardStates = useProgressStore((s) => s.cardStates);
  const updateCard = useProgressStore((s) => s.updateCard);
  const persist = useProgressStore((s) => s.persist);

  const { startSession, recordAnswer, nextQuestion, questions, currentIndex, score, streak } =
    useSessionStore();

  const [phase, setPhase] = useState<Phase>('question');
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const prevTypeRef = useRef<QuestionType | null>(null);

  // Build session on mount
  useEffect(() => {
    const codes = planSession(regionKey, cardStates);
    const builtQuestions: Question[] = codes.map((code, i) => {
      const country = getCountryByCode(code);
      if (!country) return null;
      const type = pickType(i, prevTypeRef.current);
      prevTypeRef.current = type;
      return buildQuestion(country, type, countries);
    }).filter((q): q is Question => q !== null);

    startSession(regionKey, builtQuestions);
    setPhase('question');
    setSelectedAnswer(null);
    setConfidence(null);
    questionStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionKey]);

  const currentQuestion = questions[currentIndex];

  // Navigate to results when done
  useEffect(() => {
    if (questions.length > 0 && currentIndex >= questions.length) {
      navigate('/results');
    }
  }, [currentIndex, questions.length, navigate]);

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 font-nunito">Loading quiz…</p>
      </div>
    );
  }

  const country = getCountryByCode(currentQuestion.countryCode);

  const handleSelect = (answer: string) => {
    if (phase !== 'question') return;
    const correct = answer === currentQuestion.correctAnswer;
    const timeMs = Date.now() - questionStartRef.current;

    setSelectedAnswer(answer);
    setPhase('feedback');

    const record: AnswerRecord = {
      questionIndex: currentIndex,
      countryCode: currentQuestion.countryCode,
      correct,
      selectedAnswer: answer,
      correctAnswer: currentQuestion.correctAnswer,
      timeMs,
    };
    recordAnswer(record);
  };

  const handleConfidence = (conf: Confidence) => {
    setConfidence(conf);

    // Update SM-2
    if (country) {
      const existing = cardStates[country.code] ?? createCardState(country.code);
      const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
      const updated = updateCardState(existing, isCorrect, conf);
      updateCard(country.code, updated);
      persist();
    }
  };

  const handleNext = () => {
    nextQuestion();
    setPhase('question');
    setSelectedAnswer(null);
    setConfidence(null);
    questionStartRef.current = Date.now();
  };

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-4 py-6 max-w-md mx-auto">
      <StreakToast streak={streak} />

      {/* Header */}
      <div className="w-full flex items-center justify-between mb-4">
        <button
          onClick={() => navigate('/')}
          className="text-gray-400 font-nunito text-sm hover:text-gray-600"
        >
          ← Home
        </button>
        <div className="flex items-center gap-2">
          {streak >= 3 && (
            <span className="text-sm font-bold text-amber-500">🔥 {streak}</span>
          )}
          <span className="text-sm font-semibold text-primary">
            {score} pts
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full mb-6">
        <ProgressBar current={currentIndex + 1} total={questions.length} />
      </div>

      {/* Question card */}
      <div className="w-full bg-cardtint rounded-2xl p-5 mb-4">
        <QuizCard
          question={currentQuestion}
          showMapHint={
            country?.difficulty === 1 ? country.mapHint : undefined
          }
        />
      </div>

      {/* Options */}
      <div className="w-full mb-4">
        <OptionGrid
          options={currentQuestion.options}
          correctAnswer={currentQuestion.correctAnswer}
          selectedAnswer={selectedAnswer}
          onSelect={handleSelect}
        />
      </div>

      {/* Feedback + Confidence */}
      {phase === 'feedback' && country && (
        <div className="w-full mb-4 animate-bounce-in">
          <FeedbackPanel
            correct={selectedAnswer === currentQuestion.correctAnswer}
            correctAnswer={currentQuestion.correctAnswer}
            funFact={country.funFact}
          />
        </div>
      )}

      {(phase === 'feedback' || phase === 'confidence') && (
        <div className="w-full mb-4">
          <ConfidenceRating onSelect={handleConfidence} />
        </div>
      )}

      {/* Next button — only show after confidence selected */}
      {confidence !== null && (
        <button
          onClick={handleNext}
          className="w-full py-3 rounded-xl font-nunito font-bold text-white text-base transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{ background: '#1D9E75' }}
        >
          {isLastQuestion ? 'See Results 🏆' : 'Next →'}
        </button>
      )}
    </div>
  );
}
