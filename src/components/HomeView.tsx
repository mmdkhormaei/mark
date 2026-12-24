import { Plus, ChevronLeft, CheckCircle2, XCircle, Trophy, ArrowLeftRight } from 'lucide-react';
import type { MatchRecord, RoundRecord } from '../utils/markRules';
import {
  TRUMP_LABELS,
  computeMatchSummary,
  getRoundScoresByTeam,
  toPersianDigits,
  formatPersianTime,
} from '../utils/markRules';
import { PlayingCardArt, BrandMark } from './PlayingCardArt';

interface HomeViewProps {
  activeMatch: MatchRecord | null;
  totalMatches: number;
  onAddRound: () => void;
  onCreateMatch: () => void;
  onOpenMatchDetail: (matchId: string) => void;
  onEditRound: (round: RoundRecord) => void;
  onGoToMatches: () => void;
}

export function HomeView({
  activeMatch,
  totalMatches,
  onAddRound,
  onCreateMatch,
  onOpenMatchDetail,
  onEditRound,
  onGoToMatches,
}: HomeViewProps) {
  if (!activeMatch) {
    return (
      <section className="flex min-h-[calc(100dvh-160px)] flex-col items-center justify-center py-8 text-center">
        <PlayingCardArt className="h-48 w-56" />
        <h1 className="mt-4 mb-2 text-2xl font-extrabold text-[#1b2a4e] sm:text-3xl">
          میز بازی مارک آماده است
        </h1>
        <p className="m-0 max-w-[320px] text-sm leading-7 text-[#454c66]">
          اولین بازی را بسازید، نام تیم‌ها را مشخص کنید و امتیاز هر دور را دقیق بر اساس مجموع ۱۶۵ محاسبه کنید.
        </p>
        <button
          type="button"
          onClick={onCreateMatch}
          className="mt-6 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[18px] bg-[#5b3fd6] px-7 text-[15px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          ساخت بازی جدید
        </button>
      </section>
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

  return (
    <div className="space-y-5">
      {/* Header matching Magas .mh-home-header */}
      <header className="flex min-h-[56px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark size={40} />
          <div className="min-w-0">
            <h1 className="m-0 truncate text-xl font-extrabold text-[#1b2a4e] sm:text-[24px]">
              سامانه شمارش مارک
            </h1>
            <p className="m-0 truncate text-xs text-[#646b84]">
              {activeMatch.title} · {toPersianDigits(totalMatches)} بازی ذخیره‌شده
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCreateMatch}
          aria-label="ساخت بازی جدید"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[16px] border border-[#dde1ec] bg-white px-3.5 text-xs font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd]"
        >
          <Plus className="h-4 w-4 text-[#5b3fd6]" aria-hidden="true" />
          <span className="whitespace-nowrap">بازی جدید</span>
        </button>
      </header>

      {/* Main Responsive Grid: Balanced 2-col on Desktop, Single Stack on Mobile */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Right (primary in RTL) Column */}
        <div className="space-y-4 lg:col-span-7">
          {/* Lavender Hero Summary Card matching Magas .mh-home-summary */}
          <section className="rounded-[32px] bg-[#e4dcff] p-5 text-center sm:p-6">
            <p className="m-0 text-xs font-bold text-[#5b3fd6]">
              {activeMatch.status === 'active' ? 'بازی فعال' : 'بازی پایان‌یافته'} ·{' '}
              {toPersianDigits(summary.totalRounds)} دور ثبت‌شده
            </p>
            <h2 className="mt-2 mb-2 text-[22px] leading-snug font-extrabold text-[#1b2a4e] sm:text-[26px]">
              {summary.totalRounds === 0
                ? 'هنوز دوری ثبت نشده است'
                : leaderName
                  ? `${leaderName} با ${toPersianDigits(summary.leadDiff)} امتیاز پیش است`
                  : 'نتیجه دو تیم کاملاً برابر است'}
            </h2>
            <p className="mx-auto mb-5 max-w-[400px] text-xs leading-7 text-[#454c66] sm:text-sm">
              مجموع امتیاز هر دور <strong className="font-extrabold text-[#1b2a4e] tabular-nums">۱۶۵</strong> است (۱۰۰ کارت + ۶۵ تریک). حداقل پیشنهاد مزایده{' '}
              <strong className="font-extrabold text-[#1b2a4e] tabular-nums">۸۵</strong> می‌باشد.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenMatchDetail(activeMatch.id)}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[16px] bg-white px-5 text-sm font-bold text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#f9fafd]"
              >
                جزئیات بازی
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onGoToMatches}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[16px] bg-[#eee9ff] px-5 text-sm font-bold text-[#5b3fd6] transition-colors hover:bg-[#dfd5ff]"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                تغییر میز
              </button>
            </div>
          </section>

          {/* Two White Score Cards matching Magas .mh-home-totals */}
          <div className="grid grid-cols-2 gap-3">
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
            ].map(({ key, team, stats, isLeading }) => (
              <div
                key={key}
                data-testid={`home-score-${key}`}
                className="flex min-w-0 flex-col items-start gap-2 rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-5"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#1b2a4e]">
                    <span className="text-lg" aria-hidden="true">{team.emoji}</span>
                    <span className="truncate">{team.name}</span>
                  </span>
                  {isLeading && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#189b6b]">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      پیشتاز
                    </span>
                  )}
                </div>
                <strong
                  className={`persian-num text-4xl leading-none font-extrabold sm:text-[42px] ${
                    isLeading ? 'text-[#5b3fd6]' : 'text-[#1b2a4e]'
                  }`}
                >
                  {toPersianDigits(stats.totalScore)}
                </strong>
                <small className="text-xs text-[#646b84] tabular-nums">
                  تعهد موفق: {toPersianDigits(stats.contractsMade)} از {toPersianDigits(stats.bidsWon)}
                </small>
              </div>
            ))}
          </div>

          {/* Magas Full-Width Action FAB Bar (.mh-expense-fab) */}
          <button
            type="button"
            onClick={onAddRound}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[22px] bg-[#5b3fd6] p-[7px] pl-5 text-[16px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
          >
            <div className="flex items-center gap-3.5">
              <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[16px] bg-[#1b2a4e]">
                <Plus className="h-6 w-6 text-white" aria-hidden="true" />
              </span>
              <span>ثبت امتیاز دور {toPersianDigits(summary.totalRounds + 1)}</span>
            </div>
            <ChevronLeft className="h-5 w-5 opacity-80" aria-hidden="true" />
          </button>

          {/* Optional target indicator only if set */}
          {activeMatch.optionalTarget !== null && (
            <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#454c66]">
                <span>سقف توافقی مسابقه</span>
                <span className="tabular-nums">{toPersianDigits(activeMatch.optionalTarget)} امتیاز</span>
              </div>
              <div className="space-y-2">
                {[
                  { label: activeMatch.teamA.name, score: summary.teamA.totalScore, color: 'bg-[#5b3fd6]' },
                  { label: activeMatch.teamB.name, score: summary.teamB.totalScore, color: 'bg-[#1b2a4e]' },
                ].map((bar) => {
                  const pct = Math.min(100, Math.round((bar.score / (activeMatch.optionalTarget ?? 1)) * 100));
                  return (
                    <div key={bar.label}>
                      <div className="mb-1 flex justify-between text-xs text-[#646b84] tabular-nums">
                        <span>{bar.label}</span>
                        <span>{toPersianDigits(pct)}٪</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[#e6e9f2]">
                        <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Left (secondary in RTL) Column */}
        <div className="space-y-4 lg:col-span-5">
          {/* Deep Navy Stats Summary Card matching Magas .mh-summary + .mh-summary-grid */}
          <section className="rounded-[28px] bg-[#1b2a4e] p-5 text-white">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="m-0 text-base font-extrabold">خلاصه عملکرد میز</h2>
              <button
                type="button"
                onClick={onGoToMatches}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[12px] bg-[#273b6b] px-3 text-xs font-bold text-[#e4dcff] transition-colors hover:bg-[#324a84]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                تعویض بازی
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex min-h-[96px] flex-col justify-between rounded-[20px] bg-[#273b6b] p-3.5">
                <span className="text-xs text-[#c3cbe3]">درصد موفقیت تعهد</span>
                <strong className="persian-num text-[28px] leading-tight font-extrabold text-[#bbabff]">
                  {toPersianDigits(summary.overallSuccessRate)}٪
                </strong>
                <small className="text-[11px] text-[#c3cbe3]">
                  {toPersianDigits(summary.totalMade)} موفق · {toPersianDigits(summary.totalFailed)} شکست
                </small>
              </div>
              <div className="flex min-h-[96px] flex-col justify-between rounded-[20px] bg-[#273b6b] p-3.5">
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

          {/* Recent Rounds White Section matching Magas .mh-white-section */}
          <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-extrabold text-[#1b2a4e]">آخرین دورها</h2>
              {activeMatch.rounds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenMatchDetail(activeMatch.id)}
                  className="text-xs font-bold text-[#5b3fd6] hover:underline"
                >
                  مشاهده همه ({toPersianDigits(activeMatch.rounds.length)})
                </button>
              )}
            </div>

            {recentRounds.length === 0 ? (
              <div className="py-6 text-center">
                <p className="m-0 text-sm text-[#646b84]">
                  با ثبت اولین دور، تاریخچه و آمار بازی اینجا نمایش داده می‌شود.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#eceef5]">
                {recentRounds.map((round) => {
                  const scores = getRoundScoresByTeam(round);
                  const hakemName =
                    round.hakem === 'teamA' ? activeMatch.teamA.name : activeMatch.teamB.name;
                  const suit = TRUMP_LABELS[round.trump];
                  return (
                    <button
                      key={round.id}
                      type="button"
                      onClick={() => onEditRound(round)}
                      className="flex w-full items-center justify-between gap-3 py-3 text-right transition-colors hover:bg-[#f9fafd]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-[14px] text-sm font-extrabold tabular-nums ${
                            round.status === 'made'
                              ? 'bg-[#e3f5ec] text-[#167a55]'
                              : 'bg-[#fde8e9] text-[#c4323a]'
                          }`}
                        >
                          {toPersianDigits(round.roundNumber)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-bold text-[#1b2a4e]">
                            <span className="truncate">{hakemName}</span>
                            <span className="text-[#9ea4b8]">·</span>
                            <span className="whitespace-nowrap tabular-nums">
                              تعهد {toPersianDigits(round.bid)}
                            </span>
                            {suit.symbol !== '—' && (
                              <span
                                className={suit.isRed ? 'text-[#c4323a]' : 'text-[#454c66]'}
                                aria-label={suit.label}
                              >
                                {suit.symbol}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#646b84]">
                            {round.status === 'made' ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#167a55]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                موفق
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-bold text-[#c4323a]">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                شکست
                              </span>
                            )}
                            <span>·</span>
                            <span className="tabular-nums">{formatPersianTime(round.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-left text-xs font-extrabold tabular-nums">
                        <div className="text-[#1b2a4e]">
                          {toPersianDigits(scores.teamA)} - {toPersianDigits(scores.teamB)}
                        </div>
                        <div className="mt-0.5 font-medium text-[#646b84]">ویرایش</div>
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
