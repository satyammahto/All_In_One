import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ALL_LESSONS,
  CHEATSHEET_SECTIONS,
  QUIZ_QUESTIONS,
} from './data/practiceAndCheatsheets';
import {
  DEFAULT_PROGRESS,
  markLessonCompleted,
  recordQuizAnswer,
} from './engine/progress';
import { CheatsheetsView } from './components/CheatsheetsView';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { SearchModal } from './components/SearchModal';
import { StudioView } from './components/StudioView';
import { AppMode, TrackId, UserProgress } from './types/course';

const STORAGE_PROGRESS_KEY = 'atlas-lab-progress-v1';
const STORAGE_THEME_KEY = 'atlas-lab-theme-v1';

function loadInitialProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
      lastLessonId:
        typeof parsed.lastLessonId === 'string' && ALL_LESSONS.some((l) => l.id === parsed.lastLessonId)
          ? parsed.lastLessonId
          : DEFAULT_PROGRESS.lastLessonId,
      lastStepIndex: typeof parsed.lastStepIndex === 'number' ? Math.max(0, parsed.lastStepIndex) : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('learn');
  const [progress, setProgress] = useState<UserProgress>(loadInitialProgress);
  const [activeLessonId, setActiveLessonId] = useState<string>(() => loadInitialProgress().lastLessonId);
  const [stepIndex, setStepIndex] = useState<number>(() => loadInitialProgress().lastStepIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const activeLesson = useMemo(
    () => ALL_LESSONS.find((l) => l.id === activeLessonId) ?? ALL_LESSONS[0],
    [activeLessonId]
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  // Persist user progress
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PROGRESS_KEY,
        JSON.stringify({
          ...progress,
          lastLessonId: activeLesson.id,
          lastStepIndex: stepIndex,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [progress, activeLesson.id, stepIndex]);

  // Keyboard shortcuts: Ctrl/Cmd+K search, Left/Right step, R replay, Space pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || searchOpen) {
        return;
      }

      if (mode !== 'learn') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIndex((idx) => Math.min(activeLesson.steps.length - 1, idx + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((idx) => Math.max(0, idx - 1));
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        setIsPaused(false);
        setReplayNonce((n) => n + 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, activeLesson.steps.length, searchOpen]);

  const handleSelectLesson = (lessonId: string) => {
    const target = ALL_LESSONS.find((l) => l.id === lessonId);
    if (!target) return;
    setActiveLessonId(target.id);
    setStepIndex(0);
    setIsPaused(false);
    setMode('learn');
  };

  const handleSelectTrack = (trackId: TrackId) => {
    const firstLesson = ALL_LESSONS.find((l) => l.trackId === trackId);
    if (firstLesson) {
      handleSelectLesson(firstLesson.id);
    }
  };

  const handleStepChange = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(activeLesson.steps.length - 1, nextIdx));
    setStepIndex(clamped);
    if (clamped === activeLesson.steps.length - 1) {
      setProgress((prev) => markLessonCompleted(prev, activeLesson.id));
    }
  };

  const navItems: { id: AppMode; label: string }[] = [
    { id: 'learn', label: 'Learn' },
    { id: 'practice', label: 'Practice' },
    { id: 'cheatsheets', label: 'Cheatsheets' },
    { id: 'progress', label: 'Progress' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1D1B18] dark:bg-[#131418] dark:text-[#EFECE6] flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-14 bg-[#F5F2EB]/92 dark:bg-[#131418]/92 backdrop-blur-md border-b border-[#1D1B18]/10 dark:border-white/10">
        <div className="max-w-[1440px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (single line, no descriptor) */}
          <button
            type="button"
            onClick={() => setMode('learn')}
            className="font-display text-lg font-bold tracking-tight text-[#1D1B18] dark:text-[#EFECE6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Atlas Lab
          </button>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
            {navItems.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#1D1B18] dark:text-white'
                      : 'text-[#6B665D] dark:text-[#9E9A91] hover:text-[#1D1B18] dark:hover:text-[#EFECE6]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-[17px] h-0.5 bg-[#1D1B18] dark:bg-[#EFECE6] origin-center transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#1D1B18] dark:bg-[#EFECE6] text-[#FCFBF8] dark:text-[#131418] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline font-mono text-[10px] opacity-75">Ctrl K</kbd>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div key={mode} className="animate-stage-in">
          {mode === 'learn' && (
            <StudioView
              lessons={ALL_LESSONS}
              activeLesson={activeLesson}
              stepIndex={Math.min(stepIndex, activeLesson.steps.length - 1)}
              completedLessons={progress.completedLessons}
              isPaused={isPaused}
              replayNonce={replayNonce}
              isDark={isDark}
              onSelectLesson={handleSelectLesson}
              onSelectTrack={handleSelectTrack}
              onStepChange={handleStepChange}
              onTogglePause={() => setIsPaused((p) => !p)}
              onReplay={() => {
                setIsPaused(false);
                setReplayNonce((n) => n + 1);
              }}
              onCompleteLesson={(id) => setProgress((prev) => markLessonCompleted(prev, id))}
              onToggleTheme={() => setIsDark((d) => !d)}
              onOpenProgress={() => setMode('progress')}
            />
          )}

          {mode === 'practice' && (
            <PracticeView
              questions={QUIZ_QUESTIONS}
              answers={progress.quizAnswers}
              onAnswer={(qId, optIdx) =>
                setProgress((prev) => recordQuizAnswer(prev, qId, optIdx))
              }
              onResetAnswers={() =>
                setProgress((prev) => ({ ...prev, quizAnswers: {} }))
              }
            />
          )}

          {mode === 'cheatsheets' && (
            <CheatsheetsView
              sections={CHEATSHEET_SECTIONS}
              onJumpToTrack={handleSelectTrack}
            />
          )}

          {mode === 'progress' && (
            <ProgressView
              lessons={ALL_LESSONS}
              questions={QUIZ_QUESTIONS}
              progress={progress}
              onOpenLesson={handleSelectLesson}
              onOpenTrack={handleSelectTrack}
              onResetAll={() => {
                setProgress(DEFAULT_PROGRESS);
                setActiveLessonId(DEFAULT_PROGRESS.lastLessonId);
                setStepIndex(0);
              }}
            />
          )}
        </div>
      </main>

      <SearchModal
        open={searchOpen}
        lessons={ALL_LESSONS}
        onClose={() => setSearchOpen(false)}
        onSelectLesson={handleSelectLesson}
      />
    </div>
  );
}
