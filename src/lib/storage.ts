export type MasteryLevel = 'unseen' | 'learning' | 'mastered';

export interface QuestionProgress {
  status: MasteryLevel;
  correctCount: number;
  wrongCount: number;
  needsReview: boolean;
  lastPracticedAt: number;
}

export interface StudyState {
  questions: Record<number, QuestionProgress>;
  bestStreak: number;
  bestQuizScore: number;
  bestMatchSeconds: number | null;
  totalAnswered: number;
  soundEnabled: boolean;
}

const STORAGE_KEY = 'gddp9_ttv_study_state_v1';

export const DEFAULT_STUDY_STATE: StudyState = {
  questions: {},
  bestStreak: 0,
  bestQuizScore: 0,
  bestMatchSeconds: null,
  totalAnswered: 0,
  soundEnabled: true,
};

export function loadStudyState(): StudyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STUDY_STATE };
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    return {
      questions: parsed.questions && typeof parsed.questions === 'object' ? parsed.questions : {},
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      bestQuizScore: typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : 0,
      bestMatchSeconds:
        typeof parsed.bestMatchSeconds === 'number' ? parsed.bestMatchSeconds : null,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { ...DEFAULT_STUDY_STATE };
  }
}

export function saveStudyState(state: StudyState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function getQuestionProgress(state: StudyState, questionId: number): QuestionProgress {
  return (
    state.questions[questionId] ?? {
      status: 'unseen',
      correctCount: 0,
      wrongCount: 0,
      needsReview: false,
      lastPracticedAt: 0,
    }
  );
}

export function getWeakQuestionIds(state: StudyState): number[] {
  return Object.entries(state.questions)
    .filter(([, p]) => p.needsReview || p.status === 'learning')
    .map(([id]) => Number(id))
    .sort((a, b) => a - b);
}

export function getMasteredCount(state: StudyState, ids?: number[]): number {
  const entries = ids
    ? ids.map((id) => state.questions[id]).filter(Boolean)
    : Object.values(state.questions);
  return entries.filter((p) => p.status === 'mastered').length;
}
