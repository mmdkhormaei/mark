import { useState } from 'react';
import { Plus, ChevronLeft, Trophy, Trash2 } from 'lucide-react';
import type { MatchRecord } from '../utils/markRules';
import {
  computeMatchSummary,
  formatScoreAsHands,
  toPersianDigits,
  formatPersianDate,
} from '../utils/markRules';
import { PlayingCardArt } from './PlayingCardArt';
import { ThemeToggle } from './ThemeToggle';

interface MatchesViewProps {
  matches: MatchRecord[];
  activeMatchId: string | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onCreateMatch: () => void;
  onOpenMatch: (matchId: string) => void;
  onSetActiveMatch: (matchId: string) => void;
  onClearAll: () => void;
}

export function MatchesView({
  matches,
  activeMatchId,
  isDark,
  onToggleTheme,
  onCreateMatch,
  onOpenMatch,
  onSetActiveMatch,
  onClearAll,
}: MatchesViewProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'finished'>('all');

  const filteredMatches = matches.filter((m) => {
    if (filter === 'all') return true;
    return m.status === filter;
  });

  return (
    <div className="space-y-4">
      <header className="flex min-h-[56px] items-center justify-between gap-2.5">
        <div>
          <h1 className="m-0 text-xl font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
            بازی‌ها
          </h1>
          <p className="m-0 mt-0.5 text-xs text-[#646b84] dark:text-[#93a0bf]">
            {toPersianDigits(matches.length)} بازی ذخیره‌شده روی این دستگاه
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onCreateMatch}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[16px] bg-[#5b3fd6] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#4a2fb8] sm:min-h-[46px] sm:px-4 sm:text-sm dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
          >
            <Plus className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            <span className="whitespace-nowrap">بازی جدید</span>
          </button>
        </div>
      </header>

      {/* Segmented Filter */}
      <div
        className="grid max-w-[440px] grid-cols-3 gap-1 rounded-[19px] bg-[#e6e9f2] p-1 dark:bg-[#1d2847]"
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
              className={`min-h-[44px] rounded-[15px] text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                active
                  ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)] dark:bg-[#2a385c] dark:text-[#f0f3ff]'
                  : 'text-[#646b84] hover:text-[#1b2a4e] dark:text-[#93a0bf] dark:hover:text-[#f0f3ff]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredMatches.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] bg-white px-5 py-12 text-center shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
          <PlayingCardArt className="h-36 w-40" />
          <h2 className="mt-3 mb-1 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
            بازی‌ای در این دسته پیدا نشد
          </h2>
          <p className="m-0 max-w-[280px] text-sm leading-7 text-[#646b84] dark:text-[#93a0bf]">
            می‌توانید همین حالا یک بازی جدید بسازید یا فیلتر دیگری انتخاب کنید.
          </p>
          <button
            type="button"
            onClick={onCreateMatch}
            className="mt-5 inline-flex min-h-[50px] items-center gap-2 rounded-[18px] bg-[#5b3fd6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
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
            const handsA = formatScoreAsHands(summary.teamA.totalScore);
            const handsB = formatScoreAsHands(summary.teamB.totalScore);

            return (
              <div
                key={match.id}
                className={`flex flex-col gap-3 rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#fafbff] dark:border dark:border-[#2a385c] dark:bg-[#18213a] dark:hover:bg-[#1e2946] ${
                  isSelected ? 'ring-2 ring-[#5b3fd6]/35 dark:ring-[#745bff]/50' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenMatch(match.id)}
                  className="flex w-full items-center gap-3 text-right"
                >
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-[#eee9ff] text-2xl dark:bg-[#261f4e]">
                    {match.teamA.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="m-0 truncate text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                      {match.title}
                    </h2>
                    <p className="m-0 mt-0.5 truncate text-xs text-[#646b84] dark:text-[#93a0bf]">
                      {match.teamA.name} در برابر {match.teamB.name}
                    </p>
                    <p className="m-0 mt-1 text-xs text-[#646b84] dark:text-[#93a0bf]">
                      {toPersianDigits(summary.totalRounds)} دور ·{' '}
                      {match.status === 'active' ? 'در حال بازی' : 'پایان‌یافته'} ·{' '}
                      {formatPersianDate(match.updatedAt)}
                    </p>
                  </div>
                  <ChevronLeft className="h-5 w-5 shrink-0 text-[#9ea4b8]" aria-hidden="true" />
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eceef5] pt-3 dark:border-[#233050]">
                  <div className="flex flex-col gap-1 text-xs font-bold sm:flex-row sm:items-center sm:gap-3">
                    <span
                      className={
                        summary.leader === 'teamA'
                          ? 'text-[#5b3fd6] dark:text-[#c8bbff]'
                          : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                      }
                    >
                      {match.teamA.name}: {handsA.compact}
                    </span>
                    <span className="hidden text-[#d5dae8] sm:inline dark:text-[#34446d]">|</span>
                    <span
                      className={
                        summary.leader === 'teamB'
                          ? 'text-[#5b3fd6] dark:text-[#c8bbff]'
                          : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                      }
                    >
                      {match.teamB.name}: {handsB.compact}
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#189b6b] dark:text-[#34d399]">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      میز فعال
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetActiveMatch(match.id)}
                      className="min-h-[36px] shrink-0 rounded-[12px] bg-[#eee9ff] px-3 text-xs font-bold text-[#5b3fd6] transition-colors hover:bg-[#e4dcff] dark:bg-[#261f4e] dark:text-[#c8bbff] dark:hover:bg-[#312866]"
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

      {matches.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onClearAll}
            data-testid="clear-all-matches-btn"
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7] md:mx-auto md:max-w-[320px] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            پاک کردن تمام بازی‌ها
          </button>
        </div>
      )}
    </div>
  );
}
