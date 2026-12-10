import React, { useMemo, useState } from 'react';
import { TRACK_MAP, TRACKS } from '../data/tracks';
import { CheatsheetSection, TrackId } from '../types/course';

interface CheatsheetsViewProps {
  sections: CheatsheetSection[];
  onJumpToTrack: (trackId: TrackId) => void;
}

export const CheatsheetsView: React.FC<CheatsheetsViewProps> = ({
  sections,
  onJumpToTrack,
}) => {
  const [filter, setFilter] = useState<'all' | TrackId>('all');

  const visible = useMemo(
    () => (filter === 'all' ? sections : sections.filter((s) => s.trackId === filter)),
    [sections, filter]
  );

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#1D1B18] dark:text-[#EFECE6]">
          Engineering Cheatsheets
        </h1>
        <p className="text-sm text-[#5A564F] dark:text-[#A8A49B] mt-1">
          High-density visual reference tables for complexity, latency, network ports, SQL, cryptography, and circuits.
        </p>
      </div>

      {/* Track filter controls */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAE6DC] dark:bg-[#1B1D24] rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filter === 'all'
              ? 'bg-[#FCFBF8] dark:bg-[#282B35] text-[#1D1B18] dark:text-[#EFECE6] shadow-xs'
              : 'text-[#5A564F] dark:text-[#A8A49B] hover:text-[#1D1B18] dark:hover:text-white'
          }`}
        >
          All Cheatsheets
        </button>
        {TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            onClick={() => setFilter(track.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === track.id
                ? 'bg-[#FCFBF8] dark:bg-[#282B35] text-[#1D1B18] dark:text-[#EFECE6] shadow-xs'
                : 'text-[#5A564F] dark:text-[#A8A49B] hover:text-[#1D1B18] dark:hover:text-white'
            }`}
          >
            {track.shortName}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {visible.map((sheet) => {
          const track = TRACK_MAP[sheet.trackId];
          return (
            <section
              key={sheet.id}
              className="bg-[#FCFBF8] dark:bg-[#1A1C23] border border-[#1D1B18]/10 dark:border-white/10 rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#1D1B18]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className={`text-xs font-medium ${track.accentTextClass}`}>
                    {track.name}
                  </div>
                  <h2 className="text-lg font-bold text-[#1D1B18] dark:text-[#EFECE6]">
                    {sheet.title}
                  </h2>
                  <p className="text-xs text-[#6B665D] dark:text-[#9E9A91] mt-0.5">
                    {sheet.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToTrack(sheet.trackId)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1D1B18]/15 dark:border-white/15 hover:bg-[#F5F2EB] dark:hover:bg-[#252832] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open {track.shortName} lessons
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-[#F5F2EB] dark:bg-[#21242D] text-[#5A564F] dark:text-[#A8A49B]">
                    <tr>
                      {sheet.columns.map((col) => (
                        <th key={col} className="py-2.5 px-5 font-semibold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1D1B18]/8 dark:divide-white/8">
                    {sheet.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="hover:bg-[#F5F2EB]/60 dark:hover:bg-white/4 transition-colors"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-3 px-5 ${
                              cIdx === 0
                                ? 'font-mono font-semibold text-[#1D1B18] dark:text-[#EFECE6] whitespace-nowrap'
                                : cIdx === 2 || cIdx === 3
                                ? 'font-mono text-[#3F3C36] dark:text-[#C5C1B8]'
                                : 'text-[#4A4640] dark:text-[#B5B0A6]'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
