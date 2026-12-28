import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import {
  QuizQuestion,
  TOPICS,
  TopicId,
  getTopicById,
  shuffleArray,
} from '../data/questions';
import { StudyState, getQuestionProgress } from '../lib/storage';
import { soundFx } from '../lib/sound';

interface FlashcardsViewProps {
  questions: QuizQuestion[];
  topicId: TopicId;
  onTopicChange: (topic: TopicId) => void;
  studyState: StudyState;
  soundEnabled: boolean;
  onRateCard: (questionId: number, mastered: boolean) => void;
}

export function FlashcardsView({
  questions,
  topicId,
  onTopicChange,
  studyState,
  soundEnabled,
  onRateCard,
}: FlashcardsViewProps) {
  const [onlyNeedsReview, setOnlyNeedsReview] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    const filtered = onlyNeedsReview
      ? questions.filter((q) => {
          const p = getQuestionProgress(studyState, q.id);
          return p.needsReview || p.status !== 'mastered';
        })
      : questions;
    return shuffled ? shuffleArray(filtered) : filtered;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, onlyNeedsReview, shuffled, seed]);

  // Clamp index if deck shrinks after marking mastered
  const safeIndex = deck.length === 0 ? 0 : Math.min(index, deck.length - 1);
  const card = deck[safeIndex];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [topicId, onlyNeedsReview]);

  const handleFlip = useCallback(() => {
    if (!card) return;
    setFlipped((f) => !f);
    soundFx.flip(soundEnabled);
  }, [card, soundEnabled]);

  const handleStep = useCallback(
    (delta: number) => {
      if (deck.length === 0) return;
      setFlipped(false);
      setIndex((prev) => (prev + delta + deck.length) % deck.length);
    },
    [deck.length]
  );

  const handleRate = useCallback(
    (mastered: boolean) => {
      if (!card) return;
      onRateCard(card.id, mastered);
      if (mastered) soundFx.correct(soundEnabled);
      else soundFx.flip(soundEnabled);

      setFlipped(false);
      if (onlyNeedsReview && mastered && deck.length <= 1) {
        setIndex(0);
      } else if (!onlyNeedsReview) {
        setIndex((prev) => (prev + 1) % deck.length);
      }
    },
    [card, onRateCard, soundEnabled, onlyNeedsReview, deck.length]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!card) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === ' ') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === '1' && flipped) {
        e.preventDefault();
        handleRate(false);
      } else if (e.key === '2' && flipped) {
        e.preventDefault();
        handleRate(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, flipped, handleFlip, handleStep, handleRate]);

  const cardProgress = card ? getQuestionProgress(studyState, card.id) : null;
  const unmasteredInTopic = questions.filter(
    (q) => getQuestionProgress(studyState, q.id).status !== 'mastered'
  ).length;

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => onTopicChange('all')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              topicId === 'all' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Tất cả (20)
          </button>
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTopicChange(t.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                topicId === t.id ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.numeral}. {t.shortTitle}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyNeedsReview((v) => !v)}
            className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              onlyNeedsReview
                ? 'border-accent/30 bg-accent-soft text-accent'
                : 'border-line bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {onlyNeedsReview
              ? `Đang lọc: Chưa thuộc (${unmasteredInTopic})`
              : `Chưa thuộc (${unmasteredInTopic})`}
          </button>
          <button
            type="button"
            onClick={() => {
              setShuffled((s) => !s);
              setSeed((n) => n + 1);
              setIndex(0);
              setFlipped(false);
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              shuffled
                ? 'border-accent/30 bg-accent-soft text-accent'
                : 'border-line bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Trộn thẻ</span>
          </button>
        </div>
      </div>

      {!card ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <h2 className="font-display text-2xl font-bold text-ink">
            Bạn đã đánh dấu thuộc hết chủ đề này!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Chuyển về xem tất cả thẻ để ôn lướt nhanh hoặc sang Ghép đôi siêu tốc để kiểm tra phản xạ.
          </p>
          <button
            type="button"
            onClick={() => setOnlyNeedsReview(false)}
            className="mt-6 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
          >
            Xem lại toàn bộ thẻ
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between text-xs text-ink-muted tabular-nums">
            <span>
              Thẻ <strong className="text-ink">{safeIndex + 1}/{deck.length}</strong>
              <span aria-hidden="true" className="mx-2">·</span>
              Câu {card.id}
              <span aria-hidden="true" className="mx-2">·</span>
              {getTopicById(card.topicId).numeral}. {getTopicById(card.topicId).shortTitle}
            </span>
            <span
              className={
                cardProgress?.status === 'mastered'
                  ? 'font-semibold text-correct'
                  : cardProgress?.needsReview
                  ? 'font-semibold text-wrong'
                  : ''
              }
            >
              {cardProgress?.status === 'mastered'
                ? 'Đã thuộc'
                : cardProgress?.needsReview
                ? 'Cần ôn lại'
                : 'Chưa đánh dấu'}
            </span>
          </div>

          {/* 3D Flip Card */}
          <div
            className="flashcard-scene mx-auto cursor-pointer select-none"
            onClick={handleFlip}
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Nhấn để xem câu hỏi' : 'Nhấn để lật xem đáp án'}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleFlip();
            }}
          >
            <div
              className={`flashcard-inner relative min-h-[300px] sm:min-h-[340px] w-full ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front */}
              <div className="flashcard-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-line bg-surface p-7 sm:p-10">
                <div className="text-xs font-medium text-ink-muted">
                  Câu hỏi · Nhấn thẻ để lật đáp án
                </div>
                <h2 className="my-6 font-display text-xl font-semibold leading-snug text-ink sm:text-[26px] text-balance">
                  {card.question}
                </h2>
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Từ khoá gợi ý: {card.keywordCue}</span>
                  <span className="font-semibold text-accent">Lật xem đáp án →</span>
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-accent/30 bg-[#FBFDFC] p-7 sm:p-10">
                <div className="flex items-center justify-between text-xs font-medium text-accent">
                  <span>Đáp án đúng (Câu {card.id})</span>
                  <span className="text-ink-muted">Nhấn để quay lại mặt trước</span>
                </div>
                <div className="my-5 space-y-4">
                  <p className="font-display text-xl font-bold leading-snug text-accent sm:text-2xl text-balance">
                    {card.options[card.correctIndex]}
                  </p>
                  <p className="flex items-start gap-2 rounded-xl bg-gold-soft px-4 py-3 text-sm leading-relaxed text-ink">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <span>
                      <strong className="font-semibold">Mẹo nhớ:</strong> {card.tip}
                    </span>
                  </p>
                </div>
                <div className="text-xs text-ink-muted">
                  Tóm gọn: <strong className="text-ink">{card.shortAnswer}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                aria-label="Thẻ trước"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleFlip}
                className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                {flipped ? 'Xem câu hỏi' : 'Lật thẻ'}
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                aria-label="Thẻ sau"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleRate(false)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-wrong/30 bg-wrong-soft px-4 py-2.5 text-sm font-semibold text-wrong hover:bg-wrong hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Cần ôn lại</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-correct px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Đã thuộc</span>
              </button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-ink-muted">
            Phím tắt: <strong>Space</strong> lật thẻ · <strong>← / →</strong> chuyển thẻ · khi đang xem đáp án nhấn <strong>1</strong> (Cần ôn) hoặc <strong>2</strong> (Đã thuộc)
          </p>
        </div>
      )}
    </section>
  );
}
