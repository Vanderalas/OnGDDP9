import { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Lightbulb, RotateCcw, Search } from 'lucide-react';
import { OPTION_LABELS, QUESTIONS, TOPICS, TopicId } from '../data/questions';
import { StudyState, getQuestionProgress } from '../lib/storage';

interface StudySheetViewProps {
  studyState: StudyState;
  onToggleMastered: (questionId: number, mastered: boolean) => void;
  onResetProgress: () => void;
}

export function StudySheetView({
  studyState,
  onToggleMastered,
  onResetProgress,
}: StudySheetViewProps) {
  const [topicFilter, setTopicFilter] = useState<TopicId>('all');
  const [query, setQuery] = useState('');
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleTopics = useMemo(() => {
    return TOPICS.filter((t) => topicFilter === 'all' || t.id === topicFilter)
      .map((topic) => {
        const items = QUESTIONS.filter((q) => {
          if (q.topicId !== topic.id) return false;
          if (!normalizedQuery) return true;
          const haystack = `${q.question} ${q.options.join(' ')} ${q.tip} ${q.shortAnswer}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        });
        return { topic, items };
      })
      .filter((group) => group.items.length > 0);
  }, [topicFilter, normalizedQuery]);

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-4 border-b border-line pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Đề cương trọng tâm 20 câu
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Trường THCS Tùng Thiện Vương · Giáo dục Địa phương lớp 9 · Cuối HK1 (2026–2027)
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setHideAnswers((v) => !v);
                setRevealedIds([]);
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                hideAnswers
                  ? 'border-accent bg-accent text-white'
                  : 'border-line bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {hideAnswers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{hideAnswers ? 'Hiện tất cả đáp án' : 'Ẩn đáp án để tự dò'}</span>
            </button>
          </div>
        </div>

        {/* Search & Topic Tabs */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => setTopicFilter('all')}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                topicFilter === 'all'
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
                onClick={() => setTopicFilter(t.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  topicFilter === t.id
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.numeral}. {t.shortTitle}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm từ khoá: Ba Son, 0,6%, Chú Hoả..."
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>
        </div>
      </div>

      {/* Grouped Questions */}
      {visibleTopics.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <p className="text-sm font-medium text-ink">Không tìm thấy câu hỏi phù hợp.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTopicFilter('all');
            }}
            className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            Xoá bộ lọc
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {visibleTopics.map(({ topic, items }) => (
            <div key={topic.id}>
              <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                {topic.numeral}. {topic.fullTitle}
              </h2>
              <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
                {items.map((q) => {
                  const progress = getQuestionProgress(studyState, q.id);
                  const isMastered = progress.status === 'mastered';
                  const isRevealed = !hideAnswers || revealedIds.includes(q.id);

                  return (
                    <article key={q.id} className="p-5 sm:p-6">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <h3 className="flex-1 text-[15px] font-semibold leading-relaxed text-ink">
                          Câu {q.id}. {q.question}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onToggleMastered(q.id, !isMastered)}
                          className={`inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            isMastered
                              ? 'border-correct/30 bg-correct-soft text-correct'
                              : 'border-line bg-surface text-ink-muted hover:text-ink'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                        </button>
                      </div>

                      <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, idx) => {
                          const isCorrect = idx === q.correctIndex;
                          return (
                            <div
                              key={idx}
                              className={`rounded-lg border px-3 py-2 text-sm leading-snug ${
                                isRevealed && isCorrect
                                  ? 'border-correct/40 bg-correct-soft/70 font-semibold text-correct'
                                  : 'border-line/70 bg-canvas/60 text-ink-muted'
                              }`}
                            >
                              <span className="mr-1.5 font-semibold">{OPTION_LABELS[idx]}.</span>
                              <span className={isRevealed && isCorrect ? 'text-ink' : ''}>
                                {opt}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {hideAnswers && !isRevealed ? (
                        <button
                          type="button"
                          onClick={() => toggleReveal(q.id)}
                          className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Hiện đáp án và mẹo nhớ</span>
                        </button>
                      ) : (
                        <div className="mt-3.5 flex items-start gap-2 rounded-lg bg-gold-soft/80 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                          <span>
                            <strong className="font-semibold">Mẹo nhớ:</strong> {q.tip}
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress Reset Control */}
      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-ink-muted">
          Tiến độ học và kỷ lục được lưu tự động trên trình duyệt này.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-wrong hover:border-wrong/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại tiến độ học</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-wrong">Xoá toàn bộ tiến độ?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-wrong px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              Xác nhận xoá
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink cursor-pointer"
            >
              Huỷ
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
