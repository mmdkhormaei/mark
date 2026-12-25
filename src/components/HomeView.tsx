import { Plus, ChevronLeft, CheckCircle2, XCircle, Trophy, ArrowLeftRight } from 'lucide-react';
import type { MatchRecord, RoundRecord } from '../utils/markRules';
import {
  TRUMP_LABELS,
  computeMatchSummary,
  formatScoreAsHands,
  getRoundScoresByTeam,
  toPersianDigits,
  formatPersianTime,
} from '../utils/markRules';
import { PlayingCardArt, BrandMark } from './PlayingCardArt';
import { ThemeToggle } from './ThemeToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  activeMatch: MatchRecord | null;
  totalMatches: number;
  isDark: boolean;
  scoreBumpKey: number;
  onToggleTheme: () => void;
  onAddRound: () => void;
  onCreateMatch: () => void;
  onOpenMatchDetail: (matchId: string) => void;
  onEditRound: (round: RoundRecord) => void;
  onGoToMatches: () => void;
}

export function HomeView({
  activeMatch,
  totalMatches,
  isDark,
  scoreBumpKey,
  onToggleTheme,
  onAddRound,
  onCreateMatch,
  onOpenMatchDetail,
  onEditRound,
  onGoToMatches,
}: HomeViewProps) {
  if (!activeMatch) {
    return (
      <div className="space-y-4">
        <header className="flex min-h-[56px] items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <h1 className="m-0 text-xl font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
              سامانه شمارش مارک
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton compact />
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          </div>
        </header>

        <section className="flex min-h-[calc(100dvh-230px)] flex-col items-center justify-center py-8 text-center">
          <PlayingCardArt className="h-48 w-56" />
          <h2 className="mt-4 mb-2 text-2xl font-extrabold text-[#1b2a4e] sm:text-3xl dark:text-[#f0f3ff]">
            میز بازی مارک آماده است
          </h2>
          <p className="m-0 max-w-[340px] text-sm leading-7 text-[#454c66] dark:text-[#c5cde3]">
            اولین بازی را بسازید، نام تیم‌ها را مشخص کنید و امتیازها را بر حسب دست (۱۶۵ امتیاز) و خورده باقی‌مانده دنبال کنید.
          </p>
          <button
            type="button"
            onClick={onCreateMatch}
            className="mt-6 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[18px] bg-[#5b3fd6] px-7 text-[15px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
            ساخت بازی جدید
          </button>
        </section>
      </div>
    );
  }

  const summary = computeMatchSummary(activeMatch);
  const recentRounds = [...activeMatch.rounds].reverse().slice(0, 5);
  const leaderName =
    summary.leader === 'teamA'
      ? activeMatch.teamA.name
      : summary.leader === 'teamB'
        ? activeMatch.teamB.name
        : null;
  const leadHands = formatScoreAsHands(summary.leadDiff);
  const targetHands =
    activeMatch.optionalTarget !== null ? formatScoreAsHands(activeMatch.optionalTarget) : null;

  return (
    <div className="space-y-5">
      {/* Header matching Magas .mh-home-header */}
      <header className="flex min-h-[56px] items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <BrandMark size={40} />
          <div className="min-w-0">
            <h1 className="m-0 truncate text-lg font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
              <span className="sm:hidden">مارک</span>
              <span className="hidden sm:inline">سامانه شمارش مارک</span>
            </h1>
            <p className="m-0 truncate text-xs text-[#646b84] dark:text-[#93a0bf]">
              {activeMatch.title} · {toPersianDigits(totalMatches)} بازی ذخیره‌شده
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton compact />
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onCreateMatch}
            aria-label="ساخت بازی جدید"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[16px] border border-[#dde1ec] bg-white px-3 text-xs font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] sm:px-3.5 dark:border-[#2a385c] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#212c4b]"
          >
            <Plus className="h-4 w-4 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">بازی جدید</span>
          </button>
        </div>
      </header>

      {/* Responsive Grid: Mobile 1-col, Tablet & Desktop balanced 2-col */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start">
        {/* Primary Column */}
        <div className="space-y-4 md:col-span-7">
          {/* Lavender Hero Summary Card matching Magas .mh-home-summary */}
          <section className="rounded-[28px] bg-[#e4dcff] p-5 text-center sm:rounded-[32px] sm:p-6 dark:border dark:border-[#382f6e] dark:bg-[#231d47]">
            <p className="m-0 text-xs font-bold text-[#5b3fd6] dark:text-[#c8bbff]">
              {activeMatch.status === 'active' ? 'بازی فعال' : 'بازی پایان‌یافته'} ·{' '}
              {toPersianDigits(summary.totalRounds)} دور ثبت‌شده
            </p>
            <h2 className="mt-2 mb-2 text-xl leading-snug font-extrabold text-[#1b2a4e] sm:text-[26px] dark:text-[#f0f3ff]">
              {summary.totalRounds === 0
                ? 'هنوز دوری ثبت نشده است'
                : leaderName
                  ? `${leaderName} با ${leadHands.label} پیش است`
                  : 'نتیجه دو تیم کاملاً برابر است'}
            </h2>
            <p className="mx-auto mb-5 max-w-[440px] text-xs leading-7 text-[#454c66] sm:text-sm dark:text-[#c5cde3]">
              هر <strong className="font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">دست</strong> برابر ۱۶۵ امتیاز است. پیشنهاد ۱۶۵ موفق،{' '}
              <strong className="font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">۳۳۰ امتیاز (۲ دست)</strong> دارد.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenMatchDetail(activeMatch.id)}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[16px] bg-white px-5 text-sm font-bold text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#f9fafd] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#212c4b]"
              >
                جزئیات بازی
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onGoToMatches}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[16px] bg-[#eee9ff] px-5 text-sm font-bold text-[#5b3fd6] transition-colors hover:bg-[#dfd5ff] dark:bg-[#2e2660] dark:text-[#d7ccff] dark:hover:bg-[#382f73]"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                تغییر میز
              </button>
            </div>
          </section>

          {/* Two White Score Cards displaying HANDS & REMAINDER instead of raw points */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                key: 'teamA' as const,
                team: activeMatch.teamA,
                stats: summary.teamA,
                isLeading: summary.leader === 'teamA',
              },
              {
                key: 'teamB' as const,
                team: activeMatch.teamB,
                stats: summary.teamB,
                isLeading: summary.leader === 'teamB',
              },
            ].map(({ key, team, stats, isLeading }) => {
              const handsScore = formatScoreAsHands(stats.totalScore);
              return (
                <div
                  key={`${key}-${scoreBumpKey}`}
                  data-testid={`home-score-${key}`}
                  className={`flex min-w-0 flex-col items-start gap-2 rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a] ${
                    scoreBumpKey > 0 ? 'animate-score-bump' : ''
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                      <span className="text-lg" aria-hidden="true">
                        {team.emoji}
                      </span>
                      <span className="truncate">{team.name}</span>
                    </span>
                    {isLeading && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#189b6b] dark:text-[#34d399]">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        پیشتاز
                      </span>
                    )}
                  </div>

                  {/* Primary Hands & Remainder Score */}
                  <div className="w-full">
                    <strong
                      className={`persian-num block text-2xl leading-tight font-extrabold sm:text-[26px] ${
                        isLeading
                          ? 'text-[#5b3fd6] dark:text-[#c8bbff]'
                          : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                      }`}
                    >
                      {handsScore.label}
                    </strong>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-[#646b84] dark:text-[#93a0bf]">
                      <span>
                        تعهد موفق: {toPersianDigits(stats.contractsMade)} از {toPersianDigits(stats.bidsWon)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Single Clear Primary Action FAB Bar (.mh-expense-fab) */}
          <button
            type="button"
            onClick={onAddRound}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[22px] bg-[#5b3fd6] p-[7px] pl-5 text-[16px] font-extrabold text-white transition-transform duration-150 hover:bg-[#4a2fb8] active:scale-[0.99] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
          >
            <div className="flex items-center gap-3.5">
              <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[16px] bg-[#1b2a4e] dark:bg-[#121a30]">
                <Plus className="h-6 w-6 text-white" aria-hidden="true" />
              </span>
              <span>ثبت امتیاز دور {toPersianDigits(summary.totalRounds + 1)}</span>
            </div>
            <ChevronLeft className="h-5 w-5 opacity-85" aria-hidden="true" />
          </button>

          {/* Target progress card (default 1100 = 6 hands and 110 pts) */}
          {activeMatch.optionalTarget !== null && targetHands && (
            <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="text-[#454c66] dark:text-[#c5cde3]">مسیر تا سقف توافقی</span>
                <span className="text-[#5b3fd6] dark:text-[#c8bbff]">
                  {targetHands.label} ({toPersianDigits(activeMatch.optionalTarget)})
                </span>
              </div>
              <div className="space-y-3">
                {[
                  {
                    label: activeMatch.teamA.name,
                    score: summary.teamA.totalScore,
                    handsText: formatScoreAsHands(summary.teamA.totalScore).compact,
                    color: 'bg-[#5b3fd6] dark:bg-[#745bff]',
                  },
                  {
                    label: activeMatch.teamB.name,
                    score: summary.teamB.totalScore,
                    handsText: formatScoreAsHands(summary.teamB.totalScore).compact,
                    color: 'bg-[#1b2a4e] dark:bg-[#93a0bf]',
                  },
                ].map((bar) => {
                  const pct = Math.min(100, Math.round((bar.score / (activeMatch.optionalTarget ?? 1)) * 100));
                  return (
                    <div key={bar.label}>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-[#646b84] dark:text-[#93a0bf]">
                        <span className="truncate font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                          {bar.label}
                        </span>
                        <span className="shrink-0">
                          {bar.handsText} · {toPersianDigits(pct)}٪
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[#e6e9f2] dark:bg-[#222e4d]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ease-out ${bar.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Secondary Column */}
        <div className="space-y-4 md:col-span-5">
          {/* Deep Navy Stats Summary Card */}
          <section className="rounded-[28px] bg-[#1b2a4e] p-5 text-white dark:border dark:border-[#2a385c] dark:bg-[#121a30]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="m-0 text-base font-extrabold">خلاصه عملکرد میز</h2>
              <button
                type="button"
                onClick={onGoToMatches}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[12px] bg-[#273b6b] px-3 text-xs font-bold text-[#e4dcff] transition-colors hover:bg-[#324a84] dark:bg-[#1d2847] dark:hover:bg-[#27375f]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                تعویض بازی
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex min-h-[96px] flex-col justify-between rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">درصد موفقیت تعهد</span>
                <strong className="persian-num text-[28px] leading-tight font-extrabold text-[#bbabff]">
                  {toPersianDigits(summary.overallSuccessRate)}٪
                </strong>
                <small className="text-[11px] text-[#c3cbe3]">
                  {toPersianDigits(summary.totalMade)} موفق · {toPersianDigits(summary.totalFailed)} شکست
                </small>
              </div>
              <div className="flex min-h-[96px] flex-col justify-between rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">بالاترین پیشنهاد</span>
                <strong className="persian-num text-[28px] leading-tight font-extrabold text-[#bbabff]">
                  {summary.highestBid > 0 ? toPersianDigits(summary.highestBid) : '—'}
                </strong>
                <small className="text-[11px] text-[#c3cbe3]">
                  میانگین: {summary.averageBid > 0 ? toPersianDigits(summary.averageBid) : '—'}
                </small>
              </div>
            </div>
          </section>

          {/* Recent Rounds White Section */}
          <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">آخرین دورها</h2>
              {activeMatch.rounds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenMatchDetail(activeMatch.id)}
                  className="text-xs font-bold text-[#5b3fd6] hover:underline dark:text-[#c8bbff]"
                >
                  مشاهده همه ({toPersianDigits(activeMatch.rounds.length)})
                </button>
              )}
            </div>

            {recentRounds.length === 0 ? (
              <div className="py-6 text-center">
                <p className="m-0 text-sm text-[#646b84] dark:text-[#93a0bf]">
                  با ثبت اولین دور، تاریخچه و آمار بازی اینجا نمایش داده می‌شود.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#eceef5] dark:divide-[#233050]">
                {recentRounds.map((round) => {
                  const scores = getRoundScoresByTeam(round);
                  const hakemName =
                    round.hakem === 'teamA' ? activeMatch.teamA.name : activeMatch.teamB.name;
                  const suit = TRUMP_LABELS[round.trump];
                  const isDouble = round.bid === 165 && round.hakemFinal === 330;

                  return (
                    <button
                      key={round.id}
                      type="button"
                      onClick={() => onEditRound(round)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-right transition-colors hover:bg-[#f9fafd] dark:hover:bg-[#1e2946]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-[14px] text-sm font-extrabold ${
                            isDouble
                              ? 'bg-[#fff3dc] text-[#8a5700] dark:bg-[#382911] dark:text-[#ffc86b]'
                              : round.status === 'made'
                                ? 'bg-[#e3f5ec] text-[#167a55] dark:bg-[#103329] dark:text-[#34d399]'
                                : 'bg-[#fde8e9] text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]'
                          }`}
                        >
                          {toPersianDigits(round.roundNumber)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                            <span className="truncate">{hakemName}</span>
                            <span className="text-[#9ea4b8]">·</span>
                            <span className="whitespace-nowrap">تعهد {toPersianDigits(round.bid)}</span>
                            {suit.symbol !== '—' && (
                              <span
                                className={
                                  suit.isRed
                                    ? 'text-[#c4323a] dark:text-[#ff7b82]'
                                    : 'text-[#454c66] dark:text-[#c5cde3]'
                                }
                                aria-label={suit.label}
                              >
                                {suit.symbol}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#646b84] dark:text-[#93a0bf]">
                            {isDouble ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#8a5700] dark:text-[#ffc86b]">
                                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                دو دست (۳۳۰)
                              </span>
                            ) : round.status === 'made' ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#167a55] dark:text-[#34d399]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                موفق
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-bold text-[#c4323a] dark:text-[#ff7b82]">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                شکست
                              </span>
                            )}
                            <span>·</span>
                            <span>{formatPersianTime(round.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-left text-xs font-extrabold">
                        <div className="text-[#1b2a4e] dark:text-[#f0f3ff]">
                          {toPersianDigits(scores.teamA)} - {toPersianDigits(scores.teamB)}
                        </div>
                        <div className="mt-0.5 font-medium text-[#646b84] dark:text-[#93a0bf]">ویرایش</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
