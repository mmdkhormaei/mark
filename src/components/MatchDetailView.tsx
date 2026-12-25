import { useState } from 'react';
import {
  ChevronRight,
  Play,
  Calculator,
  Pencil,
  Trash2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Flag,
  Trophy,
} from 'lucide-react';
import type { MatchRecord, RoundRecord } from '../utils/markRules';
import {
  TRUMP_LABELS,
  computeMatchSummary,
  formatScoreAsHands,
  getRoundScoresByTeam,
  getRoundRawScoresByTeam,
  toPersianDigits,
  formatPersianTime,
} from '../utils/markRules';

interface MatchDetailViewProps {
  match: MatchRecord;
  onBack: () => void;
  onStartRound: () => void;
  onFinishPendingRound: () => void;
  onEditPendingRound: () => void;
  onCancelPendingRound: () => void;
  onEditRound: (round: RoundRecord) => void;
  onDeleteRound: (round: RoundRecord) => void;
  onEditMatch: () => void;
  onToggleFinish: () => void;
  onResetRounds: () => void;
  onDeleteMatch: () => void;
}

export function MatchDetailView({
  match,
  onBack,
  onStartRound,
  onFinishPendingRound,
  onEditPendingRound,
  onCancelPendingRound,
  onEditRound,
  onDeleteRound,
  onEditMatch,
  onToggleFinish,
  onResetRounds,
  onDeleteMatch,
}: MatchDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'rounds' | 'stats' | 'actions'>('rounds');
  const summary = computeMatchSummary(match);
  const pendingRound = match.pendingRound ?? null;
  const orderedRounds = [...match.rounds].reverse();
  const leadHands = formatScoreAsHands(summary.leadDiff);
  const targetHands =
    match.optionalTarget !== null ? formatScoreAsHands(match.optionalTarget) : null;

  return (
    <div className="space-y-4">
      {/* Header with circular back button */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="بازگشت به فهرست بازی‌ها"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff] dark:border dark:border-[#2a385c] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#222e4d]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="m-0 truncate text-xl font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
              {match.title}
            </h1>
            <p className="m-0 text-xs text-[#646b84] dark:text-[#93a0bf]">
              {match.status === 'active' ? 'در حال بازی' : 'پایان‌یافته'} ·{' '}
              {toPersianDigits(summary.totalRounds)} دور
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onEditMatch}
          aria-label="ویرایش مشخصات بازی"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff] dark:border dark:border-[#2a385c] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#222e4d]"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* Match Balance Card showing HANDS & REMAINDER */}
      <section className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {[
            {
              key: 'teamA' as const,
              team: match.teamA,
              stats: summary.teamA,
              leading: summary.leader === 'teamA',
            },
            {
              key: 'teamB' as const,
              team: match.teamB,
              stats: summary.teamB,
              leading: summary.leader === 'teamB',
            },
          ].map(({ key, team, stats, leading }) => {
            const hScore = formatScoreAsHands(stats.totalScore);
            return (
              <div
                key={key}
                className="rounded-[20px] bg-[#f4f5fa] p-3 text-center sm:rounded-[22px] sm:p-4 dark:bg-[#212c4b]"
              >
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#1b2a4e] sm:text-sm dark:text-[#f0f3ff]">
                  <span aria-hidden="true">{team.emoji}</span>
                  <span className="truncate">{team.name}</span>
                </div>
                <div
                  className={`persian-num mt-1.5 text-base leading-snug font-extrabold sm:mt-2 sm:text-2xl ${
                    leading
                      ? 'text-[#5b3fd6] dark:text-[#c8bbff]'
                      : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                  }`}
                >
                  {hScore.label}
                </div>
                <div className="mt-1 text-[11px] text-[#646b84] sm:text-xs dark:text-[#93a0bf]">
                  {toPersianDigits(stats.contractsMade)} موفق · {toPersianDigits(stats.contractsFailed)} شکست
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eceef5] pt-3 text-xs text-[#454c66] dark:border-[#233050] dark:text-[#c5cde3]">
          <span>
            اختلاف:{' '}
            <strong className="font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
              {leadHands.label}
            </strong>
          </span>
          {targetHands && match.optionalTarget !== null ? (
            <span>
              سقف توافقی:{' '}
              <strong className="font-extrabold text-[#5b3fd6] dark:text-[#c8bbff]">
                {targetHands.label} ({toPersianDigits(match.optionalTarget)})
              </strong>
            </span>
          ) : (
            <span>سقف امتیاز: بدون محدودیت</span>
          )}
        </div>
      </section>

      {/* Active Pending Round Banner OR Start Next Round CTA */}
      {pendingRound ? (
        <section className="rounded-[24px] border-2 border-[#5b3fd6] bg-[#eee9ff] p-4 dark:border-[#745bff] dark:bg-[#231d47]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-extrabold text-[#5b3fd6] dark:text-[#c8bbff]">
                دور {toPersianDigits(summary.totalRounds + 1)} در حال اجرا
              </div>
              <div className="mt-1 text-sm font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                {(pendingRound.hakem === 'teamA' ? match.teamA : match.teamB).name} ·{' '}
                {TRUMP_LABELS[pendingRound.trump].symbol} {TRUMP_LABELS[pendingRound.trump].label} · تعهد{' '}
                {toPersianDigits(pendingRound.bid)}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onEditPendingRound}
                aria-label="ویرایش تعهد دور فعال"
                className="grid h-9 w-9 place-items-center rounded-[12px] bg-white text-[#5b3fd6] dark:bg-[#312868] dark:text-[#e4dcff]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onCancelPendingRound}
                aria-label="لغو دور فعال"
                className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#fde8e9] text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onFinishPendingRound}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#5b3fd6] px-5 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff]"
          >
            <Calculator className="h-5 w-5" aria-hidden="true" />
            پایان دور و محاسبه امتیاز
          </button>
        </section>
      ) : (
        <button
          type="button"
          onClick={onStartRound}
          className="flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[22px] bg-[#5b3fd6] p-[6px] pl-5 text-base font-extrabold text-white transition-transform duration-150 hover:bg-[#4a2fb8] active:scale-[0.99] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
        >
          <div className="flex items-center gap-3.5">
            <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[16px] bg-[#1b2a4e] dark:bg-[#121a30]">
              <Play className="h-5 w-5 fill-current text-white" aria-hidden="true" />
            </span>
            <span>شروع دور جدید</span>
          </div>
          <span className="text-xs font-bold text-[#e4dcff]">
            دور {toPersianDigits(summary.totalRounds + 1)}
          </span>
        </button>
      )}

      {/* 3-Tab Segmented Bar */}
      <div
        className="grid grid-cols-3 gap-1 rounded-[19px] bg-[#e6e9f2] p-1 dark:bg-[#1d2847]"
        role="tablist"
        aria-label="بخش‌های جزئیات بازی"
      >
        {[
          { id: 'rounds' as const, label: 'دورها' },
          { id: 'stats' as const, label: 'آمار' },
          { id: 'actions' as const, label: 'مدیریت' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] rounded-[15px] text-sm font-bold whitespace-nowrap transition-colors ${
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

      {/* Tab Content */}
      {activeTab === 'rounds' && (
        <section className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
          {orderedRounds.length === 0 ? (
            <div className="py-8 text-center">
              <p className="m-0 text-sm text-[#646b84] dark:text-[#93a0bf]">
                هنوز هیچ دوری در این بازی ثبت نشده است.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#e9ecf4] dark:divide-[#233050]">
              {orderedRounds.map((round) => {
                const finalScores = getRoundScoresByTeam(round);
                const rawScores = getRoundRawScoresByTeam(round);
                const hakemName =
                  round.hakem === 'teamA' ? match.teamA.name : match.teamB.name;
                const suit = TRUMP_LABELS[round.trump];
                const isDouble = round.bid === 165 && round.hakemFinal === 330;

                return (
                  <div key={round.id} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid h-11 w-11 shrink-0 place-items-center rounded-[15px] text-sm font-extrabold ${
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
                          <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                            <span>حاکم: {hakemName}</span>
                            <span className="text-[#9ea4b8]">·</span>
                            <span>تعهد {toPersianDigits(round.bid)}</span>
                            <span
                              className={
                                suit.isRed
                                  ? 'text-[#c4323a] dark:text-[#ff7b82]'
                                  : 'text-[#454c66] dark:text-[#c5cde3]'
                              }
                            >
                              {suit.symbol} {suit.label}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#646b84] dark:text-[#93a0bf]">
                            {isDouble ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#8a5700] dark:text-[#ffc86b]">
                                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                مارک کامل (۳۳۰ / ۲ دست)
                              </span>
                            ) : round.status === 'made' ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#167a55] dark:text-[#34d399]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                تعهد موفق
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-bold text-[#c4323a] dark:text-[#ff7b82]">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                شکست (۰ در برابر ۱۶۵)
                              </span>
                            )}
                            <span>·</span>
                            <span>
                              خام: {toPersianDigits(rawScores.teamA)} / {toPersianDigits(rawScores.teamB)}
                            </span>
                            <span>·</span>
                            <span>{formatPersianTime(round.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="rounded-[14px] bg-[#f4f5fa] px-3 py-1.5 text-sm font-extrabold text-[#1b2a4e] dark:bg-[#212c4b] dark:text-[#f0f3ff]">
                          {toPersianDigits(finalScores.teamA)} - {toPersianDigits(finalScores.teamB)}
                        </div>
                        <button
                          type="button"
                          onClick={() => onEditRound(round)}
                          aria-label={`ویرایش دور ${toPersianDigits(round.roundNumber)}`}
                          className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f4f5fa] text-[#1b2a4e] transition-colors hover:bg-[#eee9ff] hover:text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#261f4e] dark:hover:text-[#c8bbff]"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRound(round)}
                          aria-label={`حذف دور ${toPersianDigits(round.roundNumber)}`}
                          className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#fde8e9] text-[#c4323a] transition-colors hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {(round.note || round.cardCount) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#646b84] sm:pr-14 dark:text-[#93a0bf]">
                        {round.cardCount && (
                          <span>
                            کارت‌های حاکم: {toPersianDigits(round.cardCount.aces)} آس ·{' '}
                            {toPersianDigits(round.cardCount.tens)} ده ·{' '}
                            {toPersianDigits(round.cardCount.fives)} پنج ·{' '}
                            {toPersianDigits(round.cardCount.tricks)} تریک
                          </span>
                        )}
                        {round.note && <span>«{round.note}»</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-4">
          <section className="rounded-[28px] bg-[#1b2a4e] p-5 text-white dark:border dark:border-[#2a385c] dark:bg-[#121a30]">
            <h2 className="m-0 mb-3 text-base font-extrabold">آمار کلی مسابقه</h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">تعداد دورها</span>
                <strong className="persian-num mt-1 block text-2xl font-extrabold text-[#bbabff]">
                  {toPersianDigits(summary.totalRounds)}
                </strong>
              </div>
              <div className="rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">نرخ موفقیت</span>
                <strong className="persian-num mt-1 block text-2xl font-extrabold text-[#bbabff]">
                  {toPersianDigits(summary.overallSuccessRate)}٪
                </strong>
              </div>
              <div className="rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">بالاترین تعهد</span>
                <strong className="persian-num mt-1 block text-2xl font-extrabold text-[#bbabff]">
                  {summary.highestBid > 0 ? toPersianDigits(summary.highestBid) : '—'}
                </strong>
              </div>
              <div className="rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">میانگین تعهد</span>
                <strong className="persian-num mt-1 block text-2xl font-extrabold text-[#bbabff]">
                  {summary.averageBid > 0 ? toPersianDigits(summary.averageBid) : '—'}
                </strong>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { team: match.teamA, stats: summary.teamA },
              { team: match.teamB, stats: summary.teamB },
            ].map(({ team, stats }) => {
              const hScore = formatScoreAsHands(stats.totalScore);
              return (
                <section
                  key={team.name}
                  className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]"
                >
                  <div className="mb-3 flex items-center gap-2.5">
                    <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#eee9ff] text-xl dark:bg-[#261f4e]">
                      {team.emoji}
                    </span>
                    <h3 className="m-0 text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                      {team.name}
                    </h3>
                  </div>
                  <dl className="m-0 divide-y divide-[#eceef5] text-sm dark:divide-[#233050]">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#646b84] dark:text-[#93a0bf]">نتیجه کل</dt>
                      <dd className="m-0 font-extrabold text-[#5b3fd6] dark:text-[#c8bbff]">
                        {hScore.label}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#646b84] dark:text-[#93a0bf]">تعداد حاکم‌شدن</dt>
                      <dd className="m-0 font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                        {toPersianDigits(stats.bidsWon)} دور
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#646b84] dark:text-[#93a0bf]">تعهد موفق / شکست</dt>
                      <dd className="m-0 font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                        {toPersianDigits(stats.contractsMade)} / {toPersianDigits(stats.contractsFailed)}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#646b84] dark:text-[#93a0bf]">درصد موفقیت</dt>
                      <dd className="m-0 font-bold text-[#167a55] dark:text-[#34d399]">
                        {toPersianDigits(stats.successRate)}٪
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#646b84] dark:text-[#93a0bf]">بیشترین پیشنهاد</dt>
                      <dd className="m-0 font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                        {stats.highestBid > 0 ? toPersianDigits(stats.highestBid) : '—'}
                      </dd>
                    </div>
                  </dl>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <section className="space-y-2.5 rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
          <h2 className="m-0 mb-2 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">مدیریت بازی</h2>
          <button
            type="button"
            onClick={onEditMatch}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            ویرایش نام بازی، تیم‌ها و سقف امتیاز
          </button>
          <button
            type="button"
            onClick={onToggleFinish}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
          >
            <Flag className="h-4 w-4 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
            {match.status === 'active' ? 'علامت‌گذاری به‌عنوان پایان‌یافته' : 'بازگشایی دوباره بازی'}
          </button>
          <button
            type="button"
            onClick={onResetRounds}
            disabled={match.rounds.length === 0}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fff3dc] px-4 text-sm font-bold text-[#8a5700] transition-colors hover:bg-[#ffe8bd] dark:bg-[#382911] dark:text-[#ffc86b] dark:hover:bg-[#493616]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            صفر کردن دورهای این بازی
          </button>
          <button
            type="button"
            onClick={onDeleteMatch}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            حذف کامل این بازی
          </button>
        </section>
      )}
    </div>
  );
}
