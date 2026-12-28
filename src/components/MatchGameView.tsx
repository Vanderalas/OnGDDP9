import { useEffect, useState } from 'react';
import { Check, RotateCcw, Timer } from 'lucide-react';
import { QuizQuestion, TOPICS, TopicId, shuffleArray } from '../data/questions';
import { soundFx } from '../lib/sound';

interface MatchGameViewProps {
  questions: QuizQuestion[];
  topicId: TopicId;
  onTopicChange: (topic: TopicId) => void;
  bestMatchSeconds: number | null;
  soundEnabled: boolean;
  onCompleteMatch: (elapsedSeconds: number, matchedIds: number[]) => void;
}

interface RoundState {
  roundQuestions: QuizQuestion[];
  leftItems: QuizQuestion[];
  rightItems: QuizQuestion[];
}

function buildRound(source: QuizQuestion[]): RoundState {
  const poolSize = Math.min(source.length, source.length <= 6 ? source.length : 5);
  const picked = shuffleArray(source).slice(0, poolSize);
  return {
    roundQuestions: picked,
    leftItems: shuffleArray(picked),
    rightItems: shuffleArray(picked),
  };
}

export function MatchGameView({
  questions,
  topicId,
  onTopicChange,
  bestMatchSeconds,
  soundEnabled,
  onCompleteMatch,
}: MatchGameViewProps) {
  const [round, setRound] = useState<RoundState>(() => buildRound(questions));
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(false);

  // Reset round when topic changes
  const topicKey = `${topicId}-${questions.length}`;
  const [activeKey, setActiveKey] = useState(topicKey);

  const startNewRound = (src = questions) => {
    setRound(buildRound(src));
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setWrongPair(null);
    setMistakes(0);
    setStartedAt(null);
    setElapsedSeconds(0);
    setFinished(false);
  };

  useEffect(() => {
    if (activeKey !== topicKey) {
      setActiveKey(topicKey);
      startNewRound(questions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicKey, activeKey]);

  // Stopwatch timer once first tile is clicked
  useEffect(() => {
    if (startedAt === null || finished) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((Date.now() - startedAt) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [startedAt, finished]);

  const checkPair = (leftId: number, rightId: number) => {
    if (leftId === rightId) {
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongPair(null);
      soundFx.match(soundEnabled);

      if (nextMatched.length === round.roundQuestions.length) {
        const finalSec =
          startedAt !== null ? Number(((Date.now() - startedAt) / 1000).toFixed(1)) : 0;
        setElapsedSeconds(finalSec);
        setFinished(true);
        soundFx.victory(soundEnabled);
        onCompleteMatch(finalSec, nextMatched);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongPair({ left: leftId, right: rightId });
      soundFx.wrong(soundEnabled);
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 360);
    }
  };

  const handleSelectLeft = (id: number) => {
    if (matchedIds.includes(id) || wrongPair || finished) return;
    if (startedAt === null) setStartedAt(Date.now());
    if (selectedLeft === id) {
      setSelectedLeft(null);
      return;
    }
    setSelectedLeft(id);
    if (selectedRight !== null) {
      checkPair(id, selectedRight);
    }
  };

  const handleSelectRight = (id: number) => {
    if (matchedIds.includes(id) || wrongPair || finished) return;
    if (startedAt === null) setStartedAt(Date.now());
    if (selectedRight === id) {
      setSelectedRight(null);
      return;
    }
    setSelectedRight(id);
    if (selectedLeft !== null) {
      checkPair(selectedLeft, id);
    }
  };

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
            Trộn 20 câu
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

        <button
          type="button"
          onClick={() => startNewRound()}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Ván mới</span>
        </button>
      </div>

      {/* Live HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Timer className="h-3.5 w-3.5 text-accent" />
            {elapsedSeconds.toFixed(1)}s
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Đã ghép <strong className="text-ink">{matchedIds.length}/{round.roundQuestions.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Nhầm <strong className={mistakes > 0 ? 'text-wrong' : 'text-ink'}>{mistakes}</strong>
          </span>
        </div>
        {bestMatchSeconds !== null && (
          <span>
            Kỷ lục: <strong className="text-gold">{bestMatchSeconds.toFixed(1)}s</strong>
          </span>
        )}
      </div>

      {finished ? (
        <div className="animate-soft-pop rounded-2xl border border-line bg-surface p-8 text-center sm:p-10">
          <p className="text-xs font-medium text-ink-muted">
            Hoàn thành ván ghép đôi
            <span aria-hidden="true" className="mx-2">·</span>
            {mistakes === 0 ? 'Không sai nhịp nào!' : `${mistakes} lần ghép nhầm`}
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold text-accent tabular-nums">
            {elapsedSeconds.toFixed(1)} giây
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            {bestMatchSeconds !== null && elapsedSeconds <= bestMatchSeconds
              ? 'Chúc mừng, bạn vừa phá kỷ lục cá nhân!'
              : 'Chơi thêm vài ván nữa để phản xạ nhanh hơn với các mốc ngày tháng và số liệu.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startNewRound()}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Chơi ván mới</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Left Column: Cues */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-ink-muted">Câu hỏi / Gợi ý</p>
            {round.leftItems.map((item) => {
              const isMatched = matchedIds.includes(item.id);
              const isSelected = selectedLeft === item.id;
              const isWrong = wrongPair?.left === item.id;

              return (
                <button
                  key={`L-${item.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectLeft(item.id)}
                  className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors duration-150 ${
                    isMatched
                      ? 'cursor-default border-correct/30 bg-correct-soft/70 text-correct'
                      : isWrong
                      ? 'animate-shake-subtle border-wrong bg-wrong-soft text-wrong'
                      : isSelected
                      ? 'cursor-pointer border-accent bg-accent-soft text-accent'
                      : 'cursor-pointer border-line bg-surface text-ink hover:border-accent/50'
                  }`}
                >
                  <span className="leading-snug">{item.keywordCue}</span>
                  {isMatched && <Check className="h-4 w-4 shrink-0 text-correct" />}
                </button>
              );
            })}
          </div>

          {/* Right Column: Answers */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-ink-muted">Đáp án tương ứng</p>
            {round.rightItems.map((item) => {
              const isMatched = matchedIds.includes(item.id);
              const isSelected = selectedRight === item.id;
              const isWrong = wrongPair?.right === item.id;

              return (
                <button
                  key={`R-${item.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectRight(item.id)}
                  className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors duration-150 ${
                    isMatched
                      ? 'cursor-default border-correct/30 bg-correct-soft/70 text-correct'
                      : isWrong
                      ? 'animate-shake-subtle border-wrong bg-wrong-soft text-wrong'
                      : isSelected
                      ? 'cursor-pointer border-accent bg-accent-soft text-accent'
                      : 'cursor-pointer border-line bg-surface text-ink hover:border-accent/50'
                  }`}
                >
                  <span className="leading-snug">{item.shortAnswer}</span>
                  {isMatched && <Check className="h-4 w-4 shrink-0 text-correct" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="mt-5 text-center text-xs text-ink-muted">
        Chọn 1 ô bên trái và 1 ô tương ứng bên phải để ghép đôi nhanh.
      </p>
    </section>
  );
}
