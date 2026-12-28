import { ArrowRight, BookOpen, Layers, Repeat, Shuffle, Zap } from 'lucide-react';
import { QUESTIONS, TOPICS, TopicId } from '../data/questions';
import { StudyState, getMasteredCount } from '../lib/storage';

export type AppView = 'home' | 'quiz' | 'flashcards' | 'match' | 'sheet';

interface HomeViewProps {
  studyState: StudyState;
  weakCount: number;
  onNavigate: (view: AppView, opts?: { topic?: TopicId; reviewOnly?: boolean }) => void;
}

export function HomeView({ studyState, weakCount, onNavigate }: HomeViewProps) {
  const totalMastered = getMasteredCount(studyState);
  const overallPercent = Math.round((totalMastered / QUESTIONS.length) * 100);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Hero Split */}
      <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-medium text-ink-muted">
            Trường THCS Tùng Thiện Vương
            <span aria-hidden="true" className="mx-2">·</span>
            Giáo dục Địa phương 9
            <span aria-hidden="true" className="mx-2">·</span>
            Cuối HK1 (2026–2027)
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl text-balance">
            Học nhanh, nhớ lâu 20 câu trọng tâm bằng trò chơi
          </h1>
          <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-ink-muted sm:text-base">
            Chuyển trọn bộ đề cương thành 3 chế độ luyện tập phản xạ kèm mẹo nhớ ngắn gọn cho từng câu, tự động đảo vị trí đáp án A–D để bạn hiểu bản chất thay vì học vẹt.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('quiz', { topic: 'all', reviewOnly: false })}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
            >
              <span>Bắt đầu trắc nghiệm</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('flashcards', { topic: 'all' })}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <span>Lật thẻ ghi nhớ</span>
            </button>
            {weakCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('quiz', { topic: 'all', reviewOnly: true })}
                className="whitespace-nowrap px-2 py-2 text-sm font-semibold text-wrong hover:underline cursor-pointer"
              >
                Ôn {weakCount} câu cần nhớ lại
              </button>
            )}
          </div>
        </div>

        {/* Live Progress Overview Panel */}
        <aside className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-ink">Tiến độ của bạn</h2>
              <span className="font-display text-2xl font-bold text-accent tabular-nums">
                {totalMastered}/{QUESTIONS.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              Đã thuộc {overallPercent}% bộ đề cương · Lưu tự động trên máy
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-accent transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${overallPercent / 100})` }}
              />
            </div>

            {/* Per-topic Mastery Bars */}
            <div className="mt-6 space-y-4">
              {TOPICS.map((topic) => {
                const topicIds = QUESTIONS.filter((q) => q.topicId === topic.id).map((q) => q.id);
                const mastered = getMasteredCount(studyState, topicIds);
                const pct = Math.round((mastered / topic.questionCount) * 100);

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onNavigate('quiz', { topic: topic.id, reviewOnly: false })}
                    className="group block w-full text-left cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium text-ink group-hover:text-accent transition-colors">
                        {topic.numeral}. {topic.shortTitle}
                      </span>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {mastered}/{topic.questionCount} câu
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-accent/80 transition-transform duration-300 origin-left"
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Records Strip */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-4 text-center tabular-nums">
            <div>
              <div className="font-display text-lg font-bold text-ink">
                {studyState.bestStreak}
              </div>
              <div className="text-[11px] text-ink-muted">Chuỗi cao nhất</div>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-ink">
                {studyState.bestMatchSeconds !== null
                  ? `${studyState.bestMatchSeconds.toFixed(1)}s`
                  : '—'}
              </div>
              <div className="text-[11px] text-ink-muted">Kỷ lục ghép đôi</div>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-ink">
                {studyState.totalAnswered}
              </div>
              <div className="text-[11px] text-ink-muted">Lượt trả lời</div>
            </div>
          </div>
        </aside>
      </div>

      {/* 4 Study Modes Grid */}
      <div className="mt-12">
        <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
          Chọn cách ôn tập phù hợp nhất
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('quiz', { topic: 'all', reviewOnly: false })}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-accent/50 cursor-pointer"
          >
            <div>
              <Shuffle className="h-5 w-5 text-accent" />
              <h3 className="mt-3.5 font-display text-lg font-bold text-ink group-hover:text-accent transition-colors">
                Trắc nghiệm phản xạ
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Đảo thứ tự câu và đáp án A–D, hiện mẹo nhớ ngay sau mỗi lần chọn và tính chuỗi đúng.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-accent">
              Chơi ngay <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('flashcards', { topic: 'all' })}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-accent/50 cursor-pointer"
          >
            <div>
              <Layers className="h-5 w-5 text-accent" />
              <h3 className="mt-3.5 font-display text-lg font-bold text-ink group-hover:text-accent transition-colors">
                Thẻ ghi nhớ
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Lật thẻ 2 mặt để tự nhẩm đáp án, tự đánh dấu “Đã thuộc” hoặc “Cần ôn lại”.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-accent">
              Mở bộ thẻ <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('match', { topic: 'all' })}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-accent/50 cursor-pointer"
          >
            <div>
              <Zap className="h-5 w-5 text-gold" />
              <h3 className="mt-3.5 font-display text-lg font-bold text-ink group-hover:text-accent transition-colors">
                Ghép đôi siêu tốc
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Nối nhanh từ khoá với mốc ngày tháng, số liệu và tên công trình. Bấm giờ phá kỷ lục!
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-accent">
              Thử thách tốc độ <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              weakCount > 0
                ? onNavigate('quiz', { topic: 'all', reviewOnly: true })
                : onNavigate('sheet')
            }
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-accent/50 cursor-pointer"
          >
            <div>
              {weakCount > 0 ? (
                <Repeat className="h-5 w-5 text-wrong" />
              ) : (
                <BookOpen className="h-5 w-5 text-accent" />
              )}
              <h3 className="mt-3.5 font-display text-lg font-bold text-ink group-hover:text-accent transition-colors">
                {weakCount > 0 ? `Săn ${weakCount} câu sai` : 'Đề cương đầy đủ'}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {weakCount > 0
                  ? 'Tập trung luyện đúng các câu bạn từng làm nhầm hoặc đánh dấu cần xem lại.'
                  : 'Tra cứu nhanh cả 20 câu, tìm theo từ khoá và bật chế độ ẩn đáp án để tự dò bài.'}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-accent">
              {weakCount > 0 ? 'Ôn lại ngay' : 'Xem đề cương'} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>

      {/* Topic Quick-Launch List */}
      <div className="mt-12 border-t border-line pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-ink">
            4 phần kiến thức trọng tâm
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('sheet')}
            className="text-sm font-semibold text-accent hover:underline cursor-pointer"
          >
            Xem toàn bộ 20 câu →
          </button>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {TOPICS.map((topic) => (
            <div
              key={topic.id}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5"
            >
              <div>
                <p className="text-xs font-medium text-ink-muted tabular-nums">
                  Phần {topic.numeral}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {topic.questionCount} câu
                </p>
                <h3 className="mt-1 font-display text-base font-bold leading-snug text-ink sm:text-[17px]">
                  {topic.fullTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {topic.description}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line/80 pt-3.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onNavigate('quiz', { topic: topic.id, reviewOnly: false })}
                  className="text-accent hover:underline cursor-pointer"
                >
                  Trắc nghiệm
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('flashcards', { topic: topic.id })}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  Thẻ nhớ
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('match', { topic: topic.id })}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  Ghép đôi
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
