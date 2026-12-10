import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { TRACK_MAP } from '../data/tracks';
import { searchLessons } from '../engine/progress';
import { Lesson } from '../types/course';

interface SearchModalProps {
  open: boolean;
  lessons: Lesson[];
  onClose: () => void;
  onSelectLesson: (lessonId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  lessons,
  onClose,
  onSelectLesson,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => searchLessons(lessons, query), [lessons, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search lessons and concepts"
    >
      <div className="fixed inset-0 bg-black/45 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/18 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-modal-pop">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1D1B18]/10 dark:border-white/10">
          <Search className="w-4 h-4 text-[#6B665D] dark:text-[#9E9A91] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && results.length > 0) {
                onSelectLesson(results[0].id);
                onClose();
              }
            }}
            placeholder="Search Big-O, TCP, SQL Join, Diffie-Hellman, Ohm’s Law…"
            className="flex-1 bg-transparent text-sm text-[#1D1B18] dark:text-[#EFECE6] placeholder:text-[#8E897E] focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="p-1 rounded-md text-[#6B665D] hover:text-[#1D1B18] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6B665D] dark:text-[#9E9A91]">
              No matching lessons found for “{query}”.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((lesson) => {
                const track = TRACK_MAP[lesson.trackId];
                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectLesson(lesson.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#F5F2EB] dark:hover:bg-[#252832] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#6B665D] dark:text-[#9E9A91]">
                          <span style={{ color: track.accentHex }}>{track.name}</span> · {lesson.chapterTitle}
                        </div>
                        <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#EFECE6] truncate">
                          {lesson.title}
                        </div>
                        <div className="text-xs text-[#6B665D] dark:text-[#9E9A91] truncate">
                          {lesson.subtitle}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#8E897E] shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#1D1B18]/10 dark:border-white/10 bg-[#F5F2EB]/70 dark:bg-[#15171D] flex items-center justify-between text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
          <span>{results.length} lesson(s) available</span>
          <span>Enter to open · Esc to close</span>
        </div>
      </div>
    </div>
  );
};
