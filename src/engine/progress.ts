import { Lesson, QuizQuestion, TrackId, UserProgress } from '../types/course';

export const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: [],
  quizAnswers: {},
  lastLessonId: 'algo-big-o',
  lastStepIndex: 0,
};

export function markLessonCompleted(progress: UserProgress, lessonId: string): UserProgress {
  if (progress.completedLessons.includes(lessonId)) return progress;
  return {
    ...progress,
    completedLessons: [...progress.completedLessons, lessonId],
  };
}

export function recordQuizAnswer(
  progress: UserProgress,
  questionId: string,
  optionIndex: number
): UserProgress {
  return {
    ...progress,
    quizAnswers: {
      ...progress.quizAnswers,
      [questionId]: optionIndex,
    },
  };
}

export function computeTrackProgress(
  lessons: Lesson[],
  completedLessons: string[],
  trackId?: TrackId
): { completed: number; total: number; percent: number } {
  const scoped = trackId ? lessons.filter((l) => l.trackId === trackId) : lessons;
  const completedSet = new Set(completedLessons);
  const completed = scoped.filter((l) => completedSet.has(l.id)).length;
  const total = scoped.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}

export function computeQuizScore(
  questions: QuizQuestion[],
  answers: Record<string, number>,
  trackId?: TrackId
): { answered: number; correct: number; total: number } {
  const scoped = trackId ? questions.filter((q) => q.trackId === trackId) : questions;
  let answered = 0;
  let correct = 0;
  for (const q of scoped) {
    if (q.id in answers) {
      answered++;
      if (answers[q.id] === q.correctIndex) correct++;
    }
  }
  return { answered, correct, total: scoped.length };
}

export function searchLessons(lessons: Lesson[], query: string): Lesson[] {
  const q = query.trim().toLowerCase();
  if (!q) return lessons;
  return lessons.filter((lesson) => {
    const haystack = [
      lesson.title,
      lesson.subtitle,
      lesson.chapterTitle,
      lesson.trackId,
      ...lesson.steps.map((s) => `${s.heading} ${s.shortLabel}`),
      ...lesson.youWillLearn,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
