import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Binary,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  Globe,
  Layers,
  Lightbulb,
  Menu,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { TRACK_MAP, TRACKS } from '../data/tracks';
import { computeBigOSteps } from '../engine/simulations';
import { computeTrackProgress } from '../engine/progress';
import { Lesson, TrackId } from '../types/course';
import { AlgorithmsStage } from './stages/AlgorithmsStage';
import { CryptographyStage } from './stages/CryptographyStage';
import { ElectronicsStage } from './stages/ElectronicsStage';
import { NetworkingStage } from './stages/NetworkingStage';
import { SqlStage } from './stages/SqlStage';
import { SystemDesignStage } from './stages/SystemDesignStage';

interface StudioViewProps {
  lessons: Lesson[];
  activeLesson: Lesson;
  stepIndex: number;
  completedLessons: string[];
  isPaused: boolean;
  replayNonce: number;
  isDark: boolean;
  onSelectLesson: (lessonId: string) => void;
  onSelectTrack: (trackId: TrackId) => void;
  onStepChange: (nextIndex: number) => void;
  onTogglePause: () => void;
  onReplay: () => void;
  onCompleteLesson: (lessonId: string) => void;
  onToggleTheme: () => void;
  onOpenProgress: () => void;
}

const TRACK_ICONS: Record<TrackId, React.ComponentType<{ className?: string }>> = {
  algorithms: Binary,
  'system-design': Layers,
  networking: Globe,
  sql: Database,
  cryptography: Shield,
  electronics: Cpu,
};

export const StudioView: React.FC<StudioViewProps> = ({
  lessons,
  activeLesson,
  stepIndex,
  completedLessons,
  isPaused,
  replayNonce,
  isDark,
  onSelectLesson,
  onSelectTrack,
  onStepChange,
  onTogglePause,
  onReplay,
  onCompleteLesson,
  onToggleTheme,
  onOpenProgress,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bigON, setBigON] = useState(2);

  const track = TRACK_MAP[activeLesson.trackId];
  const trackLessons = useMemo(
    () => lessons.filter((l) => l.trackId === activeLesson.trackId),
    [lessons, activeLesson.trackId]
  );
  const overallProgress = useMemo(
    () => computeTrackProgress(lessons, completedLessons),
    [lessons, completedLessons]
  );

  const currentStep = activeLesson.steps[stepIndex] ?? activeLesson.steps[0];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === activeLesson.steps.length - 1;
  const nextStep = !isLastStep ? activeLesson.steps[stepIndex + 1] : null;
  const isLessonCompleted = completedLessons.includes(activeLesson.id);

  // Determine next lesson in sequence for "Complete & Next Lesson"
  const activeLessonGlobalIdx = lessons.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    activeLessonGlobalIdx >= 0 && activeLessonGlobalIdx < lessons.length - 1
      ? lessons[activeLessonGlobalIdx + 1]
      : null;

  const gridClass =
    track.gridVariant === 'blueprint'
      ? 'bg-blueprint-grid'
      : track.gridVariant === 'ortho'
      ? 'bg-ortho-grid'
      : 'bg-iso-grid';

  const bigOStats = computeBigOSteps(
    activeLesson.visualId === 'algo-big-o'
      ? bigON !== 2
        ? bigON
        : stepIndex === 0
        ? 2
        : stepIndex === 1
        ? 4
        : 8
      : 4
  );

  const handlePrimaryAdvance = () => {
    if (!isLastStep) {
      onStepChange(stepIndex + 1);
      return;
    }
    onCompleteLesson(activeLesson.id);
    if (nextLesson) {
      onSelectLesson(nextLesson.id);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-5 overflow-y-auto pr-1">
        {/* 6 Unified Disciplines */}
        <div>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <span className="text-xs font-semibold text-[#5A564F] dark:text-[#A8A49B]">
              Subjects
            </span>
            <span className="text-xs font-mono text-[#787268] dark:text-[#8E8A82] tabular-nums">
              6 tracks
            </span>
          </div>
          <div className="space-y-1">
            {TRACKS.map((item) => {
              const Icon = TRACK_ICONS[item.id];
              const active = item.id === activeLesson.trackId;
              const tProg = computeTrackProgress(lessons, completedLessons, item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTrack(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs font-medium transition-colors border cursor-pointer ${
                    active
                      ? 'bg-[#FCFBF8] dark:bg-[#232630] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/25 dark:border-white/25 shadow-xs'
                      : 'bg-transparent border-transparent text-[#5A564F] dark:text-[#A8A49B] hover:bg-[#1D1B18]/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: active ? item.accentHex : `${item.accentHex}1F`,
                      color: active ? '#FFFFFF' : item.accentHex,
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="flex-1 truncate">{item.name}</span>
                  <span className="text-[11px] font-mono opacity-65 tabular-nums shrink-0">
                    {tProg.completed}/{tProg.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Track Lessons */}
        <div className="border-t border-[#1D1B18]/10 dark:border-white/10 pt-4">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#EFECE6]">
              {track.name}
            </span>
            <span className="text-[11px] font-mono text-[#787268] dark:text-[#8E8A82] tabular-nums">
              {trackLessons.length} lessons
            </span>
          </div>
          <nav aria-label={`${track.name} lessons`} className="space-y-1">
            {trackLessons.map((lesson, idx) => {
              const isSelected = lesson.id === activeLesson.id;
              const done = completedLessons.includes(lesson.id);
              const prevLesson = idx > 0 ? trackLessons[idx - 1] : null;
              const showChapterHeader = !prevLesson || prevLesson.chapterTitle !== lesson.chapterTitle;
              return (
                <React.Fragment key={lesson.id}>
                  {showChapterHeader && (
                    <div className="px-2 pt-2.5 pb-0.5 text-[10px] font-mono uppercase tracking-wider text-[#787268] dark:text-[#8E8A82]">
                      {lesson.chapterTitle}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? `${track.accentSoftClass} text-[#1D1B18] dark:text-[#EFECE6] font-semibold`
                        : 'text-[#4A4640] dark:text-[#B5B0A6] hover:bg-[#1D1B18]/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-mono border ${
                        done
                          ? 'bg-[#4A8550] border-[#4A8550] text-white'
                          : isSelected
                          ? 'border-current'
                          : 'border-[#1D1B18]/25 dark:border-white/25'
                      }`}
                    >
                      {done ? <Check className="w-2.5 h-2.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="leading-snug">{lesson.title}</div>
                      <div className="text-[11px] font-normal text-[#787268] dark:text-[#8E8A82] mt-0.5">
                        {lesson.difficulty} · {lesson.durationMin}m
                      </div>
                    </div>
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Progress & Theme Switch */}
      <div className="pt-4 mt-4 border-t border-[#1D1B18]/10 dark:border-white/10 space-y-3">
        <button
          type="button"
          onClick={onOpenProgress}
          className="w-full text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-[#4A4640] dark:text-[#C5C1B8] group-hover:text-[#1D1B18] dark:group-hover:text-white">
              Course progress
            </span>
            <span className="font-mono tabular-nums text-[#5A564F] dark:text-[#A8A49B]">
              {overallProgress.completed} / {overallProgress.total}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#1D1B18]/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                width: `${overallProgress.percent}%`,
                backgroundColor: track.accentHex,
              }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#1D1B18]/12 dark:border-white/12 bg-white/60 dark:bg-[#1D1F26] text-xs font-medium text-[#3F3C36] dark:text-[#D5D1C8] hover:border-[#1D1B18]/25 dark:hover:border-white/25 transition-colors cursor-pointer"
        >
          <span>{isDark ? 'Dark blueprint' : 'Warm paper'}</span>
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 lg:py-5">
      {/* Mobile Subject & Lesson Bar */}
      <div className="flex items-center justify-between gap-3 mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FCFBF8] dark:bg-[#1C1E25] border border-[#1D1B18]/15 dark:border-white/15 text-xs font-medium cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>
            {track.shortName}: {activeLesson.title}
          </span>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          className="p-2 rounded-lg bg-[#FCFBF8] dark:bg-[#1C1E25] border border-[#1D1B18]/15 dark:border-white/15 cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#F5F2EB] dark:bg-[#15171D] p-5 h-full shadow-xl z-10 flex flex-col animate-step-in">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display font-semibold text-base">Course Navigation</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </div>
        </div>
      )}

      {/* Signature 3-Pane Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)_340px] gap-5 items-start">
        {/* Pane 1: Left Curriculum Rail */}
        <aside
          aria-label="Course curriculum"
          className="hidden lg:block sticky top-[76px] h-[calc(100vh-96px)] bg-[#F9F7F2] dark:bg-[#181A20] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-4"
        >
          {sidebarContent}
        </aside>

        {/* Pane 2: Center Interactive Animated Stage + Step Timeline */}
        <section className="flex flex-col gap-4 min-w-0">
          {/* Lesson Header */}
          <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B665D] dark:text-[#9E9A91] mb-1.5">
              <span>
                {track.name} / {activeLesson.chapterTitle} · Lesson {activeLesson.lessonNumberInChapter} of{' '}
                {activeLesson.chapterLessonCount}
              </span>
              <span className="font-mono tabular-nums">
                {activeLesson.durationMin} min · {activeLesson.difficulty} · {activeLesson.steps.length} steps
              </span>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-3 mb-4">
              <div key={activeLesson.id} className="min-w-0 animate-step-in">
                <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1D1B18] dark:text-[#EFECE6]">
                  {activeLesson.title}
                </h1>
                <p className="text-sm text-[#5A564F] dark:text-[#A8A49B] mt-1">
                  {activeLesson.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={onReplay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1D1B18]/15 dark:border-white/15 bg-white dark:bg-[#23252C] text-[#1D1B18] dark:text-[#EFECE6] hover:bg-[#F5F2EB] dark:hover:bg-[#2B2E38] active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay
                </button>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1D1B18]/15 dark:border-white/15 bg-white dark:bg-[#23252C] text-[#1D1B18] dark:text-[#EFECE6] hover:bg-[#F5F2EB] dark:hover:bg-[#2B2E38] active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {isPaused ? 'Play' : 'Pause'}
                </button>
              </div>
            </div>

            {/* Interactive Drafting Canvas */}
            <div
              key={`${activeLesson.id}-${replayNonce}`}
              data-testid="interactive-stage"
              className={`${gridClass} ${isPaused ? 'motion-paused' : ''} animate-stage-in rounded-xl border border-[#1D1B18]/12 dark:border-white/12 bg-[#FAF8F3] dark:bg-[#15171D] p-4 sm:p-5 min-h-[400px] flex flex-col transition-colors duration-300`}
            >
              {activeLesson.trackId === 'algorithms' && (
                <AlgorithmsStage
                  lesson={activeLesson}
                  stepIndex={stepIndex}
                  isPaused={isPaused}
                  onBigOChange={setBigON}
                />
              )}
              {activeLesson.trackId === 'system-design' && (
                <SystemDesignStage
                  lesson={activeLesson}
                  stepIndex={stepIndex}
                  isPaused={isPaused}
                />
              )}
              {activeLesson.trackId === 'networking' && (
                <NetworkingStage
                  lesson={activeLesson}
                  stepIndex={stepIndex}
                  isPaused={isPaused}
                />
              )}
              {activeLesson.trackId === 'sql' && (
                <SqlStage
                  lesson={activeLesson}
                  stepIndex={stepIndex}
                  isPaused={isPaused}
                />
              )}
              {activeLesson.trackId === 'cryptography' && (
                <CryptographyStage
                  lesson={activeLesson}
                  stepIndex={stepIndex}
                  isPaused={isPaused}
                />
              )}
              {activeLesson.trackId === 'electronics' && (
                <ElectronicsStage
                  lesson={activeLesson}
                  stepIndex={stepIndex}
                  isPaused={isPaused}
                />
              )}
            </div>
          </div>

          {/* Bottom Stepper Timeline matching Algo Lab & Designed to Scale */}
          <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl px-4 py-3.5">
            <div className="flex items-center justify-between text-xs text-[#6B665D] dark:text-[#9E9A91] mb-3">
              <span className="font-medium text-[#3F3C36] dark:text-[#D5D1C8]">
                In this lesson
              </span>
              <span className="font-mono tabular-nums">
                Step {stepIndex + 1} of {activeLesson.steps.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous step"
                disabled={isFirstStep}
                onClick={() => onStepChange(stepIndex - 1)}
                className="p-2 rounded-lg border border-[#1D1B18]/12 dark:border-white/12 disabled:opacity-35 hover:bg-[#1D1B18]/5 dark:hover:bg-white/5 cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <ol className="flex-1 flex items-center justify-between gap-2 overflow-x-auto pb-1">
                {activeLesson.steps.map((step, idx) => {
                  const isCurrent = idx === stepIndex;
                  const isPast = idx < stepIndex;
                  return (
                    <li key={step.id} className="flex-1 min-w-[78px]">
                      <button
                        type="button"
                        onClick={() => onStepChange(idx)}
                        className="w-full flex flex-col items-center gap-1.5 group cursor-pointer"
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-semibold border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isCurrent
                              ? 'text-white border-transparent scale-110 shadow-sm'
                              : isPast
                              ? 'bg-[#1D1B18]/8 dark:bg-white/12 text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/20 dark:border-white/20'
                              : 'bg-white dark:bg-[#23252C] text-[#6B665D] dark:text-[#9E9A91] border-[#1D1B18]/15 dark:border-white/15 group-hover:border-[#1D1B18]/35 group-hover:scale-105'
                          }`}
                          style={isCurrent ? { backgroundColor: track.accentHex } : undefined}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={`text-[11px] text-center leading-tight truncate max-w-full transition-colors duration-200 ${
                            isCurrent
                              ? 'font-semibold text-[#1D1B18] dark:text-[#EFECE6]'
                              : 'text-[#6B665D] dark:text-[#9E9A91]'
                          }`}
                        >
                          {step.shortLabel}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <button
                type="button"
                aria-label="Next step"
                disabled={isLastStep}
                onClick={() => onStepChange(stepIndex + 1)}
                className="p-2 rounded-lg border border-[#1D1B18]/12 dark:border-white/12 disabled:opacity-35 hover:bg-[#1D1B18]/5 dark:hover:bg-white/5 cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Pane 3: Right Narrative & Live Inspector Rail */}
        <aside aria-label="Lesson explanation and inspector" className="flex flex-col gap-4">
          {/* Step Narrative Card */}
          <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5 flex flex-col gap-4">
            <div key={`${activeLesson.id}-${stepIndex}`} className="flex flex-col gap-4 animate-step-in">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#6B665D] dark:text-[#9E9A91] tabular-nums">
                  Step {stepIndex + 1} / {activeLesson.steps.length}
                </span>
                <span className={`font-medium ${track.accentTextClass}`}>
                  {currentStep.categoryLabel}
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold tracking-tight text-[#1D1B18] dark:text-[#EFECE6] mb-3">
                  {currentStep.heading}
                </h2>
                <div className="space-y-2.5 text-[14.5px] leading-relaxed text-[#3F3C36] dark:text-[#C5C1B8]">
                  {currentStep.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>

              {/* Subtle Key Idea Callout (Clean hairline border, zero thick left stripe) */}
              <div className={`rounded-xl p-3.5 border ${track.accentBorderClass} ${track.accentSoftClass}`}>
                <div className={`flex items-center gap-1.5 text-xs font-semibold mb-1 ${track.accentTextClass}`}>
                  <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                  <span>{currentStep.calloutTitle}</span>
                </div>
                <p className="text-xs leading-relaxed text-[#3F3C36] dark:text-[#D5D1C8]">
                  {currentStep.calloutText}
                </p>
              </div>
            </div>

            {/* Step Action Controls */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={isFirstStep}
                onClick={() => onStepChange(stepIndex - 1)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#1D1B18]/15 dark:border-white/15 bg-white dark:bg-[#23252C] text-xs font-medium text-[#3F3C36] dark:text-[#D5D1C8] disabled:opacity-40 hover:bg-[#F5F2EB] dark:hover:bg-[#2B2E38] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
                type="button"
                onClick={handlePrimaryAdvance}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white hover:brightness-105 active:scale-[0.98] transition-all duration-150 whitespace-nowrap truncate cursor-pointer ${track.accentBgClass}`}
              >
                <span className="truncate">
                  {nextStep
                    ? `Next: ${nextStep.shortLabel}`
                    : isLessonCompleted && nextLesson
                    ? `Next: ${nextLesson.title}`
                    : nextLesson
                    ? 'Complete & Next Lesson'
                    : 'Mark Lesson Complete'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>

            <div className="text-[11px] font-mono text-[#787268] dark:text-[#8E8A82] text-center">
              ← → step · R replay · Space pause
            </div>
          </div>

          {/* Dynamic Context Card: Code / Protocol Specs / Live Steps / Checklist */}
          {activeLesson.codeSnippet && (
            <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-semibold text-[#1D1B18] dark:text-[#EFECE6]">
                  {activeLesson.codeSnippet.title}
                </h3>
                <span className="text-[11px] font-mono text-[#787268] dark:text-[#8E8A82]">
                  {activeLesson.codeSnippet.language}
                </span>
              </div>
              <div className="rounded-xl bg-[#1D1E23] text-[#E6E3DC] p-3 font-mono text-[11.5px] leading-relaxed overflow-x-auto">
                {activeLesson.codeSnippet.lines.map((line, i) => {
                  const lineNo = i + 1;
                  const highlighted = currentStep.highlightLines?.includes(lineNo);
                  return (
                    <div
                      key={i}
                      className={`flex gap-3 px-1.5 rounded transition-colors duration-250 ${
                        highlighted ? 'bg-white/14 text-white font-medium' : 'opacity-75'
                      }`}
                    >
                      <span className="text-[#78756E] select-none w-4 text-right tabular-nums">
                        {lineNo}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeLesson.protocolMeta && (
            <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-4">
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-sm font-semibold text-[#1445A8] dark:text-[#7FB0FF]">
                  Protocol Overview · {activeLesson.protocolMeta.name}
                </h3>
              </div>
              <dl className="divide-y divide-[#1D1B18]/8 dark:divide-white/8 text-xs">
                {[
                  ['Full Name', activeLesson.protocolMeta.fullName],
                  ['OSI Layer', activeLesson.protocolMeta.layer],
                  ['Default Port', activeLesson.protocolMeta.port],
                  ['Transport', activeLesson.protocolMeta.transport],
                  ['Format', activeLesson.protocolMeta.format],
                  ['Defined In', activeLesson.protocolMeta.spec],
                ].map(([label, val]) => (
                  <div key={label} className="py-1.5 flex items-baseline justify-between gap-3">
                    <dt className="text-[#6B665D] dark:text-[#9E9A91] shrink-0">{label}</dt>
                    <dd className="font-mono text-right text-[#1D1B18] dark:text-[#EFECE6]">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {activeLesson.visualId === 'algo-big-o' ? (
            <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-[#1D1B18] dark:text-[#EFECE6] mb-2.5">
                Steps taken (n = {bigOStats.n})
              </h3>
              <dl className="space-y-2 text-xs font-mono tabular-nums">
                {[
                  ['O(1)', 'constant', bigOStats.constant],
                  ['O(log n)', 'logarithmic', bigOStats.logarithmic],
                  ['O(n)', 'linear', bigOStats.linear],
                  ['O(n²)', 'quadratic', bigOStats.quadratic],
                ].map(([sym, desc, count]) => (
                  <div key={String(sym)} className="flex items-center justify-between">
                    <span>
                      <strong className="text-[#1D1B18] dark:text-[#EFECE6]">{sym}</strong>{' '}
                      <span className="font-sans text-[#6B665D] dark:text-[#9E9A91]">{desc}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#1D1B18]/6 dark:bg-white/10 font-semibold">
                      {count}
                    </span>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-[#1D1B18] dark:text-[#EFECE6] mb-2.5">
                You’ll learn
              </h3>
              <ul className="space-y-2 text-xs text-[#4A4640] dark:text-[#B5B0A6]">
                {activeLesson.youWillLearn.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-1 w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: track.accentHex }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
