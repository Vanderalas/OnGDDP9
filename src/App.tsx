import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopicId, getQuestionsByTopic, QUESTIONS } from './data/questions';
import {
  DEFAULT_STUDY_STATE,
  StudyState,
  getQuestionProgress,
  getWeakQuestionIds,
  loadStudyState,
  saveStudyState,
} from './lib/storage';
import { AppView, HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { FlashcardsView } from './components/FlashcardsView';
import { MatchGameView } from './components/MatchGameView';
import { StudySheetView } from './components/StudySheetView';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'quiz', label: 'Trắc nghiệm' },
  { id: 'flashcards', label: 'Thẻ nhớ' },
  { id: 'match', label: 'Ghép đôi' },
  { id: 'sheet', label: 'Đề cương' },
];

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [topicId, setTopicId] = useState<TopicId>('all');
  const [reviewOnly, setReviewOnly] = useState(false);
  const [studyState, setStudyState] = useState<StudyState>(() => loadStudyState());

  useEffect(() => {
    saveStudyState(studyState);
  }, [studyState]);

  const weakIds = useMemo(() => getWeakQuestionIds(studyState), [studyState]);

  const activeQuestions = useMemo(() => {
    if (view === 'quiz' && reviewOnly) {
      return QUESTIONS.filter((q) => weakIds.includes(q.id));
    }
    return getQuestionsByTopic(topicId);
  }, [view, reviewOnly, topicId, weakIds]);

  const handleNavigate = useCallback(
    (nextView: AppView, opts?: { topic?: TopicId; reviewOnly?: boolean }) => {
      if (opts?.topic !== undefined) setTopicId(opts.topic);
      if (opts?.reviewOnly !== undefined) setReviewOnly(opts.reviewOnly);
      else if (nextView !== 'quiz') setReviewOnly(false);
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleAnswerResult = useCallback(
    (questionId: number, isCorrect: boolean, currentStreak: number) => {
      setStudyState((prev) => {
        const current = getQuestionProgress(prev, questionId);
        const nextCorrect = current.correctCount + (isCorrect ? 1 : 0);
        const nextWrong = current.wrongCount + (isCorrect ? 0 : 1);
        const nextStatus = isCorrect ? 'mastered' : 'learning';
        return {
          ...prev,
          totalAnswered: prev.totalAnswered + 1,
          bestStreak: Math.max(prev.bestStreak, currentStreak),
          questions: {
            ...prev.questions,
            [questionId]: {
              status: nextStatus,
              correctCount: nextCorrect,
              wrongCount: nextWrong,
              needsReview: !isCorrect,
              lastPracticedAt: Date.now(),
            },
          },
        };
      });
    },
    []
  );

  const handleFinishQuiz = useCallback((score: number) => {
    setStudyState((prev) => ({
      ...prev,
      bestQuizScore: Math.max(prev.bestQuizScore, score),
    }));
  }, []);

  const handleRateCard = useCallback((questionId: number, mastered: boolean) => {
    setStudyState((prev) => {
      const current = getQuestionProgress(prev, questionId);
      return {
        ...prev,
        questions: {
          ...prev.questions,
          [questionId]: {
            ...current,
            status: mastered ? 'mastered' : 'learning',
            needsReview: !mastered,
            lastPracticedAt: Date.now(),
          },
        },
      };
    });
  }, []);

  const handleCompleteMatch = useCallback((elapsedSeconds: number, matchedIds: number[]) => {
    setStudyState((prev) => {
      const nextQuestions = { ...prev.questions };
      for (const id of matchedIds) {
        const current = getQuestionProgress(prev, id);
        nextQuestions[id] = {
          ...current,
          correctCount: current.correctCount + 1,
          status: current.status === 'unseen' ? 'mastered' : current.status,
          lastPracticedAt: Date.now(),
        };
      }
      return {
        ...prev,
        bestMatchSeconds:
          prev.bestMatchSeconds === null
            ? elapsedSeconds
            : Math.min(prev.bestMatchSeconds, elapsedSeconds),
        questions: nextQuestions,
      };
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    setStudyState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setStudyState({ ...DEFAULT_STUDY_STATE, soundEnabled: studyState.soundEnabled });
    setReviewOnly(false);
  }, [studyState.soundEnabled]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Top Bar Contract: Zone 1 Brand · Zone 2 Nav Links · Zone 3 Primary Action */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-base font-bold tracking-tight text-ink whitespace-nowrap shrink-0 sm:text-lg cursor-pointer"
          >
            Ôn Địa Phương 9
          </button>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-muted"
          >
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                    active
                      ? 'text-ink underline decoration-accent decoration-2 underline-offset-8'
                      : 'hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                handleNavigate('quiz', {
                  topic: 'all',
                  reviewOnly: weakIds.length > 0 && view !== 'quiz',
                })
              }
              className="whitespace-nowrap shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
            >
              {weakIds.length > 0 && view !== 'quiz' ? `Ôn ${weakIds.length} câu` : 'Chơi ngay'}
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip (compact, single-line scrollable) */}
        <nav
          aria-label="Điều hướng di động"
          className="flex md:hidden items-center gap-4 overflow-x-auto no-scrollbar border-t border-line/70 px-4 py-2 text-xs font-medium text-ink-muted"
        >
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  active ? 'text-accent font-semibold border-b-2 border-accent' : 'hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            studyState={studyState}
            weakCount={weakIds.length}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'quiz' && (
          <QuizView
            questions={activeQuestions}
            topicId={topicId}
            onTopicChange={setTopicId}
            reviewOnly={reviewOnly}
            onToggleReviewOnly={setReviewOnly}
            weakCount={weakIds.length}
            soundEnabled={studyState.soundEnabled}
            onToggleSound={handleToggleSound}
            onAnswerResult={handleAnswerResult}
            onFinishQuiz={handleFinishQuiz}
            onExitHome={() => handleNavigate('home')}
          />
        )}

        {view === 'flashcards' && (
          <FlashcardsView
            questions={getQuestionsByTopic(topicId)}
            topicId={topicId}
            onTopicChange={setTopicId}
            studyState={studyState}
            soundEnabled={studyState.soundEnabled}
            onRateCard={handleRateCard}
          />
        )}

        {view === 'match' && (
          <MatchGameView
            questions={getQuestionsByTopic(topicId)}
            topicId={topicId}
            onTopicChange={setTopicId}
            bestMatchSeconds={studyState.bestMatchSeconds}
            soundEnabled={studyState.soundEnabled}
            onCompleteMatch={handleCompleteMatch}
          />
        )}

        {view === 'sheet' && (
          <StudySheetView
            studyState={studyState}
            onToggleMastered={handleRateCard}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-line py-6 text-center text-xs text-ink-muted">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          Trọng tâm ôn tập Cuối học kì 1 · Môn Giáo dục Địa phương lớp 9 (2026–2027) · Trường THCS Tùng Thiện Vương
        </div>
      </footer>
    </div>
  );
}
