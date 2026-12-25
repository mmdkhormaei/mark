import {
  Plus,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  Trophy,
  Play,
  Calculator,
  Pencil,
  Trash2,
} from 'lucide-react';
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
import { StepGuide } from './StepGuide';

interface HomeViewProps {
  activeMatch: MatchRecord | null;
  totalMatches: number;
  isDark: boolean;
  scoreBumpKey: number;
  guideDismissed: boolean;
  onDismissGuide: () => void;
  onToggleTheme: () => void;
  onStartRound: () => void;
  onFinishPendingRound: () => void;
  onEditPendingRound: () => void;
  onCancelPendingRound: () => void;
  onCreateMatch: () => void;
  onOpenMatchDetail: (matchId: string) => void;
  onEditRound: (round: RoundRecord) => void;
}

export function HomeView({
  activeMatch,
  totalMatches,
  isDark,
  scoreBumpKey,
  guideDismissed,
  onDismissGuide,
  onToggleTheme,
  onStartRound,
  onFinishPendingRound,
  onEditPendingRound,
  onCancelPendingRound,
  onCreateMatch,
  onOpenMatchDetail,
  onEditRound,
}: HomeViewProps) {
  if (!activeMatch) {
    const hasFinishedHistory = totalMatches > 0;
    return (
      <div className="space-y-4">
        <header className="flex min-h-[56px] items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark size={40} />
            <h1 className="m-0 truncate text-lg font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
              <span className="sm:hidden">مارک</span>
              <span className="hidden sm:inline">سامانه شمارش مارک</span>
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton compact />
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          </div>
        </header>

        {!guideDismissed && !hasFinishedHistory && (
          <StepGuide
            currentStep={1}
            onDismiss={onDismissGuide}
            onCreateMatch={onCreateMatch}
            onStartRound={onStartRound}
            onFinishRound={onFinishPendingRound}
          />
        )}

        <section
          data-testid="home-waiting-state"
          className="flex min-h-[calc(100dvh-320px)] flex-col items-center justify-center rounded-[28px] bg-white px-5 py-10 text-center shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]"
        >
          <PlayingCardArt className="h-40 w-48 sm:h-48 sm:w-56" />
          <h2 className="mt-4 mb-2 text-xl font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
            {hasFinishedHistory ? 'منتظر بازی جدید هستیم...' : 'هنوز بازی‌ای ثبت نشده است'}
          </h2>
          <p className="m-0 max-w-[340px] text-xs leading-7 text-[#454c66] sm:text-sm dark:text-[#c5cde3]">
            {hasFinishedHistory
              ? 'بازی قبلی به پایان رسید و در بخش بازی‌ها ذخیره شد. برای شروع یک میز تازه، روی دکمه زیر بزنید.'
              : 'اولین میز را بسازید، نام دو تیم را مشخص کنید و هر دور را اول با تعهد شروع و در پایان امتیاز را محاسبه کنید.'}
          </p>
          <button
            type="button"
            onClick={onCreateMatch}
            className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[18px] bg-[#5b3fd6] px-7 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
            ساخت بازی جدید
          </button>
        </section>
      </div>
    );
  }

  const summary = computeMatchSummary(activeMatch);
  const recentRounds = [...activeMatch.rounds].reverse().slice(0, 6);
  const pendingRound = activeMatch.pendingRound ?? null;
  const targetHands =
    activeMatch.optionalTarget !== null ? formatScoreAsHands(activeMatch.optionalTarget) : null;

  const showGuide =
    !guideDismissed && (summary.totalRounds === 0 || Boolean(pendingRound && summary.totalRounds === 0));
  const guideStep: 2 | 3 = pendingRound ? 3 : 2;

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <header className="flex min-h-[56px] items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <BrandMark size={40} />
          <div className="min-w-0">
            <h1 className="m-0 truncate text-lg font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
              <span className="sm:hidden">مارک</span>
              <span className="hidden sm:inline">سامانه شمارش مارک</span>
            </h1>
            <p className="m-0 truncate text-xs text-[#646b84] dark:text-[#93a0bf]">
              {activeMatch.title}
              <span className="hidden sm:inline"> · {toPersianDigits(totalMatches)} بازی</span>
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

      {/* Step-by-step onboarding coach for new users */}
      {showGuide && (
        <StepGuide
          currentStep={guideStep}
          onDismiss={onDismissGuide}
          onCreateMatch={onCreateMatch}
          onStartRound={onStartRound}
          onFinishRound={onFinishPendingRound}
        />
      )}

      {/* Side-by-side Tablet-style Grid on Mobile too for team cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start">
        <div className="space-y-4 md:col-span-7">
          {/* Two Score Cards always side-by-side (grid-cols-2 even on <sm mobile) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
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
                  className={`flex min-w-0 flex-col items-start gap-2 rounded-[22px] bg-white p-3.5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:rounded-[24px] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a] ${
                    scoreBumpKey > 0 ? 'animate-score-bump' : ''
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#1b2a4e] sm:gap-2 sm:text-sm dark:text-[#f0f3ff]">
                      <span className="shrink-0 text-base sm:text-lg" aria-hidden="true">
                        {team.emoji}
                      </span>
                      <span className="truncate">{team.name}</span>
                    </span>
                    {isLeading && (
                      <Trophy
                        className="h-3.5 w-3.5 shrink-0 text-[#189b6b] sm:h-4 sm:w-4 dark:text-[#34d399]"
                        aria-label="تیم پیشتاز"
                      />
                    )}
                  </div>

                  <div className="w-full">
                    <strong
                      className={`persian-num block text-base leading-snug font-extrabold sm:text-2xl ${
                        isLeading
                          ? 'text-[#5b3fd6] dark:text-[#c8bbff]'
                          : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                      }`}
                    >
                      {handsScore.label}
                    </strong>
                    <div className="mt-1 text-[11px] text-[#646b84] sm:text-xs dark:text-[#93a0bf]">
                      موفق: {toPersianDigits(stats.contractsMade)} از {toPersianDigits(stats.bidsWon)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Pending Round Banner OR Start Next Round CTA */}
          {pendingRound ? (
            <section
              data-testid="pending-round-card"
              className="rounded-[24px] border-2 border-[#5b3fd6] bg-[#eee9ff] p-4 dark:border-[#745bff] dark:bg-[#231d47]"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#5b3fd6] dark:text-[#c8bbff]">
                    <span className="h-2 w-2 rounded-full bg-[#189b6b]" aria-hidden="true" />
                    دور {toPersianDigits(summary.totalRounds + 1)} در حال اجرا
                  </span>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-[#1b2a4e] sm:text-base dark:text-[#f0f3ff]">
                    <span>
                      {(pendingRound.hakem === 'teamA' ? activeMatch.teamA : activeMatch.teamB).emoji}{' '}
                      {(pendingRound.hakem === 'teamA' ? activeMatch.teamA : activeMatch.teamB).name}
                    </span>
                    <span className="text-[#8e85b8]">·</span>
                    <span
                      className={
                        TRUMP_LABELS[pendingRound.trump].isRed
                          ? 'text-[#c4323a] dark:text-[#ff7b82]'
                          : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                      }
                    >
                      {TRUMP_LABELS[pendingRound.trump].symbol} {TRUMP_LABELS[pendingRound.trump].label}
                    </span>
                    <span className="text-[#8e85b8]">·</span>
                    <span className="text-[#5b3fd6] dark:text-[#c8bbff]">
                      تعهد {toPersianDigits(pendingRound.bid)}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onEditPendingRound}
                    aria-label="ویرایش تعهد دور فعال"
                    className="grid h-9 w-9 place-items-center rounded-[12px] bg-white text-[#5b3fd6] transition-colors hover:bg-[#f7f5ff] dark:bg-[#312868] dark:text-[#e4dcff]"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onCancelPendingRound}
                    aria-label="لغو دور فعال"
                    className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#fde8e9] text-[#c4323a] transition-colors hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onFinishPendingRound}
                data-testid="finish-pending-round-btn"
                className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-[18px] bg-[#5b3fd6] p-[6px] pl-4 text-sm font-extrabold text-white transition-transform duration-150 hover:bg-[#4a2fb8] active:scale-[0.99] sm:text-[15px] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[14px] bg-[#1b2a4e] dark:bg-[#121a30]">
                    <Calculator className="h-5 w-5 text-white" aria-hidden="true" />
                  </span>
                  <span>پایان دور و محاسبه امتیاز</span>
                </div>
                <ChevronLeft className="h-5 w-5 opacity-85" aria-hidden="true" />
              </button>
            </section>
          ) : (
            <button
              type="button"
              onClick={onStartRound}
              data-testid="start-round-btn"
              className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[22px] bg-[#5b3fd6] p-[7px] pl-5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:bg-[#4a2fb8] active:scale-[0.99] sm:text-[16px] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
            >
              <div className="flex items-center gap-3.5">
                <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[16px] bg-[#1b2a4e] dark:bg-[#121a30]">
                  <Play className="h-5 w-5 fill-current text-white" aria-hidden="true" />
                </span>
                <span>شروع دور {toPersianDigits(summary.totalRounds + 1)}</span>
              </div>
              <ChevronLeft className="h-5 w-5 opacity-85" aria-hidden="true" />
            </button>
          )}

          {/* Target progress card */}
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
                  const pct = Math.min(
                    100,
                    Math.round((bar.score / (activeMatch.optionalTarget ?? 1)) * 100)
                  );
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

        {/* Secondary Column: Recent Rounds */}
        <div className="md:col-span-5">
          <section className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:rounded-[28px] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="m-0 text-base font-extrabold text-[#1b2a4e] sm:text-lg dark:text-[#f0f3ff]">
                آخرین دورها
              </h2>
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
                <p className="m-0 text-xs leading-6 text-[#646b84] sm:text-sm dark:text-[#93a0bf]">
                  با شروع اولین دور و محاسبه امتیاز آن، تاریخچه بازی اینجا نمایش داده می‌شود.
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
                      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-[13px] text-xs font-extrabold sm:h-10 sm:w-10 sm:text-sm ${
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
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1b2a4e] sm:text-sm dark:text-[#f0f3ff]">
                            <span className="truncate">{hakemName}</span>
                            <span className="text-[#9ea4b8]">·</span>
                            <span className="whitespace-nowrap">
                              تعهد {toPersianDigits(round.bid)}
                            </span>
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
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#646b84] sm:text-xs dark:text-[#93a0bf]">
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
                        <div className="mt-0.5 font-medium text-[#646b84] dark:text-[#93a0bf]">
                          ویرایش
                        </div>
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
