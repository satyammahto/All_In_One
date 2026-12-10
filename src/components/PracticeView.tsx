import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { TRACK_MAP, TRACKS } from '../data/tracks';
import { computeQuizScore } from '../engine/progress';
import { QuizQuestion, TrackId } from '../types/course';

interface PracticeViewProps {
  questions: QuizQuestion[];
  answers: Record<string, number>;
  onAnswer: (questionId: string, optionIndex: number) => void;
  onResetAnswers: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  questions,
  answers,
  onAnswer,
  onResetAnswers,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<'all' | TrackId>('all');

  const filtered = useMemo(
    () =>
      selectedTrack === 'all'
        ? questions
        : questions.filter((q) => q.trackId === selectedTrack),
    [questions, selectedTrack]
  );

  const score = useMemo(
    () =>
      computeQuizScore(
        questions,
        answers,
        selectedTrack === 'all' ? undefined : selectedTrack
      ),
    [questions, answers, selectedTrack]
  );

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1D1B18] dark:text-[#EFECE6]">
            Practice Challenges
          </h1>
          <p className="text-sm text-[#5A564F] dark:text-[#A8A49B] mt-1">
            Test your intuition across all six disciplines with instant step-by-step explanations.
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span>
            Score:{' '}
            <strong className="text-[#4A8550] dark:text-[#86C88C]">
              {score.correct} / {score.total}
            </strong>{' '}
            <span className="text-[#6B665D] dark:text-[#9E9A91]">
              ({score.answered} answered)
            </span>
          </span>
          {score.answered > 0 && (
            <button
              type="button"
              onClick={onResetAnswers}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium rounded-lg border border-[#1D1B18]/15 dark:border-white/15 bg-white dark:bg-[#23252C] hover:bg-[#F5F2EB] dark:hover:bg-[#2B2E38] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Quiz
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAE6DC] dark:bg-[#1B1D24] rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setSelectedTrack('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedTrack === 'all'
              ? 'bg-[#FCFBF8] dark:bg-[#282B35] text-[#1D1B18] dark:text-[#EFECE6] shadow-xs'
              : 'text-[#5A564F] dark:text-[#A8A49B] hover:text-[#1D1B18] dark:hover:text-white'
          }`}
        >
          All Tracks
        </button>
        {TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            onClick={() => setSelectedTrack(track.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedTrack === track.id
                ? 'bg-[#FCFBF8] dark:bg-[#282B35] text-[#1D1B18] dark:text-[#EFECE6] shadow-xs'
                : 'text-[#5A564F] dark:text-[#A8A49B] hover:text-[#1D1B18] dark:hover:text-white'
            }`}
          >
            {track.shortName}
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((q, idx) => {
          const track = TRACK_MAP[q.trackId];
          const chosen = answers[q.id];
          const hasAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;

          return (
            <article
              key={q.id}
              className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6B665D] dark:text-[#9E9A91] mb-2">
                  <span className={`font-medium ${track.accentTextClass}`}>
                    {track.name} · Question {idx + 1}
                  </span>
                  {hasAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isCorrect
                          ? 'text-[#34653A] dark:text-[#86C88C]'
                          : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Try reviewing
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h2 className="text-base font-semibold text-[#1D1B18] dark:text-[#EFECE6] leading-snug">
                  {q.prompt}
                </h2>

                {q.codeContext && (
                  <pre className="mt-3 p-2.5 rounded-lg bg-[#1D1E23] text-[#E6E3DC] font-mono text-xs overflow-x-auto">
                    {q.codeContext}
                  </pre>
                )}

                <div className="mt-4 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isRightOption = optIdx === q.correctIndex;

                    let styleClass =
                      'border-[#1D1B18]/12 dark:border-white/12 bg-white dark:bg-[#22252E] text-[#1D1B18] dark:text-[#EFECE6] hover:border-[#1D1B18]/35 dark:hover:border-white/30';

                    if (hasAnswered) {
                      if (isRightOption) {
                        styleClass =
                          'border-[#4A8550] bg-[#4A8550]/12 dark:bg-[#4A8550]/20 text-[#1D1B18] dark:text-[#EFECE6] font-medium';
                      } else if (isPicked && !isRightOption) {
                        styleClass =
                          'border-[#B91C1C] bg-[#B91C1C]/10 dark:bg-[#B91C1C]/20 text-[#991B1B] dark:text-[#FCA5A5]';
                      } else {
                        styleClass =
                          'border-[#1D1B18]/8 dark:border-white/8 opacity-55 bg-transparent';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onAnswer(q.id, optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-[13px] transition-colors flex items-center gap-2.5 cursor-pointer ${styleClass}`}
                      >
                        <span className="font-mono text-[11px] opacity-65 shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasAnswered && (
                <div className="rounded-xl p-3 bg-[#F5F2EB] dark:bg-[#22252E] border border-[#1D1B18]/10 dark:border-white/10 text-xs leading-relaxed text-[#3F3C36] dark:text-[#C5C1B8]">
                  <strong className="text-[#1D1B18] dark:text-[#EFECE6]">Explanation: </strong>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
