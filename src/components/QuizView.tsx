import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  OPTION_LABELS,
  QuizQuestion,
  TOPICS,
  TopicId,
  getTopicById,
  shuffleArray,
} from '../data/questions';
import { soundFx } from '../lib/sound';

interface PreparedQuestion {
  source: QuizQuestion;
  options: { text: string; isCorrect: boolean }[];
}

interface QuizViewProps {
  questions: QuizQuestion[];
  topicId: TopicId;
  onTopicChange: (topic: TopicId) => void;
  reviewOnly: boolean;
  onToggleReviewOnly: (val: boolean) => void;
  weakCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAnswerResult: (questionId: number, isCorrect: boolean, currentStreak: number) => void;
  onFinishQuiz: (score: number) => void;
  onExitHome: () => void;
}

function prepareDeck(
  source: QuizQuestion[],
  shuffleQuestions: boolean,
  shuffleOptions: boolean
): PreparedQuestion[] {
  const ordered = shuffleQuestions ? shuffleArray(source) : [...source];
  return ordered.map((q) => {
    const rawOptions = q.options.map((text, index) => ({
      text,
      isCorrect: index === q.correctIndex,
    }));
    return {
      source: q,
      options: shuffleOptions ? shuffleArray(rawOptions) : rawOptions,
    };
  });
}

export function QuizView({
  questions,
  topicId,
  onTopicChange,
  reviewOnly,
  onToggleReviewOnly,
  weakCount,
  soundEnabled,
  onToggleSound,
  onAnswerResult,
  onFinishQuiz,
  onExitHome,
}: QuizViewProps) {
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [deck, setDeck] = useState<PreparedQuestion[]>(() =>
    prepareDeck(questions, true, true)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestRunStreak, setBestRunStreak] = useState(0);
  const [wrongIds, setWrongIds] = useState<number[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // Reset deck whenever source question set or shuffle options change explicitly
  const resetSession = useCallback(
    (
      nextQuestions: QuizQuestion[],
      nextShuffleQ = shuffleQuestions,
      nextShuffleO = shuffleOptions
    ) => {
      setDeck(prepareDeck(nextQuestions, nextShuffleQ, nextShuffleO));
      setCurrentIndex(0);
      setSelectedIdx(null);
      setScore(0);
      setStreak(0);
      setBestRunStreak(0);
      setWrongIds([]);
      setCorrectCount(0);
      setFinished(false);
    },
    [shuffleQuestions, shuffleOptions]
  );

  // Re-build deck only when user switches topic or toggles reviewOnly mode
  const questionKey = `${topicId}-${reviewOnly ? 'weak' : 'all'}`;
  const [activeKey, setActiveKey] = useState(questionKey);

  useEffect(() => {
    if (activeKey !== questionKey) {
      setActiveKey(questionKey);
      resetSession(questions, shuffleQuestions, shuffleOptions);
    }
  }, [activeKey, questionKey, questions, resetSession, shuffleQuestions, shuffleOptions]);

  const currentCard = deck[currentIndex];
  const hasAnswered = selectedIdx !== null;
  const isCurrentCorrect =
    hasAnswered && currentCard ? currentCard.options[selectedIdx]?.isCorrect : false;

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (!currentCard || selectedIdx !== null || finished) return;
      setSelectedIdx(optIdx);

      const ok = currentCard.options[optIdx].isCorrect;
      if (ok) {
        const nextStreak = streak + 1;
        const points = 10 + Math.min(nextStreak - 1, 5) * 2;
        setStreak(nextStreak);
        setBestRunStreak((prev) => Math.max(prev, nextStreak));
        setScore((prev) => prev + points);
        setCorrectCount((prev) => prev + 1);
        soundFx.correct(soundEnabled);
        onAnswerResult(currentCard.source.id, true, nextStreak);
      } else {
        setStreak(0);
        setWrongIds((prev) =>
          prev.includes(currentCard.source.id) ? prev : [...prev, currentCard.source.id]
        );
        soundFx.wrong(soundEnabled);
        onAnswerResult(currentCard.source.id, false, 0);
      }
    },
    [currentCard, selectedIdx, finished, streak, soundEnabled, onAnswerResult]
  );

  const handleNext = useCallback(() => {
    if (!hasAnswered) return;
    if (currentIndex + 1 >= deck.length) {
      setFinished(true);
      soundFx.victory(soundEnabled);
      onFinishQuiz(score);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIdx(null);
    }
  }, [hasAnswered, currentIndex, deck.length, soundEnabled, onFinishQuiz, score]);

  // Keyboard shortcuts: 1-4 / A-D to answer, Enter/Space to advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || deck.length === 0) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (!hasAnswered) {
        const map: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        if (key in map && currentCard && map[key] < currentCard.options.length) {
          e.preventDefault();
          handleSelectOption(map[key]);
        }
      } else if (key === 'enter' || key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, deck.length, hasAnswered, currentCard, handleSelectOption, handleNext]);

  const handleRetryWrong = () => {
    const retryList = deck
      .map((d) => d.source)
      .filter((q) => wrongIds.includes(q.id));
    if (retryList.length === 0) return;
    resetSession(retryList, true, shuffleOptions);
  };

  const progressPercent = deck.length > 0 ? ((currentIndex + (hasAnswered ? 1 : 0)) / deck.length) * 100 : 0;

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Compact Workspace Toolbar */}
      <div className="mb-6 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => {
              onToggleReviewOnly(false);
              onTopicChange('all');
            }}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !reviewOnly && topicId === 'all'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Tất cả (20)
          </button>
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                onToggleReviewOnly(false);
                onTopicChange(t.id);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                !reviewOnly && topicId === t.id
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.numeral}. {t.shortTitle}
            </button>
          ))}
          {weakCount > 0 && (
            <button
              type="button"
              onClick={() => onToggleReviewOnly(true)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                reviewOnly
                  ? 'bg-wrong text-white shadow-xs'
                  : 'text-wrong hover:bg-wrong-soft'
              }`}
            >
              Cần ôn ({weakCount})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !shuffleOptions;
              setShuffleOptions(next);
              resetSession(questions, shuffleQuestions, next);
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              shuffleOptions
                ? 'border-accent/30 bg-accent-soft text-accent'
                : 'border-line bg-surface text-ink-muted hover:text-ink'
            }`}
            title="Đảo vị trí A, B, C, D để nhớ kiến thức thay vì nhớ chữ cái"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>{shuffleOptions ? 'Đang đảo đáp án' : 'Giữ nguyên A–D'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:text-ink transition-colors cursor-pointer"
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Empty State for Review Only */}
      {deck.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <h2 className="font-display text-2xl font-bold text-ink">
            Không còn câu nào cần ôn lại
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Bạn đã xử lý xong các câu từng trả lời sai hoặc đánh dấu cần ôn. Hãy thử luyện lại toàn bộ 20 câu ở chế độ đảo đáp án.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                onToggleReviewOnly(false);
                onTopicChange('all');
              }}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
            >
              Luyện tất cả 20 câu
            </button>
          </div>
        </div>
      ) : finished ? (
        /* Round Summary Screen */
        <div className="animate-soft-pop rounded-2xl border border-line bg-surface p-6 sm:p-10">
          <div className="text-center">
            <p className="text-xs font-medium text-ink-muted">
              Hoàn thành lượt ôn
              <span aria-hidden="true" className="mx-2">·</span>
              {correctCount}/{deck.length} câu đúng
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl text-balance">
              {correctCount === deck.length
                ? 'Thuộc bài rất chắc!'
                : correctCount >= Math.ceil(deck.length * 0.75)
                ? 'Rất tốt, sắp trọn điểm rồi!'
                : 'Ôn lại vài câu sai là nhớ ngay'}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-3 divide-x divide-line border-y border-line py-5 text-center">
            <div>
              <div className="font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                {Math.round((correctCount / deck.length) * 100)}%
              </div>
              <div className="mt-1 text-xs text-ink-muted">Tỉ lệ đúng</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-accent tabular-nums sm:text-3xl">
                {score}
              </div>
              <div className="mt-1 text-xs text-ink-muted">Điểm lượt này</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-gold tabular-nums sm:text-3xl">
                {bestRunStreak}
              </div>
              <div className="mt-1 text-xs text-ink-muted">Chuỗi đúng dài nhất</div>
            </div>
          </div>

          {wrongIds.length > 0 && (
            <div className="mt-7">
              <h3 className="text-sm font-semibold text-ink">
                Các câu cần xem lại ngay ({wrongIds.length})
              </h3>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {deck
                  .map((d) => d.source)
                  .filter((q) => wrongIds.includes(q.id))
                  .map((q) => (
                    <li key={q.id} className="py-3.5">
                      <p className="text-sm font-medium text-ink">
                        Câu {q.id}. {q.question}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-correct">
                        Đáp án: {q.options[q.correctIndex]}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">Mẹo nhớ: {q.tip}</p>
                    </li>
                  ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {wrongIds.length > 0 && (
              <button
                type="button"
                onClick={handleRetryWrong}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Làm lại {wrongIds.length} câu sai</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (reviewOnly && questions.length === 0) {
                  onToggleReviewOnly(false);
                  onTopicChange('all');
                } else {
                  setShuffleQuestions(true);
                  resetSession(questions, true, shuffleOptions);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                wrongIds.length === 0
                  ? 'bg-accent text-white hover:bg-accent-hover'
                  : 'border border-line bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              <Shuffle className="h-4 w-4" />
              <span>{reviewOnly && questions.length === 0 ? 'Luyện cả 20 câu' : 'Chơi lượt mới'}</span>
            </button>
            <button
              type="button"
              onClick={onExitHome}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              Về trang chủ
            </button>
          </div>
        </div>
      ) : (
        /* Active Question Card */
        <div>
          {/* Live Minimal Progress Row */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-ink">
                Câu {currentIndex + 1}/{deck.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Đề gốc: Câu {currentCard.source.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {getTopicById(currentCard.source.topicId).numeral}.{' '}
                {getTopicById(currentCard.source.topicId).shortTitle}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span>
                Điểm <strong className="text-ink">{score}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Chuỗi <strong className={streak >= 3 ? 'text-gold' : 'text-ink'}>{streak}</strong>
              </span>
            </div>
          </div>

          <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-accent transition-transform duration-200 ease-out origin-left"
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>

          {/* Question Surface */}
          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl text-balance">
              {currentCard.source.question}
            </h2>

            <div className="mt-6 grid gap-3">
              {currentCard.options.map((opt, idx) => {
                const isSelected = selectedIdx === idx;
                const isCorrectOpt = opt.isCorrect;

                let stateClasses =
                  'border-line bg-surface text-ink hover:border-accent/50 hover:bg-accent-soft/40';
                let badgeClasses = 'bg-surface-muted text-ink-muted';
                let statusLabel: string | null = null;

                if (hasAnswered) {
                  if (isCorrectOpt) {
                    stateClasses = 'border-correct bg-correct-soft text-ink';
                    badgeClasses = 'bg-correct text-white';
                    statusLabel = 'Đáp án đúng';
                  } else if (isSelected && !isCorrectOpt) {
                    stateClasses = 'border-wrong bg-wrong-soft text-ink animate-shake-subtle';
                    badgeClasses = 'bg-wrong text-white';
                    statusLabel = 'Bạn chọn';
                  } else {
                    stateClasses = 'border-line/70 bg-canvas/70 text-ink-muted opacity-75';
                    badgeClasses = 'bg-surface-muted text-ink-muted';
                  }
                }

                return (
                  <button
                    key={`${currentCard.source.id}-${idx}`}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`group flex w-full items-start gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                      hasAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${stateClasses}`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold transition-colors ${badgeClasses}`}
                    >
                      {hasAnswered && isCorrectOpt ? (
                        <Check className="h-4 w-4" />
                      ) : hasAnswered && isSelected && !isCorrectOpt ? (
                        <X className="h-4 w-4" />
                      ) : (
                        OPTION_LABELS[idx]
                      )}
                    </span>
                    <span className="flex-1 pt-0.5 text-[15px] leading-relaxed">
                      {opt.text}
                    </span>
                    {statusLabel && (
                      <span
                        className={`hidden sm:inline shrink-0 pt-1 text-xs font-semibold ${
                          isCorrectOpt ? 'text-correct' : 'text-wrong'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback & Memory Hook */}
            {hasAnswered && (
              <div
                className={`animate-soft-pop mt-6 rounded-xl border p-4 sm:p-5 ${
                  isCurrentCorrect
                    ? 'border-correct/30 bg-correct-soft/60'
                    : 'border-wrong/25 bg-wrong-soft/60'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-bold ${
                        isCurrentCorrect ? 'text-correct' : 'text-wrong'
                      }`}
                    >
                      {isCurrentCorrect
                        ? streak >= 3
                          ? `Chính xác! Chuỗi đúng ${streak} câu liên tiếp`
                          : 'Chính xác!'
                        : 'Chưa đúng — ghi nhớ mẹo này nhé'}
                    </p>
                    <p className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-ink">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                      <span>
                        <strong className="font-semibold">Mẹo nhớ:</strong>{' '}
                        {currentCard.source.tip}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
                  >
                    <span>
                      {currentIndex + 1 >= deck.length ? 'Xem kết quả' : 'Câu tiếp theo'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-ink-muted">
            Phím tắt: nhấn <strong>1–4</strong> hoặc <strong>A–D</strong> để chọn đáp án ·{' '}
            <strong>Enter</strong> hoặc <strong>Space</strong> để qua câu tiếp
          </p>
        </div>
      )}
    </section>
  );
}
