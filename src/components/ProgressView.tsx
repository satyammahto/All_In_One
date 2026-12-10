import React, { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { computeQuizScore, computeTrackProgress } from '../engine/progress';
import { Lesson, QuizQuestion, TrackId, UserProgress } from '../types/course';

interface ProgressViewProps {
  lessons: Lesson[];
  questions: QuizQuestion[];
  progress: UserProgress;
  onOpenLesson: (lessonId: string) => void;
  onOpenTrack: (trackId: TrackId) => void;
  onResetAll: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  lessons,
  questions,
  progress,
  onOpenLesson,
  onOpenTrack,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalLessonStats = computeTrackProgress(lessons, progress.completedLessons);
  const totalQuizStats = computeQuizScore(questions, progress.quizAnswers);

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1D1B18] dark:text-[#EFECE6]">
            Learning Progress
          </h1>
          <p className="text-sm text-[#5A564F] dark:text-[#A8A49B] mt-1">
            Your saved progress across all six interactive engineering tracks.
          </p>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1D1B18]/15 dark:border-white/15 bg-white dark:bg-[#23252C] text-[#5A564F] dark:text-[#C5C1B8] hover:text-[#B91C1C] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">Clear all saved progress?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#B91C1C] text-white cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1D1B18]/15 dark:border-white/15 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Overview Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5">
          <div className="text-xs text-[#6B665D] dark:text-[#9E9A91]">Lessons Completed</div>
          <div className="text-2xl font-display font-bold mt-1 font-mono tabular-nums">
            {totalLessonStats.completed} / {totalLessonStats.total}
          </div>
          <div className="text-xs text-[#5A564F] dark:text-[#A8A49B] mt-1 tabular-nums">
            {totalLessonStats.percent}% of full curriculum
          </div>
        </div>

        <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5">
          <div className="text-xs text-[#6B665D] dark:text-[#9E9A91]">Practice Accuracy</div>
          <div className="text-2xl font-display font-bold mt-1 font-mono tabular-nums">
            {totalQuizStats.correct} / {totalQuizStats.total}
          </div>
          <div className="text-xs text-[#5A564F] dark:text-[#A8A49B] mt-1 tabular-nums">
            {totalQuizStats.answered} challenges attempted
          </div>
        </div>

        <div className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs text-[#6B665D] dark:text-[#9E9A91]">Active Curriculum</div>
            <div className="text-2xl font-display font-bold mt-1 font-mono tabular-nums">
              6 Disciplines
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenLesson(progress.lastLessonId)}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D95D39] hover:underline cursor-pointer w-fit"
          >
            Resume last lesson <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Per-Track Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TRACKS.map((track) => {
          const stats = computeTrackProgress(lessons, progress.completedLessons, track.id);
          const trackLessons = lessons.filter((l) => l.trackId === track.id);

          return (
            <section
              key={track.id}
              className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-base font-bold text-[#1D1B18] dark:text-[#EFECE6]">
                    {track.name}
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-[#5A564F] dark:text-[#A8A49B]">
                    {stats.completed}/{stats.total}
                  </span>
                </div>
                <p className="text-xs text-[#6B665D] dark:text-[#9E9A91] mb-3">
                  {track.tagline}
                </p>

                <div className="h-1.5 w-full rounded-full bg-[#1D1B18]/10 dark:bg-white/10 overflow-hidden mb-4">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${stats.percent}%`, backgroundColor: track.accentHex }}
                  />
                </div>

                <ul className="space-y-1.5">
                  {trackLessons.map((lesson) => {
                    const done = progress.completedLessons.includes(lesson.id);
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson.id)}
                          className="w-full flex items-center gap-2 text-left text-xs py-1 text-[#3F3C36] dark:text-[#C5C1B8] hover:text-[#1D1B18] dark:hover:text-white cursor-pointer"
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                              done
                                ? 'bg-[#4A8550] border-[#4A8550] text-white'
                                : 'border-[#1D1B18]/25 dark:border-white/25'
                            }`}
                          >
                            {done && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span className="truncate">{lesson.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenTrack(track.id)}
                className="w-full py-2 px-3 rounded-xl border border-[#1D1B18]/12 dark:border-white/12 text-xs font-semibold text-[#1D1B18] dark:text-[#EFECE6] hover:bg-[#F5F2EB] dark:hover:bg-[#252832] transition-colors cursor-pointer"
              >
                Open {track.shortName}
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
};
