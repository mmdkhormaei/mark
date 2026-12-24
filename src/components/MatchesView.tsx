import { useState } from 'react';
import { Plus, ChevronLeft, Trophy } from 'lucide-react';
import type { MatchRecord } from '../utils/markRules';
import { computeMatchSummary, toPersianDigits, formatPersianDate } from '../utils/markRules';
import { PlayingCardArt } from './PlayingCardArt';

interface MatchesViewProps {
  matches: MatchRecord[];
  activeMatchId: string | null;
  onCreateMatch: () => void;
  onOpenMatch: (matchId: string) => void;
  onSetActiveMatch: (matchId: string) => void;
}

export function MatchesView({
  matches,
  activeMatchId,
  onCreateMatch,
  onOpenMatch,
  onSetActiveMatch,
}: MatchesViewProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'finished'>('all');

  const filteredMatches = matches.filter((m) => {
    if (filter === 'all') return true;
    return m.status === filter;
  });

  return (
    <div className="space-y-4">
      <header className="flex min-h-[56px] items-center justify-between gap-3">
        <div>
          <h1 className="m-0 text-2xl font-extrabold text-[#1b2a4e]">بازی‌ها</h1>
          <p className="m-0 mt-0.5 text-xs text-[#646b84]">
            {toPersianDigits(matches.length)} بازی ذخیره‌شده روی این دستگاه
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateMatch}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-[16px] bg-[#5b3fd6] px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">بازی جدید</span>
        </button>
      </header>

      {/* Segmented Filter matching Magas .mh-group-tabs */}
      <div
        className="grid max-w-[440px] grid-cols-3 gap-1 rounded-[19px] bg-[#e6e9f2] p-1"
        role="tablist"
        aria-label="فیلتر بازی‌ها"
      >
        {[
          { id: 'all' as const, label: 'همه' },
          { id: 'active' as const, label: 'در حال بازی' },
          { id: 'finished' as const, label: 'پایان‌یافته' },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[44px] rounded-[15px] text-sm font-bold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)]'
                  : 'text-[#646b84] hover:text-[#1b2a4e]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredMatches.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] bg-white px-5 py-12 text-center shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
          <PlayingCardArt className="h-36 w-40" />
          <h2 className="mt-3 mb-1 text-lg font-extrabold text-[#1b2a4e]">
            بازی‌ای در این دسته پیدا نشد
          </h2>
          <p className="m-0 max-w-[280px] text-sm leading-7 text-[#646b84]">
            می‌توانید همین حالا یک بازی جدید بسازید یا فیلتر دیگری انتخاب کنید.
          </p>
          <button
            type="button"
            onClick={onCreateMatch}
            className="mt-5 inline-flex min-h-[50px] items-center gap-2 rounded-[18px] bg-[#5b3fd6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
            ساخت بازی جدید
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredMatches.map((match) => {
            const summary = computeMatchSummary(match);
            const isSelected = match.id === activeMatchId;
            return (
              <div
                key={match.id}
                className={`flex flex-col gap-3 rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#fafbff] ${
                  isSelected ? 'ring-2 ring-[#5b3fd6]/30' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenMatch(match.id)}
                  className="flex w-full items-center gap-3 text-right"
                >
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-[#eee9ff] text-2xl">
                    {match.teamA.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="m-0 truncate text-base font-extrabold text-[#1b2a4e]">
                        {match.title}
                      </h2>
                    </div>
                    <p className="m-0 mt-0.5 truncate text-xs text-[#646b84]">
                      {match.teamA.name} در برابر {match.teamB.name}
                    </p>
                    <p className="m-0 mt-1 text-xs text-[#646b84] tabular-nums">
                      {toPersianDigits(summary.totalRounds)} دور ·{' '}
                      {match.status === 'active' ? 'در حال بازی' : 'پایان‌یافته'} ·{' '}
                      {formatPersianDate(match.updatedAt)}
                    </p>
                  </div>
                  <ChevronLeft className="h-5 w-5 shrink-0 text-[#9ea4b8]" aria-hidden="true" />
                </button>

                <div className="flex items-center justify-between gap-3 border-t border-[#eceef5] pt-3">
                  <div className="flex items-center gap-3 text-sm font-extrabold tabular-nums">
                    <span className={summary.leader === 'teamA' ? 'text-[#5b3fd6]' : 'text-[#1b2a4e]'}>
                      {match.teamA.name}: {toPersianDigits(summary.teamA.totalScore)}
                    </span>
                    <span className="text-[#d5dae8]">|</span>
                    <span className={summary.leader === 'teamB' ? 'text-[#5b3fd6]' : 'text-[#1b2a4e]'}>
                      {match.teamB.name}: {toPersianDigits(summary.teamB.totalScore)}
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#189b6b]">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      میز فعال
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetActiveMatch(match.id)}
                      className="min-h-[36px] shrink-0 rounded-[12px] bg-[#eee9ff] px-3 text-xs font-bold text-[#5b3fd6] transition-colors hover:bg-[#e4dcff]"
                    >
                      فعال‌سازی
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
